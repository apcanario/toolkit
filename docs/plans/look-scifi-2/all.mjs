// One picture of all parts and instruments, night beside day: node docs/plans/look-scifi-2/all.mjs   First: python3 ui/gallery/board_build.py --one-file
// Writes all.jpg here. Each part stands at its size on a phone of 390 px; the finger is on a note of the handpan.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = dirname(fileURLToPath(import.meta.url)), FILE = 'file://' + join(HERE, '../../../ui/gallery/out/switchboard.html'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
// these came later and have a picture of their own: new-parts.mjs
const LATER = ['select', 'checkbox', 'radio', 'link', 'danger', 'search', 'alert', 'table', 'sphere-swap', 'picked-card', 'filter-rail', 'glossary', 'picture-dictionary', 'film', 'language', 'trail-reader', 'find-all', 'cited-answer', 'line-in-place', 'work-steps'];
const sides = await Promise.all(['dark', 'light'].map(async mode => {
  const page = await browser.newPage({ viewport: { width: 390, height: 1000 }, deviceScaleFactor: 2 }), out = []; // the parts, the group Form, the instruments
  await page.goto(`${FILE}?theme=scifi&mode=${mode}`);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '#bar { visibility: hidden !important; }' });
  // the instruments are put in by a script: wait for the last one
  await page.waitForSelector('#played [data-cell="thread"]', { state: 'attached' });
  await page.waitForTimeout(800);
  const cells = await page.evaluateHandle(later => { const o = [], walk = r => { for (const e of r.querySelectorAll('*')) { if (e.shadowRoot) walk(e.shadowRoot); if (e.matches('[data-cell]')) o.push(e); } }; walk(document); return o.filter(e => !later.includes(e.dataset.cell)); }, LATER);
  const count = await cells.evaluate(c => c.length);
  for (let i = 0; i < count; i++) {
    const host = (await cells.evaluateHandle((c, i) => c[i], i)).asElement();
    await host.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForFunction(e => e.querySelector('.air'), host); // an instrument is dressed when it comes near the window
    const cell = await host.$('.air');
    await page.waitForTimeout(i < 16 ? 60 : 350);
    const note = await cell.$('.hn-field:nth-of-type(4)');
    if (note) { await note.hover(); await page.mouse.down(); await page.waitForTimeout(90); }
    const box = await cell.boundingBox();
    out.push({ w: Math.round(box.width), h: Math.round(box.height), src: 'data:image/png;base64,' + (await cell.screenshot()).toString('base64') });
    if (note) { await page.mouse.up(); await page.mouse.move(2, 2); }
  }
  await page.close();
  return out;
}));
const page = await browser.newPage({ viewport: { width: 762, height: 900 }, deviceScaleFactor: 2 }), img = c => `<img src="${c.src}" width="${c.w}" height="${c.h}">`;
await page.setContent(`<body style="margin:0;background:#0a0a0c"><main style="display:grid;grid-template-columns:366px 366px;gap:14px;padding:8px">${sides.map(s => `<section style="display:flex;flex-wrap:wrap;gap:8px;align-content:start;justify-content:center">${s.map(img).join('')}</section>`).join('')}</main>`);
await page.locator('main').screenshot({ path: join(HERE, 'all.jpg'), type: 'jpeg', quality: 78 });
await browser.close();
