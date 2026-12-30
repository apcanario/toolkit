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
/** The line for the ear is written after a short wait of the component. A longer timer that starts later always ends later, so this is no race. */
const heard = async (page: Page) => { await drawn(page); return page.evaluate(() => new Promise<string[]>(done => setTimeout(() => done((window as any).heard.splice(0)), 300))); };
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

// The repairs after the blind review of AR-33: each as an app meets it.
const top = (page: Page) => page.evaluate(() => Math.round((window as any).one('[data-el="log"]').scrollTop));
const up = async (page: Page, to = 0) => { await page.evaluate(to => { (window as any).one('[data-el="log"]').scrollTop = to; }, to); await drawn(page); };
/** Where the message is seen, from the top of the box. */
const seen = (page: Page, value: string) => page.evaluate(value => { const w = window as any; return Math.round(w.one(`[data-value="${value}"]`).getBoundingClientRect().top - w.one('[data-el="log"]').getBoundingClientRect().top); }, value);
const focused = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e?.dataset.value ?? e?.dataset.el; });
/** The app writes many at once: a history, or older ones before the first. */
const many = (page: Page, count: number, first = false) => page.evaluate(({ count, first }) => {
  const list = (window as any).one('[data-el="list"]'), items = Array.from({ length: count }, (_, i) => { const li = document.createElement('li'); li.dataset.el = 'message'; li.dataset.value = `h${i}`; li.innerHTML = '<p data-el="head"><span data-el="by">Mill Bakery</span></p><p data-el="words"></p>'; li.lastElementChild!.textContent = `Old message ${i}`; return li; });
  if (first) list.prepend(...items); else list.append(...items);
}, { count, first });
const empty = (page: Page) => page.evaluate(() => (window as any).one('[data-el="list"]').replaceChildren());

test('a history that comes, or the list drawn again, is told to nobody and moves nobody', async ({ page }) => {
  await open(page, ONE, { css: CSS }); await empty(page); await drawn(page); await listen(page);
  await many(page, 1); expect(await heard(page), 'the first message of a talk is new').toEqual(['Mill Bakery: Old message 0']);
  await empty(page); await drawn(page); await many(page, 30); expect(await heard(page)).toEqual([]); await expect.poll(() => far(page)).toBe(0);
  await up(page, 100);
  await page.evaluate(() => { const list = (window as any).one('[data-el="list"]'); list.innerHTML = list.innerHTML; });
  expect(await heard(page)).toEqual([]); expect(await top(page)).toBe(100); await expect(more(page)).toBeHidden();
  await page.evaluate(() => { const list = (window as any).one('[data-el="list"]'); list.innerHTML = list.innerHTML + '<li data-el="message" data-value="n1"><p data-el="words">One more</p></li>'; });
  expect(await heard(page)).toEqual(['One more']); expect(await top(page)).toBe(100);
  await page.evaluate(() => { const part = (window as any).one('[data-part="message-list"]'); part.innerHTML = part.innerHTML; });
  await drawn(page); expect(await top(page), 'the whole part drawn again').toBe(100);
});
// 10 px: more than 24 px from the end, and the browser anchors there
for (const at of [0, 10]) test(`older messages put in while the list stands at ${at} px do not move what is read`, async ({ page }) => {
  await open(page, ONE, { css: CSS }); await expect.poll(() => far(page)).toBe(0); await up(page, at);
  const was = await seen(page, 'm1'); await many(page, 20, true); await drawn(page); await drawn(page);
  expect(await seen(page, 'm1')).toBe(was);
});
test('messages that come one after the other before the ear hears are all said', async ({ page }) => {
  await open(page, ONE, { css: CSS }); await listen(page);
  for (let i = 1; i <= 5; i++) { await add(page, `n${i}`, `Loaf ${i}`); await drawn(page); }
  expect((await heard(page)).join(' ').match(/Loaf \d/g)).toEqual(['Loaf 1', 'Loaf 2', 'Loaf 3', 'Loaf 4', 'Loaf 5']);
});
test('the focus stays when "new messages" goes, and the button goes when nothing new is left to see', async ({ page }) => {
  await open(page, ONE, { css: CSS }); await expect.poll(() => far(page)).toBe(0);
  const show = async (value: string) => { await up(page); await add(page, value, 'Are you there?'); await expect(more(page)).toBeVisible(); await more(page).focus(); };
  await show('n1'); await up(page, 10000); await expect(more(page)).toBeHidden(); expect(await focused(page)).toBe('log');
  await show('n2'); await add(page, 'n3', 'Yes', { mine: true }); await expect(more(page)).toBeHidden(); expect(await focused(page)).toBe('log');
  await show('n4'); await page.evaluate(() => (window as any).one('[data-value="n4"]').remove()); await expect(more(page), 'the new one is taken away').toBeHidden();
  await show('n5'); await page.evaluate(() => { for (const li of [...(window as any).one('[data-el="list"]').children].slice(0, -1)) li.remove(); }); await expect(more(page), 'all that is left fits').toBeHidden();
});
for (const [name, app, controlled] of [
  ['the app writes "waits" itself', `e.preventDefault(); root.querySelector('[data-value="m4"]').dataset.is = 'waits'; const b = root.querySelector('[data-value="m4"] [data-el="again"]'); b.hidden = true;`, false],
  ['the app draws all', `const b = root.querySelector('[data-value="m4"] [data-el="again"]'); setTimeout(() => { b.hidden = true; });`, true],
  ['the app draws the message again', `const li = root.querySelector('[data-value="m4"]'), next = li.cloneNode(true); next.dataset.is = 'waits'; next.removeAttribute('tabindex'); li.replaceWith(next);`, false],
] as const) test(`"send again" keeps the focus on the message when ${name}`, async ({ page }) => {
  await open(page, controlled ? ONE.replace('data-part="message-list"', 'data-part="message-list" data-controlled') : ONE, { css: CSS, app: `root.addEventListener('partchange', e => { ${app} });` });
  await page.locator('[data-value="m4"] [data-el="again"]').press('Enter'); await expect(page.locator('[data-value="m4"] [data-el="again"]')).toBeHidden(); await drawn(page);
  expect(await focused(page)).toBe('m4');
});
test('an old try that ends late does not end a newer one', async ({ page }) => {
  await open(page, ONE, { css: CSS, app: `window.tries = []; root.addEventListener('partchange', e => { e.detail.until = new Promise(done => tries.push(done)); });` });
  const again = page.locator('[data-value="m4"] [data-el="again"]');
  await again.click(); await is(page, 'm4', 'failed'); await again.click(); await page.evaluate(() => (window as any).tries[0](false)); await drawn(page);
  await expect(page.locator('[data-value="m4"]')).toHaveAttribute('data-is', 'waits');
});
test('a small way up leaves the end, and a selection holds the list while it grows', async ({ page }) => {
  await open(page, ONE, { css: CSS }); await expect.poll(() => far(page)).toBe(0);
  const end = await top(page); await up(page, end - 8); await words(page, 'm5', 'word '.repeat(80)); await drawn(page); await drawn(page); expect(await top(page)).toBe(end - 8);
  await up(page, 10000); const now = await top(page);
  await page.evaluate(() => getSelection()!.selectAllChildren((window as any).one('[data-value="m4"] [data-el="words"]'))); await words(page, 'm5', 'word '.repeat(160)); await drawn(page); await drawn(page); expect(await top(page)).toBe(now);
});
test('Arabic words and names run from the right, and a long name does not make the list wider', async ({ page }) => {
  await open(page, ONE.replaceAll(' dir="auto"', ''), { css: CSS }); await add(page, 'n1', 'مرحبا، هل أنت هنا؟');
  await page.evaluate(() => { (window as any).one('[data-value="n1"] [data-el="by"]').textContent = 'مخبز'; });
  for (const name of ['by', 'words']) await expect(page.locator(`[data-value="n1"] [data-el="${name}"]`)).toHaveCSS('direction', 'rtl');
  await page.evaluate(() => { (window as any).one('[data-value="m1"] [data-el="by"]').textContent = 'W'.repeat(100); });
  expect(await page.evaluate(() => { const box = (window as any).one('[data-el="log"]'); return box.scrollWidth - box.clientWidth; })).toBe(0);
});
