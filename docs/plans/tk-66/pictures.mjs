// The pictures of TK-66. An app is made with take.py for each theme (it reads the committed files), with no CSS of its own for the four components.
//   node docs/plans/tk-66/pictures.mjs [the commit before]      writes before-after.jpg, 390.jpg and 1440.jpg beside itself
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { bareOf, clean, openTaken } from '../../../ui/tests/taken.ts';

const HERE = fileURLToPath(new URL('./', import.meta.url)), BEFORE = process.argv[2] ?? '5a088ac3', THEMES = ['rcl', 'esc', 'portfolio', 'grv'];
const PARTS = ['row', 'breath-ring', 'handpan', 'choice', 'sheet', 'button'];
const list = bareOf('parts/row.settings.html').replace(/<dialog[\s\S]*<\/dialog>/, ''), many = bareOf('parts/choice.pictures.html').replace('<p>2 on</p>', '');
const ring = bareOf('instruments/breath-ring.level.html').replace('height: 360px', 'height: 280px').replace('aria-valuenow="0"', 'aria-valuenow="60"').replace('data-el="ring"', 'data-el="ring" style="--at: .6"'), pan = bareOf('instruments/handpan.plate.html');
const BODY = `<main>${[list, many, ring, pan].map(h => `<section>${h}</section>`).join('')}</main><script type="module">
import './lib/choice.js'; import './lib/sheet.js'; import './lib/instruments/breath-ring.js'; import { play } from './lib/instruments/handpan.js'; import { mount } from './lib/core.js';
mount(document); play(document.querySelector('[data-part="handpan"]'), '60', 1);
// a hit as a hand makes it, held at its start for the picture
const field = document.querySelector('[value="57"]'); field.click(); for (const a of document.getAnimations()) if (a.effect.pseudoElement === '::after') { a.pause(); a.currentTime = 0; } window.ready = 1;</script>`;
const CSS = 'main { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 24px; align-items: start } section { min-width: 0 }';
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), shots = {};
for (const theme of THEMES) for (const mode of ['light', 'dark']) for (const [name, width, at] of [['before', 390, BEFORE], ['390', 390, ''], ['1440', 1440, '']]) {
  if (name === 'before' && mode === 'dark') continue;
  const page = await browser.newPage({ viewport: { width, height: 400 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await openTaken(page, theme, PARTS, BODY, { mode, at, css: CSS }); await page.waitForFunction(() => window.ready);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0 && !at) { console.error(`${theme} ${mode} ${width}: ${wide} px out of the page`); process.exitCode = 1; }
  shots[`${theme} ${mode} ${name}`] = (await page.screenshot({ fullPage: true })).toString('base64'); await page.close();
}
const sheet = async (file, wide, columns, keys) => {
  const page = await browser.newPage({ viewport: { width: wide * columns, height: 400 } });
  await page.setContent(`<style>body { margin: 0; display: grid; grid-template-columns: repeat(${columns}, ${wide}px); align-items: start; background: #888; font: 14px/28px Arial } p { margin: 0; padding: 0 12px; background: #fff } img { display: block; width: 100% }</style>${keys.map(k => `<div><p>${k}</p><img src="data:image/png;base64,${shots[k]}"></div>`).join('')}`);
  await page.waitForFunction(() => [...document.images].every(i => i.complete)); await page.screenshot({ path: `${HERE}${file}`, type: 'jpeg', quality: 72, fullPage: true }); await page.close();
};
const both = name => THEMES.flatMap(t => ['light', 'dark'].map(m => `${t} ${m} ${name}`));
await sheet('before-after.jpg', 390, 4, ['rcl', 'esc'].flatMap(t => [`${t} light before`, `${t} light 390`]));
await sheet('390.jpg', 390, 4, both('390')); await sheet('1440.jpg', 960, 2, both('1440'));
await browser.close(); clean();
