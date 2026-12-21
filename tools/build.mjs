// Builds dist/exit-0.html: the whole game in one offline file (CSS, JS, fonts and logo inlined).
// Also writes dist/exit-0-open.html, the general edition: the same game without the Red Hat logo.
// Usage: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p, enc = 'utf8') => readFileSync(join(root, p), enc);
const uri = (p, type) => `data:${type};base64,` + readFileSync(join(root, p)).toString('base64');
const safeJS = (s) => s.replace(/<\/script/gi, '<\\/script');

let css = rd('game.css').replace(/url\((fonts\/[^)]+\.woff2)\)/g, (_, f) => `url(${uri(f, 'font/woff2')})`);
let html = rd('index.html')
  .replace('<link rel="stylesheet" href="game.css">', () => `<style>\n${css}\n</style>`)
  .replace(/<script src="([\w.]+\.js)"><\/script>/g, (_, f) => `<script>\n${safeJS(rd(f))}\n</script>`)
  .replace(/src="(brand\/[\w.-]+\.svg)"/g, (_, f) => `src="${uri(f, 'image/svg+xml')}"`);
// The built file needs nothing from the network, so its Content-Security-Policy allows only what is inlined.
// (Not in index.html itself: the source version loads game.css and the scripts as separate files.)
const CSP = `default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'`;
if (!html.includes('<meta charset="utf-8">')) throw new Error('index.html: <meta charset="utf-8"> not found for the CSP');
html = html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">`);

const left = html.match(/(?:src|href)="(?!data:|#)[^"]+"|url\((?!data:|#)[^)]+\)/g);
if (left) throw new Error('external references left: ' + left.join(', '));
const urls = (html.match(/https?:\/\/[^\s"'<)]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org/'));
if (urls.length) throw new Error('unexpected URLs: ' + [...new Set(urls)].join(', '));

// General edition: drop the two logo images (title and results panels). Nothing else changes.
const logos = html.match(/<img class="rhlogo[^"]*"[^>]*>\s*/g) || [];
if (logos.length !== 2) throw new Error(`general edition: expected 2 logo images, found ${logos.length}`);
const open = logos.reduce((s, tag) => s.replace(tag, ''), html);
if (/svg\+xml|alt="Red Hat"/.test(open)) throw new Error('general edition: a Red Hat logo is still present');

mkdirSync(join(root, 'dist'), { recursive: true });
for (const [file, out] of [['dist/exit-0.html', html], ['dist/exit-0-open.html', open]]) {
  writeFileSync(join(root, file), out);
  console.log(file, (out.length / 1024).toFixed(0) + ' KB');
}
