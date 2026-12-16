// Builds dist/exit-0.html: the whole game in one offline file (CSS, JS, fonts and logo inlined).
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

const left = html.match(/(?:src|href)="(?!data:|#)[^"]+"|url\((?!data:|#)[^)]+\)/g);
if (left) throw new Error('external references left: ' + left.join(', '));
const urls = (html.match(/https?:\/\/[^\s"'<)]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org/'));
if (urls.length) throw new Error('unexpected URLs: ' + [...new Set(urls)].join(', '));

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/exit-0.html'), html);
console.log('dist/exit-0.html', (html.length / 1024).toFixed(0) + ' KB');
