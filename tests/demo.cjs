// Attract demo tests for both built editions:
//  1. every line the demo player types is a real command in its common form, and every Express answer fits its clue
//  2. ?demo=1 shows real gameplay within a few seconds, with the DEMO label; &label=0 hides the label
//  3. a key press or a click ends the demo at once and returns to the title, and starts nothing else
//  4. a full demo run ends on the title by itself, ?demo=1 loops, and storage is unchanged afterwards
//  5. idle on the title for 20 s starts the demo; with reduced motion or Pause motion it does not
// Usage: node tests/demo.cjs   (CHROME_PATH overrides /usr/bin/google-chrome)
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const FILES = ['dist/exit-0.html', 'dist/exit-0-open.html'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0; const fails = [];
const ok = (cond, msg) => { if (cond) pass++; else fails.push(msg); };

// each page gets its own browser, so it is always the visible tab (a hidden tab pauses the demo on purpose)
async function open(file, query, opts = {}) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--autoplay-policy=user-gesture-required'] });
  const page = await browser.newPage();
  const close = page.close.bind(page); page.close = async () => { await close(); await browser.close(); };
  page.errs = []; page.reqs = [];
  page.on('pageerror', (e) => page.errs.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') page.errs.push(m.text()); });
  page.on('request', (r) => { const u = r.url(); if (!/^(file|data|blob):/.test(u)) page.reqs.push(u); });
  await page.setViewport({ width: 1280, height: 720 });
  if (opts.reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  if (opts.motionOff) await page.evaluateOnNewDocument(() => localStorage.setItem('exit0.motion', 'off'));
  await page.goto('file://' + path.resolve(file) + (query || ''));
  return page;
}
const st = (page) => page.evaluate(() => { const S = window.__exit0.state(); return { phase: S.phase, demo: !!S.demo, on: window.__exit0.demo.on(), cars: S.list.length, score: S.score, title: !document.getElementById('ov-title').classList.contains('hidden'), tag: !document.getElementById('demotag').classList.contains('hidden'), hushed: window.ExitAudio.hushed }; });
const storage = (page) => page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));

async function edition(file, full) {
  const tag = path.basename(file);
  // 1. the script
  {
    const page = await open(file, '');
    const bad = await page.evaluate(() => window.__exit0.demo.check());
    ok(bad.length === 0, `${tag}: demo script: ${bad.join(' | ')}`);
    await page.close();
  }
  // 2-4. ?demo=1
  {
    const page = await open(file, '?demo=1');
    const before = await storage(page);
    let s = await st(page);
    ok(s.phase === 'title' && !s.on, `${tag}: ?demo=1 opens on the title first (phase ${s.phase})`);
    await page.waitForFunction(() => window.__exit0.demo.on(), { timeout: 5000 }).catch(() => {});
    s = await st(page);
    ok(s.on && s.demo, `${tag}: ?demo=1 starts the demo within 5 s`);
    ok(s.tag, `${tag}: the DEMO label shows`);
    ok(s.hushed, `${tag}: the demo is silent`);
    const label = await page.$eval('#demotag', (el) => el.innerText);
    ok(/DEMO/.test(label) && /press any key/.test(label), `${tag}: label text "${label}"`);
    await page.waitForFunction(() => window.__exit0.state().list.length >= 2, { timeout: 15000 }).catch(() => {});
    s = await st(page);
    ok(s.phase === 'play' && s.cars >= 2 && s.score > 0, `${tag}: real gameplay within a few seconds (phase ${s.phase}, ${s.cars} carriages, score ${s.score})`);
    if (full) {
      // the whole run: it plays 30-45 s, never misses an Express, then returns to the title and loops
      const t0 = Date.now();
      await page.waitForFunction(() => !window.__exit0.demo.on(), { timeout: 50000, polling: 200 }).catch(() => {});
      const ran = (Date.now() - t0) / 1000 + 6;
      s = await st(page);
      ok(s.phase === 'title' && s.title && !s.tag, `${tag}: a full demo run ends on the title (phase ${s.phase})`);
      ok(ran >= 30 && ran <= 48, `${tag}: the demo runs 30 to 45 s (about ${ran.toFixed(0)} s)`);
      ok(await storage(page) === before, `${tag}: storage unchanged after a full demo run`);
      await page.waitForFunction(() => window.__exit0.demo.on(), { timeout: 4000 }).catch(() => {});
      ok((await st(page)).on, `${tag}: ?demo=1 loops: the demo starts again after the title`);
      await page.waitForFunction(() => window.__exit0.state().list.length >= 1, { timeout: 12000 }).catch(() => {});
    }
    const missed = await page.evaluate(() => window.__exit0.state().missed.length);
    ok(missed === 0, `${tag}: the demo player misses no Express clue (${missed} missed)`);
    await page.keyboard.press('Enter'); // Enter would start learning on the title: it must only end the demo
    await sleep(150);
    s = await st(page);
    ok(!s.on && s.phase === 'title' && s.title && !s.tag, `${tag}: a key press returns to the title at once (phase ${s.phase})`);
    ok(!s.hushed, `${tag}: sound settings are back after the demo`);
    await sleep(2600);
    s = await st(page);
    ok(s.phase === 'title' && !s.on, `${tag}: after a player's key the title stays (no game started, no new demo; phase ${s.phase})`);
    ok(await storage(page) === before, `${tag}: storage unchanged after the demo`);
    ok(page.errs.length === 0, `${tag}: page errors: ${page.errs.join(' | ')}`);
    ok(page.reqs.length === 0, `${tag}: network requests: ${page.reqs.join(', ')}`);
    await page.close();
  }
  // a click on the Start button during the demo only ends the demo
  {
    const page = await open(file, '?demo=1&label=0');
    await page.waitForFunction(() => window.__exit0.demo.on(), { timeout: 5000 }).catch(() => {});
    let s = await st(page);
    ok(s.on && !s.tag, `${tag}: &label=0 hides the label (demo ${s.on}, label ${s.tag})`);
    await sleep(1500);
    await page.mouse.click(640, 360);
    await sleep(400);
    s = await st(page);
    ok(!s.on && s.phase === 'title' && s.title, `${tag}: a click returns to the title and starts nothing (phase ${s.phase})`);
    await page.close();
  }
}

// 5. the idle timer, in parallel pages (each waits 22 s)
async function idle(file) {
  const tag = path.basename(file);
  const [plain, reduced, still] = await Promise.all([open(file, ''), open(file, '', { reduced: true }), open(file, '', { motionOff: true })]);
  const before = await storage(plain);
  await sleep(17000);
  ok(!(await st(plain)).on, `${tag}: no demo before 20 s idle`);
  await sleep(5000);
  const s = await st(plain);
  ok(s.on && s.demo, `${tag}: 20 s idle on the title starts the demo`);
  ok(!(await st(reduced)).on, `${tag}: with prefers-reduced-motion the idle demo does not start`);
  ok(!(await st(still)).on, `${tag}: with Pause motion the idle demo does not start`);
  await plain.keyboard.press('Space');
  await sleep(150);
  ok((await st(plain)).phase === 'title', `${tag}: a key after the idle demo returns to the title`);
  ok(await storage(plain) === before, `${tag}: storage unchanged after the idle demo`);
  // ?demo=1 still works with reduced motion
  const forced = await open(file, '?demo=1', { reduced: true });
  await forced.waitForFunction(() => window.__exit0.demo.on(), { timeout: 5000 }).catch(() => {});
  ok((await st(forced)).on, `${tag}: ?demo=1 still starts the demo with reduced motion`);
  for (const p of [plain, reduced, still, forced]) await p.close();
}

(async () => {
  await Promise.all([edition(FILES[0], true), edition(FILES[1], false), idle(FILES[0])]);
  console.log(`demo tests: ${pass} passed, ${fails.length} failed`);
  if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
})();
