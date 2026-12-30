// Is each thing on the board at rest as in another build? node docs/plans/tk-59/rest.mjs <old page> <new page> [width] [looks, by comma]
// (Without contain-intrinsic-*, the height that a group keeps while it is left out; sorted: Chromium lists the names of a page in an order of its own.) Every computed style and the place of every element of the grid and of the instruments, and of its ::before and ::after, after a change of look and the pause: no picture, so no rounding of colours.
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../../ui/tests/', import.meta.url))('@playwright/test');
const [old, fresh, width = '1440', looks = 'esc,grv,portfolio,rcl'] = process.argv.slice(2);
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const read = async file => {
  const page = await browser.newPage({ viewport: { width: +width, height: 3000 }, reducedMotion: 'reduce' }), out = [];
  await page.goto(`file://${file}?theme=tube&mode=light&seed=1`);
  await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
  await page.waitForTimeout(1500);
  for (const look of looks.split(',')) for (const mode of ['light', 'dark']) {
    await page.evaluate(look => document.querySelector(`#themes [value="${look}"]`).click(), look);
    if (await page.locator('#grid').getAttribute('data-mode') !== mode) await page.evaluate(() => document.getElementById('mode').click());
    // the pause is over when nothing waits and the cut is away; how long that takes hangs on the machine
    await page.waitForTimeout(1000);
    await page.waitForFunction(() => { const root = document.getElementById('grid').shadowRoot; return root.adoptedStyleSheets.length === 4 && ![...root.querySelectorAll('[data-cell]')].some(c => c.style.contentVisibility === 'hidden'); });
    await page.waitForTimeout(500);
    out.push(await page.evaluate(({ look, mode }) => {
      const all = []; const walk = root => { for (const el of root.querySelectorAll('*')) { all.push(el); if (el.shadowRoot) walk(el.shadowRoot); } };
      walk(document.getElementById('grid').shadowRoot); for (const p of document.querySelectorAll('.played')) walk(p.shadowRoot);
      const hash = text => { let h = 5381; for (let i = 0; i < text.length; i++) h = h * 33 + text.charCodeAt(i) | 0; return h; };
      return { name: `${look} ${mode}`, all: all.map(el => { const r = el.closest('canvas, svg') ? { x: 0, y: 0 } : el.getBoundingClientRect(); return `${el.localName} ${el.dataset?.el ?? ''} ${hash(['', '::before', '::after'].map(p => { const s = getComputedStyle(el, p); return p && s.content === 'none' ? '' : [...s].sort().filter(n => !n.startsWith('contain-intrinsic')).map(n => `${n}:${s.getPropertyValue(n)}`).join(';'); }).join('|') + Math.round(r.x * 10) + ',' + Math.round((r.y + scrollY) * 10))}`; }) };
    }, { look, mode }));
  }
  await page.close();
  return out;
};
const [a, b] = await Promise.all([read(old), read(fresh)]);
await browser.close();
let elements = 0; const differ = [];
a.forEach((one, i) => { elements += one.all.length; if (one.all.length !== b[i].all.length) differ.push(`${one.name}: ${one.all.length} and ${b[i].all.length} elements`); one.all.forEach((e, k) => { if (e !== b[i].all[k]) differ.push(`${one.name} ${k} ${e.split(' ').slice(0, 2).join(' ')}`); }); });
console.log(`${width} px, ${a.length} times: ${elements} elements, ${differ.length} differ${differ.slice(0, 20).map(d => `\n  ${d}`).join('')}`);
if (differ.length || !elements) process.exitCode = 1;
