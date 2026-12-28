// The menu of the products of a firm on the bare markup: links in a nav, by key, by mouse, in a top bar.
// Read: www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const HTML = bare('product-menu').replace('data-el="opener"', 'data-el="opener" id="b"'), PAGE = `<header>${HTML}<button id="next">Next</button></header>`;
const box = (page: Page) => page.locator('[data-el="box"]'), opener = (page: Page) => page.getByRole('button', { name: 'Products', exact: true }), link = (page: Page, name: string) => page.locator('[data-el="link"]', { hasText: name });
const begin = async (page: Page) => { await opener(page).focus(); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); };

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all by key: open, through the links, Escape; the focus is back on the button', async ({ page }) => {
    await open(page, PAGE, { shadow }); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false'); await begin(page); await expect(opener(page)).toHaveAttribute('aria-expanded', 'true'); await expect(opener(page), 'the focus stays until a person goes on').toBeFocused();
    await press(page, 'Tab', 'Tern Invoices and payments'); await press(page, 'Tab', 'Kite Orders of the shop'); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); await expect(opener(page)).toBeFocused(); await expect(opener(page)).toHaveAttribute('aria-expanded', 'false');
  });
  test('Enter on a link goes there and closes the box, and the focus is back; also when the app takes the click', async ({ page }) => {
    await open(page, PAGE, { shadow }); await begin(page); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); expect(page.url()).toMatch(/#kite$/); await expect(opener(page)).toBeFocused();
    await page.evaluate("root.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); }, true)"); await begin(page); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await expect(box(page)).toBeHidden(); expect(page.url()).toMatch(/#kite$/); await expect(opener(page)).toBeFocused();
  });
  test('the rest comes after a press, with the focus on its first link, and is away the next time', async ({ page }) => {
    await open(page, PAGE, { shadow }); await begin(page); await expect(link(page, 'Plover')).toBeHidden(); for (let i = 0; i < 5; i++) await page.keyboard.press('Tab'); expect(await at(page)).toBe('All 6 products'); await told(page); await page.keyboard.press('Enter'); await expect(link(page, 'Plover')).toBeFocused(); await expect(page.locator('[data-el="more"]')).toBeHidden(); expect(await told(page)).toEqual([{ of: 'product-menu', all: true }]);
    await press(page, 'Tab', 'Swift Trips and receipts'); await page.keyboard.press('Escape'); await expect(opener(page)).toBeFocused(); await begin(page); await expect(link(page, 'Plover')).toBeHidden(); await expect(page.locator('[data-el="more"]')).toBeVisible();
  });
});
test('Tab out of the box closes it and goes on in the page; Shift+Tab goes back to the button', async ({ page }) => {
  await open(page, PAGE); await begin(page); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await expect(opener(page)).toBeFocused(); await expect(box(page)).toBeVisible(); for (let i = 0; i < 5; i++) await page.keyboard.press('Tab'); expect(await at(page)).toBe('All 6 products'); await page.keyboard.press('Tab'); await expect(page.locator('#next')).toBeFocused(); await expect(box(page)).toBeHidden();
});
test('by mouse: the button opens and closes, a press beside it closes, a link closes; with Ctrl the box stays', async ({ page, context }) => {
  await open(page, `${PAGE}<p id="beside" style="margin-top: 400px">Beside</p>`); await opener(page).click(); await expect(box(page)).toBeVisible(); await opener(page).click(); await expect(box(page)).toBeHidden(); await opener(page).click(); await page.locator('#beside').click(); await expect(box(page)).toBeHidden(); await opener(page).click(); await link(page, 'Heron').click(); await expect(box(page)).toBeHidden(); expect(page.url()).toMatch(/#heron$/);
  await opener(page).click(); const other = context.waitForEvent('page'); await link(page, 'Wren').click({ modifiers: ['ControlOrMeta'] }); await (await other).close(); await expect(box(page)).toBeVisible(); expect(page.url()).toMatch(/#heron$/);
});
test('a product of now that is in the rest: all of them show, each time', async ({ page }) => {
  await open(page, PAGE.replace(' aria-current="true"', '').replace('href="#swift"', 'href="#swift" aria-current="true"')); for (let i = 0; i < 2; i++) { await begin(page); await expect(link(page, 'Swift')).toBeVisible(); await expect(page.locator('[data-el="more"]')).toBeHidden(); await page.keyboard.press('Escape'); }
});
test('a key that is held opens it one time, and follows no link', async ({ page }) => {
  await open(page, PAGE); await opener(page).focus(); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(box(page)).toBeVisible(); for (let i = 0; i < 5; i++) await page.keyboard.press('Tab'); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(link(page, 'Plover')).toBeFocused(); await expect(box(page)).toBeVisible(); expect(page.url()).not.toContain('#');
});
test('the app says no; with data-controlled it draws the rest, and the focus goes there', async ({ page }) => {
  await open(page, PAGE); await page.evaluate('window.no = d => d.open'); await opener(page).click(); await expect(box(page)).toBeHidden(); await page.evaluate('window.no = d => d.all'); await opener(page).click(); await page.locator('[data-el="more"]').click(); await expect(link(page, 'Plover')).toBeHidden();
  await open(page, PAGE.replace('data-el="product-menu"', 'data-el="product-menu" data-controlled').replace('data-el="opener"', 'data-el="opener" popovertarget="x"').replace('data-el="box"', 'data-el="box" id="x" aria-label="Products"'), { app: "root.addEventListener('partchange', e => { if (e.detail.all) one('[data-el=\"rest\"]').hidden = false; });" }); await begin(page); await page.locator('[data-el="more"]').click(); await expect(link(page, 'Plover')).toBeFocused(); await page.keyboard.press('Escape'); await expect(opener(page)).toBeFocused(); await expect(page.locator('[data-el="rest"]'), 'what the app drew stays').not.toHaveAttribute('hidden');
});
test('in a top bar: it stays in the row, the bar folds its pages as before, and Escape closes the box alone', async ({ page }) => {
  await open(page, bare('top-bar').replace('<a data-el="name"', `${HTML}<a data-el="name"`), { css: '[data-part="top-bar"] > *, [data-part="top-bar"] a { padding: 6px 12px }' }); await page.setViewportSize({ width: 390, height: 700 }); await expect(page.locator('#pages')).toBeHidden(); await expect(opener(page)).toBeVisible(); await begin(page); await page.keyboard.press('Tab'); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); await expect(opener(page)).toBeFocused(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
test('columns as --products says; in a low window the box scrolls', async ({ page }) => {
  const cols = () => page.locator('[data-el="list"] > li').evaluateAll(all => new Set(all.map(e => Math.round(e.getBoundingClientRect().left))).size); await open(page, PAGE); await begin(page); expect(await cols()).toBe(1); await open(page, PAGE, { css: '[data-el="box"] { --products: 2; width: 400px }' }); await begin(page); expect(await cols()).toBe(2); await page.setViewportSize({ width: 400, height: 120 }); await expect.poll(async () => { const b = (await box(page).boundingBox())!; return b.y + b.height; }).toBeLessThanOrEqual(120);
});
test('axe finds nothing: closed, open, and with all of them', async ({ page }) => {
  const look = async (is: string) => expect((await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`), is).toEqual([]);
  await open(page, `${PAGE}<main><h1>Invoices</h1></main>`); await look('closed'); await begin(page); await expect(page.getByRole('navigation', { name: 'Products' })).toBeVisible(); await expect(page.getByRole('link', { name: 'Tern Invoices and payments' })).toHaveAttribute('aria-current', 'true'); await look('open'); await page.locator('[data-el="more"]').click(); await look('all of them');
});
