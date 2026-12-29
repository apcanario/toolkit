// Any colour on the bare markup: a code or a name that is typed, the box by key and by mouse, what the form gets, and what the app and a screen reader hear.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const HTML = `<form id="form"><button type="button" id="before">Before</button>${bare('any-colour')}<button type="reset" id="reset">Reset</button><button id="send">Send</button></form>`;
const CSS = '#paint-box { width: 280px; padding: 10px } [data-el="area"] { height: 100px } [data-el="opener"] { width: 60px }';
const input = (page: Page) => page.locator('#paint'), button = (page: Page) => page.locator('[data-el="opener"]'), box = (page: Page) => page.locator('#paint-box'), area = (page: Page) => page.locator('[data-el="area"]'), hue = (page: Page) => page.locator('[data-el="hue"]'), option = (page: Page, name: string) => page.locator('[data-el="option"]', { hasText: name });
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.id || (e?.dataset.el === 'option' ? e.textContent : e?.dataset.el); });
const style = (page: Page, name: string) => page.locator('[data-part="any-colour"]').evaluate((e, n) => (e as HTMLElement).style.getPropertyValue(n), name);
const type = async (page: Page, text: string) => { await input(page).fill(text); await input(page).press('Tab'); };
/** What the app hears on its form: each event of the input with the value of that moment. */
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0) as string[]);
const LISTEN = "window.heard = []; for (const type of ['input', 'change']) root.querySelector('form').addEventListener(type, e => { if (e.target.id === 'paint') heard.push(`${type} ${e.target.value}`); });";
const start = (page: Page, html = HTML, more = {}) => open(page, html, { css: CSS, app: LISTEN, ...more });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 700 } });

test('typed: a code, a short code, a name, rgb() and hsl() go out as #rrggbb, and the button shows it', async ({ page }) => {
  await start(page); expect(await style(page, '--now')).toBe('#2f6f8f');
  for (const [text, code] of [['#C8452D', '#c8452d'], ['teal', '#008080'], ['abc', '#aabbcc'], ['2f6f8f', '#2f6f8f'], [' rgb(10, 20, 30) ', '#0a141e'], ['hsl(0 100% 50%)', '#ff0000'], ['#4f7a4aff', '#4f7a4a']]) {
    await type(page, text); await expect(input(page), text).toHaveValue(code); expect(await style(page, '--now'), text).toBe(code); expect(await page.evaluate(() => new FormData((window as any).one('form')).get('paint')), text).toBe(code);
  }
  await expect(option(page, 'Sage')).toHaveAttribute('aria-checked', 'true'); await expect(option(page, 'River')).toHaveAttribute('aria-checked', 'false');
});
test('what the app hears when one types: a code comes one time, a name two times, the last with the code', async ({ page }) => {
  await start(page); await type(page, '#c8452d'); expect(await heard(page)).toEqual(['input #c8452d', 'change #c8452d']); expect(await told(page)).toEqual([]);
  await type(page, 'teal'); expect(await heard(page)).toEqual(['input teal', 'change teal', 'input #008080', 'change #008080']); expect(await told(page)).toEqual([{ of: 'any-colour', value: '#008080', hue: 180, strength: 1, light: expect.closeTo(.502, 2) }]);
});
test('while one types nothing is written and no error shows; when one leaves, the field says it, and the form is held back; a right code takes the error away at once', async ({ page }) => {
  await start(page); const error = page.locator('[data-el="error"]'); await page.evaluate(() => { (window as any).sent = 0; (window as any).one('form').addEventListener('submit', (e: Event) => { e.preventDefault(); (window as any).sent++; }); });
  for (const text of ['bluish', '#12', 'transparent', '#2f6f8f80', 'currentcolor', 'var(--x)', 'inherit', 'Canvas', 'graytext']) {
    await input(page).fill(text); await expect(error, text).toBeHidden(); await expect(input(page)).toHaveValue(text); await expect(page.locator('[data-part="any-colour"]')).toHaveAttribute('data-none', '');
    await input(page).press('Tab'); await expect(error, text).toBeVisible(); await expect(input(page)).toHaveAttribute('aria-invalid', 'true'); await expect(input(page), 'what a person wrote stays').toHaveValue(text);
    await page.locator('#send').click(); expect(await page.evaluate(() => (window as any).sent), text).toBe(0); expect(await input(page).evaluate(e => (e as HTMLInputElement).validationMessage)).toBe('This is no colour. Write a code as #2f6f8f');
    await input(page).fill('#c8452d'); await expect(error, text).toBeHidden();
  }
  await page.locator('#send').click(); expect(await page.evaluate(() => (window as any).sent)).toBe(1);
});
test('no colour: empty is right, unless the input is required', async ({ page }) => {
  await start(page); await type(page, ''); await expect(page.locator('[data-el="error"]')).toBeHidden(); await expect(page.locator('[data-part="any-colour"]')).toHaveAttribute('data-none', ''); expect(await style(page, '--now')).toBe('transparent');
  await input(page).evaluate(e => { (e as HTMLInputElement).required = true; }); await type(page, 'teal'); await type(page, ''); await expect(page.locator('[data-el="error"]')).toBeVisible();
});
for (const shadow of [false, true]) test(`by key, ${shadow ? 'in a shadow root' : 'in the document'}: the box opens, Tab goes to the area, the hue, one ready colour, the code; Escape gives the focus back`, async ({ page }) => {
  await start(page, HTML, { shadow }); await button(page).focus(); await expect(button(page)).toHaveAttribute('aria-expanded', 'false'); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
  for (const want of ['area', 'hue', 'River']) { await page.keyboard.press('Tab'); expect(await at(page)).toBe(want); }
  await page.keyboard.press('Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('paint'); await expect(box(page)).toBeHidden(); await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
  await button(page).focus(); await page.keyboard.press('Space'); await page.keyboard.press('Tab'); await page.keyboard.press('Escape'); await expect(box(page)).toBeHidden(); expect(await at(page)).toBe('opener');
  await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); await page.keyboard.press('Shift+Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('before'); await expect(box(page), 'it lies over nothing that has the focus').toBeHidden();
});
test('the area by key: one percent, ten with Shift and with Page, the ends; it says both numbers, and the form hears each step', async ({ page }) => {
  await start(page); await type(page, '#ff0000'); await heard(page); await button(page).click(); await area(page).focus(); const says = (text: string) => expect(area(page)).toHaveAttribute('aria-valuetext', text);
  await says('100 percent strong, 100 percent light');
  for (const [key, text] of [['ArrowLeft', '99 percent strong, 100 percent light'], ['ArrowDown', '99 percent strong, 99 percent light'], ['Shift+ArrowLeft', '89 percent strong, 99 percent light'], ['PageDown', '89 percent strong, 89 percent light'], ['ArrowRight', '90 percent strong, 89 percent light'], ['ArrowUp', '90 percent strong, 90 percent light'], ['Home', '0 percent strong, 90 percent light'], ['End', '100 percent strong, 90 percent light'], ['PageUp', '100 percent strong, 100 percent light']]) { await page.keyboard.press(key); await says(text); }
  await expect(area(page)).toHaveAttribute('aria-valuenow', '100'); const all = await heard(page); expect(all.slice(0, 2)).toEqual(['input #ff0303', 'change #ff0303']); expect(all).toHaveLength(18); await expect(input(page)).toHaveValue('#ff0000'); await expect(box(page)).toBeVisible();
});
test('black and grey keep the hue and the strength that one picked', async ({ page }) => {
  await start(page); await type(page, '#0000ff'); await button(page).click(); await area(page).focus(); for (let i = 0; i < 10; i++) await page.keyboard.press('PageDown'); await expect(input(page)).toHaveValue('#000000'); expect(await style(page, '--strength')).toBe('1'); await expect(hue(page)).toHaveValue('240');
  for (let i = 0; i < 10; i++) await page.keyboard.press('PageUp'); await expect(input(page)).toHaveValue('#0000ff');
  await page.keyboard.press('Home'); await expect(input(page)).toHaveValue('#ffffff'); await expect(hue(page)).toHaveValue('240'); await heard(page); await hue(page).focus(); await page.keyboard.press('ArrowRight'); await expect(hue(page), 'a white has no hue, and the mark goes still').toHaveValue('241'); expect(await heard(page), 'and it is the same white').toEqual([]); expect(await style(page, '--hue')).toBe('#0400ff');
  await page.keyboard.press('Escape'); await type(page, '#0000ff'); await type(page, '#888888'); await expect(hue(page), 'a grey that is typed keeps it too').toHaveValue('240'); await type(page, '#0000ff'); await type(page, '#000000'); expect(await style(page, '--strength'), 'and black').toBe('1'); await expect(hue(page)).toHaveValue('240');
});
test('the hue by key, and the form hears each step', async ({ page }) => {
  await start(page); await type(page, '#ff0000'); await heard(page); await button(page).click(); await hue(page).focus(); await page.keyboard.press('End'); await expect(input(page)).toHaveValue('#ff0004'); expect(await heard(page)).toEqual(['input #ff0004', 'change #ff0004']); expect(await page.evaluate(() => [...new FormData((window as any).one('form')).keys()])).toEqual(['paint']);
});
for (const shadow of [false, true]) test(`by mouse, ${shadow ? 'in a shadow root' : 'in the document'}: a press and a drag on the area, also past its edge; input at each step, change one time when it lets go`, async ({ page }) => {
  await start(page, HTML, { shadow }); await type(page, '#ff0000'); await heard(page); await button(page).click(); await drawn(page); const r = (await area(page).boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); expect(Number(await style(page, '--strength'))).toBeCloseTo(.5, 1); expect(Number(await style(page, '--light'))).toBeCloseTo(.5, 1); await page.mouse.move(r.x + r.width * .7, r.y + r.height * .7); await page.mouse.move(r.x + r.width + 80, r.y + r.height + 300, { steps: 4 }); await expect(input(page)).toHaveValue('#000000'); expect(await style(page, '--strength')).toBe('1'); await page.mouse.up();
  const all = await heard(page); expect(all.filter(e => e.startsWith('change'))).toEqual(['change #000000']); expect(all.at(-1)).toBe('change #000000'); expect(all.length).toBeGreaterThan(3); await expect(box(page)).toBeVisible();
  await page.mouse.move(r.x + 10, r.y + 10); expect(await heard(page), 'a mouse with no button changes nothing').toEqual([]);
});
test('the ready colours: a press takes one and the box stays; by key one stop, and an arrow goes on and takes it', async ({ page }) => {
  await start(page); await button(page).click(); await option(page, 'Brick').click(); await expect(input(page)).toHaveValue('#c8452d'); await expect(box(page)).toBeVisible(); expect(await heard(page)).toEqual(['input #c8452d', 'change #c8452d']);
  await option(page, 'Brick').focus(); await page.keyboard.press('ArrowRight'); expect(await at(page)).toBe('Crust'); await expect(input(page)).toHaveValue('#e0a526'); await expect(option(page, 'Crust')).toHaveAttribute('aria-checked', 'true'); expect(await page.locator('[data-el="option"][tabindex="0"]').allTextContents()).toEqual(['Crust']);
  await page.keyboard.press('End'); await expect(input(page)).toHaveValue('#efe8da'); await page.keyboard.press('ArrowDown'); await expect(input(page), 'round to the first').toHaveValue('#2f6f8f');
});
test('from right to left: the strong side is at the left, for the mouse and for the arrows', async ({ page }) => {
  await start(page, HTML, { dir: 'rtl' }); await type(page, '#ff0000'); await button(page).click(); await drawn(page); const r = (await area(page).boundingBox())!; await page.mouse.click(r.x + r.width - 2, r.y + 1); expect(Number(await style(page, '--strength'))).toBeLessThan(.05); await page.keyboard.press('Home'); await page.keyboard.press('ArrowLeft'); await expect(area(page)).toHaveAttribute('aria-valuenow', '1');
});
test('the app says no: nothing is written, and the hue goes back; with data-controlled the library writes nothing', async ({ page }) => {
  await start(page); await page.evaluate(() => { (window as any).no = (d: any) => 'value' in d; }); await button(page).click(); await option(page, 'Brick').click(); await hue(page).focus(); await page.keyboard.press('End'); await expect(input(page)).toHaveValue('#2f6f8f'); await expect(hue(page)).toHaveValue('200'); await page.keyboard.press('Escape'); await type(page, 'teal'); await expect(input(page)).toHaveValue('teal'); expect(await heard(page)).toEqual(['input teal', 'change teal']);
  await page.unrouteAll(); await start(page, HTML.replace('data-el="any-colour"', 'data-el="any-colour" data-controlled')); await button(page).click(); await told(page); await option(page, 'Brick').click(); await expect(input(page)).toHaveValue('#2f6f8f'); expect((await told(page))[0]).toMatchObject({ value: '#c8452d' }); await expect(option(page, 'Brick')).not.toHaveAttribute('aria-checked'); expect(await style(page, '--now')).toBe('');
});
test('off and read only: the box does not open, and closes when the field goes off', async ({ page }) => {
  await start(page); await input(page).evaluate(e => { (e as HTMLInputElement).disabled = true; }); await expect(button(page)).toHaveAttribute('aria-disabled', 'true'); await button(page).click({ force: true }); await expect(box(page)).toBeHidden();
  await input(page).evaluate(e => { (e as HTMLInputElement).disabled = false; (e as HTMLInputElement).readOnly = true; (window as any).sync((window as any).one('[data-part="any-colour"]')); }); await button(page).click({ force: true }); await expect(box(page)).toBeHidden();
  await input(page).evaluate(e => { (e as HTMLInputElement).readOnly = false; (window as any).sync((window as any).one('[data-part="any-colour"]')); }); await button(page).click(); await expect(box(page)).toBeVisible(); await input(page).evaluate(e => { (e as HTMLInputElement).disabled = true; }); await expect(box(page)).toBeHidden();
});
test('a reset brings the first colour back, also for a field outside its form; what the app says of the input stays', async ({ page }) => {
  await start(page); await type(page, 'teal'); await page.locator('#reset').click(); await expect(input(page)).toHaveValue('#2f6f8f'); await expect.poll(() => style(page, '--now')).toBe('#2f6f8f');
  await page.unrouteAll(); await start(page, `<form id="form"><button type="reset" id="reset">Reset</button></form>${bare('any-colour').replace('name="paint"', 'name="paint" form="form"')}`); await type(page, 'teal'); await page.locator('#reset').click(); await expect.poll(() => style(page, '--now')).toBe('#2f6f8f');
  await input(page).evaluate(e => (e as HTMLInputElement).setCustomValidity('Taken by another shop')); await type(page, 'red'); expect(await input(page).evaluate(e => (e as HTMLInputElement).validationMessage)).toBe('Taken by another shop');
});
test('what a screen reader hears, and axe finds nothing: closed, open, and with a code that is none', async ({ page }) => {
  await start(page); const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  await expect(page.getByRole('textbox', { name: 'Colour of the shop' })).toHaveAccessibleDescription('A code as #2f6f8f, or a name as teal'); expect(await axe()).toEqual([]); await button(page).click();
  await expect(page.getByRole('dialog', { name: 'Pick a colour' })).toBeVisible(); await expect(page.getByRole('slider', { name: 'How strong and how light' })).toHaveAttribute('aria-valuetext', '67 percent strong, 56 percent light'); await expect(page.getByRole('slider', { name: 'Hue' })).toHaveValue('200'); await expect(page.getByRole('radiogroup', { name: 'Colours of the shop' }).getByRole('radio', { name: 'River' })).toBeChecked(); expect(await axe()).toEqual([]);
  await page.keyboard.press('Escape'); await type(page, 'bluish'); expect(await axe()).toEqual([]);
});
test('a fieldset round it that is off as the page comes, and goes on: the button and the hue work again; and it closes the box when it goes off', async ({ page }) => {
  await start(page, `<form><fieldset id="all" disabled>${bare('any-colour')}</fieldset></form>`); await expect(button(page)).toHaveAttribute('aria-disabled', 'true'); const off = (on: boolean) => page.locator('#all').evaluate((e, v) => { (e as HTMLFieldSetElement).disabled = v; }, on);
  await off(false); await expect(button(page)).toHaveAttribute('aria-disabled', 'false'); await expect(hue(page)).toBeEnabled(); await button(page).click(); await expect(box(page)).toBeVisible(); await off(true); await expect(box(page)).toBeHidden(); await expect(button(page)).toHaveAttribute('aria-disabled', 'true');
});
test('a ready grey, black or white keeps the hue too', async ({ page }) => {
  await start(page, HTML.replace('value="#efe8da"', 'value="#000000"').replace('value="#6b4a7d"', 'value="#808080"')); await type(page, '#0000ff'); await button(page).click();
  await option(page, 'Plum').click(); await expect(input(page)).toHaveValue('#808080'); await expect(hue(page)).toHaveValue('240'); await type(page, '#0000ff'); await button(page).click(); await option(page, 'Plum').focus(); await page.keyboard.press('ArrowRight'); await expect(input(page)).toHaveValue('#000000'); await expect(hue(page)).toHaveValue('240'); expect(await style(page, '--strength')).toBe('1');
});
