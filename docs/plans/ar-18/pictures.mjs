#!/usr/bin/env node
// The pictures of AR-18.1 from desk.html, in rcl by day and by night: node docs/plans/ar-18/pictures.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const quiet = page => page.waitForTimeout(700); // the box fades in for 240 ms, and a tooltip waits half a second
const DO = {
  box: async page => { await page.locator('#info').click(); await quiet(page); },
  tooltip: async page => { await page.locator('#tip').hover(); await page.waitForTimeout(900); },
  menu: async (page, dir) => { await page.locator('#act').click(); await page.keyboard.press('s'); await page.keyboard.press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'); await quiet(page); },
};
/** Some pages beside each other, as one picture. */
async function beside(name, shots, wide) {
  const page = await browser.newPage({ viewport: { width: wide, height: 100 } });
  await page.setContent(`<!doctype html><body style="margin:0;padding:16px;display:flex;gap:16px;align-items:start;width:max-content;background:#777">${shots.map(s => `<img style="width:${s.w}px;display:block" src="data:image/png;base64,${s.png.toString('base64')}">`).join('')}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 82 });
  await page.close();
}
const shot = async (w, h, size, mode, what, dir = 'ltr') => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
  await page.goto(`file://${HERE}desk.html?size=${size}&mode=${mode}&dir=${dir}`); await page.evaluate(() => document.fonts.ready);
  await DO[what]?.(page, dir);
  const png = await page.screenshot(); await page.close();
  return { png, w };
};
const all = (list) => Promise.all(list.map(a => shot(...a)));
await beside('sizes-390', await all(['light', 'dark'].flatMap(mode => ['finger', 'dense'].map(size => [390, 800, size, mode]))), 1700);
for (const mode of ['light', 'dark']) await beside(`sizes-1280-${mode}`, await all(['finger', 'dense'].map(size => [1280, 800, size, mode])), 2620);
for (const what of ['box', 'tooltip', 'menu']) {
  await beside(`${what}-390`, await all(['light', 'dark'].map(mode => [390, 560, 'finger', mode, what])), 860);
  await beside(`${what}-1280`, await all(['light', 'dark'].map(mode => [1280, 520, 'dense', mode, what])), 2620);
}
await beside('menu-rtl', await all([[390, 560, 'finger', 'light', 'menu', 'rtl'], [800, 520, 'dense', 'light', 'menu', 'rtl']]), 1300);

/** All on one picture for a phone, 800 px wide: each piece is cut out and stands larger than on its page. */
const piece = async (size, mode, what, w, clip) => {
  const page = await browser.newPage({ viewport: { width: w, height: 800 }, deviceScaleFactor: 2 });
  await page.goto(`file://${HERE}desk.html?size=${size}&mode=${mode}`); await page.evaluate(() => document.fonts.ready);
  await DO[what]?.(page);
  const png = await page.screenshot({ clip }); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
};
const MODES = ['light', 'dark'], top = { x: 0, y: 0, width: 320, height: 400 }, cut = height => ({ x: 10, y: 70, width: 270, height });
const rows = [
  ['A page for a finger, and a dense one', MODES.flatMap(mode => ['finger', 'dense'].map(size => [size, mode, '', 320, top]))],
  ['The hanging box', MODES.map(mode => ['finger', mode, 'box', 390, { ...cut(240), x: 70, width: 320 }])],
  ['The tooltip', MODES.map(mode => ['finger', mode, 'tooltip', 390, { ...cut(110), x: 116 }])],
  ['The menu, with its second level open', MODES.map(mode => ['finger', mode, 'menu', 390, cut(310)])],
];
const sheet = await browser.newPage({ viewport: { width: 800, height: 100 } });
await sheet.setContent(`<!doctype html><style>body { margin: 0; padding: 14px; background: #777; font: 600 27px/1 sans-serif; color: #fff; } p { margin: 18px 0 10px; } p:first-child { margin-top: 4px; } div { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } img { display: block; width: 100%; }</style>${(await Promise.all(rows.map(async ([words, list]) => `<p>${words}</p><div>${(await Promise.all(list.map(a => piece(...a)))).join('')}</div>`))).join('')}`);
await sheet.screenshot({ fullPage: true, path: `${to}/phone.jpg`, type: 'jpeg', quality: 86 });
await browser.close();
