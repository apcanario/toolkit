// An error page on the bare markup: what the button does, what is heard, and where the focus can go.
// Read: design-system.service.gov.uk/patterns/page-not-found-pages/, www.w3.org/WAI/WCAG22/Understanding/status-messages.html.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';
import { drawn } from './drawn';

const PAGE = `<button id="before">Before</button>${bare('error-page').replace('<section ', '<section id="lost" ')}<button id="after">After</button>`;
const run = async (page: Page, f: string) => { await page.evaluate(f); await drawn(page); };
/** What one sees in the line that is heard. */
const words = (page: Page) => page.locator('[data-el="said"]').evaluate(e => (e as HTMLElement).innerText.trim());
const again = (page: Page) => page.locator('[data-el="action"]');
const FIRST = 'The fault is ours. What you wrote is saved.', VAIN = 'It still does not open. We know about it. Try again in some minutes.';
/** The app tries; end(true), end(false) or fail() is the answer. */
const TRIES = "root.addEventListener('partchange', e => { e.detail.until = new Promise((good, bad) => { window.end = good; window.fail = bad; }); });";

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`the title is a heading that the app can bring the focus to, and nothing takes the focus by itself${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, PAGE.replace(' tabindex="-1"', '').replace(' role="status"', ''), { shadow });
  expect(await at(page)).toBe(''); const title = page.getByRole('heading', { name: 'The orders do not open' }); await expect(title).toHaveAttribute('tabindex', '-1');
  await title.evaluate(e => (e as HTMLElement).focus()); expect(await at(page)).toBe('The orders do not open'); await expect(page.locator('[data-el="said"]')).toHaveRole('status');
});
test('by key: Tab goes to the ways on and not to the title', async ({ page }) => {
  await open(page, PAGE); await page.locator('#before').focus(); await press(page, 'Tab', 'Try again'); await press(page, 'Tab', 'Go to the start'); await press(page, 'Tab', 'After');
});
test('a try in vain: other words stand there and are heard, and the focus stays', async ({ page }) => {
  await open(page, PAGE, { app: TRIES }); expect(await words(page)).toBe(FIRST); await again(page).focus(); await page.keyboard.press('Enter');
  expect(await told(page)).toMatchObject([{ of: 'lost', action: true }]); await expect(again(page)).toHaveAttribute('aria-busy', 'true'); await page.keyboard.press('Space'); expect(await told(page), 'busy, so no second try').toEqual([]);
  await run(page, 'end(false)'); await expect(again(page)).not.toHaveAttribute('aria-busy'); expect(await words(page)).toBe(VAIN); expect(await at(page)).toBe('Try again');
  // the second bad end is heard too: its words go for a moment and come back
  await again(page).click(); await run(page, 'fail(new Error("no"))'); await expect(page.locator('[data-el="again"]')).toHaveCSS('visibility', 'hidden'); await expect(page.locator('[data-el="again"]')).toHaveCSS('visibility', 'visible'); expect(await words(page)).toBe(VAIN);
});
test('Enter that is held is one try', async ({ page }) => {
  await open(page, PAGE, { app: "root.addEventListener('partchange', e => { e.detail.until = false; });" }); await again(page).focus(); await page.keyboard.down('Enter');
  for (let i = 0; i < 4; i++) { await drawn(page); await page.keyboard.down('Enter'); } await page.keyboard.up('Enter'); expect((await told(page)).length).toBe(1);
  await page.keyboard.press('Enter'); expect((await told(page)).length, 'the next press counts').toBe(1);
});
test('a good end leaves the page to the app, and says nothing more', async ({ page }) => {
  await open(page, PAGE, { app: TRIES }); await again(page).click(); await run(page, 'end(false)'); expect(await words(page)).toBe(VAIN);
  await again(page).click(); await run(page, 'end()'); await expect(again(page)).not.toHaveAttribute('aria-busy'); expect(await words(page), 'its first words would be heard once more').toBe(VAIN); await expect(page.locator('#lost'), 'the app takes it away').toBeVisible();
});
test('the same element for another fault, or hidden and shown again, has its first words', async ({ page }) => {
  await open(page, PAGE, { app: TRIES }); await again(page).click(); await run(page, 'end(false)'); await run(page, "one('[data-el=title]').textContent = 'The invoices do not open'"); expect(await words(page)).toBe(FIRST);
  await again(page).click(); await run(page, 'end(false)'); await run(page, "one('#lost').hidden = true"); await run(page, "one('#lost').hidden = false"); expect(await words(page)).toBe(FIRST);
});
test('an answer that comes late says nothing about the page that stands there now', async ({ page }) => {
  await open(page, PAGE, { app: TRIES }); await again(page).click(); await run(page, "one('#lost').hidden = true"); await run(page, "one('#lost').hidden = false"); await expect(again(page)).not.toHaveAttribute('aria-busy'); await run(page, 'end(false)'); expect(await words(page)).toBe(FIRST);
});
test('another fault comes into the same element while it tries: its button is free', async ({ page }) => {
  await open(page, PAGE, { app: TRIES }); await again(page).click(); await expect(again(page)).toHaveAttribute('aria-busy', 'true'); await run(page, "one('[data-el=title]').textContent = 'The invoices do not open'"); await expect(again(page)).not.toHaveAttribute('aria-busy');
  await run(page, 'end(false)'); expect(await words(page)).toBe(FIRST); await told(page); await again(page).click(); expect((await told(page)).length).toBe(1);
});
test('the app puts the real page there in its listener: the focus goes nowhere else', async ({ page }) => {
  await open(page, PAGE, { app: "root.addEventListener('partchange', e => { e.target.outerHTML = '<h1 id=\"real\">Orders</h1><button>New order</button>'; });" }); await again(page).focus(); await page.keyboard.press('Enter'); await expect(page.locator('#real')).toBeVisible(); expect(await at(page), 'not to the button under it').toBe('');
});
test('the app says no, or draws it: the library leaves it alone. A button that is off does nothing', async ({ page }) => {
  await open(page, PAGE, { app: `${TRIES} window.no = () => true;` }); await again(page).click(); await expect(again(page)).not.toHaveAttribute('aria-busy');
  await open(page, PAGE.replace('id="lost"', 'id="lost" data-controlled').replace(' role="status"', ''), { app: TRIES }); await again(page).click(); expect((await told(page)).length).toBe(1); await expect(again(page)).not.toHaveAttribute('aria-busy'); expect(await page.locator('[data-el="said"]').getAttribute('role')).toBe(null);
  await open(page, PAGE.replace('data-el="action"', 'data-el="action" aria-disabled="true"')); await again(page).click({ force: true }); expect(await told(page)).toEqual([]);
});
test('one press marks the whole number of the fault', async ({ page }) => {
  await open(page, PAGE); await page.locator('[data-el="number"]').click(); expect(await page.evaluate(() => getSelection()!.toString())).toBe('7F3-19');
});
test('no word goes out of a narrow page, and the ways stand under each other there', async ({ page }) => {
  await page.setViewportSize({ width: 120, height: 700 }); await open(page, PAGE.replace('The orders do not open', 'Donaudampfschifffahrtsgesellschaftsrechnungen')); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(120);
  const [a, b] = [(await again(page).boundingBox())!, (await page.locator('[data-el="offer"]').boundingBox())!]; expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
});
test('axe finds nothing: each kind, busy, and after a try in vain', async ({ page }) => {
  const clean = async (when: string) => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations.map(v => v.id), when).toEqual([]);
  await open(page, `<main>${bare('error-page').replace(/h2/g, 'h1')}</main>`, { app: TRIES }); for (const kind of ['missing', 'closed', 'fault']) { await run(page, `one('[data-part="error-page"]').dataset.kind = '${kind}'`); await clean(kind); }
  await again(page).click(); await clean('busy'); await run(page, 'end(false)'); await clean('in vain');
});
