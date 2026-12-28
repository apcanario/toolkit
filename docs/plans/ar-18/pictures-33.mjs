#!/usr/bin/env node
// The pictures of AR-18.33 from find-round.html, in rcl by day and by night: node docs/plans/ar-18/pictures-33.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// The script stops when something goes out of the window, when what the title says is open is not open, when the wrong command is marked, and when the box of the tour lies over its thing.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
/** ask: the address; high: the window; marked: the command that Enter runs. */
async function piece({ ask = '', wide, high, marked = '' }, mode) {
  const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: wide > 900 ? 1.5 : 2, ...wide < 500 ? { hasTouch: true, isMobile: true } : {} }), name = `${ask}, ${wide} px, ${mode}`;
  page.on('pageerror', e => { throw e; });
  await page.goto(`file://${HERE}find-round.html?mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`); await page.evaluate(() => document.fonts.ready); await page.waitForSelector('#host[data-ready]', { state: 'attached' });
  await page.waitForTimeout(900);
  const is = await page.evaluate(() => {
    const root = document.getElementById('host').shadowRoot, box = root.querySelector('dialog[open]'), b = box?.getBoundingClientRect(), n = name => parseFloat(box?.style.getPropertyValue(`--tour-${name}`)), step = box?.querySelector('[data-el="step"]:not([hidden])');
    return { open: box?.id ?? '', marked: box?.querySelector('[data-now] [data-el="word"]')?.textContent ?? '', step: step ? [...box.querySelectorAll('[data-el="step"]')].indexOf(step) + 1 : 0, in: !b || b.left >= 8 && b.top >= 8 && b.right <= innerWidth - 8 && b.bottom <= innerHeight - 8, over: !!step && b.left < n('x') + n('w') && b.right > n('x') && b.top < n('y') + n('h') && b.bottom > n('y'), fits: document.documentElement.scrollWidth <= innerWidth };
  });
  must(is.open === (/find/.test(ask) ? 'commands' : /round/.test(ask) ? 'round' : ''), `${name}: "${is.open}" is open`); must(is.marked === marked, `${name}: "${is.marked}" is marked`); must(String(is.step || '') === (/round=(\d)/.exec(ask)?.[1] ?? ''), `${name}: it is at step ${is.step}`); must(is.in, `${name}: the box goes out of the window`); must(!is.over, `${name}: the box lies over its thing`); must(is.fits, `${name}: the page is wider than the window`);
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
const at = (wide, high, ask, marked) => ({ wide, high, ask, marked });
await sheet('phone-33', 800, [['Before, at 390 px: one must know where each thing is', at(390, 700, 'old=1')], ['After: a button finds everything, and another shows a new person round', at(390, 700, '')], ['Find: what was used last is on top. The full line is the one that Go on the keyboard runs', at(390, 700, 'find=1', 'New invoice')], ['Three letters', at(390, 420, 'find=1&type=new', 'New order')], ['Another word for it: "bill" finds the invoice', at(390, 420, 'find=1&type=bill', 'New invoice')], ['Nothing has these letters', at(390, 420, 'find=1&type=xyz')], ['The tour: the first thing', at(390, 700, 'round=1')], ['The second one', at(390, 700, 'round=2')], ['The last one', at(390, 700, 'round=3')], ['At 320 px', at(320, 640, 'round=2')], ['With the colour taken out', at(390, 700, 'find=1&grey=1', 'New invoice')]]);
await sheet('desktop-33', 1500, [['Before, at 1440 px', at(1440, 640, 'old=1'), true], ['After, at 1440 px: Ctrl K, dense', at(1440, 700, 'size=dense&find=1', 'New invoice'), true], ['At 1440 px: the tour, dense', at(1440, 640, 'size=dense&round=1'), true], ['At 1024 px, for a finger', at(1024, 700, 'find=1&type=new', 'New order')], ['At 1024 px, the last step', at(1024, 700, 'round=3')], ['At 1024 px, from right to left', at(1024, 700, 'dir=rtl&round=2')], ['At 1024 px, from right to left', at(1024, 700, 'dir=rtl&find=1', 'New invoice')]]);
await browser.close();
