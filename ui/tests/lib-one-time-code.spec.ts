// One-time code on the bare markup: one native input over a row of cells. Typed, pasted, put in by the phone, one digit typed over, by mouse and by finger, what is wrong, and what goes with the form.
// Read: autocomplete="one-time-code" in the HTML standard.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

const CSS = 'button { min-height: 44px } [data-el="cells"] { gap: 6px } [data-el="cell"] { height: 50px; font-size: 24px; display: grid; place-items: center }', ONE = bare('one-time-code');
const FORM = `<form>${ONE}<button id="send">Sign in</button><button type="reset" id="reset">Again</button></form>`, LETTERS = ONE.replace('data-el="one-time-code">', 'data-el="one-time-code" data-takes="letters">').replace(' inputmode="numeric"', '').replace(' pattern="[0-9]{6}"', '');
const input = (page: Page) => page.locator('#code');
/** What stands in the cells, a point for an empty one; the cells of now are in brackets. */
const cells = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="cell"]')].map((c: any) => { const t = c.textContent || '.'; return c.hasAttribute('data-now') ? `[${t}]` : t; }).join(''));
/** Somebody copied this and pastes it: the event has the text, as in a browser. */
const paste = (page: Page, text: string) => page.evaluate(text => { const data = new DataTransfer(); data.setData('text', text); const at = (window as any).root.activeElement; return at.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true, composed: true })); }, text);
const codes = async (page: Page) => (await told(page)).filter(e => e.of === 'one-time-code').map(e => e.value);
const wrong = (page: Page) => page.locator('[data-el="error"]');

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 600, height: 500 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('typed: each digit in its cell, what does not belong is not taken, and the app hears the whole code one time', async ({ page }) => {
    await open(page, FORM, { shadow, css: CSS }); expect(await cells(page)).toBe('......');
    await input(page).evaluate(i => { (window as any).seen = []; i.addEventListener('input', () => (window as any).seen.push((i as HTMLInputElement).value)); });
    await page.keyboard.press('Tab'); await expect.poll(() => cells(page)).toBe('[.].....'); await page.keyboard.type('4a8 2-9'); expect(await page.evaluate(() => (window as any).seen), 'a listener of the app on the input never sees a letter').toEqual(['4', '48', '482', '4829']); expect(await input(page).inputValue()).toBe('4829'); await expect.poll(() => cells(page)).toBe('4829[.].'); expect(await codes(page)).toEqual([]);
    await page.keyboard.type('13'); await expect.poll(() => cells(page)).toBe('48291[3]'); expect(await codes(page)).toEqual(['482913']); await page.keyboard.type('7'); expect(await input(page).inputValue(), 'no more than there is room for').toBe('482913');
    await page.keyboard.press('Home'); await page.keyboard.type('4'); expect(await input(page).inputValue()).toBe('482913'); expect(await codes(page), 'the same code is no news').toEqual([]); await page.keyboard.press('End');
    await page.keyboard.press('Backspace'); await page.keyboard.type('5'); expect(await codes(page), 'another code').toEqual(['482915']);
  });
  test('a paste takes the whole code: with a space, out of a sentence, and over what is there', async ({ page }) => {
    await open(page, FORM, { shadow, css: CSS }); await input(page).focus();
    for (const [text, want] of [['482 913', '482913'], ['Your code is 507731. It is good for 10 minutes', '507731'], ['Good for 10 minutes: 111222', '111222'], ['１２３４５６', '123456']]) {
      await page.keyboard.press('Home'); expect(await paste(page, text), 'the library takes it').toBe(false); expect(await input(page).inputValue(), text).toBe(want); await expect.poll(() => cells(page)).toBe(`${want.slice(0, 5)}[${want[5]}]`); expect(await codes(page)).toEqual([want]);
    }
    await paste(page, 'no code in here'); expect(await input(page).inputValue(), 'nothing to take, nothing lost').toBe('123456');
    await page.keyboard.press('Control+z'); expect(await input(page).inputValue(), 'it can be taken back').toBe('111222');
  });
  test('the phone puts it in: the input says what it is for, and all of it at once comes to the cells and to the app', async ({ page }) => {
    await open(page, FORM, { shadow, css: CSS }); await expect(input(page)).toHaveAttribute('autocomplete', 'one-time-code'); await expect(input(page)).toHaveAttribute('inputmode', 'numeric');
    await input(page).fill('482913'); expect(await cells(page)).toContain('48291'); expect(await codes(page)).toEqual(['482913']);
  });
  test('one wrong digit is typed over, by key and at the cell that one presses', async ({ page }) => {
    await open(page, FORM, { shadow, css: CSS }); await input(page).focus(); await page.keyboard.type('482913');
    await page.keyboard.press('Home'); await expect.poll(() => cells(page)).toBe('[4]82913'); await page.keyboard.press('ArrowRight'); await page.keyboard.type('0'); expect(await input(page).inputValue()).toBe('402913'); await expect.poll(() => cells(page)).toBe('40[2]913');
    const b = (await page.locator('[data-el="cell"]').nth(4).boundingBox())!; await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await expect.poll(() => cells(page)).toBe('4029[1]3'); await page.keyboard.type('77'); expect(await input(page).inputValue()).toBe('402977');
    await page.keyboard.press('Control+a'); await expect.poll(() => cells(page)).toBe('[4][0][2][9][7][7]'); await page.keyboard.type('5'); await expect.poll(() => cells(page)).toBe('5[.]....');
  });
});
test('letters and digits: small letters are taken as capitals, and what is typed goes with the form so', async ({ page }) => {
  await open(page, `<form>${LETTERS}</form>`, { css: CSS }); await expect(input(page)).toHaveAttribute('autocapitalize', 'characters'); await expect(input(page)).toHaveAttribute('maxlength', '6');
  await input(page).focus(); await page.keyboard.type('ab1-2cd'); expect(await input(page).inputValue()).toBe('AB12CD'); expect(await codes(page)).toEqual(['AB12CD']); expect(await input(page).evaluate((i: HTMLInputElement) => i.checkValidity())).toBe(true);
  await paste(page, 'k7m 2p9'); expect(await page.evaluate(() => new FormData(document.querySelector('form')!).get('code'))).toBe('K7M2P9');
});
test('a keyboard that puts a word together: the cells go along, and the whole code is said one time', async ({ page }) => {
  await open(page, `<form>${LETTERS}</form>`, { css: CSS }); await input(page).focus(); const cdp = await page.context().newCDPSession(page);
  for (const text of ['a', 'ab1', 'ab12cd']) { await cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length }); expect((await cells(page)).replace(/[[\]]/g, '')).toBe(text.toUpperCase().padEnd(6, '.')); }
  await cdp.send('Input.insertText', { text: 'ab12cd' }).catch(() => {}); expect(await input(page).inputValue()).toBe('AB12CD'); expect(await codes(page)).toEqual(['AB12CD']);
});
test('a part of a code is pasted: it goes over what stands there, in a full code and in one that is not', async ({ page }) => {
  await open(page, FORM, { css: CSS }); await input(page).focus();
  for (const [has, want] of [['482913', '477913'], ['4829', '4779'], ['48291', '47791']]) { await input(page).fill(has!); await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight'); await paste(page, '7 7'); expect(await input(page).inputValue(), has).toBe(want); }
});
test('a whole code that a keyboard or a hand puts in as text, over a part of a code and over a full one; and a paste over fewer marked cells than it has digits', async ({ page }) => {
  await open(page, FORM, { css: CSS }); await input(page).focus(); await page.keyboard.type('48'); await page.keyboard.insertText('482913'); expect(await input(page).inputValue()).toBe('482913'); await page.keyboard.insertText('507731'); expect(await input(page).inputValue()).toBe('507731'); expect(await codes(page)).toEqual(['482913', '507731']);
  await page.keyboard.press('Home'); await page.keyboard.press('Shift+ArrowRight'); await paste(page, '88'); expect(await input(page).inputValue()).toBe('887731');
});
test('the app empties it, and the same code comes again: the app hears it again', async ({ page }) => {
  await open(page, FORM, { css: CSS }); await input(page).focus(); await paste(page, '482913'); expect(await codes(page)).toEqual(['482913']);
  await page.evaluate(() => { const w = window as any; w.one('#code').value = ''; w.sync(w.one('[data-part="one-time-code"]')); }); await paste(page, '482913'); expect(await codes(page)).toEqual(['482913']);
});
test('a text that is dragged into it, with a space in it', async ({ page }) => {
  await open(page, `<textarea id="message" style="font: 30px Arial">482 913</textarea>${FORM}`, { css: CSS }); await page.locator('#message').focus(); await page.keyboard.press('Control+a');
  const a = (await page.locator('#message').boundingBox())!, b = (await input(page).boundingBox())!; await page.mouse.move(a.x + 30, a.y + 18); await page.mouse.down(); await page.mouse.move(b.x + 40, b.y + 20, { steps: 6 }); await page.mouse.up();
  expect(await input(page).inputValue()).toBe('482913'); expect(await codes(page)).toEqual(['482913']);
});
test('letters can be taken back, and the app never sees a small one', async ({ page }) => {
  await open(page, `<form>${LETTERS}</form>`, { css: CSS }); await input(page).evaluate(i => { (window as any).seen = []; i.addEventListener('input', () => (window as any).seen.push((i as HTMLInputElement).value)); });
  await input(page).focus(); await page.keyboard.type('abc'); expect(await page.evaluate(() => (window as any).seen)).toEqual(['A', 'AB', 'ABC']); await page.keyboard.press('Home'); await page.keyboard.type('x'); expect(await input(page).inputValue()).toBe('XBC'); await page.keyboard.press('Control+z'); expect(await input(page).inputValue()).toBe('ABC');
});
test('a no of the server and a reset: one after the other in one go, a reset that the app stops, and another value of the app', async ({ page }) => {
  await open(page, FORM, { css: CSS }); const now = () => page.evaluate(() => { const i = (window as any).one('#code'), e = (window as any).one('[data-el="error"]'); return [i.value, e.hidden ? '' : e.textContent, i.checkValidity()]; });
  const HAS = `const w = window, el = w.one('[data-part="one-time-code"]'), i = w.one('#code'), form = document.querySelector('form'), { refuse } = w.lib['one-time-code'];`;
  await page.evaluate(`{ ${HAS} HTMLFormElement.prototype.reset.call(form); i.value = '111111'; w.sync(el); refuse(el, 'Old code'); }`); await drawn(page); expect(await now()).toEqual(['111111', 'Old code', false]);
  await page.evaluate(`{ ${HAS} form.addEventListener('reset', e => e.preventDefault(), { once: true }); HTMLFormElement.prototype.reset.call(form); }`); await drawn(page); expect(await now(), 'the app stopped the reset').toEqual(['111111', 'Old code', false]);
  await page.evaluate(`{ ${HAS} i.value = '507731'; w.sync(el); }`); expect(await now(), 'the server never saw this one').toEqual(['507731', '', true]);
});
test('a code that stands outside of its form is emptied with it', async ({ page }) => {
  await open(page, `${ONE.replace('name="code"', 'name="code" form="far"')}<form id="far"><button type="reset" id="reset">Again</button></form>`, { css: CSS }); await input(page).focus(); await page.keyboard.type('482'); await page.locator('#reset').press('Enter'); await expect.poll(() => cells(page)).toBe('......');
});
test('the app says no at once, in its listener', async ({ page }) => {
  await open(page, FORM, { css: CSS, app: "root.addEventListener('partchange', e => { if (e.detail.value) window.lib['one-time-code'].refuse(e.target, 'Not this one'); });" }); await input(page).focus(); await page.keyboard.type('482913');
  await expect(wrong(page)).toHaveText('Not this one'); await expect(wrong(page)).toBeVisible(); await page.keyboard.type('5'); expect(await input(page).inputValue()).toBe('5'); await expect(wrong(page)).toBeHidden();
});
test('in forced colours the cells of a wrong code are not as the others', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' }); await open(page, FORM, { css: readFileSync(new URL('../lib/draw/one-time-code.css', import.meta.url), 'utf8') }); const line = () => page.locator('[data-el="cell"]').first().evaluate(c => getComputedStyle(c).borderStyle);
  const before = await line(); await page.locator('#send').click(); await expect(wrong(page)).toBeVisible(); expect(await line()).not.toBe(before);
});
test('what is wrong: a code that is not whole says so when a person leaves it, and it goes when the last digit is there', async ({ page }) => {
  await open(page, FORM, { css: CSS }); await input(page).focus(); await page.keyboard.type('482'); await expect(wrong(page), 'not while one types').toBeHidden(); await page.keyboard.press('Tab');
  await expect(wrong(page)).toBeVisible(); await expect(input(page)).toHaveAttribute('aria-invalid', 'true'); await expect(input(page)).toHaveAccessibleDescription(/Write all 6 digits/);
  await input(page).focus(); await page.keyboard.press('End'); await page.keyboard.type('913'); await expect(wrong(page)).toBeHidden(); await expect(input(page)).toHaveAttribute('aria-invalid', 'false');
});
test('a real copy and a real paste, by key', async ({ page }) => {
  await open(page, `<textarea id="message">Your code is 482 913, do not give it to anybody</textarea>${FORM}`, { css: CSS }); await page.locator('#message').focus(); await page.keyboard.press('Control+a'); await page.keyboard.press('Control+c'); await input(page).focus(); await page.keyboard.press('Control+v');
  expect(await input(page).inputValue()).toBe('482913'); expect(await codes(page)).toEqual(['482913']);
});
test('a paste that is too short says it too, when a person leaves', async ({ page }) => { await open(page, FORM, { css: CSS }); await input(page).focus(); await paste(page, '48 2'); expect(await input(page).inputValue()).toBe('482'); await page.keyboard.press('Tab'); await expect(wrong(page)).toBeVisible(); });
test('the server says no: its words stand there, all is marked, the next digit begins a new code, and the words of the app are back', async ({ page }) => {
  await open(page, FORM, { css: CSS }); await input(page).focus(); await page.keyboard.type('482913'); await codes(page);
  const no = () => page.evaluate(() => { const w = window as any; w.lib['one-time-code'].refuse(w.one('[data-part="one-time-code"]'), 'This code is too old. Ask for a new one'); });
  await no(); await expect(wrong(page)).toHaveText('This code is too old. Ask for a new one'); await expect(input(page)).toBeFocused(); expect(await cells(page)).toBe('[4][8][2][9][1][3]'); expect(await page.evaluate(() => document.querySelector('form')!.checkValidity()), 'the same code does not go out again').toBe(false);
  await page.keyboard.type('5'); await expect(wrong(page)).toBeHidden(); await expect.poll(() => cells(page)).toBe('5[.]....'); await page.keyboard.press('Tab'); await expect(wrong(page)).toHaveText('Write all 6 digits');
  await input(page).focus(); await paste(page, '482913'); expect(await codes(page), 'the same code can come again').toEqual(['482913']); await expect(wrong(page)).toBeHidden(); await no(); await no(); await page.locator('#reset').click(); await expect(wrong(page)).toBeHidden(); await expect(wrong(page)).toHaveText('Write all 6 digits'); await expect.poll(() => cells(page)).toBe('......');
});
test('sent with the form under its name, and an empty one is stopped', async ({ page }) => {
  await open(page, FORM, { css: CSS, app: "window.sent = []; root.addEventListener('submit', e => { e.preventDefault(); sent.push(new FormData(e.target).get('code')); });" }); const sent = () => page.evaluate(() => (window as any).sent);
  await page.locator('#send').click(); expect(await sent()).toEqual([]); await expect(wrong(page)).toBeVisible(); await expect(input(page)).toBeFocused(); await page.keyboard.type('048291'); await page.keyboard.press('Enter'); expect(await sent(), 'the zero at its start stays').toEqual(['048291']);
});
test('a value that the app writes, one that is there from the start, read only, off, and from right to left', async ({ page }) => {
  await open(page, FORM.replace('required', 'required value="48"'), { css: CSS, dir: 'rtl' }); expect(await cells(page)).toBe('48....'); await page.evaluate(() => { const w = window as any; w.one('#code').value = '507731'; w.sync(w.one('[data-part="one-time-code"]')); }); expect(await cells(page)).toBe('507731'); expect(await codes(page), 'the app knows it').toEqual([]);
  const [a, b] = await page.evaluate(() => [0, 1].map(i => document.querySelectorAll('[data-el="cell"]')[i]!.getBoundingClientRect().x)); expect(a!, 'a code is read from left to right').toBeLessThan(b!);
  await page.evaluate(() => { (window as any).one('#code').readOnly = true; }); await input(page).focus(); expect(await paste(page, '111111'), 'left to the browser').toBe(true); await page.keyboard.type('9'); expect(await input(page).inputValue()).toBe('507731');
});
test('with data-controlled the app draws: the library writes nothing', async ({ page }) => {
  await open(page, FORM.replace('data-part="one-time-code"', 'data-part="one-time-code" data-controlled'), { css: CSS }); await input(page).focus(); await page.keyboard.type('4a'); expect(await input(page).inputValue()).toBe('4a'); expect(await cells(page)).toBe('......');
});
test('with no script it is a plain input that is seen', async ({ page }) => {
  await open(page, FORM, { css: CSS, script: false }); await expect(page.locator('[data-el="cells"]')).toBeHidden(); expect(await input(page).evaluate(i => getComputedStyle(i).opacity)).toBe('1'); await input(page).fill('482913'); expect(await input(page).inputValue()).toBe('482913');
});
for (const wide of [390, 1024, 1440]) test(`at ${wide} px, six and eight characters, letters of twice the size: a W fits in its cell and nothing stands out`, async ({ page }) => {
  await page.setViewportSize({ width: wide, height: 500 }); const cell = '<span data-el="cell"></span>';
  for (const [html, code, size] of [[LETTERS, 'WWWWWW', 48], [LETTERS.replace(cell, cell.repeat(3)).replace('maxlength="6"', 'maxlength="8"'), 'WWWWWWWW', 32]] as const) {
    await open(page, html, { css: `${CSS} [data-el="cells"] { gap: 4px } [data-el="cell"] { font-size: ${size}px !important; min-height: 50px; height: auto !important }` }); await input(page).fill(code); await drawn(page);
    expect(await page.evaluate(() => [...document.querySelectorAll('[data-el="cell"]')].filter(c => c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1 || c.getBoundingClientRect().right > innerWidth).length)).toBe(0);
  }
});
test('a screen reader hears one field, and axe finds nothing', async ({ page }) => {
  await open(page, FORM, { css: CSS }); await expect(page.getByRole('textbox')).toHaveCount(1); await expect(page.getByRole('textbox', { name: 'Code from the message' })).toHaveAccessibleDescription('6 digits, sent to your phone');
  const axe = async () => expect((await new AxeBuilder({ page }).include('[data-part="field"]').analyze()).violations).toEqual([]); await axe(); await input(page).fill('482'); await page.locator('#send').focus(); await expect(wrong(page)).toBeVisible(); await axe();
  await page.keyboard.press('Shift+Tab'); await expect(input(page)).toBeFocused(); await page.keyboard.press('Tab'); await expect(page.locator('#send'), 'one stop').toBeFocused();
});
test.describe('by finger', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });
  test('a tap on a cell goes to it, and one past the end to the first that is empty', async ({ page }) => {
    await open(page, FORM, { css: CSS }); const tap = async (i: number) => { const b = (await page.locator('[data-el="cell"]').nth(i).boundingBox())!; await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
    await tap(5); await expect(input(page)).toBeFocused(); await expect.poll(() => cells(page)).toBe('[.].....'); await page.keyboard.type('4829'); await tap(1); await expect.poll(() => cells(page)).toBe('4[8]29..'); await page.keyboard.type('0'); expect(await input(page).inputValue()).toBe('4029'); await tap(5); await expect.poll(() => cells(page)).toBe('4029[.].');
  });
});
