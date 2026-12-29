#!/usr/bin/env node
// The pictures of AR-23.5 from pages-sign.html, in rcl by day and by night, and of each other theme: node docs/plans/ar-23/pictures-5.mjs [<folder>]     VERIFY_CHROMIUM: another Chromium
// First it measures, in the four themes at 320, 390, 1024 and 1440 px, with the words as they are and 40 % longer, with both ways to sign: it stops when the page is wider than the window, when words are cut, go over their box or lie on each other, when they are smaller than 14 px, and when a target is too small.
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), to = process.argv[2] ?? HERE, exe = process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {};
const browser = await chromium.launch(exe), must = (ok, says) => { if (!ok) throw new Error(says); };
const opened = async (ask, wide, high, scale = 1) => { const page = await browser.newPage({ viewport: { width: wide, height: high }, deviceScaleFactor: scale }); page.setDefaultTimeout(8000); page.on('pageerror', e => { throw e; }); await page.goto(`file://${HERE}pages-sign.html?${ask}`); await page.waitForSelector('#host[data-ready]', { state: 'attached' }); await page.evaluate(() => document.fonts.ready); return page; };
/** What a person does before the picture. */
const ACTS = {
  async draw(page) { const r = await page.locator('[data-el="paper"]').evaluate(e => { e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }), at = t => [r.x + r.w * (.14 + .66 * t), r.y + r.h * (.52 - .26 * Math.sin(t * 19) * (1 - t * .7) - .1 * Math.sin(t * 7))]; await page.mouse.move(...at(0)); await page.mouse.down(); for (let i = 1; i <= 90; i++) await page.mouse.move(...at(i / 90)); await page.mouse.up(); },
  async type(page) { await page.locator('[data-el="way"][value="type"]').check({ force: true }); await page.locator('[data-el="input"]').fill('Ana Reis'); await page.evaluate(() => document.getElementById('host').shadowRoot.activeElement.blur()); },
  async tick(page) { for (const n of [4, 6]) await page.locator('[data-el="tick"]').nth(n).check({ force: true }); },
  async turn(page) { await page.locator('[data-el="right"]').click(); },
  async drag(page) { await page.evaluate(() => scrollTo(0, 0)); const a = await page.locator('[data-el="page"]').nth(4).boundingBox(), b = await page.locator('[data-el="page"]').nth(1).boundingBox(); await page.mouse.move(a.x + 40, a.y + 50); await page.mouse.down(); await page.mouse.move(a.x + 50, a.y + 60, { steps: 3 }); await page.mouse.move(b.x + 28, b.y + 78, { steps: 6 }); },
};
/** The faults of a page, in words. */
const faults = (page, least) => page.evaluate(least => {
  const root = document.getElementById('host').shadowRoot, out = [], seen = e => e.checkVisibility({ visibilityProperty: true }), parts = [...root.querySelectorAll('[data-part="page-strip"], [data-part="signature"]')];
  if (document.documentElement.scrollWidth > innerWidth) out.push(`the page is ${document.documentElement.scrollWidth} px wide`);
  const lines = [];
  for (const part of parts) {
    const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT), p = part.getBoundingClientRect();
    while (walk.nextNode()) {
      const node = walk.currentNode, el = node.parentElement;
      if (!node.data.trim() || !seen(el) || el.closest('svg, [data-el="told"]')) continue;
      const range = document.createRange(); range.selectNodeContents(node); const r = range.getBoundingClientRect(), b = el.getBoundingClientRect();
      if (r.left < p.left - 1 || r.right > p.right + 1) out.push(`"${node.data}" goes out of its component`);
      if (r.width > b.width + 1 || r.height > b.height + 8) out.push(`"${node.data}" goes over its box`);
      if (parseFloat(getComputedStyle(el).fontSize) < 14) out.push(`"${node.data}" is smaller than 14 px`);
      lines.push([node.data, r]);
    }
    for (const el of part.querySelectorAll('button, input')) { if (!seen(el)) continue; const r = el.getBoundingClientRect(); if (r.width < least || r.height < least) out.push(`${el.dataset.el} is ${r.width} by ${r.height} px`); }
  }
  lines.forEach(([a, r], i) => { for (const [b, s] of lines.slice(i + 1)) if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 3) out.push(`"${a}" lies on "${b}"`); });
  return out;
}, least);
const LOOKS = ['rcl', 'esc', 'portfolio', 'grv'], jobs = LOOKS.flatMap(look => [320, 390, 1024, 1440].flatMap(wide => ['', '&long=1'].map(long => ({ look, wide, long }))));
await Promise.all(Array.from({ length: 4 }, async () => { for (let job = jobs.shift(); job; job = jobs.shift()) { const { look, wide, long } = job, dense = wide === 1440, page = await opened(`look=${look}&mode=light&size=${dense ? 'dense' : 'finger'}${long}`, wide, 900); for (const act of [null, 'type']) { if (act) await ACTS[act](page); await page.evaluate(() => scrollTo(0, 0)); const found = await faults(page, dense ? 24 : 44); must(!found.length, `${look}, ${wide} px${long}: ${found.join('; ')}`); } await page.close(); } }));
console.log('32 pages with both ways to sign: no words are cut, over their box or on each other');

async function piece({ ask = '', wide, high, act = [], clip }, mode) {
  const page = await opened(`mode=${mode}&${/size/.test(ask) ? '' : 'size=finger&'}${ask}`, wide, high, wide > 900 ? 1.5 : 2);
  for (const name of act) await ACTS[name](page);
  if (!act.includes('drag')) { await page.mouse.move(0, 0); await page.evaluate(() => scrollTo(0, 0)); }
  await page.waitForTimeout(400);
  must(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${ask}, ${wide} px: the page is wider than the window`);
  const png = await (clip ? page.locator(`[data-part="${clip}"]`).screenshot() : page.screenshot()); await page.close();
  return `<img src="data:image/png;base64,${png.toString('base64')}">`;
}
/** A row: [words, what]. */
async function sheet(name, wide, rows) {
  const phone = name.startsWith('phone'), html = (await Promise.all(rows.map(async ([words, what]) => `<section><p>${words}</p><div>${(await Promise.all(what.looks ? what.looks.flatMap(l => (what.modes ?? ['light']).map(mode => piece({ ...what, ask: `${what.ask}&look=${l}` }, mode))) : ['light', 'dark'].map(mode => piece(what, mode)))).join('')}</div></section>`))).join('');
  const page = await browser.newPage({ viewport: { width: wide, height: 100 }, deviceScaleFactor: phone ? 1 : 1.5 });
  await page.setContent(`<!doctype html><style>body { margin: 0; padding: 16px; background: #777; font: 600 ${phone ? 25 : 20}px/1.2 sans-serif; color: #fff; display: grid; gap: 20px;${phone ? ' grid-template-columns: repeat(3, 1fr); align-items: start;' : ''} } p { margin: 0 0 10px; } div { display: grid; grid-template-columns: repeat(${name.startsWith('themes') ? 3 : 2}, 1fr); gap: 12px; align-items: start; } img { display: block; width: 100%; }</style>${html}`);
  await page.screenshot({ fullPage: true, path: `${to}/${name}.jpg`, type: 'jpeg', quality: 84 });
  console.log(`${name}.jpg: ${wide} by ${await page.evaluate(() => document.documentElement.scrollHeight)}`); await page.close();
}
const at = (wide, high, ask, more) => ({ wide, high, ask, ...more }), looks = ['esc', 'portfolio', 'grv'], sign = ['tick', 'turn', 'draw'];
await Promise.all([
  sheet('phone-5', 2400, [['At 390 px: three pages are ticked', at(390, 1560, '', { act: ['tick', 'draw'] })], ['All three were turned, and the line says it. The name is typed', at(390, 1560, '', { act: ['tick', 'turn', 'type'] })], ['Each word 40 % longer', at(390, 1560, 'long=1', { act: ['tick', 'type'] })], ['A page in the hand, and the line where the three go', at(390, 700, '', { act: ['tick', 'drag'] })], ['At 320 px', at(320, 800, '', { act: ['tick'], clip: 'page-strip' })], ['From right to left', at(390, 700, 'dir=rtl', { act: ['tick'] })]]),
  sheet('desktop-5', 1500, [['At 1440 px, for a mouse: three pages in the hand, and a signature that is drawn', at(1440, 980, 'size=dense', { act: ['tick', 'draw', 'drag'] })], ['At 1024 px, for a finger: turned, and typed', at(1024, 1220, '', { act: ['tick', 'turn', 'type'] })], ['At 1024 px, each word 40 % longer', at(1024, 1220, 'long=1', { act: ['tick', 'type'] })]]),
  sheet('themes-5', 1500, [['esc, portfolio and grv: 1440 px, light', { ...at(1440, 980, 'size=dense', { act: ['tick', 'draw', 'drag'] }), looks }], ['1024 px, dark', { ...at(1024, 1220, '', { act: sign }), looks, modes: ['dark'] }], ['390 px, light', { ...at(390, 1560, '', { act: sign }), looks }], ['390 px, dark', { ...at(390, 1560, '', { act: ['tick', 'type'] }), looks, modes: ['dark'] }]]),
]);
await browser.close();
