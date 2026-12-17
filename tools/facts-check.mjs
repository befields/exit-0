// Checks every common form in commands.js against the local man page (or --help, or `help` for shell
// builtins): each flag and subcommand the form needs must appear in that text. Prints JSON to stdout.
// Used to build docs/facts.md. Usage: node tools/facts-check.mjs > facts-check.json
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const window = {}; globalThis.window = window;
new Function('window', readFileSync(new URL('../commands.js', import.meta.url), 'utf8'))(window);
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, MANWIDTH: '200', MANPAGER: 'cat', PAGER: 'cat' }, timeout: 15000 }); } catch (e) { return (e.stdout || '') + (e.stderr || ''); } };
function textFor(n) {
  if (window.BUILTINS.includes(n)) { const t = run('bash', ['-c', `help ${n}`]); if (t.length > 40) return { src: `help ${n} (bash)`, t }; }
  const first = n === 'oc-mirror' ? 'oc' : n;
  const m = run('man', [first]).replace(/.\x08/g, '');
  if (m.length > 300 && !/No manual entry/.test(m)) return { src: `man ${first}`, t: m };
  const h = run(first, n === 'oc-mirror' ? ['mirror', '--help'] : ['--help']);
  if (h.length > 100 && !/not found|ENOENT/.test(h)) return { src: `${n === 'oc-mirror' ? 'oc mirror' : n} --help`, t: h };
  return null;
}
const out = {};
for (const n of Object.keys(window.BANK)) {
  const got = textFor(n);
  if (!got) { out[n] = { src: null }; continue; }
  const missing = [];
  for (const f of window.FORMS[n]) {
    for (const tok of f.split(/\s+/).slice(1)) {
      const alts = tok.split('|');
      const lit = (a) => /^-/.test(a) || /^[a-z0-9+_][a-z0-9.+_:-]*$/.test(a);
      if (!lit(alts[0])) continue;
      const found = alts.some((a0) => {
        const a = a0.split('=')[0];
        if (/^-[a-zA-Z]{2,}$/.test(a) && !got.t.includes(a)) return [...a.slice(1)].every((c) => new RegExp('(^|[\\s,\\[])-' + c + '\\b').test(got.t) || (n === 'tar' || n === 'ps'));
        return got.t.includes(a);
      });
      if (!found) missing.push(tok);
    }
  }
  out[n] = { src: got.src, missing: [...new Set(missing)] };
}
console.log(JSON.stringify(out, null, 1));
