#!/usr/bin/env node
// The pictures of AR-18.31 from answer-time.html, in rcl by day and by night: node docs/plans/ar-18/pictures-31.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something goes out of the window, when the page scrolls, when the times are not open where the title says so, when the wrong number of buttons waits, and when the buttons do not stand in the lines that they must.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
// set as a person sets it, and not with `locale` of Playwright: that one reaches the times of the page, and not the field of the browser
const launch = (lang, env) => chromium.launch({ ...exe, args: [`--lang=${lang}`], env: { ...process.env, LANGUAGE: env, LANG: `${env}.UTF-8`, LC_ALL: `${env}.UTF-8` } }), [browser, american] = await Promise.all([launch('en-GB', 'en_GB'), launch('en-US', 'en_US')]);
const must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; lines: in how many lines the buttons stand. */
async function piece({ ask = '', wide, high, lines = 1 }, mode) {
  const page = await (/us=1/.test(ask) ? american : browser).newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, locale: undefined }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}answer-time.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  await page.waitForTimeout(900);
  const is = await page.evaluate(() => { const root = document.getElementById('host').shadowRoot, all = s => [...root.querySelectorAll(s)].filter(e => e.checkVisibility()); return { twelve: all('[data-el="option"]').some(e => /PM/i.test(e.textContent)), open: all('[data-el="option"]').length > 0, waits: all('[data-waits]').length, lines: new Set(all('#answer [data-el="button"], #loose button').map(e => Math.round(e.getBoundingClientRect().top))).size, out: all('[data-el]').filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth || b.bottom > innerHeight; }).map(e => e.dataset.el), fits: document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1 }; });
  must(is.twelve === /us=1/.test(ask), `${name}: the times are in ${is.twelve ? 12 : 24} hours`); must(!is.out.length, `${name}: out of the window: ${is.out.join(', ')}`); must(is.fits, `${name}: the window is too small for all of it`); must(is.open === /open/.test(ask), `${name}: the times are ${is.open ? 'open' : 'closed'}`); must(is.waits === (/busy/.test(ask) && !/old/.test(ask) ? 2 : 0), `${name}: ${is.waits} buttons wait`); must(is.lines === lines, `${name}: the buttons stand in ${is.lines} lines, not ${lines}`);
  const png = await page.screenshot(); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what, whole: one under the other]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what, whole]) => `<section class="${whole ? 'whole' : ''}"><p>${words}</p><div>${(await Promise.all(['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px; } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; } .whole div { grid-template-columns: 1fr; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 86 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, lines = 1) => ({ wide, high, ask, lines });
await Promise.all([
  sheet('phone-31', 800, [['Before, at 390 px: three loose buttons, and the time of the browser', at(390, 500, 'old=1')], ['After: one answer in one block, as wide as the field', at(390, 500, '')], ['The times that are free. The taken ones are struck out', at(390, 600, 'open=1')], ['Before: Decline is on its way, and Approve can still be pressed', at(390, 500, 'old=1&busy=1')], ['After: while one works the others wait', at(390, 500, 'busy=1')], ['A taken time that somebody typed', at(390, 500, 'wrong=1')], ['It is approved', at(390, 500, 'said=1')], ['At 320 px there is no room for one line, so all go under each other', at(320, 600, '', 3)], ['In a browser that is set to 12 hours', at(390, 600, 'open=1&us=1')], ['With the colour taken out', at(390, 600, 'open=1&grey=1')]]),
  sheet('desktop-31', 1500, [['Before, at 1440 px', at(1440, 560, 'old=1'), true], ['After, at 1440 px, with the times open', at(1440, 640, 'open=1'), true], ['At 1440 px, dense, while Decline is on its way', at(1440, 480, 'size=dense&busy=1'), true], ['At 1024 px, for a finger', at(1024, 640, 'open=1')], ['At 1024 px, dense', at(1024, 520, 'size=dense&open=1')], ['At 1024 px, a taken time that somebody typed', at(1024, 520, 'wrong=1')], ['At 1024 px, from right to left', at(1024, 640, 'dir=rtl&open=1')]]),
]);
await Promise.all([browser.close(), american.close()]);
