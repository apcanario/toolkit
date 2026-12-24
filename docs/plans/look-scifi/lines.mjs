// How many thin lines a full board draws at rest: node docs/plans/look-scifi/lines.mjs <switchboard.html> <look>...
// A line: a border of 3 px or less that one sees (each side), an inset edge of 3 px or less, each piece of an SVG stroke, each dash of it, each stripe of a repeated gradient. A box and its shadow are no line.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [file, ...looks] = process.argv.slice(2), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM }), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
for (const look of looks) {
  await page.goto(`file://${resolve(file)}?theme=${look}&mode=dark`); await page.waitForTimeout(400);
  await page.locator('#instruments').scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
  console.log(look, await page.evaluate(() => {
    const clear = c => c === 'transparent' || /(?:,|\/) ?0\)$/.test(c), count = {};
    const walk = root => { for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) walk(el.shadowRoot);
      const cell = el.closest('[data-cell]')?.dataset.cell; if (!cell || el.closest('dialog, [popover]') || !el.checkVisibility({ opacityProperty: true })) continue;
      let n = 0; const box = el.getBoundingClientRect();
      if (el.matches('svg path, svg circle, svg ellipse, svg line, svg rect, svg polyline')) {
        const s = getComputedStyle(el); if (s.stroke !== 'none' && !clear(s.stroke) && +s.opacity) { const dash = s.strokeDasharray.split(/[ ,]+/).map(parseFloat).filter(v => v >= 0), one = dash.reduce((a, b) => a + b, 0) * (dash.length % 2 ? 2 : 1); n += one && +el.getAttribute('pathLength') ? Math.round(+el.getAttribute('pathLength') / one) : (el.getAttribute('d')?.match(/m/gi)?.length ?? 1); }
      } else for (const p of [null, '::before', '::after']) {
        const s = getComputedStyle(el, p); if (p && s.content === 'none' || s.opacity === '0') continue;
        for (const side of ['Top', 'Right', 'Bottom', 'Left']) { const w = parseFloat(s[`border${side}Width`]); if (w > 0 && w <= 3 && !clear(s[`border${side}Color`]) && s[`border${side}Style`] !== 'none') n++; }
        for (const shade of s.boxShadow.split(/,(?![^(]*\))/)) { const v = shade.match(/-?[\d.]+px/g)?.map(parseFloat); if (shade.includes('inset') && v && !v[2] && !clear(shade.match(/rgba?\([^)]*\)|color\([^)]*\)/)?.[0] ?? '')) { if (v[3] > 0 && v[3] <= 3 && !v[0] && !v[1]) n += 4; else if (Math.abs(v[0] + v[1]) <= 3 && !v[3]) n++; } }
        for (const g of s.backgroundImage.split(/,(?=repeating|linear|radial|conic)/)) if (g.startsWith('repeating-linear')) { const at = [...g.matchAll(/([\d.]+)px/g)].map(m => +m[1]), step = at.at(-1) || 0, long = /\b(90|270)deg|to (left|right)/.test(g) ? box.width : box.height; n += /%/.test(g) ? 10 : step ? Math.round(long / step) : 0; }
      }
      count[cell] = (count[cell] ?? 0) + n;
    } };
    walk(document); const names = Object.keys(count); return `${names.reduce((a, k) => a + count[k], 0)} lines in ${names.length} tiles: ${names.map(k => `${k} ${count[k]}`).join(', ')}`;
  }));
}
await browser.close();
