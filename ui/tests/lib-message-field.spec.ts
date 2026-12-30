// Message field on the bare markup: it grows with its words, Enter sends and Shift with Enter makes a new line, and a person who composes letters keeps Enter. No test waits by the clock.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const ONE = bare('message-field'), CSS = '[data-part="message-field"] { width: 320px; --message-field-high: 120px } textarea { font: 16px/20px Arial; padding: 12px; margin: 0; border: 1px solid } button { min-height: 44px }';
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 600, height: 600 } });

const field = (page: Page) => page.locator('textarea');
const high = async (page: Page) => Math.round((await field(page).boundingBox())!.height);
const sent = async (page: Page) => (await told(page)).filter(e => e.of === 'message-field').map(e => e.text);

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('Enter sends, Shift and Enter make a new line, and a composing person keeps Enter', async ({ page }) => {
    await open(page, ONE, { shadow, css: CSS }); await field(page).focus();
    await page.keyboard.type('  Twelve rye'); await page.keyboard.press('Shift+Enter'); await page.keyboard.type('and two spelt  '); expect(await sent(page)).toEqual([]);
    await page.keyboard.press('Enter'); expect(await sent(page)).toEqual(['Twelve rye\nand two spelt']); await expect(field(page)).toHaveValue(''); await expect(field(page)).toBeFocused();
    await page.keyboard.press('Enter'); await page.keyboard.type('   '); await page.keyboard.press('Enter'); expect(await sent(page), 'spaces alone are nothing').toEqual([]);
    await field(page).fill('');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.imeSetComposition', { text: 'にほ', selectionStart: 2, selectionEnd: 2 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', windowsVirtualKeyCode: 229 });
    // the two signs of the two ways a browser says it
    for (const init of [{ isComposing: true }, { keyCode: 229 }]) expect(await field(page).evaluate((f, init) => f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, composed: true, ...init })), init), 'the key is left to the browser').toBe(true);
    expect(await sent(page)).toEqual([]); await expect(field(page)).toHaveValue('にほ');
  });
  test('it grows with its words up to its most, gets small again after a send, and the button sends too', async ({ page }) => {
    await open(page, ONE, { shadow, css: CSS }); const one = await high(page); await field(page).focus();
    await page.keyboard.type('a'); await page.keyboard.press('Shift+Enter'); await page.keyboard.type('b'); await page.keyboard.press('Shift+Enter'); await page.keyboard.type('c');
    expect(await high(page)).toBe(one + 40);
    await field(page).fill('line\n'.repeat(20)); expect(await high(page)).toBe(120); expect(await field(page).evaluate(f => f.scrollHeight > f.clientHeight)).toBe(true);
    await page.getByRole('button', { name: 'Send' }).click(); expect(await high(page)).toBe(one); expect((await sent(page)).length).toBe(1); await expect(field(page)).toBeFocused();
  });
  test('the words stay when the app says no or has the button off', async ({ page }) => {
    await open(page, ONE, { shadow, css: CSS }); await field(page).fill('Twelve rye'); await page.evaluate(() => { (window as any).no = () => true; });
    await field(page).press('Enter'); expect(await sent(page)).toEqual(['Twelve rye']); await expect(field(page)).toHaveValue('Twelve rye');
    await page.evaluate(() => { (window as any).no = null; (window as any).one('[data-el="send"]').setAttribute('aria-disabled', 'true'); });
    await field(page).press('Enter'); expect(await sent(page)).toEqual([]); await expect(field(page)).toHaveValue('Twelve rye');
  });
});

test('a screen reader hears one field and its button, and axe finds nothing', async ({ page }) => {
  await open(page, `<main>${ONE}</main>`, { css: CSS }); await expect(page.getByRole('textbox', { name: 'Message to Mill Bakery' })).toBeVisible();
  await page.keyboard.press('Tab'); await expect(field(page)).toBeFocused(); await page.keyboard.press('Tab'); await expect(page.getByRole('button', { name: 'Send' })).toBeFocused();
  expect((await new AxeBuilder({ page }).disableRules(['page-has-heading-one']).analyze()).violations).toEqual([]);
});
