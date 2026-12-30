// Message list on the bare markup: who, when and how each message stands, what a screen reader hears, and where the list stays when messages come and grow. No test waits by the clock.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';
import { drawn } from './drawn';

const ONE = bare('message-list'), CSS = '[data-part="message-list"] { --message-list-high: 200px; width: 320px } button { min-height: 44px } p { margin: 0 }';
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 600, height: 600 } });

/** How far the list is from its end. */
const far = (page: Page) => page.evaluate(() => { const box = (window as any).one('[data-el="log"]'); return Math.round(box.scrollHeight - box.scrollTop - box.clientHeight); });
/** The app writes a message, the words as text. */
const add = (page: Page, value: string, words: string, more: { mine?: boolean; is?: string; first?: boolean } = {}) => page.evaluate(({ value, words, more }) => {
  const list = (window as any).one('[data-el="list"]'), li = list.querySelector(`[data-el="message"]${more.mine ? '[data-mine]' : ':not([data-mine])'}`).cloneNode(true);
  li.dataset.value = value; li.removeAttribute('data-is'); if (more.is) li.dataset.is = more.is;
  li.querySelector('[data-el="words"]').textContent = words;
  if (more.first) list.prepend(li); else list.append(li);
}, { value, words, more });
const words = (page: Page, value: string, text: string) => page.evaluate(([value, text]) => { (window as any).one(`[data-value="${value}"] [data-el="words"]`).textContent = text; }, [value, text]);
const is = (page: Page, value: string, state: string) => page.evaluate(([value, state]) => { const li = (window as any).one(`[data-value="${value}"]`); if (state) li.dataset.is = state; else li.removeAttribute('data-is'); }, [value, state]);
/** All that the line for the ear has said since the last question. */
const listen = (page: Page) => page.evaluate(() => { const w = window as any, said = w.one('[data-el="said"]'); w.heard = []; new MutationObserver(() => w.heard.push(said.textContent.trim())).observe(said, { childList: true, characterData: true, subtree: true }); });
const heard = async (page: Page) => { await drawn(page); return page.evaluate(() => (window as any).heard.splice(0) as string[]); };
const more = (page: Page) => page.locator('[data-el="more"]');

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('each state has its words, and the list begins at its end', async ({ page }) => {
    await open(page, ONE, { shadow, css: CSS });
    const state = (v: string) => page.locator(`[data-value="${v}"] [data-el="state"] > :visible`).allTextContents();
    expect(await state('m2')).toEqual(['Sent']); expect(await state('m4')).toEqual(['Not sent', 'Send again']);
    await is(page, 'm4', 'waits'); await expect.poll(() => state('m4')).toEqual(['Waits to go out']);
    await expect(page.locator('[data-value="m5"]')).toHaveAttribute('aria-busy', 'true'); await is(page, 'm5', ''); await expect(page.locator('[data-value="m5"]')).not.toHaveAttribute('aria-busy');
    await expect.poll(() => far(page)).toBe(0); await expect(more(page)).toBeHidden();
  });
  test('at its end the list stays there as messages come and grow; a person who went up stays, and a key says that there are new ones', async ({ page }) => {
    await open(page, ONE, { shadow, css: CSS }); await expect.poll(() => far(page)).toBe(0);
    await add(page, 'n1', 'One more line\nand one more\nand one more'); await expect.poll(() => far(page)).toBe(0);
    await words(page, 'm5', 'word '.repeat(80)); await expect.poll(() => far(page)).toBe(0); await expect(more(page)).toBeHidden();
    await page.evaluate(() => { (window as any).one('[data-el="log"]').scrollTop = 0; }); await drawn(page);
    await words(page, 'm5', 'word '.repeat(120)); await drawn(page); await expect(more(page), 'what grows is not a new message').toBeHidden();
    await add(page, 'n2', 'Are you there?'); await expect(more(page)).toBeVisible(); expect(await page.evaluate(() => (window as any).one('[data-el="log"]').scrollTop)).toBe(0);
    await more(page).click(); await expect.poll(() => far(page)).toBe(0); await expect(more(page)).toBeHidden();
    expect(await page.evaluate(() => (window as any).root.activeElement?.dataset.el), 'the focus is not lost with the key').toBe('log');
    await page.evaluate(() => { (window as any).one('[data-el="log"]').scrollTop = 0; }); await drawn(page);
    await add(page, 'n3', 'I am here', { mine: true }); await expect.poll(() => far(page), 'a person sees what they sent').toBe(0);
  });
  test('a screen reader hears each new message one time, a growing one when it is whole, and no older one', async ({ page }) => {
    await open(page, ONE, { shadow, css: CSS }); await listen(page);
    await expect(page.locator('[data-el="log"]')).toHaveAttribute('aria-live', 'off');
    await add(page, 'n1', 'Nine is fine'); expect(await heard(page)).toEqual(['Mill Bakery: Nine is fine']);
    await add(page, 'n2', '', { is: 'grows' }); for (const text of ['The', 'The driver', 'The driver knows']) await words(page, 'n2', text);
    expect(await heard(page), 'no word of a message that grows').toEqual([]);
    await is(page, 'n2', ''); expect(await heard(page)).toEqual(['Mill Bakery: The driver knows']);
    await add(page, 'old', 'From last week', { first: true }); await add(page, 'n3', 'Thank you', { mine: true, is: 'waits' }); expect(await heard(page)).toEqual([]);
    await is(page, 'n3', 'failed'); expect(await heard(page)).toEqual(['Not sent']);
  });
  test('by key: the list takes the focus and scrolls, send again is pressed, and the focus is not lost', async ({ page }) => {
    await open(page, ONE, { shadow, css: CSS, app: `root.addEventListener('partchange', e => { e.detail.until = new Promise(done => { window.end = done; }); });` }); await expect.poll(() => far(page)).toBe(0);
    await page.keyboard.press('Tab'); expect(await page.evaluate(() => (window as any).root.activeElement.dataset.el)).toBe('log');
    await page.keyboard.press('Home'); await expect.poll(() => far(page)).toBeGreaterThan(0); await page.keyboard.press('End'); await expect.poll(() => far(page)).toBe(0);
    await press(page, 'Tab', 'Send again'); await page.keyboard.press('Enter');
    expect(await told(page)).toEqual([{ of: 'message-list', does: 'again', text: 'The back door is locked until ten. Come to the front.', value: 'm4' }]);
    const message = page.locator('[data-value="m4"]'); await expect(message).toHaveAttribute('data-is', 'waits'); await expect(message).toBeFocused();
    await page.evaluate(() => (window as any).end(false)); await expect(message).toHaveAttribute('data-is', 'failed');
    await page.locator('[data-el="again"]:visible').press(' '); await page.evaluate(() => (window as any).end()); await expect(message).not.toHaveAttribute('data-is'); await expect(message.locator('[data-el="sent"]')).toBeVisible();
  });
});

test('words are words: nothing in a message is run or drawn', async ({ page }) => {
  await open(page, ONE, { css: CSS }); await add(page, 'n1', '<img src=x onerror="window.ran=1"><b>no</b>');
  await expect(page.locator('[data-value="n1"] [data-el="words"]')).toHaveText('<img src=x onerror="window.ran=1"><b>no</b>'); expect(await page.locator('[data-value="n1"] [data-el="words"] *').count()).toBe(0);
  await expect(page.locator('[data-el="said"]')).toHaveText('Mill Bakery: <img src=x onerror="window.ran=1"><b>no</b>'); expect(await page.locator('[data-el="said"] *').count()).toBe(0);
});
test('a screen reader hears a log, and axe finds nothing', async ({ page }) => {
  await open(page, `<main>${ONE}</main>`, { css: CSS }); await expect(page.getByRole('log', { name: 'Messages with Mill Bakery' })).toBeVisible();
  expect((await new AxeBuilder({ page }).disableRules(['page-has-heading-one']).analyze()).violations).toEqual([]);
});
