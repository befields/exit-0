// Headless smoke test for both built editions: the game loads with no errors,
// makes no network requests, accepts real commands and scores them (Expert rush).
// Usage: node tests/smoke.cjs   (CHROME_PATH overrides /usr/bin/google-chrome)
const path = require('path');
const puppeteer = require('puppeteer-core');

const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const FILES = ['dist/exit-0.html', 'dist/exit-0-open.html'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function check(browser, file) {
  const page = await browser.newPage();
  const errors = [];
  const requests = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) requests.push(u); });
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto('file://' + path.resolve(file));
  await sleep(800);
  await page.click('#b-expert'); // the 60-second rush; tests/learning.cjs covers learn mode
  await page.waitForFunction(() => document.getElementById('big').textContent === 'GO!', { timeout: 6000 }); // after the 3-2-1 countdown
  for (const cmd of ['ls', 'pwd', 'cat', 'podman ps']) {
    await page.type('#cmd', cmd);
    await page.keyboard.press('Enter');
    await sleep(350);
  }
  const score = await page.$eval('#score', (el) => Number(el.textContent.replace(/\D/g, '')) || 0);
  await page.close();
  const fails = [];
  if (errors.length) fails.push('page errors: ' + errors.join(' | '));
  if (requests.length) fails.push('network requests: ' + requests.join(', '));
  if (!(score > 0)) fails.push('score stayed at 0 after four real commands');
  console.log(`${fails.length ? 'FAIL' : 'ok  '} ${file} (score ${score})`);
  return fails.map((f) => `${file}: ${f}`);
}

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
  const fails = [];
  try { for (const f of FILES) fails.push(...await check(browser, f)); }
  finally { await browser.close(); }
  if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
  console.log('smoke test passed');
})();
