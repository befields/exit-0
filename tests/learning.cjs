// Learning-standard tests (Arcade learning standard, S7) for both built editions:
//  1. rules: weighting, short names, the form bonus (only when not shown first), aliases, the why line holds
//  2. comeback: a missed Express clue stops play on a why card (5 s+, clock stopped) and returns in the same shift
//  2b. enterKey: Enter on the focused why-card button closes it, on the first miss and on "Second try missed"
//  2c. tiers: everyday Linux first, Red Hat tools next, deep cuts only after six solves, first-letter hint halfway
//  2d. learn mode: study the train, it leaves, the names stay on the board, rebuild it from the jobs; guessing loses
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
  const reEsc = (t) => t.replace(/[\\^$.*+?()[\]{}|-]/g, '\\$&'); // escape every regex metacharacter, backslash included
  for (const e of EXPRESS) {
    for (const a of e.a) ok(BANK[a], `static: Express answer ${a} is not in the bank`);
    const lc = e.c.toLowerCase();
    const parts = [...new Set(e.a.flatMap((a) => [a, ...a.split('-')]))].filter((x) => x.length >= 3 && x !== 'ansible'); // the family name is fine, the tool's own name is not
    for (const x of parts) ok(!new RegExp('(^|[^a-z])' + reEsc(x) + '([^a-z]|$)').test(lc) && !(x.length >= 4 && lc.includes(x)), `static: clue for ${e.a[0]} gives away "${x}": ${e.c}`);
    for (const a of e.a) if (a.length <= 2) ok(!new RegExp('(^|[^a-z])' + reEsc(a) + '([^a-z]|$)').test(lc), `static: clue for ${a} names it`);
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
  // plain text for comparing the title card with the README (never rendered): strip tags until none are left, then any stray angle brackets
  const strip = (t) => { let prev; do { prev = t; t = t.replace(/<[^<>]*>/g, ''); } while (t !== prev); return t.replace(/[<>`]/g, '').replace(/\s+/g, ' ').trim(); };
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

// ---------- learn mode ----------
const learnState = (page) => st(page, () => { const S = window.__exit0.state(); return { phase: S.phase, set: S.set, hot: S.hot && S.hot.a[0], redo: !!(S.hot && S.hot.redo), score: S.score, cars: S.list.length, train: S.train, wrong: S.wrong }; });
async function learnStart(page) {
  await page.evaluate(() => window.__exit0.start('learn'));
  await page.waitForFunction(() => window.__exit0.state().phase === 'study', { timeout: 4000 });
}
async function learnGo(page) {
  await page.waitForFunction(() => document.activeElement === document.getElementById('b-ready'), { timeout: 3000 });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__exit0.state().phase === 'play' && window.__exit0.state().hot, { timeout: 4000 });
}
async function learn(page, tag) {
  // study: the train shows every command of the round with one sentence each
  await page.goto(page.url()); await sleep(400);
  await page.keyboard.press('Enter'); // Enter on the title starts learning
  await page.waitForFunction(() => window.__exit0.state().phase === 'study', { timeout: 4000 });
  ok(await st(page, () => window.__exit0.state().mode === 'learn'), `${tag}: Enter on the title starts learn mode`);
  const cards = await st(page, () => [...document.querySelectorAll('#s-cars .car:not([data-l="loco"])')].map((c) => [c.querySelector('b').textContent, c.querySelector('span').textContent]));
  const T0 = await st(page, () => window.__exit0.trains[0].cmds);
  ok(cards.length === T0.length && cards.every(([n], i) => n === T0[i]), `${tag}: the study train shows the round's ${T0.length} commands (got ${cards.map((c) => c[0])})`);
  ok(await st(page, (cs) => cs.every(([n, t]) => t === window.__exit0.jobOf(n) && t.length > 10), cards), `${tag}: each carriage says in one sentence what its command does`);
  ok(await st(page, () => { const r = document.getElementById('study').getBoundingClientRect(); return !document.getElementById('study').classList.contains('hidden') && r.bottom <= innerHeight + 1; }), `${tag}: the study train is on screen at the bottom`);
  ok(await st(page, () => /Remember what each command does/.test(document.getElementById('study').textContent)), `${tag}: the study train tells the player to remember the commands`);
  ok(await st(page, () => window.__exit0.state().phase === 'study'), `${tag}: no clock pressure before the player is ready`);
  // depart: the sentences go, the names stay on the board, one job is asked
  await learnGo(page);
  await sleep(1300);
  ok(await st(page, () => document.getElementById('study').classList.contains('hidden') && !document.getElementById('ltrain').classList.contains('hidden')), `${tag}: when the player is ready, the parked train replaces the study cards`);
  const chips = await st(page, () => [...document.querySelectorAll('#lt-main .chip:not(.loco)')].map((c) => [c.dataset.n, c.querySelector('.sent').textContent]));
  ok(chips.length === T0.length && T0.every((n) => chips.some((c) => c[0] === n)) && chips.every((c) => c[1] === ''), `${tag}: the train keeps every command name and blanks every sentence (got ${JSON.stringify(chips)})`);
  ok(await st(page, () => { const r = document.getElementById('ltrain').getBoundingClientRect(), c = document.getElementById('cmd').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth; }), `${tag}: the parked train sits on screen at the bottom`);
  const board = await st(page, () => [...document.querySelectorAll('#rows .row:not(.empty) .cmd')].map((e) => e.textContent.replace(/\s+/g, '').toLowerCase()));
  ok(T0.every((n) => board.includes(n)), `${tag}: the board lists the round's commands to pick from (got ${board})`);
  let L = await learnState(page);
  const vis = await st(page, () => document.body.innerText);
  ok(await st(page, () => document.getElementById('hot').textContent) === await st(page, (n) => window.__exit0.jobOf(n), L.hot), `${tag}: the yellow box asks the sentence of one command on the train`);
  ok(cards.filter(([n]) => n !== L.hot).every(([, t]) => !vis.includes(t)), `${tag}: the other sentences are gone after the train leaves`);
  ok(/on the train/.test(await st(page, () => document.getElementById('hotjob').textContent)), `${tag}: the box says to type the command on the train`);
  // right answer: a carriage comes back, the board row is ticked, first try pays 100
  const s0 = L.score; await type(page, L.hot);
  let L2 = await learnState(page);
  ok(L2.cars === 1 && L2.score - s0 === 100, `${tag}: the right command on the first try adds a carriage and 100 points (got ${L2.score - s0})`);
  ok(await st(page, (n) => [...document.querySelectorAll('#rows .row.boarded .cmd')].some((e) => e.textContent.replace(/\s+/g, '').toLowerCase() === n), L.hot), `${tag}: the board marks it departed`);
  ok(await st(page, (n) => { const el = document.querySelector(`#lt-main .chip[data-n="${n}"]`); return el && el.classList.contains('leaving') && el.querySelector('.sent').textContent === window.__exit0.jobOf(n); }, L.hot), `${tag}: the answered carriage shows its sentence again and departs`);
  await sleep(1000);
  ok(await st(page, (n) => !document.querySelector(`#lt-main .chip[data-n="${n}"]`) && document.querySelectorAll('#lt-main .chip:not(.loco)').length === 6, L.hot), `${tag}: the train is one carriage shorter`);
  // a command not on this train
  L = L2; await type(page, 'podman');
  ok((await learnState(page)).cars === 1 && /not on this train/.test(await st(page, () => document.getElementById('hint').textContent)), `${tag}: a command that is not on the train gets a why line, no points`);
  // a wrong pick from the board costs points; the right one then pays 50
  const others = L.set.filter((n) => n !== L.hot);
  const already = await st(page, () => [...window.__exit0.state().done.keys()]);
  const wp = others.find((n) => !already.includes(n));
  await type(page, wp);
  ok((await learnState(page)).wrong === 1 && new RegExp(wp).test(await st(page, () => document.getElementById('hint').textContent)), `${tag}: a wrong pick says what that command does instead`);
  ok(s0 + 100 - (await learnState(page)).score === 25, `${tag}: a wrong pick costs 25 points`);
  const s1 = (await learnState(page)).score; await type(page, L.hot);
  ok((await learnState(page)).score - s1 === 50, `${tag}: after a wrong pick the right answer pays 50`);
  // two wrong picks: the answer is shown and the question comes back at the end of the train
  L = await learnState(page);
  const done2 = await st(page, () => [...window.__exit0.state().done.keys()]);
  const wrongs = L.set.filter((n) => n !== L.hot && !done2.includes(n)).slice(0, 2);
  const missedOne = L.hot;
  for (const w of wrongs) await type(page, w);
  await page.waitForFunction(() => window.__exit0.state().phase === 'why', { timeout: 3000 });
  ok(await st(page, () => document.getElementById('w-kick').textContent === 'Missed' && /end of this train/.test(document.getElementById('w-next').textContent)), `${tag}: two wrong picks show the answer and say it comes back`);
  ok(await st(page, (n) => document.getElementById('w-ans').textContent === n, missedOne), `${tag}: the card shows the right command`);
  await sleep(600);
  ok(await st(page, (n) => !!document.querySelector(`#lt-siding .chip[data-n="${n}"]`) && !document.querySelector(`#lt-main .chip[data-n="${n}"]`) && !document.getElementById('lt-side').classList.contains('hidden'), missedOne), `${tag}: the missed carriage waits on the siding`);
  await page.waitForFunction(() => document.activeElement === document.getElementById('b-why'), { timeout: 3000 });
  await page.keyboard.press('Enter'); await sleep(150);
  ok((await learnState(page)).phase === 'play', `${tag}: Enter on "Next question" goes on`);
  // time out one question too
  L = await learnState(page);
  if (L.hot && !L.redo) { await st(page, () => window.__exit0.skip(20500)); await page.waitForFunction(() => window.__exit0.state().phase === 'why', { timeout: 3000 }); await st(page, () => { window.__exit0.state().whyAt -= 5000; window.__exit0.closeWhy(); }); }
  // answer the rest correctly; the misses come back as second tries
  let seenRedo = false, coupled = false;
  for (let i = 0; i < 20; i++) {
    L = await learnState(page);
    if (L.phase !== 'play' || !L.hot) break;
    if (L.redo) { seenRedo = true; coupled = coupled || await st(page, (n) => !!document.querySelector(`#lt-main .chip[data-n="${n}"]`) && !document.querySelector(`#lt-siding .chip[data-n="${n}"]`), L.hot); }
    await type(page, L.hot);
  }
  ok(seenRedo, `${tag}: a missed command comes back as a second try in the same train`);
  ok(coupled, `${tag}: for its second try the carriage couples back on from the siding`);
  ok(await st(page, () => /SECOND TRY|TRAIN COMPLETE/.test(document.getElementById('hotlbl').textContent)), `${tag}: the second try is labelled`);
  await page.waitForFunction(() => window.__exit0.state().phase === 'station', { timeout: 3000 });
  ok(await st(page, (n) => /Train 1 rebuilt/.test(document.getElementById('st-kick').textContent) && document.getElementById('st-list').textContent.includes(n), missedOne), `${tag}: the station card reviews the train`);
  ok(await st(page, () => window.__exit0.state().missed.some((m) => m.second === 'solved')), `${tag}: solving a second try is recorded`);
  await sleep(550);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__exit0.state().phase === 'study', { timeout: 3000 });
  ok(await st(page, () => window.__exit0.state().train === 1 && document.querySelector('#s-cars .car b').textContent === window.__exit0.trains[1].cmds[0]), `${tag}: Enter on the station card brings the next train to study`);
  // end after train 2 study: the end screen teaches what was named
  await learnGo(page);
  await page.evaluate(() => { window.__exit0.state().queue = []; window.__exit0.state().hot = null; });
  await st(page, () => { const S = window.__exit0.state(); S.phase = 'play'; });
  await page.evaluate(() => window.__exit0.end(true));
  const r = await resultsText(page);
  ok(/trains/.test(r.kick) && /first try/.test(await st(page, () => document.getElementById('r-sub').textContent)), `${tag}: the learn end screen counts trains and first tries`);
  ok(T0.filter((n) => n !== missedOne).every((n) => r.list.includes(n)) && /common form/.test(r.list), `${tag}: the end screen lists the commands named, with their common form`);
  ok(r.miss.includes(missedOne), `${tag}: the end screen lists what was missed`);
}
// audit fixes: pausing right after a train's last answer must not strand it, and the train that ends the game
// from its station is counted on the end screen
async function trainEnd(page, tag) {
  await page.goto(page.url()); await sleep(400);
  await learnStart(page);
  await learnGo(page);
  for (let i = 0; i < 20; i++) {
    const L = await learnState(page);
    if (L.phase !== 'play' || !L.hot) break;
    await type(page, L.hot);
  }
  ok(await st(page, () => { const S = window.__exit0.state(); return S.phase === 'play' && !S.hot; }), `${tag}: (train end) every answer given`);
  await page.keyboard.press('Escape'); // pause in the gap before the station card
  ok((await learnState(page)).phase === 'pause', `${tag}: (train end) Esc pauses right after the last answer`);
  await sleep(2600); // longer than the gap: the old timers fire while paused
  await page.keyboard.press('Escape');
  const reached = await page.waitForFunction(() => window.__exit0.state().phase === 'station', { timeout: 4000 }).then(() => true, () => false);
  ok(reached, `${tag}: (train end) after resuming, the train still reaches its station`);
  if (!reached) return;
  const n = (await learnState(page)).cars;
  await page.evaluate(() => window.__exit0.end(true));
  await page.waitForFunction(() => window.__exit0.state().phase === 'over', { timeout: 3000 });
  ok(n > 0 && (await learnState(page)).cars === n, `${tag}: (train end) ending at the station keeps that train's ${n} carriages in the results (got ${(await learnState(page)).cars})`);
}
// a guesser types board commands in order; someone who studied answers first time
// after train 2 a connecting train reviews earlier commands, weakest first, with no study time
async function connecting(page, tag) {
  await learnStart(page);
  ok(await st(page, () => window.__exit0.trains[2].review && window.__exit0.trains[5].review && window.__exit0.trains[8].review && window.__exit0.trains.filter((t) => t.review).length === 3), `${tag}: connecting trains follow trains 2, 4 and 6`);
  await st(page, () => { const S = window.__exit0.state(), T = window.__exit0.trains; S.hist = new Map([...T[0].cmds, ...T[1].cmds].map((n) => [n, n !== 'grep' && n !== 'cp'])); S.train = 1; S.set = T[1].cmds.slice(); S.phase = 'station'; S.stationAt = 0; window.__exit0.nextTrain(); });
  await page.waitForFunction(() => window.__exit0.state().phase === 'play', { timeout: 3000 });
  const R = await st(page, () => { const S = window.__exit0.state(), T = window.__exit0.trains; return { set: S.set, ok: S.set.every((n) => T[0].cmds.includes(n) || T[1].cmds.includes(n)), study: document.getElementById('study').classList.contains('hidden'), chips: document.querySelectorAll('#lt-main .chip:not(.loco)').length }; });
  ok(R.set.length === 5 && R.ok && R.set.includes('grep') && R.set.includes('cp'), `${tag}: the connecting train asks 5 earlier commands, the missed ones first (got ${R.set})`);
  ok(R.study && R.chips === 5, `${tag}: the connecting train skips study time and parks its 5 carriages`);
  for (let i = 0; i < 10; i++) { const L = await learnState(page); if (!L.hot) break; await type(page, L.hot); }
  await page.waitForFunction(() => window.__exit0.state().phase === 'station', { timeout: 4000 });
  ok(await st(page, () => /Connecting train cleared/.test(document.getElementById('st-kick').textContent) && /Next train: Running a host/.test(document.getElementById('b-next').textContent)), `${tag}: after the connecting train, train 3 is next`);
}
async function learnGuess(page, tag) {
  const run = async (smart) => {
    await learnStart(page); await learnGo(page);
    let first = 0;
    for (let i = 0; i < 40; i++) {
      const L = await learnState(page);
      if (L.phase === 'why') { await st(page, () => { window.__exit0.state().whyAt -= 5000; window.__exit0.closeWhy(); }); continue; }
      if (L.phase !== 'play' || !L.hot) break;
      if (smart) { await type(page, L.hot); continue; }
      const done = await st(page, () => [...window.__exit0.state().done.keys()]);
      const pick = L.set.filter((n) => !done.includes(n))[L.wrong];
      await type(page, pick || L.hot);
    }
    await page.waitForFunction(() => window.__exit0.state().phase === 'station', { timeout: 4000 });
    return st(page, () => window.__exit0.state().score);
  };
  // The clue order is random, so one guessing run can get lucky; compare the average of several runs.
  const runs = Math.max(1, +process.env.EXIT0_GUESS_RUNS || 5), gs = [];
  for (let i = 0; i < runs; i++) gs.push(await run(false));
  const k = await run(true), mean = gs.reduce((a, b) => a + b, 0) / gs.length;
  if (process.env.EXIT0_GUESS_RUNS) console.log(`${tag}: guess scores ${gs.join(' ')}`);
  ok(k === 700 && mean < k * 0.6 && gs.every((g) => g < k), `${tag}: guessing from the board scores far less than knowing (guesses ${gs.join(', ')}: average ${Math.round(mean)}; knew ${k})`);
}

async function resultsText(page) {
  await page.waitForFunction(() => window.__exit0.state().phase === 'results', { timeout: 5000 });
  return st(page, () => ({ kick: document.getElementById('r-kick').textContent, can: [...document.querySelectorAll('#r-can li')].map((l) => l.textContent),
    miss: document.getElementById('r-miss').textContent, step: document.getElementById('r-step').textContent, next: document.getElementById('r-next').textContent, list: document.getElementById('r-list').textContent,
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
      await learn(page, tag);
      await trainEnd(page, tag);
      await learnGuess(page, tag);
      await connecting(page, tag);
      ok(!errors.length, `${tag}: page errors: ${errors.join(' | ')}`);
      console.log(`${tag}: done`);
      await page.close();
    }
  } catch (e) { console.error(e.message); fails.push(e.message); } finally { await browser.close(); }
  console.log(`${pass} checks passed, ${fails.length} failed`);
  if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
})();
