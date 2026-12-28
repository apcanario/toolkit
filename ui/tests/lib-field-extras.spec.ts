// The field with extras on the bare markup: a unit before or after the input, and a password that one can see.
// Read: www.w3.org/WAI/ARIA/apg/patterns/button/ (a button that is on or off keeps its name) and WCAG 2.2, 3.3.8.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e?.id || e?.dataset.el || ''; });
const input = (page: Page, id: string) => page.locator(`#${id}`), show = (page: Page) => page.getByRole('button', { name: 'Show the password', exact: true });
const caret = (page: Page) => input(page, 'secret').evaluate((e: HTMLInputElement) => [e.selectionStart, e.selectionEnd]);

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a unit is no part of the value and no stop of the keyboard; a press on it goes to the input', async ({ page }) => {
    await open(page, bare('field-extras'), { shadow });
    await page.getByText('€', { exact: true }).click(); expect(await at(page)).toBe('cost'); await page.getByText('kg', { exact: true }).click(); expect(await at(page)).toBe('mass');
    await expect(page.getByRole('textbox', { name: 'Price in euros', exact: true })).toHaveValue('240.00');
    await input(page, 'cost').focus(); for (const next of ['mass', 'secret', 'show']) { await page.keyboard.press('Tab'); expect(await at(page)).toBe(next); }
    for (const unit of ['€', 'kg']) await expect(page.getByText(unit, { exact: true })).toHaveAttribute('aria-hidden', 'true');
  });
  test('the password is seen and hidden again, by mouse and by key; the caret, the focus and the name stay', async ({ page }) => {
    await open(page, bare('field-extras'), { shadow }); const secret = input(page, 'secret'); await expect(secret).toHaveAttribute('type', 'password');
    await secret.focus(); await secret.evaluate((e: HTMLInputElement) => e.setSelectionRange(3, 5)); await show(page).click();
    await expect(secret).toHaveAttribute('type', 'text'); await expect(show(page)).toHaveAttribute('aria-pressed', 'true'); expect(await at(page), 'one goes on typing').toBe('secret'); expect(await caret(page)).toEqual([3, 5]);
    await page.keyboard.type('X'); await expect(secret).toHaveValue('quiX-river');
    await show(page).focus(); await page.keyboard.press('Space'); await expect(secret).toHaveAttribute('type', 'password'); expect(await at(page)).toBe('show'); await page.keyboard.press('Enter'); await expect(secret).toHaveAttribute('type', 'text');
    expect((await told(page)).filter(e => 'shown' in e)).toEqual([{ of: 'field-extras', shown: true }, { of: 'field-extras', shown: false }, { of: 'field-extras', shown: true }]);
  });
});
test('a unit with no aria-hidden gets it, and what the app wrote stays', async ({ page }) => {
  await open(page, bare('field-extras').replaceAll(' aria-hidden="true"', '').replace('data-el="after"', 'data-el="after" aria-hidden="false"'));
  await expect(page.getByText('€', { exact: true })).toHaveAttribute('aria-hidden', 'true'); await expect(page.getByText('kg', { exact: true })).toHaveAttribute('aria-hidden', 'false');
});
test('a password that is seen is not corrected, and is sent and reset as a password', async ({ page }) => {
  await open(page, `<form id="f">${bare('field-extras')}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`, { app: 'window.types = []; root.addEventListener("submit", e => { e.preventDefault(); types.push(one("#secret").type); });' }); const secret = input(page, 'secret');
  await expect(secret).toHaveAttribute('spellcheck', 'false'); await expect(secret).toHaveAttribute('autocapitalize', 'none');
  await show(page).click(); await page.locator('#send').click(); expect(await page.evaluate(() => (window as any).types)).toEqual(['password']); await expect(show(page)).toHaveAttribute('aria-pressed', 'false');
  await show(page).click(); await page.locator('#reset').click(); await expect(secret).toHaveAttribute('type', 'password'); await expect(show(page)).toHaveAttribute('aria-pressed', 'false');
});
test('a form that is wrong is stopped and nothing is sent: the password stays as it is', async ({ page }) => {
  await open(page, `<form data-part="form" id="f"><div data-el="errors" hidden><h2 data-el="heading">Repair</h2><ul data-el="list"></ul></div>${bare('field-extras')}<button id="send">Send</button></form>`, { app: 'root.addEventListener("submit", e => e.preventDefault());' });
  await show(page).click(); await input(page, 'cost').fill('x'); await page.locator('#send').click(); await expect(input(page, 'secret')).toHaveAttribute('type', 'text');
  await input(page, 'cost').fill('12'); await page.locator('#send').click(); await expect(input(page, 'secret')).toHaveAttribute('type', 'password');
});
test('the app says no; it writes the state itself; with data-controlled the library writes nothing', async ({ page }) => {
  await open(page, bare('field-extras')); const secret = input(page, 'secret'), part = page.locator('[data-part="field-extras"]').last();
  await page.evaluate(() => { (window as any).no = (d: any) => 'shown' in d; }); await show(page).click(); await expect(secret).toHaveAttribute('type', 'password'); await expect(show(page)).toHaveAttribute('aria-pressed', 'false'); await page.evaluate(() => { (window as any).no = null; });
  await show(page).evaluate(e => e.setAttribute('aria-pressed', 'true')); await expect(secret).toHaveAttribute('type', 'text'); await show(page).click(); await expect(secret).toHaveAttribute('type', 'password');
  await part.evaluate(e => e.setAttribute('data-controlled', '')); await told(page); await show(page).click(); await expect(secret).toHaveAttribute('type', 'password'); expect((await told(page)).filter(e => 'shown' in e)).toEqual([{ of: 'field-extras', shown: true }]);
  await part.evaluate(e => e.removeAttribute('data-controlled')); await show(page).evaluate(e => e.setAttribute('aria-disabled', 'true')); await show(page).click({ force: true }); await expect(secret).toHaveAttribute('type', 'password');
});
test('it is a field: a wrong price shows its error, and the input says it; hint and error are heard with it', async ({ page }) => {
  await open(page, bare('field-extras')); const cost = input(page, 'cost'); await expect(cost).toHaveAccessibleDescription('With or without cents');
  await cost.fill('twelve'); await page.keyboard.press('Tab'); await expect(page.getByText('Write a price, as 12.50')).toBeVisible(); await expect(cost).toHaveAttribute('aria-invalid', 'true'); await expect(cost).toHaveAccessibleDescription('With or without cents Write a price, as 12.50');
  await cost.fill('12,50'); await expect(page.getByText('Write a price, as 12.50')).toBeHidden(); await expect(cost).toHaveAttribute('aria-invalid', 'false');
});
test('the input takes the room that is left, also when it is narrow and from right to left', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, bare('field-extras'), { dir, css: '#host { width: 180px } input { box-sizing: border-box }' });
    const b = await page.evaluate(() => [...document.querySelectorAll('[data-part="field-extras"]')].map(e => { const w = e.getBoundingClientRect(), kids = [...e.children].map(c => c.getBoundingClientRect()); return { w: w.width, sum: kids.reduce((n, r) => n + r.width, 0), first: kids[0].x, last: kids[1].x }; }));
    for (const one of b) { expect(one.w).toBe(180); expect(Math.abs(one.sum - 180)).toBeLessThan(1); expect(one.first < one.last).toBe(dir === ''); }
  }
});
test('axe finds nothing: a unit, an error and a password that is seen', async ({ page }) => {
  await open(page, `<main><h1>A parcel</h1>${bare('field-extras')}</main>`); await show(page).click(); await input(page, 'cost').fill('x'); await page.keyboard.press('Tab');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
});
