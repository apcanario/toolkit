// The pictures of docs/plans/lib-r/: the page on a phone, all looks beside each other. all-day.jpg has four marks on, a chord and a voice that are picked; all-night.jpg has all marks on, and many notes sound.
//   node docs/plans/lib-r/shots.mjs            both at the same time. rdr-beside-app.jpg is of equal.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('@playwright/test'), here = p => fileURLToPath(new URL(p, import.meta.url)), browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM });
async function sheet(file, mode, marks, pick) {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 900 }, deviceScaleFactor: 2, colorScheme: mode })).newPage();
  // all of them are in view, so all have one moment
  await page.addInitScript(() => { window.IntersectionObserver = class { constructor(f) { this.f = f; } observe(target) { setTimeout(() => this.f([{ target, isIntersecting: true }])); } disconnect() {} }; });
  await page.goto('file://' + here('parts.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  await page.evaluate(([marks, pick]) => {
    const root = kind => document.querySelector(`.host[data-kind="${kind}"]`).shadowRoot, set = (name, value) => { const r = root('bloom').querySelector(`[data-el="${name}"]`); r.value = value; r.dispatchEvent(new Event('input', { bubbles: true, composed: true })); };
    for (const i of marks) root('radar').querySelectorAll('[data-el="mark"]')[i].click();
    if (pick) { set('stage', 1); set('line', 3); }
    document.getElementById('play').click();
  }, [marks, pick]);
  await page.waitForTimeout(9000);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); // it stands
  await page.waitForTimeout(400);
  const cells = [];
  for (const figure of await page.locator('figure').all()) cells.push((await figure.screenshot()).toString('base64'));
  const out = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  await out.setContent(`<style>body{margin:0;display:inline-grid;grid-template-columns:repeat(7,auto);gap:12px;padding:12px;background:${mode === 'dark' ? '#191919' : '#ececec'}}img{display:block;width:250px}</style>${cells.map(c => `<img src="data:image/png;base64,${c}">`).join('')}`);
  await out.waitForTimeout(300);
  await out.locator('body').screenshot({ path: here(file), type: 'jpeg', quality: 70 });
}
await Promise.all([sheet('all-day.jpg', 'light', [2, 3, 5], true), sheet('all-night.jpg', 'dark', [1, 2, 3, 4, 5, 6, 7], false)]);
await browser.close();
