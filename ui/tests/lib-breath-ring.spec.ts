// The level in a breath ring: what the app says, what is heard, and that it stands still while the ring moves; its colours in each theme of the base.
import { expect, test, type Page } from '@playwright/test';
import { BASED, bareOf, clean, contrast, openTaken } from './taken';

const HTML = bareOf('instruments/breath-ring.level.html') + `<script type="module">import * as ring from './lib/instruments/breath-ring.js'; import { mount } from './lib/core.js'; mount(document); Object.assign(window, { ring, part: document.querySelector('[data-part]'), now: null }); window.ready = 1</script>`;
const level = (page: Page) => page.getByRole('meter', { name: 'Time that is over' });
const show = async (page: Page, now: object) => { await page.evaluate(n => { const w = window as any; w.now = n; w.ring.follow(w.part, () => w.now); }, now); };
test.afterAll(clean);

test('the level is that of the app, at rest and while it runs, and does not breathe', async ({ page }) => {
  await openTaken(page, 'rcl', ['breath-ring'], HTML.replace('aria-valuenow="0"', 'aria-valuenow="30"')); await page.waitForFunction(() => (window as any).ready);
  const drawn = () => level(page).evaluate(el => el.style.getPropertyValue('--level')), box = () => level(page).evaluate(el => { const r = el.getBoundingClientRect(); return [r.width, r.top]; });
  expect(await drawn()).toBe('0.3'); // of the markup
  await show(page, { text: 'Unwind', level: .5 }); await expect(level(page)).toHaveAttribute('aria-valuenow', '50'); expect(await drawn()).toBe('0.5');
  await show(page, { at: 0, key: 'a', word: 'in', level: .75 }); await expect(level(page)).toHaveAttribute('aria-valuenow', '75'); const small = await box();
  await show(page, { at: 1, key: 'a', word: 'in' }); await expect.poll(() => page.locator('[data-el="ring"]').evaluate(el => el.style.getPropertyValue('--at'))).toBe('1.0000');
  expect(await box()).toEqual(small); expect(await drawn(), 'no level in the clock: it stays').toBe('0.75');
  for (const [said, is] of [[-1, '0'], [7, '100'], [Number.NaN, '0']] as const) { await show(page, { text: '', level: said }); await expect(level(page)).toHaveAttribute('aria-valuenow', is); }
});

for (const theme of BASED) test(`${theme}: the words can be read on the level, and its line can be seen`, async ({ page }) => {
  for (const mode of ['light', 'dark']) {
    await openTaken(page, theme, ['breath-ring'], HTML, { mode });
    const [line, ring] = await page.evaluate(() => [parseFloat(getComputedStyle(document.querySelector('[data-el="level"]')!, '::after').top), parseFloat(getComputedStyle(document.querySelector('[data-el="ring"]')!).borderTopWidth)]);
    expect(line, `${mode}: a full breath does not cover the line`).toBeGreaterThan(ring + 1);
    const own = await page.locator('[data-part="breath-ring"]').evaluate(el => getComputedStyle(el).backgroundColor); // the window that a theme puts it in
    const on = (ink: string, ...grounds: string[]) => contrast(page, '[data-part="breath-ring"]', ink, ['var(--a-ground)', own, ...grounds]);
    expect(await on('var(--a-ink)', 'var(--a-soft)'), `${mode}: words`).toBeGreaterThanOrEqual(4.5);
    expect(Math.max(await on('var(--a-ink-loud)'), await on('var(--a-ink-loud-edge)')), `${mode}: the line`).toBeGreaterThanOrEqual(3);
  }
});
