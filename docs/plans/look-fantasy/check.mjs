// Measures the page: node docs/plans/look-fantasy/check.mjs [paper]   exit 1 when something is wrong
// Sizes of the controls, the contrast of each word on the pixels behind it, the three surfaces in grey, the parts by touch, no request, no scroll to the side.
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const paper = process.argv.includes('paper'), names = paper ? ['a', 'b', 'c'] : [1, 2, 3];
const here = dirname(fileURLToPath(import.meta.url)), bad = [], browser = await chromium.launch();
const open = async (width, day) => {
  const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: true, isMobile: true });
  page.on('request', r => { if (!/^(data|file|blob):/.test(r.url())) bad.push('request ' + r.url()); });
  page.on('pageerror', e => bad.push('error ' + e.message));
  await page.goto('file://' + here + (paper ? '/paper.html' : '/page.html')); await page.evaluate(() => document.fonts.ready);
  if (day) await page.tap('#mode');
  await page.addStyleTag({ content: '#bar { position: static !important } * { transition: none !important }' });
  return page;
};
const L = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const pixels = (page, png) => page.evaluate(async b64 => { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); const c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); window.shot = { w: i.width, d: g.getImageData(0, 0, i.width, i.height).data }; }, png.toString('base64'));

async function measure(day) {
  const page = await open(390, day), mode = day ? 'day' : 'night';
  const sizes = await page.$$eval('.look :is(button:not(.f), .in, .sl, .num, .pad, .f)', els => els.map(e => { const r = e.getBoundingClientRect(); return [e.closest('.look').className, e.className || e.textContent.trim(), r.width, r.height]; }));
  for (const [look, name, w, h] of sizes) if (h < 43.5 || w < 43.5 || (h > 60.5 && !/^(pad|f mid|f|num)/.test(name))) bad.push(`${mode} ${look} ${name}: ${w.toFixed()} x ${h.toFixed()}`);
  await page.addStyleTag({ content: '.look :is(span, label, output, p, small, h3, h4, b, time, sub, input) { color: transparent !important; text-shadow: none !important; } .look svg { visibility: hidden }' });
  const words = await page.evaluate(() => {
    const sheet = document.styleSheets[document.styleSheets.length - 1], out = [];
    sheet.disabled = true;
    for (const look of document.querySelectorAll('.look')) {
      const walk = document.createTreeWalker(look, NodeFilter.SHOW_TEXT);
      const add = (el, r) => { if (el.closest(':disabled')) return; const c = getComputedStyle(el); out.push({ look: look.className.slice(-2), text: (el.value ?? el.textContent).trim().slice(0, 18), color: c.color.match(/[\d.]+/g).map(Number), size: parseFloat(c.fontSize), x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }); };
      while (walk.nextNode()) if (walk.currentNode.data.trim()) { const g = document.createRange(); g.selectNodeContents(walk.currentNode); add(walk.currentNode.parentElement, g.getBoundingClientRect()); }
      const i = look.querySelector('.in input'), r = i.getBoundingClientRect(); add(i, { x: r.x + 14, y: r.y + 12, width: 90, height: 24 });
    }
    sheet.disabled = false;
    return out;
  });
  await pixels(page, await page.screenshot({ fullPage: true, scale: 'css' }));
  let least = {};
  for (const w of words) {
    const back = await page.evaluate(({ x, y, w, h }) => { const o = []; for (let j = Math.round(y + h * .2); j < y + h * .85; j++) for (let i = Math.round(x); i < x + w; i++) { const k = (j * window.shot.w + i) * 4; o.push([window.shot.d[k], window.shot.d[k + 1], window.shot.d[k + 2]]); } return o; }, w);
    const own = L(w.color), all = back.map(c => { const b = L(c); return (Math.max(own, b) + .05) / (Math.min(own, b) + .05); }).sort((a, b) => a - b);
    const mid = all[all.length >> 1], low = all[Math.floor(all.length * .1)];
    if (!least[w.look] || low < least[w.look].low) least[w.look] = { text: w.text, low: +low.toFixed(1), mid: +mid.toFixed(1) };
    if (mid < 4.5 || low < 3) bad.push(`contrast ${mode} ${w.look} "${w.text}": middle ${mid.toFixed(1)}, a tenth is under ${low.toFixed(1)}`);
  }
  console.log(mode, 'least contrast', JSON.stringify(least));
  // the surfaces in grey, L* of their middle
  const spots = paper ? { da: { paper: ['.t-switch', .4, .5], ink: ['.t-buttons .main', .2, .5] }, db: { ground: ['.t-switch', .4, .5], slate: ['.t-buttons .second', .2, .5], oxblood: ['.t-buttons .main', .2, .5] }, dc: { ground: ['.t-switch', .4, .5], bark: ['.t-buttons .main', .2, .5], moss: ['.t-buttons .second', .2, .5] } } : { d1: { leather: ['.t-switch', .3, .05], iron: ['.t-buttons .second', .24, .5], parchment: ['.t-card', .5, .66] }, d2: { plaster: ['.t-switch', .4, .5], lead: ['.t-buttons .second', .5, .03], glass: ['.t-buttons .second', .16, .5] }, d3: { sheet: ['.t-switch', .4, .5], card: ['.t-buttons .second', .16, .5], tissue: ['.t-switch .sw:nth-child(2) .lamp', .82, .6] } };
  for (const [d, s] of Object.entries(spots)) {
    const v = {};
    for (const [n, [q, fx, fy]] of Object.entries(s)) {
      const r = await page.locator(`.${d} ${q}`).first().boundingBox();
      const c = await page.evaluate(({ x, y }) => { const o = [0, 0, 0]; let n = 0; for (let j = -2; j < 3; j++) for (let i = -8; i < 9; i++) { const k = ((Math.round(y) + j) * window.shot.w + Math.round(x) + i) * 4; for (const q of [0, 1, 2]) o[q] += window.shot.d[k + q]; n++; } return o.map(v => v / n); }, { x: r.x + r.width * fx, y: r.y + await page.evaluate(() => scrollY) + r.height * fy });
      const y = L(c); v[n] = Math.round(y > .008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y);
    }
    const o = Object.values(v).sort((a, b) => a - b); console.log(mode, d, 'grey', JSON.stringify(v));
    if (o.some((g, i) => i && g - o[i - 1] < 9)) bad.push(`${mode} ${d}: two surfaces are nearly one grey ${JSON.stringify(v)}`);
  }
  await page.close();
}

async function touch(n) {
  const page = await open(390), q = s => page.locator(`.d${n} ${s}`).first(), is = async (what, got, want) => { if (await got !== want) bad.push(`direction ${n}, ${what}: ${await got}, not ${want}`); };
  const swipe = async (s, from, to) => { const el = q(s); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(), p = ([x, y]) => [b.x + b.width * x, b.y + b.height * y]; await page.mouse.move(...p(from)); await page.mouse.down(); await page.mouse.move(...p(to), { steps: 12 }); await page.mouse.up(); };
  await q('.t-switch .sw').tap(); await is('switch', q('.t-switch .sw').getAttribute('aria-checked'), 'false');
  await q('[role=tab]:nth-child(2)').tap(); await is('tab', q('.panel b').textContent(), 'Week 52');
  await q('.in input').fill('Fog'); await is('input to card', q('.t-card h4').textContent(), 'Fog');
  await swipe('.sl', [.7, .5], [.98, .5]); if (parseInt(await q('.t-slider output').textContent()) < 90) bad.push(`direction ${n}: the slider did not go up`);
  await swipe('.dial', [.3, .2], [.8, .3]); if (parseInt(await q('.t-dial output').textContent()) < 55) bad.push(`direction ${n}: the dial did not turn`);
  await swipe('.pad', [.6, .4], [.2, .8]); if (+await q('.vx').textContent() > 25) bad.push(`direction ${n}: the pad did not follow`);
  await q('.set').tap(); await is('number', q('.num output').textContent(), '70');
  await q('.q').tap(); await is('queue waits', q('.q small').textContent(), 'Next bar'); await page.waitForTimeout(2200); await is('queue turns', q('.q small').textContent(), 'Off');
  await q('.next').tap(); await q('.next').tap(); await is('pager', q('.t-pager output').textContent(), '5 of 5');
  await q('.t-arches label:last-child').tap(); await is('arches', q('.t-arches label:last-child input').isChecked(), true);
  const f = await q('.f.mid').boundingBox(); await q('.f.mid').scrollIntoViewIfNeeded(); await q('.f.mid').dispatchEvent('pointerdown', await q('.f.mid').boundingBox().then(b => ({ bubbles: true, pointerId: 9, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 }))); await is('a note', q('.f.mid').getAttribute('data-hit'), '');
  await page.close();
}

async function wide(width) {
  const page = await open(width);
  if (await page.evaluate(() => innerWidth) !== width) bad.push(`${width} px: the page is wider than the screen`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (over > 0) bad.push(`${width} px: ${over} px to the side`);
  const cut = await page.$$eval('.look .t', els => els.filter(e => { const r = e.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(e); return [...e.querySelectorAll('span, output, label, time, p, h4, small')].some(c => { const k = c.getBoundingClientRect(); return k.right > r.right + 1 || k.left < r.left - 1 || k.bottom > r.bottom + 1; }); }).map(e => e.closest('.look').className + ' ' + e.className));
  for (const c of cut) bad.push(`${width} px: words go out of ${c}`);
  await page.close();
}
await Promise.all([measure(false), measure(true), ...names.map(touch), wide(360), wide(390), wide(430), wide(1280)]);
await browser.close();
console.log(bad.length ? bad.join('\n') : 'all right');
process.exit(bad.length ? 1 : 0);
