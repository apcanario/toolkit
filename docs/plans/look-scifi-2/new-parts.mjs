// One picture of the parts that came with TRAIN-4, night beside day: node docs/plans/look-scifi-2/new-parts.mjs   First: python3 ui/gallery/board_build.py --one-file and docs/plans/i8/build.py
// Writes new-parts.jpg here. The parts stand at their size on a phone of 390 px. The arcs of the sphere, one chosen point and the open list are from the page of step I8.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../../..'), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
const PARTS = ['danger', 'select', 'checkbox', 'radio', 'link', 'search', 'alert', 'table', 'glossary', 'picture-dictionary', 'film', 'language', 'trail-reader', 'find-all', 'cited-answer', 'line-in-place', 'work-steps'];
const sides = await Promise.all(['dark', 'light'].map(async mode => {
  const out = [], context = await browser.newContext({ viewport: { width: 390, height: 1000 }, deviceScaleFactor: 2, colorScheme: mode, reducedMotion: 'reduce' }), shot = async (at, clip) => { const b = clip ?? await at.boundingBox(); out.push({ w: Math.round(b.width), h: Math.round(b.height), src: 'data:image/png;base64,' + (await (clip ? at.screenshot({ clip }) : at.screenshot())).toString('base64') }); };
  const page = await context.newPage();
  await page.goto(`file://${ROOT}/ui/gallery/out/switchboard.html?theme=scifi&mode=${mode}`);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '#bar { visibility: hidden !important; }' });
  await page.waitForSelector('#played [data-cell="work-steps"]', { state: 'attached' });
  for (const part of PARTS) {
    const cell = page.locator(`[data-cell="${part}"]`).first();
    await cell.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await cell.locator('.air').first().waitFor({ state: 'attached' }); // an instrument is dressed when it comes near the window
    await page.waitForTimeout(350);
    await shot(cell);
  }
  const world = await context.newPage();
  await world.goto(`file://${ROOT}/docs/plans/i8/world2.html`);
  const look = world.locator('figure[data-look="scifi"]'), of = kind => look.locator(`[data-kind="${kind}"]`);
  await look.evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 60));
  await world.waitForTimeout(1500);
  await shot(of('sphere-swap'));
  await of('sphere-swap').evaluate(h => [...h.shadowRoot.querySelectorAll('[role="option"]')].find(o => o.textContent.startsWith('Apple')).click());
  await world.waitForTimeout(900);
  await world.evaluate(() => { let at = document.activeElement; while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement; at?.blur(); });
  await shot(of('sphere-swap')); await shot(of('picked-card'));
  await of('filter-rail').evaluate(h => { const p = h.shadowRoot; p.querySelector('[data-el="rail"]').click(); });
  await world.waitForTimeout(400);
  for (const name of ['Herbs', 'Roots']) await of('filter-rail').evaluate((h, name) => [...h.shadowRoot.querySelectorAll('[data-el="list"] button')].find(b => b.textContent.includes(name)).click(), name);
  await world.waitForTimeout(400);
  const rail = await of('filter-rail').boundingBox(), list = await of('filter-rail').evaluate(h => { const r = h.shadowRoot.querySelector('[data-el="list"]').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  await shot(world, { x: rail.x, y: Math.max(rail.y, 0), width: rail.width, height: list.y + list.height + 8 - Math.max(rail.y, 0) });
  await context.close();
  return out;
}));
const page = await browser.newPage({ viewport: { width: 762, height: 900 }, deviceScaleFactor: 2 }), img = c => `<img src="${c.src}" style="width:${Math.min(c.w, 358)}px;height:auto;display:block">`;
await page.setContent(`<body style="margin:0;background:#0a0a0c"><main style="display:grid;grid-template-columns:358px 358px;gap:14px;padding:8px;width:max-content">${sides.map(s => `<section style="display:grid;gap:8px;align-content:start;justify-items:center">${s.map(img).join('')}</section>`).join('')}</main>`);
await page.locator('main').screenshot({ path: join(HERE, 'new-parts.jpg'), type: 'jpeg', quality: 76 });
await browser.close();
