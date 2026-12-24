// The pictures and the numbers of the review (docs/plans/ds-0/review.html): each part in each look, light and dark, at rest, pressed or focused, and on; each whole board at 390 and 1440 px;
// and for each control the box of its target and of its ink. Run it again after a repair, and compare measure.csv.
//   python3 ui/gallery/board_build.py --one-file
//   node docs/plans/ds-0/shots.mjs <folder> [parts,boards,measure] [look,look] [part,part]      the folder is outside the repo: all pictures are 100 MB, about five minutes
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test');
if (!process.argv[2]) throw new Error('say a folder for the pictures');
const S = process.argv[2], what = (process.argv[3] || 'parts,boards,measure').split(',');
const URL0 = 'file://' + fileURLToPath(new URL('../../../ui/gallery/out/switchboard.html', import.meta.url));
for (const f of ['parts', 'boards']) mkdirSync(`${S}/${f}`, { recursive: true });
const LOOKS = (process.argv[4] || 'esc,ram,wado,rdr,academy,rstr,rlx,grv,portfolio,rcl,minimal,fantasy,scifi,eightbit').split(',');
const PARTS = ['button','choice','switch','slider','tabs','sheet','disclosure','pager','field','card','row','toast'];
const INSTR = ['handpan','touch-pad','harmony-pad','dial','number-drag','fader','step-grid','queued-switch'];
const only = process.argv[5]?.split(',');
const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || undefined });
const errs = [];
async function open(look, mode, width, scale) {
  const ctx = await browser.newContext({ viewport: { width, height: width > 700 ? 900 : 844 }, deviceScaleFactor: scale, colorScheme: mode, hasTouch: false });
  const page = await ctx.newPage(); page.setDefaultTimeout(6000);
  await page.goto(`${URL0}?theme=${look}&mode=${mode}`);
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(900);
  return page;
}
const cellOf = (page, part) => PARTS.includes(part) ? page.locator(`#grid [data-cell="${part}"]`) : page.locator(`#played [data-cell="${part}"]`);
const wait = (p, ms = 420) => p.waitForTimeout(ms);
// what each state is
const on = {
  button: async (p, c) => { await c.locator('[data-el="button"]').nth(3).click(); await p.mouse.move(0, 0); },
  choice: async (p, c) => { await c.locator('[data-el="item"]').nth(2).click(); await c.locator('[data-el="item"]').nth(4).click(); await p.mouse.move(0, 0); },
  switch: async (p, c) => { await c.locator('[data-el="switch"]').nth(1).click(); await p.mouse.move(0, 0); },
  slider: async (p, c) => { await c.locator('input').evaluate(i => { i.value = 25; i.dispatchEvent(new Event('input', { bubbles: true })); }); },
  tabs: async (p, c) => { await c.locator('[data-el="tab"]').nth(1).click(); await p.mouse.move(0, 0); },
  sheet: async (p, c) => { await c.locator('[data-el="opener"]').click(); await wait(p, 700); return 'page'; },
  disclosure: async (p, c) => { await c.locator('summary').nth(1).click(); await p.mouse.move(0, 0); await wait(p, 500); },
  pager: async (p, c) => { for (let i = 0; i < 2; i++) await c.locator('[data-el="step"]').nth(1).click(); await p.mouse.move(0, 0); },
  field: async (p, c) => { await c.locator('input').fill('99'); await c.locator('input').blur(); },
  card: null, row: null,
  toast: async (p, c) => { await c.locator('[data-el="opener"]').click(); await wait(p, 600); return 'page'; },
  handpan: async (p, c) => { await c.locator('[data-el="field"]').nth(3).click(); await wait(p, 60); return 'now'; },
  'touch-pad': async (p, c) => { const b = await c.locator('[data-el="surface"]').boundingBox(); await p.mouse.move(b.x + b.width * .7, b.y + b.height * .3); await p.mouse.down(); await p.mouse.move(b.x + b.width * .72, b.y + b.height * .32); await wait(p); return 'down'; },
  'harmony-pad': async (p, c) => { const b = await c.locator('[data-el="surface"]').boundingBox(); await p.mouse.move(b.x + b.width * .6, b.y + b.height * .4); await p.mouse.down(); await p.mouse.move(b.x + b.width * .62, b.y + b.height * .42); await wait(p); return 'down'; },
  dial: async (p, c) => { await c.locator('input').focus(); await p.keyboard.press('End'); await c.locator('input').blur(); },
  'number-drag': async (p, c) => { await c.locator('input').focus(); for (let i = 0; i < 9; i++) await p.keyboard.press('ArrowUp'); await c.locator('input').blur(); },
  fader: async (p, c) => { await c.locator('input').focus(); await p.keyboard.press('End'); await c.locator('input').blur(); },
  'step-grid': async (p, c) => { await c.locator('[data-el="step"]').nth(1).click(); await c.locator('[data-el="step"]').nth(2).click(); await p.mouse.move(0, 0); await wait(p, 300); return 'now'; },
  'queued-switch': async (p, c) => { await c.locator('[data-el="switch"]').nth(1).click(); await p.mouse.move(0, 0); await wait(p, 300); return 'now'; },
};
const PRESS = { button: '[data-el="button"]', choice: '[data-el="item"]', switch: '[data-el="switch"]', tabs: '[data-el="tab"] >> nth=2', sheet: '[data-el="opener"]', disclosure: 'summary >> nth=1', pager: '[data-el="step"] >> nth=1', toast: '[data-el="opener"]', dial: '[data-el="surface"]', 'number-drag': '[data-el="surface"]', fader: '[data-el="surface"]' };
async function focused(p, c, part) { // the focus as a keyboard gives it
  const at = { slider: 'input', field: 'input', handpan: '[data-el="field"] >> nth=2', 'touch-pad': 'input >> nth=0', 'harmony-pad': 'input >> nth=0', 'step-grid': '[data-el="step"] >> nth=0', 'queued-switch': '[data-el="switch"] >> nth=0' }[part];
  await p.keyboard.press('Shift'); await c.locator(at).focus();
  if (part === 'step-grid') { await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowLeft'); }
}
async function pic(page, cell, part, look, mode, state, whole) {
  const path = `${S}/parts/${part}__${look}__${mode}__${state}.png`;
  if (whole === 'page') return page.screenshot({ path });
  const b = await cell.boundingBox(), pad = 6;
  await page.screenshot({ path, clip: { x: b.x - pad, y: b.y - pad, width: b.width + 2 * pad, height: b.height + 2 * pad } });
}
async function parts(look, mode) {
  let page = await open(look, mode, 390, 1.5);
  for (const part of [...PARTS, ...INSTR]) {
    if (only && !only.includes(part)) continue;
    const cell = cellOf(page, part);
    try {
      await cell.evaluate(e => (e.getRootNode().host.id === 'grid' ? e : e.getRootNode().host).scrollIntoView({ block: 'center' })); await wait(page, INSTR.includes(part) ? 480 : 120);
      await pic(page, cell, part, look, mode, 'rest');
      if (PRESS[part]) { const t = cell.locator(PRESS[part]).first(); const b = await t.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await wait(page, 260); await pic(page, cell, part, look, mode, 'press'); await page.mouse.up(); await page.mouse.move(0, 0); await wait(page, 200); if (part === 'sheet') { await page.keyboard.press('Escape'); await wait(page, 500); } }
      else if (part !== 'card' && part !== 'row') { await focused(page, cell, part); await wait(page, 300); await pic(page, cell, part, look, mode, 'focus'); await page.evaluate(() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; a?.blur(); }); }
      if (on[part]) { const r = await on[part](page, cell); if (r !== 'now' && r !== 'down') await wait(page); await pic(page, cell, part, look, mode, 'on', r); if (r === 'down') await page.mouse.up(); if (r === 'page' && part === 'sheet') { await page.keyboard.press('Escape'); await wait(page, 500); } if (part === 'toast') { await page.context().close(); page = await open(look, mode, 390, 1.5); } }
    } catch (e) { errs.push(`${look} ${mode} ${part}: ${String(e).split('\n')[0]}`); await page.context().close(); page = await open(look, mode, 390, 1.5); }
  }
  await page.context().close();
}
async function board(look, mode, width) {
  const page = await open(look, mode, width, width > 700 ? 1 : 1.5);
  await page.addStyleTag({ content: '#under{display:none!important} body{padding-bottom:20px!important} #bar{position:absolute!important;display:none!important} #grid{' + (width > 700 ? 'height:760px' : '') + '}' });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width, height: Math.min(h, 7000) }); await wait(page, 1500);
  await page.screenshot({ path: `${S}/boards/${look}__${mode}__${width}.png` });
  await page.context().close();
}
// each control: the box of its target, and the box of what it paints (the picture with it and without it)
const CONTROLS = { button: '[data-el="button"]', choice: '[data-el="item"]', switch: '[data-el="switch"]', slider: 'input', tabs: '[data-el="tab"]', sheet: '[data-el="opener"]', disclosure: 'summary', pager: '[data-el="step"]', field: 'input', toast: '[data-el="opener"]', handpan: '[data-el="field"]', 'touch-pad': '[data-el="surface"]', 'harmony-pad': '[data-el="surface"]', dial: '[data-el="surface"]', 'number-drag': '[data-el="surface"]', fader: '[data-el="surface"]', 'step-grid': '[data-el="step"]', 'queued-switch': '[data-el="switch"]' };
const MAX = { handpan: 2, 'step-grid': 2 };
async function measure(look) {
  const page = await open(look, 'light', 390, 1), out = [];
  for (const [part, sel] of Object.entries(CONTROLS)) {
    const cell = cellOf(page, part);
    try {
      await cell.evaluate(e => (e.getRootNode().host.id === 'grid' ? e : e.getRootNode().host).scrollIntoView({ block: 'center' })); await wait(page, INSTR.includes(part) ? 450 : 100);
      await cell.evaluate(e => { const s = new CSSStyleSheet(); s.replaceSync('*,*::before,*::after{transition:none!important;animation-play-state:paused!important} [data-gone],[data-gone] *,[data-gone]::before,[data-gone]::after,[data-gone] *::before,[data-gone] *::after{visibility:hidden!important}'); const r = e.getRootNode(); if (!r.gone) { r.adoptedStyleSheets = [...r.adoptedStyleSheets, s]; r.gone = 1; } });
      await wait(page, 60);
      const t = await cell.boundingBox(), clip = { x: Math.round(t.x), y: Math.round(t.y), width: Math.round(t.width), height: Math.round(t.height) };
      const a = (await page.screenshot({ clip })).toString('base64');
      const n = Math.min(await cell.locator(sel).count(), MAX[part] ?? 9);
      for (let i = 0; i < n; i++) {
        const el = cell.locator(sel).nth(i), b = await el.boundingBox();
        const info = await el.evaluate(e => ({ word: e.textContent.trim() || e.ariaLabel || '', font: parseFloat(getComputedStyle(e).fontSize), before: getComputedStyle(e, '::before').position, off: e.disabled }));
        await el.evaluate(e => e.setAttribute('data-gone', ''));
        const z = (await page.screenshot({ clip })).toString('base64');
        await el.evaluate(e => e.removeAttribute('data-gone'));
        const ink = await page.evaluate(async ([a, z]) => { const px = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); }; const A = await px(a), Z = await px(z); let l = 1e9, t = 1e9, r = -1, b = -1, n = 0; for (let k = 0; k < A.data.length; k += 4) { if (Math.abs(A.data[k] - Z.data[k]) + Math.abs(A.data[k + 1] - Z.data[k + 1]) + Math.abs(A.data[k + 2] - Z.data[k + 2]) > 30) { const x = (k / 4) % A.width, y = (k / 4 / A.width) | 0; n++; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; } } return r < 0 ? null : { x: l, y: t, w: r - l + 1, h: b - t + 1, px: n }; }, [a, z]);
        const T = clip.width * clip.height;
        out.push({ look, part, i, word: info.word.slice(0, 20), font: info.font, tile: [clip.width, clip.height], target: [Math.round(b.width), Math.round(b.height)], targetAt: [Math.round(b.x - t.x), Math.round(b.y - t.y)], ink: ink && [ink.w, ink.h], inkAt: ink && [ink.x, ink.y], targetShare: +(b.width * b.height / T * 100).toFixed(1), inkShare: ink && +(ink.w * ink.h / T * 100).toFixed(1), inkPixels: ink && +(ink.px / T * 100).toFixed(1) });
      }
    } catch (e) { errs.push(`measure ${look} ${part}: ${String(e).split('\n')[0]}`); }
  }
  await page.context().close();
  return out;
}
const jobs = [], measured = [];
for (const l of LOOKS) {
  if (what.includes('parts')) for (const m of ['light', 'dark']) jobs.push(() => parts(l, m));
  if (what.includes('boards')) for (const m of ['light', 'dark']) for (const w of [390, 1440]) jobs.push(() => board(l, m, w));
  if (what.includes('measure')) jobs.push(async () => measured.push(...await measure(l)));
}
const t0 = Date.now();
await Promise.all(Array.from({ length: 5 }, async () => { while (jobs.length) { const j = jobs.shift(); try { await j(); } catch (e) { errs.push(String(e).split('\n')[0]); } } }));
if (measured.length) {
  const order = Object.keys(CONTROLS), lines = measured.sort((a, b) => order.indexOf(a.part) - order.indexOf(b.part) || LOOKS.indexOf(a.look) - LOOKS.indexOf(b.look) || a.i - b.i)
    .map(r => [r.part, r.look, r.i + 1, r.word.replace(/[,\n]/g, ' '), ...r.tile, ...r.target, ...(r.ink ?? ['', '']), r.font, r.targetShare, r.inkShare ?? '', r.inkPixels ?? ''].join(','));
  writeFileSync(`${S}/measure.csv`, ['part,look,nr,word,tile_w,tile_h,target_w,target_h,ink_w,ink_h,font_px,target_share_of_tile_%,ink_box_share_%,painted_pixels_share_%', ...lines].join('\n') + '\n');
}
await browser.close();
console.log(errs.join('\n') || 'no errors', (Date.now() - t0) / 1000 + ' s');
