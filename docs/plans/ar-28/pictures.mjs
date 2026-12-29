#!/usr/bin/env node
// The pictures of AR-28: the three components in a page of an app, as `take.py` gives them (the files of the last commit), in the four themes, light and dark.
//   node docs/plans/ar-28/pictures.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// 390.jpg, 1024.jpg, 1440.jpg: the window of that width. hard.jpg: words 40 percent longer, letters of twice the size, forced colours, dense. It stops when a word is cut or stands out of its box or of the window.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), ROOT = join(HERE, '../../..'), to = process.argv[2] ?? HERE, THEMES = ['rcl', 'esc', 'portfolio', 'grv'];
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' }, part = name => readFileSync(join(ROOT, `ui/lib/parts/${name}.html`), 'utf8');
const code = (id, label, more = '', hint = '6 digits, sent to your phone') => part('one-time-code').replaceAll('"code"', `"${id}"`).replace('Code from the message', label).replace('6 digits, sent to your phone', hint).replace(' required', ` required ${more}`);
const PAGE = `<!doctype html><html lang="en"><meta charset="utf-8"><title>AR-28</title><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="lib/look/look.css">
<style>html, body { margin: 0; background: var(--a-page); color: var(--a-ink); font: var(--a-size)/1.4 var(--a-font) } main { box-sizing: border-box; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 288px), 1fr)); gap: 24px; padding: 24px; margin-top: var(--free, 330px) } main[hidden] { display: none }</style>
${part('skip-link').split('\n')[0].replace('#orders', '#content')}
${part('menu-bar')}
<main id="content">${code('typed', 'Code from the message')}${code('short', 'Code from your app', '', '6 digits, new each minute')}${code('off', 'Code from the letter', 'value="482913" disabled')}</main>
<script type="module">import './lib/field.js'; import './lib/menu-bar.js'; import './lib/skip-link.js'; import './lib/one-time-code.js'; import { mount } from './lib/core.js'; mount(document); document.body.dataset.ready = '';</script></html>`;
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** What is cut, or stands out of the window. */
const cut = page => page.evaluate(() => [...document.querySelectorAll('button, a, label, p, [data-el="cell"]')].filter(e => e.checkVisibility() && !e.matches('[data-part="skip-link"]:not(:focus)') && !e.closest('[popover]:not(:popover-open)')).filter(e => { const r = e.getBoundingClientRect(); return r.left < -.5 || r.right > innerWidth + .5 || e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 3; }).map(e => `${e.dataset.el} "${e.textContent}", ${e.scrollWidth} by ${e.scrollHeight} px in ${e.clientWidth} by ${e.clientHeight}`));
/** One page in one state of the world; gives its three pieces: the menus, the link, the codes. */
async function shots(browser, theme, dir, { wide, mode = 'light', long = false, twice = false, forced = false, dense = false }) {
  const page = await browser.newPage({ viewport: { width: wide, height: 1400 }, deviceScaleFactor: wide > 900 ? 1 : 1.5, forcedColors: forced ? 'active' : 'none', colorScheme: mode, reducedMotion: 'reduce' }), where = `${theme}, ${wide}, ${mode}${long ? ', long' : ''}${twice ? ', twice' : ''}${forced ? ', forced' : ''}${dense ? ', dense' : ''}`;
  page.setDefaultTimeout(5000); page.on('pageerror', e => { throw e; });
  await page.route('http://ar28.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1); return r.fulfill({ contentType: TYPES[path.split('.').pop()] ?? 'text/plain', body: path === 'page.html' ? PAGE : readFileSync(join(dir, path)) }); });
  await page.goto('http://ar28.test/page.html'); await page.locator('body[data-ready]').waitFor({ state: 'attached' });
  await page.evaluate(([mode, long, twice, dense]) => {
    document.documentElement.dataset.mode = mode; if (dense) document.documentElement.dataset.size = 'dense';
    if (long) for (const e of document.querySelectorAll('button, a, label, p')) { const w = e.textContent; e.textContent = `${w}${' and more words of it'.repeat(9).slice(0, Math.ceil(w.length * .4))}`; }
    if (twice) { document.documentElement.style.setProperty('--free', '620px'); for (const [e, s] of [...document.querySelectorAll('button, a, label, p, [data-el="cell"]')].map(e => [e, parseFloat(getComputedStyle(e).fontSize)])) e.style.setProperty('font-size', `${2 * s}px`, 'important'); }
  }, [mode, long, twice, dense]);
  await page.evaluate(() => document.fonts.ready);
  // the second code is left too early, and the first one has the focus
  await page.locator('#short').focus(); await page.keyboard.type('48'); await page.locator('#typed').focus(); await page.keyboard.type('4829'); await page.waitForTimeout(80);
  const main = await page.locator('main').boundingBox(), clip = { x: 0, y: main.y, width: wide, height: main.height }, all = await cut(page), codes = await page.screenshot({ clip });
  await page.evaluate(() => document.activeElement.blur()); await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement.dataset.part) !== 'skip-link') await page.locator('[data-part="skip-link"]').focus();
  all.push(...await cut(page)); const high = Math.ceil((await page.locator('[data-part="skip-link"]').boundingBox()).height) + 12, skip = await page.screenshot({ clip: { x: 0, y: 0, width: wide, height: high } });
  await page.evaluate(() => document.activeElement.blur()); await page.locator('[popovertarget="file"]').click(); for (const key of ['ArrowDown', 'ArrowRight', 'ArrowRight']) await page.keyboard.press(key); must(await page.locator('#picture').isVisible(), `${where}: the third level is not open`); await page.waitForTimeout(60);
  all.push(...await cut(page)); const low = await page.evaluate(() => Math.max(...[...document.querySelectorAll(':popover-open')].map(m => m.getBoundingClientRect().bottom))), menus = await page.screenshot({ clip: { x: 0, y: 0, width: wide, height: Math.ceil(low) + 16 } });
  await page.close(); must(!all.length, `${where}: cut or out of its box: ${[...new Set(all)].join('; ')}`);
  return { where, pieces: [skip, menus, codes].map(png => png.toString('base64')) };
}
const dirs = {}, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
try {
  for (const theme of THEMES) { dirs[theme] = mkdtempSync(join(tmpdir(), 'ar-28-')); execFileSync('python3', [join(ROOT, 'ui/take.py'), 'one-time-code', 'skip-link', 'menu-bar', 'field', '--look', theme, '--into', join(dirs[theme], 'lib')], { stdio: 'pipe' }); }
  const sheet = async (name, columns, worlds) => {
    const cells = []; for (let i = 0; i < worlds.length; i += 4) cells.push(...await Promise.all(worlds.slice(i, i + 4).map(([theme, world]) => shots(browser, theme, dirs[theme], world))));
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 });
    await page.setContent(`<style>body { margin: 0; padding: 16px; display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 24px 16px; background: #888; font: 14px Arial } figure { margin: 0; display: grid; gap: 6px; align-content: start } img { width: 100%; display: block }</style>${cells.map(c => `<figure><figcaption>${c.where}</figcaption>${c.pieces.map(p => `<img src="data:image/png;base64,${p}">`).join('')}</figure>`).join('')}`);
    writeFileSync(join(to, `${name}.jpg`), await page.screenshot({ fullPage: true, type: 'jpeg', quality: 82 })); await page.close(); console.log(`${name}.jpg`);
  };
  const both = wide => THEMES.flatMap(t => ['light', 'dark'].map(mode => [t, { wide, mode }]));
  await sheet('390', 4, both(390)); await sheet('1024', 2, both(1024)); await sheet('1440', 2, both(1440));
  await sheet('hard', 4, [{ wide: 390, long: true }, { wide: 390, twice: true }, { wide: 390, forced: true }, { wide: 390, dense: true, mode: 'dark' }].flatMap(w => THEMES.map(t => [t, w])));
  for (const wide of [1024, 1440]) for (const world of [{ long: true }, { twice: true }, { forced: true, mode: 'dark' }]) await Promise.all(THEMES.map(t => shots(browser, t, dirs[t], { wide, ...world })));
  console.log('nothing is cut at 390, 1024 and 1440 px, with longer words, letters of twice the size and forced colours');
} finally { await browser.close(); for (const dir of Object.values(dirs)) rmSync(dir, { recursive: true, force: true }); }
