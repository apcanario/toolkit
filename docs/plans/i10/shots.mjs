// The pictures of the page, to look at: all four parts in each look, and what comes with a tap.
//   node docs/plans/i10/shots.mjs <folder> [day|night] [rest|used|large] [looks, with commas]     one picture for each four looks, 1440 px wide
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const [folder, mode = 'day', state = 'rest', only] = process.argv.slice(2), PAGE = new URL('book.html', import.meta.url).href;
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 2400 }, colorScheme: mode === 'night' ? 'dark' : 'light', reducedMotion: 'reduce' });
page.setDefaultTimeout(8000);
page.on('pageerror', e => console.log('ERROR', String(e)));
await page.goto(PAGE);
await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load().catch(() => {}))));
const looks = only?.split(',') ?? await page.locator('article[id]').evaluateAll(all => all.map(a => a.id));
/** What a person did: a search in the glossary, a jump in the pictures, a film that plays, another language in the middle of the text. */
const use = look => page.evaluate(async look => {
  const at = kind => document.querySelector(`.host[data-look="${look}"][data-kind="${kind}"]:not([data-wide])`).shadowRoot, input = at('glossary').querySelector('[data-el="search"]');
  input.value = 'geri'; input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
  at('picture-dictionary').querySelectorAll('[data-to]')[3].click();
  at('film').querySelector('[data-play]').click();
  const walk = at('language'); walk.querySelector('[data-el="page"]').scrollTop = 170; walk.querySelector('[data-to="pt"]').click();
}, look);
if (state === 'used') { for (const look of looks) await use(look); await page.waitForTimeout(1500); }
if (state === 'large') {
  await page.setViewportSize({ width: 390, height: 760 });
  for (const look of looks) {
    const host = page.locator(`.host[data-look="${look}"][data-kind="picture-dictionary"]:not([data-wide])`);
    await host.evaluate(h => { const part = h.shadowRoot; part.querySelector('[data-sign="come"]').click(); });
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${folder}/large-${mode}-${look}.png` });
    await host.evaluate(h => h.shadowRoot.querySelector('dialog').close());
  }
} else for (let i = 0; i < looks.length; i += 4) {
  const boxes = [];
  for (const look of looks.slice(i, i + 4)) boxes.push(await page.locator(`#${look}`).evaluate(e => { const r = e.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; }));
  const top = boxes[0].top, height = Math.ceil(boxes.at(-1).bottom - top);
  await page.setViewportSize({ width: 1440, height: height + 80 });
  await page.evaluate(y => scrollTo(0, y), top - 66);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${folder}/${state}-${mode}-${i / 4 + 1}.png` });
}
await browser.close();
console.log(fileURLToPath(PAGE), looks.length, 'looks', mode, state);
