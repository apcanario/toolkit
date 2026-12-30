#!/usr/bin/env node
// The pictures of AR-33: the two components in a page of an app, as `take.py` gives them (the files of the last commit), in the four themes, light and dark.
//   node docs/plans/ar-33/pictures.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// 390.jpg, 1440.jpg: the window of that width. hard.jpg: words 40 percent longer, letters of twice the size, forced colours, dense. It stops when a word is cut or stands out of its box or of the window, and it looks at 1024 px too.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), ROOT = join(HERE, '../../..'), to = process.argv[2] ?? HERE, THEMES = ['rcl', 'esc', 'portfolio', 'grv'];
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' }, part = name => readFileSync(join(ROOT, `ui/lib/parts/${name}.html`), 'utf8');
const PAGE = `<!doctype html><html lang="en"><meta charset="utf-8"><title>AR-33</title><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="lib/look/look.css">
<style>html, body { margin: 0; background: var(--a-page); color: var(--a-ink); font: var(--a-size)/1.4 var(--a-font) } main { box-sizing: border-box; display: grid; gap: 16px; max-width: 640px; margin: 0 auto; padding: 16px } [data-part="message-list"] { --message-list-high: none }</style>
<main>${part('message-list')}${part('message-field')}</main>
<script type="module">import './lib/message-list.js'; import './lib/message-field.js'; import { mount } from './lib/core.js'; mount(document); document.body.dataset.ready = '';</script></html>`;
const WORDS = '[data-el="by"], time, [data-el="words"], [data-el="state"] > *, label, [data-el="hint"], button, textarea';
/** What is cut, or stands out of the window. */
const cut = page => page.evaluate(words => [...document.querySelectorAll(words)].filter(e => e.checkVisibility()).filter(e => { const r = e.getBoundingClientRect(); return r.left < -.5 || r.right > innerWidth + .5 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth || e.scrollHeight > e.clientHeight + 3 && e.clientHeight; }).map(e => `${e.dataset.el ?? e.localName} "${e.textContent}", ${e.scrollWidth} by ${e.scrollHeight} px in ${e.clientWidth} by ${e.clientHeight}`), WORDS);
async function shot(browser, theme, dir, { wide, mode = 'light', long = false, twice = false, forced = false, dense = false }) {
  const page = await browser.newPage({ viewport: { width: wide, height: 900 }, deviceScaleFactor: wide > 900 ? 1 : 1.5, forcedColors: forced ? 'active' : 'none', colorScheme: mode, reducedMotion: 'reduce' }), where = `${theme}, ${wide}, ${mode}${long ? ', long' : ''}${twice ? ', twice' : ''}${forced ? ', forced' : ''}${dense ? ', dense' : ''}`;
  page.setDefaultTimeout(5000); page.on('pageerror', e => { throw e; });
  await page.route('http://ar33.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1); return r.fulfill({ contentType: TYPES[path.split('.').pop()] ?? 'text/plain', body: path === 'page.html' ? PAGE : readFileSync(join(dir, path)) }); });
  await page.goto('http://ar33.test/page.html'); await page.locator('body[data-ready]').waitFor({ state: 'attached' });
  await page.evaluate(([mode, long, twice, dense, words]) => {
    document.documentElement.dataset.mode = mode; if (dense) document.documentElement.dataset.size = 'dense';
    if (long) for (const e of document.querySelectorAll(words)) { const w = e.textContent; if (w.trim() && !e.children.length) e.textContent = `${w}${' and more words of it'.repeat(9).slice(0, Math.ceil(w.length * .4))}`; }
    if (twice) for (const [e, s] of [...document.querySelectorAll(words)].map(e => [e, parseFloat(getComputedStyle(e).fontSize)])) e.style.setProperty('font-size', `${2 * s}px`, 'important');
  }, [mode, long, twice, dense, WORDS]);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('textarea').fill('Then the front door it is.\nI will be there.');
  await page.locator('textarea').focus();
  const all = await cut(page), png = await page.screenshot({ fullPage: true });
  await page.close();
  return { where, png: png.toString('base64'), all };
}
const dirs = {}, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), faults = [];
try {
  for (const theme of THEMES) { dirs[theme] = mkdtempSync(join(tmpdir(), 'ar-33-')); execFileSync('python3', [join(ROOT, 'ui/take.py'), 'message-list', 'message-field', '--look', theme, '--into', join(dirs[theme], 'lib')], { stdio: 'pipe' }); }
  const sheet = async (name, columns, worlds) => {
    const cells = []; for (let i = 0; i < worlds.length; i += 4) cells.push(...await Promise.all(worlds.slice(i, i + 4).map(([theme, world]) => shot(browser, theme, dirs[theme], world))));
    for (const c of cells) if (c.all.length) faults.push(`${c.where}: ${[...new Set(c.all)].join('; ')}`);
    if (!name) return;
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.25 });
    await page.setContent(`<style>body { margin: 0; padding: 16px; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 24px 16px; background: #888; font: 14px Arial } figure { margin: 0; display: grid; gap: 6px; align-content: start } img { width: 100%; display: block }</style>${cells.map(c => `<figure><figcaption>${c.where}</figcaption><img src="data:image/png;base64,${c.png}"></figure>`).join('')}`);
    writeFileSync(join(to, `${name}.jpg`), await page.screenshot({ fullPage: true, type: 'jpeg', quality: 82 })); await page.close(); console.log(`${name}.jpg`);
  };
  const both = wide => ['light', 'dark'].flatMap(mode => THEMES.map(t => [t, { wide, mode }]));
  await sheet('390', 4, both(390)); await sheet('1440', 2, both(1440)); await sheet(null, 4, both(1024));
  await sheet('hard', 4, [{ wide: 390, long: true }, { wide: 390, twice: true }, { wide: 390, forced: true }, { wide: 390, dense: true, mode: 'dark' }].flatMap(w => THEMES.map(t => [t, w])));
  await sheet(null, 4, [{ long: true }, { twice: true }, { forced: true, mode: 'dark' }].flatMap(w => [1024, 1440].flatMap(wide => THEMES.map(t => [t, { wide, ...w }]))));
  console.log(faults.length ? `cut or out of its box:\n${faults.join('\n')}` : 'nothing is cut at 390, 1024 and 1440 px, with longer words, letters of twice the size and forced colours');
  process.exitCode = faults.length ? 1 : 0;
} finally { await browser.close(); for (const dir of Object.values(dirs)) rmSync(dir, { recursive: true, force: true }); }
