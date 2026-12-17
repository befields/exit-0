// Learning-standard tests (Arcade learning standard, S7) for both built editions:
//  1. rules: weighting, short names, the form bonus (only when not shown first), aliases, the why line holds
//  2. comeback: a missed Express clue stops play on a why card (5 s+, clock stopped) and returns in the same shift
//  2b. enterKey: Enter on the focused why-card button closes it, on the first miss and on "Second try missed"
//  2c. tiers: everyday Linux first, Red Hat tools next, deep cuts only after six solves, first-letter hint halfway
//  3. the end screen teaches after a loss and after a quit
//  4. following on-screen prompts alone does not win; a player who knows the commands does
//  5. every command's shown form matches itself; the length hint is gone from tier 2
// Plus static checks: every command has a form and a facts.md entry, no Express clue gives its answer away,
// and the README's "What you'll learn" matches the title card.
// Usage: node tests/learning.cjs   (CHROME_PATH overrides /usr/bin/google-chrome)
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const FILES = ['dist/exit-0.html', 'dist/exit-0-open.html'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0; const fails = [];
const ok = (cond, msg) => { if (cond) pass++; else fails.push(msg); };

// ---------- static checks ----------
function staticChecks() {
  global.window = {};
  require(path.resolve('commands.js'));
  const { BANK, FORMS, EXPRESS } = window;
  for (const n of Object.keys(BANK)) ok(FORMS[n] && FORMS[n].length, `static: ${n} has no common form`);
  for (const e of EXPRESS) {
    for (const a of e.a) ok(BANK[a], `static: Express answer ${a} is not in the bank`);
    const lc = e.c.toLowerCase();
    const parts = [...new Set(e.a.flatMap((a) => [a, ...a.split('-')]))].filter((x) => x.length >= 3 && x !== 'ansible'); // the family name is fine, the tool's own name is not
    for (const x of parts) ok(!new RegExp('(^|[^a-z])' + x.replace(/-/g, '\\-') + '([^a-z]|$)').test(lc) && !(x.length >= 4 && lc.includes(x)), `static: clue for ${e.a[0]} gives away "${x}": ${e.c}`);
    for (const a of e.a) if (a.length <= 2) ok(!new RegExp('(^|[^a-z])' + a + '([^a-z]|$)').test(lc), `static: clue for ${a} names it`);
    ok(e.c.length <= 100, `static: clue for ${e.a[0]} is longer than 100 characters`);
  }
  for (const t of [1, 2, 3, 4]) ok(EXPRESS.filter((e) => e.t === t).length >= 15, `static: Express tier ${t} needs 15+ clues`);
  ok(EXPRESS.filter((e) => e.t === 1).every((e) => e.a.every((a) => BANK[a][0] === 'lin' || a === 'podman')), 'static: tier 1 is everyday Linux (and podman) only');
  for (const deep of ['roxctl', 'opm', 'oc-mirror', 'leapp', 'dracut', 'grubby', 'tkn', 'crc', 'molecule', 'kn', 'tuned-adm', 'crictl', 'insights-client', 'ansible-rulebook'])
    ok(EXPRESS.filter((e) => !e.need && e.a.includes(deep)).every((e) => e.t === 4), `static: ${deep} is a deep cut (tier 4), not an early clue`);
  for (const rh of ['oc', 'kubectl', 'ansible-playbook', 'ansible-vault', 'firewall-cmd', 'nmcli', 'subscription-manager', 'helm'])
    ok(EXPRESS.some((e) => e.t === 2 && e.a.includes(rh)), `static: ${rh} is a tier 2 clue`);
  const facts = fs.readFileSync('docs/facts.md', 'utf8');
  ok(!/TODO|VERIFY/.test(facts), 'static: facts.md still has TODO / VERIFY');
  for (const n of Object.keys(BANK)) ok(facts.includes('`' + n + '`'), `static: facts.md has no row for ${n}`);
  const strip = (t) => t.replace(/<[^>]+>/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const html = fs.readFileSync('index.html', 'utf8');
  const title = [...html.match(/<div class="learn" id="t-learn">([\s\S]*?)<\/div>/)[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => strip(m[1]));
  const readme = fs.readFileSync('README.md', 'utf8').split('## What you\'ll learn')[1].split('\n## ')[0];
  const bullets = [...readme.matchAll(/^- (.*)$/gm)].map((m) => strip(m[1]));
  ok(title.length === 3 && title.every((t) => bullets.includes(t)), `static: README "What you'll learn" must list the title card's lines: ${JSON.stringify(title)}`);
}

// ---------- browser checks ----------
async function newRound(page) {
  await page.evaluate(() => window.__exit0.start());
  try { await page.waitForFunction(() => window.__exit0.state().phase === 'play', { timeout: 8000 }); }
  catch (e) { throw new Error('round did not start; phase ' + await st(page, () => window.__exit0.state().phase) + '; page errors: ' + (page.errs || []).join(' | ')); }
}
const st = (page, f, ...args) => page.evaluate(f, ...args);
async function type(page, raw) { await page.evaluate((r) => window.__exit0.submit(r), raw); await sleep(30); }
async function closeWhy(page) {
  await page.waitForFunction(() => !document.getElementById('b-why').disabled, { timeout: 4000 });
  await page.click('#b-why'); await sleep(80);
}

async function rules(page, tag) {
  await newRound(page);
  await st(page, () => { window.__exit0.state().hot = null; });
  const last = () => st(page, () => { const S = window.__exit0.state(), e = S.list[S.list.length - 1]; return e && { name: e.name, per: e.pts / S.mult, form: !!e.form, n: S.list.length }; });
  for (const w of ['w', 'at', 'id', 'oc']) {
    const n0 = (await st(page, () => window.__exit0.state().list.length));
    await type(page, w);
    ok((await st(page, () => window.__exit0.state().list.length)) === n0, `${tag}: bare "${w}" must not score`);
  }
  ok(await st(page, () => document.getElementById('hint').classList.contains('why') && /common form/.test(document.getElementById('hint').textContent)), `${tag}: a bare short name shows a why line with its form`);
  await type(page, 'cat'); let e = await last(); ok(e.name === 'cat' && e.per === 50, `${tag}: everyday Linux scores 50 (got ${JSON.stringify(e)})`);
  await type(page, 'semanage'); e = await last(); ok(e.per === 100, `${tag}: RHEL admin tools score 100 (got ${e.per})`);
  await type(page, 'buildah'); e = await last(); ok(e.per === 150, `${tag}: container CLIs score 150 (got ${e.per})`);
  await type(page, 'helm install web bitnami/nginx'); e = await last(); ok(e.form && e.per === 250, `${tag}: an unprompted common form adds 100 (got ${JSON.stringify(e)})`);
  await type(page, 'podman run ubi9'); e = await last(); ok(e.form && e.per === 150, `${tag}: a form the title showed earns no bonus (got ${e.per})`);
  await type(page, 'oc get pods'); e = await last(); ok(e.name === 'oc' && e.per === 150, `${tag}: oc get pods scores after the bare-oc hint, without a bonus (got ${JSON.stringify(e)})`);
  await type(page, 'tar xzf release.tgz'); e = await last(); ok(e.name === 'tar' && e.form, `${tag}: old-style tar xzf is the form`);
  await type(page, 'sudo dnf install httpd'); e = await last(); ok(e.name === 'dnf' && e.form && e.per === 200, `${tag}: sudo dnf install scores dnf with its form (got ${JSON.stringify(e)})`);
  await type(page, 'oc mirror --config isc.yaml docker://registry.example.com'); e = await last(); ok(e.name === 'oc-mirror' && e.form, `${tag}: "oc mirror" is the oc-mirror plugin`);
  await type(page, 'mkfs.xfs /dev/vdb'); e = await last(); ok(e.name === 'mkfs' && e.form, `${tag}: mkfs.xfs counts as mkfs with its form`);
  const n1 = (await last()).n; await type(page, 'cat /etc/hosts');
  ok((await last()).n === n1, `${tag}: a repeat does not score`);
  await type(page, 'podmn');
  ok(await st(page, () => /Did you mean podman/.test(document.getElementById('hint').textContent)), `${tag}: a typo gets "Did you mean" in the why line`);
  await sleep(5300);
  ok(await st(page, () => /Did you mean podman/.test(document.getElementById('hint').textContent)), `${tag}: the why line still shows after 5 s`);
  await type(page, 'ansible-lint site.yml');
  ok(await st(page, () => !document.getElementById('hint').classList.contains('why')), `${tag}: the why line clears on the next command that scores`);
}

async function comeback(page, tag) {
  await newRound(page);
  await st(page, () => { const S = window.__exit0.state(); S.hot = window.EXPRESS.find((e) => e.a[0] === 'skopeo'); S.used.add(S.hot); window.__exit0.render(); });
  await st(page, () => window.__exit0.skip(20500));
  await page.waitForFunction(() => window.__exit0.state().phase === 'why', { timeout: 3000 });
  ok(await st(page, () => !document.getElementById('ov-why').classList.contains('hidden') && document.getElementById('w-ans').textContent === 'skopeo'), `${tag}: the why card shows the answer`);
  ok(await st(page, () => /man skopeo/.test(document.getElementById('w-help').textContent) && /comes back/.test(document.getElementById('w-next').textContent)), `${tag}: the why card says where to read more and that it comes back`);
  const clock0 = await st(page, () => document.getElementById('cd').textContent);
  await type(page, 'skopeo'); // typed while the card is up: ignored
  await sleep(5200);
  ok(await st(page, () => window.__exit0.state().phase === 'why' && !document.getElementById('ov-why').classList.contains('hidden')), `${tag}: the why card holds for 5 s+`);
  ok((await st(page, () => document.getElementById('cd').textContent)) === clock0, `${tag}: the clock is stopped while the why card is up`);
  await closeWhy(page);
  ok(await st(page, () => window.__exit0.state().hot && window.__exit0.state().hot.a[0] !== 'skopeo'), `${tag}: the next clue is a new one`);
  const n0 = await st(page, () => window.__exit0.state().list.length);
  await type(page, 'skopeo');
  ok((await st(page, () => window.__exit0.state().list.length)) === n0, `${tag}: a missed answer is saved for its second try`);
  let back = false;
  for (let i = 0; i < 6 && !back; i++) {
    back = await st(page, () => { const S = window.__exit0.state(); return S.hotRedo && S.hot.a[0] === 'skopeo'; });
    if (back) break;
    if ((await st(page, () => window.__exit0.state().phase)) !== 'play') break;
    await st(page, () => window.__exit0.skip(20500));
    await sleep(200);
    if ((await st(page, () => window.__exit0.state().phase)) === 'why') await closeWhy(page);
  }
  ok(back, `${tag}: the missed clue comes back in the same shift`);
  ok(await st(page, () => /SECOND TRY/.test(document.getElementById('hotlbl').textContent)), `${tag}: the comeback is labelled as a second try`);
  await type(page, 'skopeo');
  ok(await st(page, () => window.__exit0.state().missed.find((m) => m.clue.a[0] === 'skopeo').second === 'solved'), `${tag}: solving the second try is recorded`);
  // tier 2: no length hint
  await st(page, () => { const S = window.__exit0.state(); S.hot = window.EXPRESS.find((e) => e.t === 2); S.hotRedo = false; window.__exit0.render(); });
  ok(await st(page, () => document.getElementById('hotlen').textContent === ''), `${tag}: tier 2 hides the length hint`);
}

async function tiers(page, tag) {
  await newRound(page);
  ok(await st(page, () => window.__exit0.state().hot.t === 1), `${tag}: a shift opens on an everyday Linux clue`);
  ok(await st(page, () => /^Type the tool for this job/.test(document.getElementById('hotjob').textContent)), `${tag}: the Express box says "Type the tool for this job"`);
  for (const [hits, want] of [[0, 1], [1, 1], [2, 2], [3, 2], [4, 3], [5, 3], [6, 4], [9, 4]])
    ok(await st(page, (h) => { window.__exit0.state().tierHits = h; return window.__exit0.tier(); }, hits) === want, `${tag}: ${hits} solves means tier ${want}`);
  for (const hits of [0, 2, 4, 5]) {
    const got = await st(page, (h) => { const S = window.__exit0.state(); const seen = []; for (let i = 0; i < 40; i++) { S.tierHits = h; S.used.clear(); S.redo = []; window.__exit0.next(); seen.push(S.hot.t); } return seen; }, hits);
    ok(got.every((t) => t < 4), `${tag}: no deep cut after only ${hits} solves (got tiers ${[...new Set(got)]})`);
  }
  ok(await st(page, () => { const S = window.__exit0.state(); S.tierHits = 6; S.used.clear(); window.__exit0.next(); return S.hot.t === 4 && /DEEP CUT ×5/.test(document.getElementById('hotlbl').textContent); }), `${tag}: six solves bring a deep cut, labelled ×5`);
  // tier 1: length hint, then the first letter halfway
  await st(page, () => { const S = window.__exit0.state(); S.hot = window.EXPRESS.find((e) => e.a[0] === 'grep'); S.hotRedo = false; S.hotSince = performance.now(); window.__exit0.render(); });
  ok(await st(page, () => document.getElementById('hotlen').textContent === '____'), `${tag}: a tier-1 clue shows the length hint`);
  await st(page, () => window.__exit0.skip(10500)); await sleep(150);
  ok(await st(page, () => document.getElementById('hotlen').textContent === 'g___'), `${tag}: halfway, the tier-1 hint shows the first letter (got ${await st(page, () => document.getElementById('hotlen').textContent)})`);
  // tier 2 and the deep cut: no length, but the first letter halfway
  for (const ans of ['firewall-cmd', 'roxctl']) {
    await st(page, (a) => { const S = window.__exit0.state(); S.hot = window.EXPRESS.find((e) => e.a[0] === a && !e.need); S.hotRedo = false; S.hotSince = performance.now(); window.__exit0.render(); }, ans);
    ok(await st(page, () => document.getElementById('hotlen').textContent === ''), `${tag}: ${ans} shows no hint at first`);
    await st(page, () => window.__exit0.skip(10500)); await sleep(150);
    ok(await st(page, (a) => document.getElementById('hotlen').textContent === a[0] + '…', ans), `${tag}: halfway, ${ans} shows its first letter`);
  }
  await st(page, () => { const S = window.__exit0.state(); S.hot = window.EXPRESS.find((e) => e.need); S.hotSince = performance.now(); window.__exit0.render(); });
  ok(await st(page, () => /common form/.test(document.getElementById('hotjob').textContent)), `${tag}: a tier-3 clue asks for the tool and its common form`);
}

async function enterOnWhy(page, tag, kick) {
  await page.waitForFunction(() => window.__exit0.state().phase === 'why', { timeout: 3000 });
  ok(await st(page, () => document.getElementById('w-kick').textContent) === kick, `${tag}: the why card says "${kick}"`);
  await page.waitForFunction(() => !document.getElementById('b-why').disabled && document.activeElement === document.getElementById('b-why'), { timeout: 4000 });
  await page.keyboard.press('Enter'); await sleep(120);
  ok(await st(page, () => window.__exit0.state().phase === 'play' && document.getElementById('ov-why').classList.contains('hidden')), `${tag}: Enter on the focused "Back to the rush" button closes the "${kick}" card`);
}
async function enterKey(page, tag) {
  await newRound(page);
  await st(page, () => { const S = window.__exit0.state(); S.hot = window.EXPRESS.find((e) => e.a[0] === 'skopeo'); S.used.add(S.hot); window.__exit0.render(); });
  await st(page, () => window.__exit0.skip(20500));
  await enterOnWhy(page, tag, 'Express missed');
  // solve one other clue, then the comeback is next
  const other = await st(page, () => { const S = window.__exit0.state(); S.hot = window.EXPRESS.find((e) => !e.need && e.t === 1 && !S.reserved.has(e.a[0]) && !S.list.some((l) => l.name === e.a[0]) && e.a[0] !== 'skopeo'); S.hotRedo = false; window.__exit0.render(); return S.hot.a[0]; });
  await type(page, other);
  const back = await st(page, () => { const S = window.__exit0.state(); return S.hotRedo && S.hot.a[0] === 'skopeo'; });
  ok(back, `${tag}: (enter test) the missed clue comes back`);
  await st(page, () => window.__exit0.skip(20500));
  await enterOnWhy(page, tag, 'Second try missed');
}

async function resultsText(page) {
  await page.waitForFunction(() => window.__exit0.state().phase === 'results', { timeout: 5000 });
  return st(page, () => ({ kick: document.getElementById('r-kick').textContent, can: [...document.querySelectorAll('#r-can li')].map((l) => l.textContent),
    miss: document.getElementById('r-miss').textContent, step: document.getElementById('r-step').textContent, next: document.getElementById('r-next').textContent,
    heads: [...document.querySelectorAll('.rlists h3')].map((h) => h.textContent) }));
}
async function endScreen(page, tag) {
  await newRound(page);
  await st(page, () => { const S = window.__exit0.state(); S.hot = window.EXPRESS.find((e) => e.a[0] === 'ansible-vault'); window.__exit0.render(); window.__exit0.skip(20500); });
  await page.waitForFunction(() => window.__exit0.state().phase === 'why', { timeout: 3000 });
  await closeWhy(page);
  await st(page, () => { window.__exit0.state().hot = null; }); // a random next clue could have oc as its answer
  await type(page, 'oc');
  await st(page, () => window.__exit0.end());
  let r = await resultsText(page);
  ok(!/Full timetable/.test(r.kick), `${tag}: a lost shift is not a full timetable`);
  ok(r.heads.includes('You can now…') && r.can.length >= 2 && r.can.length <= 3, `${tag}: the end screen has 2–3 "You can now" lines after a loss`);
  ok(/ansible-vault/.test(r.miss) && /ansible-vault --help/.test(r.miss) && /The job:/.test(r.miss), `${tag}: the missed clue is listed with the answer, the job and where to read`);
  ok(/oc get pods/.test(r.miss) && /oc --help/.test(r.miss), `${tag}: the bare short name is listed with its form`);
  ok(/Command Quest/.test(r.step) && /man CMD/.test(r.step), `${tag}: the end screen names the next step`);
  ok(/Read:/.test(r.next), `${tag}: worth knowing next says where to read`);
  // quit from pause
  await newRound(page);
  await type(page, 'podman');
  await page.keyboard.press('Escape'); await sleep(100);
  await page.click('#b-quit');
  r = await resultsText(page);
  ok(/ended early/.test(r.kick) && /Command Quest/.test(r.step) && r.can.length >= 2, `${tag}: quitting still ends on the teaching end screen`);
}

// plays a whole shift typing only what the screen offers: the title's examples, forms the board shows,
// and answers the why cards reveal (typed again when they come back)
async function promptFollower(page, tag) {
  await newRound(page);
  const shown = ['pwd', 'podman', 'ansible-playbook', 'ls -l', 'oc get pods', 'systemctl status sshd', 'podman run IMAGE'];
  const fill = (f) => f.split(' ').map((w) => w.startsWith('-') ? w : w.replace(/\b[A-Z][A-Z0-9_.]*\b/g, 'x')).join(' ');
  for (const c of shown) await type(page, fill(c));
  for (let i = 0; i < 40; i++) {
    const ph = await st(page, () => window.__exit0.state().phase);
    if (ph === 'results' || ph === 'over') break;
    if (ph === 'why') {
      const seen = await st(page, () => [document.getElementById('w-ans').textContent, document.getElementById('w-form').textContent]);
      shown.push(...seen); await closeWhy(page); continue;
    }
    const screen = await st(page, () => document.getElementById('ticker').textContent + ' | ' + document.getElementById('hint').textContent);
    const m = screen.match(/(?:COMMON FORM:|like)\s+([a-z][\w.-]*(?:\s+[^|·]*)?)/i);
    if (m) shown.push(m[1].toLowerCase().trim());
    for (const c of shown) await type(page, fill(c));
    await st(page, () => window.__exit0.skip(5000)); await sleep(120);
  }
  if ((await st(page, () => window.__exit0.state().phase)) === 'play') await st(page, () => window.__exit0.end());
  const r = await resultsText(page);
  const s = await st(page, () => { const S = window.__exit0.state(); return { score: S.score, lines: Object.values(S.cleared).filter(Boolean).length }; });
  ok(!/Full timetable/.test(r.kick) && s.lines < 4, `${tag}: following on-screen prompts alone must not win (cleared ${s.lines} lines)`);
  return s.score;
}
async function knower(page, tag, botScore) {
  await newRound(page);
  const cmds = ['grep -i error app.log', 'tail -f /var/log/messages', 'find / -name x', 'chmod +x run.sh', 'df -h', 'du -sh /var', 'systemctl restart httpd',
    'skopeo inspect docker://quay.io/x', 'buildah build -t app .', 'crictl ps', 'helm install web chart', 'tkn pipeline start build', 'kubectl apply -f a.yaml',
    'ansible-vault encrypt vars.yml', 'ansible-galaxy collection install community.general', 'ansible-navigator run site.yml'];
  for (const c of cmds) {
    const S = await st(page, () => { const S = window.__exit0.state(); return S.hot && { a: S.hot.a, need: S.hot.need, phase: S.phase }; });
    if (S && !S.need) await type(page, S.a[0]);
    await type(page, c);
  }
  await st(page, () => window.__exit0.end());
  const r = await resultsText(page);
  const s = await st(page, () => window.__exit0.state().score);
  ok(/Full timetable/.test(r.kick), `${tag}: a player who knows the commands wins the full timetable (${r.kick})`);
  ok(s > botScore * 2, `${tag}: knowing beats prompt-following by a wide margin (${s} vs ${botScore})`);
}

async function forms(page, tag) {
  const bad = await st(page, () => {
    const out = [];
    for (const [n, list] of Object.entries(window.FORMS)) {
      for (const f of list) {
        const show = f.replace(/\|[^\s]+/g, '').replace(/[{}]/g, '').split(' ').map((w) => w.startsWith('-') ? w : w.replace(/\b[A-Z][A-Z0-9_.]*\b/g, 'x')).join(' ');
        const m = window.__exit0.match(show);
        const lits = f.split(/\s+/).slice(1).some((t) => /^-/.test(t) || /^[a-z0-9+_][a-z0-9.+_:|-]*$/.test(t)) || f.split(/\s+/)[0] !== n;
        if (!m || m.name !== n) out.push(`${f} → ${m && m.name}`);
        else if (lits && !m.form) out.push(`${f} does not match itself`);
      }
    }
    return out;
  });
  ok(!bad.length, `${tag}: forms that do not match themselves: ${bad.join('; ')}`);
}

(async () => {
  staticChecks();
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
  try {
    for (const f of FILES) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(String(e))); page.errs = errors;
      await page.setViewport({ width: 1280, height: 800 });
      await page.goto('file://' + path.resolve(f));
      await sleep(500);
      const tag = path.basename(f);
      await forms(page, tag);
      await rules(page, tag);
      await tiers(page, tag);
      await comeback(page, tag);
      await enterKey(page, tag);
      await endScreen(page, tag);
      const bot = await promptFollower(page, tag);
      await knower(page, tag, bot);
      ok(!errors.length, `${tag}: page errors: ${errors.join(' | ')}`);
      console.log(`${tag}: done`);
      await page.close();
    }
  } catch (e) { console.error(e.message); fails.push(e.message); } finally { await browser.close(); }
  console.log(`${pass} checks passed, ${fails.length} failed`);
  if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
})();
