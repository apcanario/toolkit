// The number field on the bare markup: minus, plus and the keys round a native number input, and what the form sends.
// Read: www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.id || e.dataset.el : ''; });
const boxes = (page: Page) => page.getByRole('spinbutton', { name: 'Boxes', exact: true }), load = (page: Page) => page.getByRole('spinbutton', { name: 'Weight of one in kilograms', exact: true });
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }), LESS = 'One box less', MORE = 'One box more';
const off = async (page: Page, less: boolean, more: boolean) => { await expect(press(page, LESS)).toHaveAttribute('aria-disabled', String(less)); await expect(press(page, MORE)).toHaveAttribute('aria-disabled', String(more)); };
/** What the form would send now. */
const sent = (page: Page, form = 'f') => page.evaluate(id => [...new FormData((window as any).root.getElementById(id))].map(([k, v]) => `${k}=${v}`), form);
const FORM = (inside: string) => `<form id="f">${inside}<button id="send">Send</button><button type="reset" id="reset">Reset</button></form>`;
const HEARS = 'window.heard = []; for (const t of ["input", "change"]) root.addEventListener(t, e => heard.push(`${t} ${e.target.id} ${e.target.value}`)); window.sent = []; root.addEventListener("submit", e => { e.preventDefault(); sent.push([...new FormData(e.target)].join(" ")); });';
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0));

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a press goes one step, and the app hears it before, and as if it was typed', async ({ page }) => {
    await open(page, bare('number-field'), { shadow, app: HEARS });
    await press(page, MORE).click(); await expect(boxes(page)).toHaveValue('4'); await press(page, LESS).click(); await press(page, LESS).click(); await expect(boxes(page)).toHaveValue('2');
    expect((await told(page)).filter(e => 'value' in e)).toEqual(['4', '3', '2'].map(value => ({ of: 'number-field', value })));
    expect(await heard(page)).toEqual(['4', '3', '2'].flatMap(n => [`input boxes ${n}`, `change boxes ${n}`]));
  });
  test('by key: the arrows go one press, the page keys ten, to the end and no further; Home and End move the caret', async ({ page }) => {
    await open(page, bare('number-field'), { shadow }); await boxes(page).focus();
    for (const [key, value] of [['ArrowUp', '4'], ['ArrowDown', '3'], ['PageUp', '12'], ['ArrowUp', '12'], ['PageDown', '2'], ['PageDown', '1'], ['ArrowDown', '1']]) { await page.keyboard.press(key); await expect(boxes(page), key).toHaveValue(value); }
    await page.keyboard.press('End'); await page.keyboard.type('0'); await expect(boxes(page)).toHaveValue('10'); await page.keyboard.press('Home'); await expect(boxes(page)).toHaveValue('10'); await page.keyboard.press('Delete'); await expect(boxes(page)).toHaveValue('0');
    expect(await at(page)).toBe('boxes');
  });
  test('one stop of the keyboard for each field, and the two buttons have names', async ({ page }) => {
    await open(page, bare('number-field').replaceAll(' tabindex="-1"', ''), { shadow }); await page.keyboard.press('Tab'); expect(await at(page)).toBe('boxes'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('load');
    for (const name of [LESS, MORE, 'Half a kilogram less', 'Half a kilogram more']) await expect(press(page, name)).toBeVisible();
  });
});
test('data-by: one press goes further than the smallest step, and what one types may still be on each step; no parts of a number are lost', async ({ page }) => {
  await open(page, bare('number-field')); const more = press(page, 'Half a kilogram more'), less = press(page, 'Half a kilogram less');
  await more.click(); await expect(load(page)).toHaveValue('3'); await load(page).fill('0.1'); await more.click(); await expect(load(page)).toHaveValue('0.6'); await load(page).press('PageUp'); await expect(load(page)).toHaveValue('5.6'); await less.click(); await expect(load(page)).toHaveValue('5.1');
  expect(await load(page).evaluate((e: HTMLInputElement) => e.validity.valid)).toBe(true); await load(page).fill('0.2'); await less.click(); await expect(load(page)).toHaveValue('0'); await expect(less).toHaveAttribute('aria-disabled', 'true');
});
test('a button that has nowhere to go is off, also while one types and when the app moves the end; empty begins at the least', async ({ page }) => {
  await open(page, bare('number-field')); await off(page, false, false);
  await boxes(page).fill('12'); await off(page, false, true); await press(page, MORE).click({ force: true }); await expect(boxes(page)).toHaveValue('12'); await boxes(page).fill('1'); await off(page, true, false);
  await boxes(page).fill('99'); await off(page, false, true); await press(page, LESS).click(); await expect(boxes(page)).toHaveValue('12');
  for (const name of [LESS, MORE]) { await boxes(page).fill(''); await off(page, false, false); await press(page, name).click(); await expect(boxes(page), name).toHaveValue('1'); }
  await boxes(page).evaluate(e => e.setAttribute('max', '1')); await off(page, true, true); await boxes(page).evaluate(e => e.setAttribute('min', '0')); await off(page, false, true);
  await boxes(page).evaluate((e: HTMLInputElement) => { e.value = '0'; (window as any).sync(e.closest('[data-part="number-field"]')); }); await off(page, true, false);
});
test('any number may be right: with step="any" a press goes to the next whole one', async ({ page }) => {
  await open(page, bare('number-field').replace('min="1" max="12"', 'step="any"')); await boxes(page).fill('2.3'); await press(page, MORE).click(); await expect(boxes(page)).toHaveValue('3'); await expect(boxes(page)).toHaveAttribute('step', 'any');
  await boxes(page).fill('2.3'); await boxes(page).press('ArrowDown'); await expect(boxes(page)).toHaveValue('2');
});
test('it goes with the form as the browser\'s own number does: pressed, typed, empty, wrong, off, in a fieldset that is off, and after a reset', async ({ page }) => {
  const twin = '<label>Twin<input id="twin" name="twin" type="number" min="1" max="12" required value="3"></label>';
  await open(page, FORM(`<fieldset id="set">${bare('number-field')}${twin}</fieldset>`)); const pair = async (want: string | null) => { const all = await sent(page), of = (name: string) => all.filter(e => e.startsWith(`${name}=`)).map(e => e.split('=')[1]); expect(of('boxes')).toEqual(want === null ? [] : [want]); expect(of('twin')).toEqual(of('boxes')); };
  const twinned = async (value: string) => { await page.locator('#twin').fill(value); };
  await pair('3'); await press(page, MORE).click(); await twinned('4'); await pair('4'); await boxes(page).fill('7'); await twinned('7'); await pair('7'); await boxes(page).fill(''); await twinned(''); await pair(''); await boxes(page).fill('99'); await twinned('99'); await pair('99');
  const valid = (id: string) => page.locator(`#${id}`).evaluate((e: HTMLInputElement) => [e.validity.rangeOverflow, e.validity.valueMissing, e.validity.valid]); expect(await valid('boxes')).toEqual(await valid('twin'));
  await page.locator('#reset').click(); await pair('3'); await off(page, false, false);
  await page.locator('#set').evaluate((e: HTMLFieldSetElement) => { e.disabled = true; }); await pair(null); await page.locator('#set').evaluate((e: HTMLFieldSetElement) => { e.disabled = false; }); await pair('3');
  for (const id of ['boxes', 'twin']) await page.locator(`#${id}`).evaluate((e: HTMLInputElement) => { e.disabled = true; }); await pair(null); await off(page, true, true); await press(page, MORE).click({ force: true }); await expect(boxes(page)).toHaveValue('3');
});
test('Enter sends the form with the number, and a wrong one is stopped', async ({ page }) => {
  await open(page, FORM(bare('number-field')).replace('<form', '<form data-part="form"'), { app: HEARS }); const all = () => page.evaluate(() => (window as any).sent);
  await boxes(page).press('ArrowUp'); await boxes(page).press('Enter'); expect(await all()).toEqual(['boxes,4 load,2.5']); await expect(boxes(page)).toHaveValue('4');
  await boxes(page).fill('40'); await boxes(page).press('Enter'); expect(await all()).toHaveLength(1); await expect(page.getByText('Write a whole number, 1 to 12')).toBeVisible();
});
test('it is a field: a wrong number shows its error, nobody changes what was typed, and a press that repairs it takes the error away', async ({ page }) => {
  await open(page, bare('number-field')); const error = page.getByText('Write a whole number, 1 to 12'); await expect(boxes(page)).toHaveAccessibleDescription('1 to 12');
  await boxes(page).fill('40'); await expect(error).toBeHidden(); await page.keyboard.press('Tab'); await expect(error).toBeVisible(); await expect(boxes(page)).toHaveValue('40'); await expect(boxes(page)).toHaveAttribute('aria-invalid', 'true');
  await press(page, LESS).click(); await expect(boxes(page)).toHaveValue('12'); await expect(error).toBeHidden(); await expect(boxes(page)).toHaveAttribute('aria-invalid', 'false');
});
test('a wheel over the number that has the focus scrolls the page and leaves the number', async ({ page }) => {
  await open(page, `${bare('number-field')}<div style="height: 3000px"></div>`); await boxes(page).focus(); await boxes(page).hover(); await page.mouse.wheel(0, 60);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(20); await expect(boxes(page)).toHaveValue('3'); await expect(boxes(page)).toBeEditable(); expect(await at(page)).toBe('boxes');
});
test('with a mouse the focus goes to the number; with a finger it stays where it was, so no keyboard comes up', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true }), page = await context.newPage(); await open(page, bare('number-field'));
  await press(page, MORE).tap(); await expect(boxes(page)).toHaveValue('4'); expect(await at(page)).toBe(''); await load(page).focus(); await press(page, MORE).tap(); await expect(boxes(page)).toHaveValue('5'); expect(await at(page)).toBe('load');
  await press(page, MORE).click(); expect(await at(page)).toBe('boxes'); await page.keyboard.press('ArrowUp'); await expect(boxes(page)).toHaveValue('7'); await context.close();
});
test('the app says no; with data-controlled the library writes nothing; read only stays; a key with Ctrl or Shift is the browser\'s', async ({ page }) => {
  await open(page, bare('number-field'), { app: HEARS }); const part = page.locator('[data-part="number-field"]').first();
  await page.evaluate(() => { (window as any).no = (d: any) => 'value' in d; }); await press(page, MORE).click(); await boxes(page).press('ArrowUp'); await expect(boxes(page)).toHaveValue('3'); expect(await heard(page)).toEqual([]); await page.evaluate(() => { (window as any).no = null; }); await told(page);
  await part.evaluate(e => e.setAttribute('data-controlled', '')); await press(page, MORE).click(); await expect(boxes(page)).toHaveValue('3'); expect((await told(page)).filter(e => 'value' in e)).toEqual([{ of: 'number-field', value: '4' }]); await boxes(page).fill('12'); await off(page, false, false); await boxes(page).fill('3'); await part.evaluate(e => e.removeAttribute('data-controlled'));
  await told(page); await boxes(page).focus(); await page.keyboard.press('Control+PageUp'); await page.keyboard.press('Shift+PageUp'); expect((await told(page)).filter(e => 'value' in e)).toEqual([]);
  await boxes(page).evaluate((e: HTMLInputElement) => { e.readOnly = true; (window as any).sync(e.closest('[data-part="number-field"]')); }); await off(page, true, true); await boxes(page).press('ArrowUp'); await boxes(page).press('PageUp'); await press(page, MORE).click({ force: true }); await expect(boxes(page)).toHaveValue('3'); await expect(boxes(page)).toHaveAttribute('readonly', '');
});
test('the number takes the room that is left, with no small arrows of the browser, also when it is narrow and from right to left', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, bare('number-field'), { dir, css: '#host { width: 180px } input { box-sizing: border-box } button { min-width: 0; width: 44px; padding: 0 }' });
    const b = await page.evaluate(() => [...document.querySelectorAll('[data-part="number-field"]')].map(e => { const kids = [...e.children].map(c => c.getBoundingClientRect()); return { w: e.getBoundingClientRect().width, all: kids.map(k => Math.round(k.width)), x: kids.map(k => k.x) }; }));
    for (const one of b) { expect(one.w).toBe(180); expect(one.all).toEqual([92, 44, 44]); expect(one.x[0] < one.x[1] && one.x[1] < one.x[2]).toBe(dir === ''); }
    expect(await boxes(page).evaluate(e => getComputedStyle(e).appearance)).toBe('textfield');
  }
});
test('axe finds nothing: at rest, at an end, wrong and off', async ({ page }) => {
  await open(page, `<main><h1>A parcel</h1>${bare('number-field').replaceAll('less"></button>', 'less">−</button>').replaceAll('more"></button>', 'more">+</button>')}</main>`); const axe = async () => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
  await axe(); await boxes(page).fill('40'); await page.keyboard.press('Tab'); await expect(page.getByText('Write a whole number, 1 to 12')).toBeVisible(); await axe(); await load(page).evaluate((e: HTMLInputElement) => { e.disabled = true; }); await axe();
});
