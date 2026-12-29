// The number field on the bare markup: minus, plus and the keys round a native number input, and what the form sends.
// Read: www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { tap } from './lib-bare';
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
test('any number may be right: with step="any" a press adds data-by, or one, to what is there', async ({ page }) => {
  await open(page, bare('number-field').replace('min="1" max="12"', 'min="0.5" max="12" step="any"').replace('step="0.1"', 'step="any"')); await boxes(page).fill('2.3'); await press(page, MORE).click(); await expect(boxes(page)).toHaveValue('3.3'); await expect(boxes(page)).toHaveAttribute('step', 'any');
  await boxes(page).press('PageDown'); await expect(boxes(page)).toHaveValue('0.5'); await off(page, true, false); await boxes(page).fill(''); await press(page, MORE).click(); await expect(boxes(page)).toHaveValue('1');
  await load(page).fill('0.1'); await press(page, 'Half a kilogram more').click(); await expect(load(page)).toHaveValue('0.6'); await press(page, 'Half a kilogram less').click(); await expect(load(page)).toHaveValue('0.1');
});
test('with step="any" the page keys add up with no long tail, small numbers too, and the word may be in capitals', async ({ page }) => {
  await open(page, bare('number-field').replace('min="0" step="0.1" data-by="0.5"', 'step="ANY" data-by="0.07"')); const by = (value: string) => load(page).evaluate((e, value) => { e.setAttribute('data-by', value); }, value);
  for (const [step, from, key, to] of [['0.07', '0', 'PageUp', '0.7'], ['0.57', '1.5', 'PageUp', '7.2'], ['0.57', '7.2', 'PageDown', '1.5'], ['0.0000001', '1', 'ArrowUp', '1.0000001'], ['1', '1e-7', 'ArrowUp', '1.0000001']]) { await by(step); await load(page).fill(from); await load(page).press(key); await expect(load(page), `${from} ${key} by ${step}`).toHaveValue(to); }
});
test('a reset that the app stops leaves the error', async ({ page }) => {
  await open(page, FORM(bare('number-field')), { app: 'root.addEventListener("reset", e => { if (window.stay) e.preventDefault(); });' }); const error = page.getByText('Write a whole number, 1 to 12');
  await boxes(page).fill('40'); await page.keyboard.press('Tab'); await expect(error).toBeVisible(); await page.evaluate(() => { (window as any).stay = true; }); await page.locator('#reset').click(); await page.waitForTimeout(50); await expect(boxes(page)).toHaveValue('40'); await expect(error).toBeVisible();
  await page.evaluate(() => { (window as any).stay = false; }); await page.locator('#reset').click(); await expect(boxes(page)).toHaveValue('3'); await expect(error).toBeHidden();
});
test('a fieldset that goes off or on takes the buttons along, and one press after it counts', async ({ page }) => {
  await open(page, `<fieldset id="set" disabled>${bare('number-field')}</fieldset>`); const set = (on: boolean) => page.locator('#set').evaluate((e: HTMLFieldSetElement, on) => { e.disabled = !on; }, on);
  await off(page, true, true); await set(true); await off(page, false, false); await press(page, MORE).click(); await expect(boxes(page)).toHaveValue('4'); await set(false); await off(page, true, true);
});
test('what the app changed without a word: a press looks again, so a stale sign neither stops nor changes a number', async ({ page }) => {
  await open(page, bare('number-field')); await boxes(page).evaluate((e: HTMLInputElement) => { e.readOnly = true; }); await press(page, MORE).click(); await expect(boxes(page)).toHaveValue('3'); await boxes(page).evaluate((e: HTMLInputElement) => { e.readOnly = false; e.value = '12'; });
  await press(page, LESS).click({ force: true }); await expect(boxes(page)).toHaveValue('11'); await boxes(page).fill('12'); await off(page, false, true); await boxes(page).evaluate((e: HTMLInputElement) => { e.value = '5'; }); await press(page, MORE).click({ force: true }); await expect(boxes(page)).toHaveValue('6');
});
test('a number outside its form is reset with it, and its error goes', async ({ page }) => {
  await open(page, `<form id="f"><button type="reset" id="reset">Reset</button></form>${bare('number-field').replace('id="boxes"', 'id="boxes" form="f"')}`); const error = page.getByText('Write a whole number, 1 to 12');
  await boxes(page).fill('40'); await page.keyboard.press('Tab'); await expect(error).toBeVisible(); await off(page, false, true); await page.locator('#reset').click(); await expect(boxes(page)).toHaveValue('3'); await expect(error).toBeHidden(); await off(page, false, false);
});
test('an app that draws the part again when it hears the number keeps the focus, and hears the change', async ({ page }) => {
  for (const type of ['partchange', 'input']) {
    await open(page, `<div id="box">${bare('number-field')}</div>`, { app: `window.changes = []; root.addEventListener('change', e => changes.push(e.target.value)); root.addEventListener('${type}', e => { const value = e.detail?.value ?? (e.type === 'input' && e.target.value); if (!value) return; const box = one('#box'), text = box.innerHTML; box.innerHTML = text; one('#boxes').value = value; });` });
    await boxes(page).focus(); for (const value of ['4', '5', '6']) { await page.keyboard.press('ArrowUp'); await expect(boxes(page), type).toHaveValue(value); expect(await at(page), type).toBe('boxes'); }
    if (type === 'input') expect(await page.evaluate(() => (window as any).changes)).toEqual(['4', '5', '6']);
  }
});
test('12.0 is 12: at its end a button is off, and nobody writes it another way', async ({ page }) => {
  await open(page, bare('number-field')); await boxes(page).fill('12.0'); await off(page, false, true); await boxes(page).press('ArrowUp'); await expect(boxes(page)).toHaveValue('12.0');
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
  await open(page, `${bare('number-field')}<div style="height: 3000px"></div>`); await boxes(page).focus(); await boxes(page).hover(); await page.evaluate(() => { const w = window as any, seen = new Set<string>(), probe = document.body.appendChild(document.createElement('i')); probe.style.cssText = 'position: fixed; height: 1px'; /* asked by an observer of a size: it is heard after all that a frame does and before it is drawn. A message after the frame can come behind the next wheel */ new ResizeObserver(() => { seen.add(String(w.one('#boxes').readOnly)); w.drawn = [...seen]; }).observe(probe); let n = 0; const look = () => { probe.style.width = `${1 + n++ % 2}px`; requestAnimationFrame(look); }; requestAnimationFrame(look); }); for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 5);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(20); await expect(boxes(page)).toHaveValue('3'); await expect(boxes(page)).toBeEditable(); expect(await page.evaluate(() => (window as any).drawn), 'no picture is drawn with it read only').toEqual(['false']); expect(await at(page)).toBe('boxes');
});
test('with a mouse the focus goes to the number; with a finger it stays where it was, so no keyboard comes up', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true }), page = await context.newPage(); await open(page, bare('number-field')); const more = (await press(page, MORE).boundingBox())!, finger = () => tap(page, { x: more.x + more.width / 2, y: more.y + more.height / 2 });
  await finger(); await expect(boxes(page)).toHaveValue('4'); expect(await at(page)).toBe(''); await load(page).focus(); await finger(); await expect(boxes(page)).toHaveValue('5'); expect(await at(page)).toBe('load');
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
