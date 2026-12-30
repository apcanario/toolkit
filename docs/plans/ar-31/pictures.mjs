#!/usr/bin/env node
// The pictures of AR-31: code blocks in a page of an app, as `take.py` gives them (the files of the last commit), in the four themes, light and dark.
//   node docs/plans/ar-31/pictures.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// 390.jpg, 1024.jpg, 1440.jpg: the window of that width. hard.jpg: forced colours, letters of twice the size, dense. It stops when the page is wider than the window, or a kind of word is under 4.5:1 on its ground.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), ROOT = join(HERE, '../../..'), to = process.argv[2] ?? HERE, THEMES = ['rcl', 'esc', 'portfolio', 'grv'];
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const block = (language, name, text, more = '') => `<div data-part="copy" data-el="copy"><figure data-part="code-block" data-el="code-block" data-language="${language}"${more}><figcaption data-el="name">${name}</figcaption><pre data-el="box" tabindex="0" role="group" aria-label="Code, ${name}"><span data-el="numbers" aria-hidden="true"></span><code data-el="text">${esc(text)}</code></pre></figure><button type="button" data-el="button">Copy code</button><span data-el="said" role="status"></span></div>`;
const BLOCKS = [
  block('js', 'greet.js', `// one greeting for each name\nexport function greet(names) {\n  return names.map(name => \`Hello, \${name}\`);\n}\nconst most = 100;\ngreet(['Pedro']).length; // 1, also when the line goes on far past the edge of the box\n`, ' data-numbers'),
  block('html', 'page.html', `<!doctype html>\n<!-- the first link -->\n<a data-part="skip-link" href="#orders">\n  To the content\n</a>\n`),
  block('css', 'card.css', `/* one edge that is not plain */\n@media (min-width: 40em) {\n  .card:hover { color: #161616; margin: 0 1.5rem !important; }\n}\n`),
  block('json', 'package.json', `{\n  "name": "toolkit",\n  "private": true,\n  "engines": 22\n}\n`),
  block('sh', 'Command', `# once, after a copy of the project\nnpm install\nfor f in *.json; do echo "$f"; done\n`),
  block('cobol', 'Another language', `MOVE 1 TO COUNT.\nif "this" stays plain\n`),
];
const PAGE = `<!doctype html><html lang="en"><meta charset="utf-8"><title>AR-31</title><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="lib/look/look.css">
<style>html, body { margin: 0; background: var(--a-page); color: var(--a-ink); font: var(--a-size)/1.4 var(--a-font) } main { box-sizing: border-box; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 24px; padding: 24px }</style>
<main>${BLOCKS.join('\n')}</main>
<script type="module">import './lib/code-block.js'; import './lib/copy.js'; import { mount } from './lib/core.js'; mount(document); document.body.dataset.ready = '';</script></html>`;
const must = (ok, says) => { if (!ok) throw new Error(says); };

/** Of each block the ink of each kind on the ground of its box, as a ratio. */
const ratios = page => page.evaluate(() => {
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (...layers) => { pen.clearRect(0, 0, 1, 1); for (const c of ['#fff', ...layers]) { pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); } return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const out = [];
  for (const part of document.querySelectorAll('[data-part="code-block"]')) {
    const ground = getComputedStyle(part).backgroundColor, page = getComputedStyle(document.body).backgroundColor, under = rgb(page, ground);
    for (const kind of ['ink', 'comment', 'string', 'number', 'keyword', 'name']) {
      const probe = part.appendChild(document.createElement('i')); probe.style.color = `var(--a-source-${kind})`;
      const [a, b] = [light(rgb(getComputedStyle(probe).color)), light(under)].sort((x, y) => y - x); probe.remove();
      out.push({ kind, ratio: (a + .05) / (b + .05) });
    }
  }
  return out;
});

async function shot(browser, theme, dir, { wide, mode = 'light', twice = false, forced = false, dense = false }) {
  const page = await browser.newPage({ viewport: { width: wide, height: 900 }, deviceScaleFactor: 1, forcedColors: forced ? 'active' : 'none', colorScheme: mode, reducedMotion: 'reduce' }), where = `${theme}, ${wide}, ${mode}${twice ? ', twice' : ''}${forced ? ', forced' : ''}${dense ? ', dense' : ''}`;
  page.setDefaultTimeout(5000); page.on('pageerror', e => { throw e; });
  await page.route('http://ar31.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1); return r.fulfill({ contentType: TYPES[path.split('.').pop()] ?? 'text/plain', body: path === 'page.html' ? PAGE : readFileSync(join(dir, path)) }); });
  await page.goto('http://ar31.test/page.html'); await page.locator('body[data-ready]').waitFor({ state: 'attached' });
  await page.evaluate(([mode, twice, dense]) => {
    document.documentElement.dataset.mode = mode; if (dense) document.documentElement.dataset.size = 'dense';
    if (twice) for (const [e, s] of [...document.querySelectorAll('pre, figcaption, button')].map(e => [e, parseFloat(getComputedStyle(e).fontSize)])) e.style.setProperty('font-size', `${2 * s}px`, 'important');
  }, [mode, twice, dense]);
  await page.evaluate(() => document.fonts.ready);
  const [width, marked] = await page.evaluate(() => [document.documentElement.scrollWidth, [...CSS.highlights.values()].reduce((n, h) => n + h.size, 0)]);
  must(width <= wide, `${where}: the page is ${width} px wide`); must(marked > 30, `${where}: ${marked} words are marked`);
  if (!forced) for (const { kind, ratio } of await ratios(page)) must(ratio >= 4.5, `${where}: ${kind} has ${ratio.toFixed(2)}:1`);
  const png = await page.screenshot({ fullPage: true });
  await page.close();
  return { where, png: png.toString('base64') };
}

const dirs = {}, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
try {
  for (const theme of THEMES) { dirs[theme] = mkdtempSync(join(tmpdir(), 'ar-31-')); execFileSync('python3', [join(ROOT, 'ui/take.py'), 'code-block', 'copy', '--look', theme, '--into', join(dirs[theme], 'lib')], { stdio: 'pipe' }); }
  const sheet = async (name, columns, worlds) => {
    const cells = []; for (const [theme, world] of worlds) cells.push(await shot(browser, theme, dirs[theme], world));
    const page = await browser.newPage({ viewport: { width: name === "hard" ? 1200 : 1600, height: 900 }, deviceScaleFactor: 1 });
    await page.setContent(`<style>body { margin: 0; padding: 16px; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 24px 16px; background: #888; font: 14px Arial } figure { margin: 0; display: grid; gap: 6px; align-content: start } img { width: 100%; display: block }</style>${cells.map(c => `<figure><figcaption>${c.where}</figcaption><img src="data:image/png;base64,${c.png}"></figure>`).join('')}`);
    writeFileSync(join(to, `${name}.jpg`), await page.screenshot({ fullPage: true, type: "jpeg", quality: 65 })); await page.close(); console.log(`${name}.jpg`);
  };
  const both = wide => ['light', 'dark'].flatMap(mode => THEMES.map(t => [t, { wide, mode }]));
  await sheet('390', 4, both(390)); await sheet('1024', 4, both(1024)); await sheet('1440', 4, both(1440));
  await sheet('hard', 4, [{ wide: 390, twice: true }, { wide: 390, forced: true }, { wide: 390, forced: true, mode: 'dark' }, { wide: 390, dense: true, mode: 'dark' }].flatMap(w => THEMES.map(t => [t, w])));
  console.log('the page is never wider than the window, and each kind of word has 4.5:1 or more in light and dark');
} finally { await browser.close(); for (const dir of Object.values(dirs)) rmSync(dir, { recursive: true, force: true }); }
