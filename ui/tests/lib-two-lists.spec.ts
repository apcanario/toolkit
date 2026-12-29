// Two lists on the bare markup: ticks, moves, the way back, the order, the searches, and where the focus is after each.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

// four more than the markup has, so the first list scrolls
const MORE = [['currency', 'Currency'], ['reminder', 'Last reminder'], ['by', 'Made by'], ['note', 'Note']].map(([v, w]) => `<li data-el="item" data-value="${v}"><span data-el="words">${w}</span></li>`).join('');
const PART = bare('two-lists').replace('</ul>', `${MORE}</ul>`).replace('data-el="two-lists"', 'data-el="two-lists" id="part"'), HTML = `<button type="button" id="before">Before</button>${PART}`, CLEAN = HTML.replaceAll(' aria-selected="true"', ''), CSS = 'button, input { min-width: 44px; min-height: 44px; font: inherit; } [data-el="item"] { min-height: 44px; } h3 { font-size: 16px; }';
const FROM = ['address', 'due', 'tax', 'phone', 'order', 'currency', 'reminder', 'by', 'note'], TO = ['number', 'customer', 'sum', 'state'];
/** The two lists; * is a tick. */
const lists = (page: Page) => page.evaluate(() => ['from', 'to'].map(n => [...(window as any).one(`[data-el="${n}"]`).querySelectorAll('[data-el="item"]')].map((i: any) => i.dataset.value + (i.getAttribute('aria-selected') === 'true' ? '*' : ''))));
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.dataset.value ?? e.dataset.el ?? e.id : ''; });
const item = (page: Page, value: string) => page.locator(`[data-value="${value}"]`), on = (page: Page, name: string) => page.locator(`[data-el="${name}"]`), said = (page: Page) => page.locator('[data-el="said"]'), field = (page: Page) => page.locator('[data-el="value"]').evaluate((e: any) => e.value.split('\n').filter(Boolean));
const keys = async (page: Page, ...all: string[]) => { for (const key of all) await page.keyboard.press(key); };
const without = (list: string[], ...out: string[]) => list.filter(v => !out.includes(v));

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`tick, Enter adds, Delete takes out, and the focus is on the next one, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await open(page, CLEAN, { css: CSS, shadow }); await page.locator('#before').focus(); await keys(page, 'Tab'); expect(await at(page)).toBe('search'); await keys(page, 'Tab'); expect(await at(page)).toBe('address');
  await keys(page, 'ArrowDown', 'Space', 'ArrowDown', 'Space'); expect((await lists(page))[0]).toEqual(['address', 'due*', 'tax*', ...FROM.slice(3)]); await expect(page.locator('[data-el="from"] [data-el="count"]')).toHaveText('2 of 9 ticked');
  await told(page); await keys(page, 'Enter'); expect(await at(page), 'the next one that stays').toBe('phone'); expect(await lists(page)).toEqual([without(FROM, 'due', 'tax'), [...TO, 'due', 'tax']]);
  expect(await told(page)).toEqual([{ of: 'part', does: 'add', values: ['due', 'tax'], value: [...TO, 'due', 'tax'] }]); expect(await field(page)).toEqual([...TO, 'due', 'tax']); await expect(said(page)).toHaveText('2 added'); await expect(page.locator('[data-new]')).toHaveCount(2);
  await keys(page, 'Tab'); expect(await at(page), 'no stop at a button that is off is left out').toBe('add'); await item(page, 'tax').focus(); await keys(page, 'Delete'); expect(await at(page), 'the last one went: the one before').toBe('due');
  expect((await lists(page))[0], 'it stands where it was').toEqual(without(FROM, 'due')); await expect(said(page)).toHaveText('1 taken out');
});
test('the arrows, Home, End, ten at a time, and a letter', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await item(page, 'address').focus();
  for (const [key, to] of [['ArrowUp', 'address'], ['ArrowDown', 'due'], ['End', 'note'], ['ArrowDown', 'note'], ['Home', 'address'], ['PageDown', 'note'], ['PageUp', 'address'], ['p', 'phone']]) { await keys(page, key); expect(await at(page), key).toBe(to); }
  expect(await told(page), 'and nothing is ticked by it').toEqual([]); await expect(page.locator('[data-el="from"] [tabindex="0"]')).toHaveCount(1);
  await page.waitForTimeout(750); await page.keyboard.type('made b'); expect(await at(page), 'a space in a word is no tick').toBe('by'); expect((await lists(page))[0]).toEqual(FROM);
});
test('many at a time: Shift with an arrow, Shift with Space, Ctrl with Shift and End, Ctrl+A', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await item(page, 'due').focus(); await keys(page, 'Space', 'Shift+ArrowDown', 'Shift+ArrowDown'); const ticks = async () => (await lists(page))[0].filter(v => v.endsWith('*')).join(); expect(await ticks()).toBe('due*,tax*,phone*'); expect(await at(page)).toBe('phone');
  await keys(page, 'ArrowDown', 'ArrowDown', 'Shift+Space'); expect(await ticks()).toBe('due*,tax*,phone*,order*,currency*');
  await keys(page, 'Control+a'); expect((await ticks()).split(',')).toHaveLength(9); await keys(page, 'Control+a'); expect(await ticks()).toBe('');
  await item(page, 'by').focus(); await keys(page, 'Control+Shift+End'); expect(await ticks()).toBe('by*,note*'); expect(await at(page)).toBe('note'); await item(page, 'due').focus(); await keys(page, 'Control+Shift+Home'); expect(await ticks()).toBe('address*,due*,by*,note*');
});
test('by mouse: a press ticks, with Shift all between, and the button keeps the focus when it is off', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await expect(on(page, 'add')).toHaveAttribute('aria-disabled', 'true'); await item(page, 'due').click(); await item(page, 'phone').click({ modifiers: ['Shift'] }); expect((await lists(page))[0].slice(0, 5)).toEqual(['address', 'due*', 'tax*', 'phone*', 'order']);
  await on(page, 'add').focus(); await on(page, 'add').click(); await expect(on(page, 'add')).toHaveAttribute('aria-disabled', 'true'); expect(await at(page)).toBe('add'); expect((await lists(page))[1]).toEqual([...TO, 'due', 'tax', 'phone']);
  await told(page); await on(page, 'add').click({ force: true }); await on(page, 'take').click({ force: true }); expect(await told(page), 'nothing to do').toEqual([]);
});
test('the order by key: the item stays under the focus, and one hears its place', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await item(page, 'state').focus(); await page.evaluate(() => { (window as any).lost = 0; (window as any).root.addEventListener('focusout', () => { (window as any).lost++; }); });
  await keys(page, 'Alt+ArrowUp'); expect((await lists(page))[1]).toEqual(['number', 'customer', 'state', 'sum']); expect(await at(page)).toBe('state'); expect(await page.evaluate(() => (window as any).lost), 'it never left').toBe(0); await expect(said(page)).toHaveText('State is number 3 of 4'); expect(await field(page)).toEqual(['number', 'customer', 'state', 'sum']);
  await keys(page, 'Alt+ArrowUp', 'Alt+ArrowUp', 'Alt+ArrowUp'); expect((await lists(page))[1][0], 'at the top it stops').toBe('state'); await keys(page, 'Alt+ArrowDown'); expect((await lists(page))[1]).toEqual(['number', 'state', 'customer', 'sum']);
  await item(page, 'address').focus(); await told(page); await keys(page, 'Alt+ArrowDown', 'Delete'); expect(await told(page), 'in the first list it does nothing').toEqual([]);
});
test('two that are ticked go together, past one that is between them too', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await item(page, 'customer').click(); await item(page, 'state').click(); await on(page, 'up').click(); expect((await lists(page))[1]).toEqual(['customer*', 'number', 'state*', 'sum']); await on(page, 'up').click(); expect((await lists(page))[1]).toEqual(['customer*', 'state*', 'number', 'sum']);
  await expect(on(page, 'up'), 'both are at the top').toHaveAttribute('aria-disabled', 'true'); await on(page, 'down').click(); expect((await lists(page))[1]).toEqual(['number', 'customer*', 'state*', 'sum']); await expect(said(page)).toHaveText('2 went down');
  await on(page, 'up').click(); await item(page, 'sum').click(); await on(page, 'up').click(); expect((await lists(page))[1], 'the two at the top keep their order').toEqual(['customer*', 'state*', 'sum*', 'number']);
});
test('a search hides, and takes no tick away; what is ticked goes over with the others', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); const search = page.getByLabel('Find one that is not in the list'); await item(page, 'tax').click(); await search.fill('DATÉ'); expect(await page.locator('[data-el="from"] [data-el="item"]:visible').count()).toBe(1); await expect(said(page)).toHaveText('1 found');
  await expect(page.locator('[data-el="from"] [data-el="count"]')).toHaveText('1 of 9 ticked'); await item(page, 'due').click(); await on(page, 'add').click(); expect((await lists(page))[1]).toEqual([...TO, 'due', 'tax']); await expect(item(page, 'tax'), 'also one that the search hid').toBeVisible(); await expect(page.locator('[data-el="from"] [data-el="nothing"]')).toBeVisible(); await expect(page.locator('[data-el="from"] [data-el="none"]')).toBeHidden();
  await search.fill(''); expect(await page.locator('[data-el="from"] [data-el="item"]:visible').count()).toBe(7);
  await item(page, 'sum').click(); await page.getByLabel('Find one that is in the list').fill('s'); await expect(on(page, 'up'), 'one does not see what it would go past').toHaveAttribute('aria-disabled', 'true'); await item(page, 'sum').focus(); await keys(page, 'Alt+ArrowUp'); expect((await lists(page))[1].slice(0, 3)).toEqual(['number', 'customer', 'sum*']);
});
test('what comes into a list with a search is seen there', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await page.getByLabel('Find one that is in the list').fill('xyz'); await expect(page.locator('[data-el="to"] [data-el="nothing"]')).toBeVisible(); await item(page, 'tax').focus(); await keys(page, 'Enter'); await expect(item(page, 'tax')).toBeVisible(); await expect(page.locator('[data-el="to"] [data-el="nothing"]')).toBeHidden();
});
test('one that stays where it is takes no tick and does not go', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await item(page, 'number').focus(); await told(page); await keys(page, 'Space', 'Delete', 'Alt+ArrowDown'); expect(await told(page)).toEqual([]); await keys(page, 'Control+a', 'Delete'); expect((await lists(page))[1]).toEqual(['number']); expect(await at(page)).toBe('number');
});
test('the last one goes: the list says that it is empty, and the focus is on what went', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await item(page, 'by').focus(); await keys(page, 'Control+a', 'Enter'); await expect(page.locator('[data-el="from"] [data-el="none"]')).toBeVisible(); await expect(page.locator('[data-el="from"] [data-el="list"]')).toBeHidden(); expect(await at(page)).toBe('address'); expect((await lists(page))[1]).toEqual([...TO, ...FROM]);
  await item(page, 'address').focus(); await keys(page, 'Control+a', 'Delete'); expect((await lists(page))[0].slice(0, 9), 'each where it was').toEqual(FROM);
});
test('a key that is held moves one, and not all', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await item(page, 'address').focus(); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect((await lists(page))[1]).toEqual([...TO, 'address']);
});
test('the app says no, or draws it itself: nothing changes', async ({ page }) => {
  await open(page, CLEAN, { css: CSS, app: "root.addEventListener('partchange', e => { if (e.detail.does === 'add') e.preventDefault(); });" }); await item(page, 'tax').focus(); await keys(page, 'Space', 'Enter'); expect((await lists(page))[1]).toEqual(TO); expect(await at(page)).toBe('tax');
  await page.locator('#part').evaluate(e => e.setAttribute('data-controlled', '')); await told(page); await item(page, 'phone').click(); expect(await told(page)).toEqual([{ of: 'part', does: 'tick', values: ['phone'], on: true }]); expect((await lists(page))[0]).toContain('phone');
});
/** An app that writes both lists anew in its listener; `whole`: it puts a new part in the place of the old one. */
const REDRAWS = (whole: boolean) => `root.addEventListener('partchange', e => { const { does, values, value, on } = e.detail, old = e.target, el = ${whole ? 'old.cloneNode(true)' : 'old'}, every = [...old.querySelectorAll('[data-el="item"]')].map(i => i.cloneNode(true)), of = n => el.querySelector('[data-el="' + n + '"] [data-el="list"]');
  for (const i of every) { i.removeAttribute('tabindex'); if (does === 'tick' && values.includes(i.dataset.value)) i.setAttribute('aria-selected', on); if (does === 'add' || does === 'take') i.setAttribute('aria-selected', 'false'); }
  const there = value ?? [...old.querySelectorAll('[data-el="to"] [data-el="item"]')].map(i => i.dataset.value); of('to').replaceChildren(...there.map(v => every.find(i => i.dataset.value === v))); of('from').replaceChildren(...every.filter(i => !there.includes(i.dataset.value))); if (el !== old) old.replaceWith(el); });`;
for (const whole of [false, true]) test(`an app that draws ${whole ? 'all of it' : 'the lists'} again in its listener: nothing is there two times, and the focus is not lost`, async ({ page }) => {
  await open(page, CLEAN, { css: CSS, app: REDRAWS(whole) }); await item(page, 'due').focus(); await keys(page, 'Space'); expect((await lists(page))[0][1]).toBe('due*'); expect(await at(page), 'after a tick').toBe('due');
  await keys(page, 'Shift+ArrowDown'); expect(await at(page)).toBe('tax'); await keys(page, 'Enter'); expect(await lists(page)).toEqual([without(FROM, 'due', 'tax'), [...TO, 'due', 'tax']]); expect(await field(page)).toEqual([...TO, 'due', 'tax']); expect(await at(page), 'after a move').toBe('phone'); await expect(said(page)).toHaveText('2 added'); await expect(page.locator('[data-new]')).toHaveCount(2);
  await item(page, 'tax').focus(); await keys(page, 'Alt+ArrowUp'); expect((await lists(page))[1]).toEqual([...TO, 'tax', 'due']); expect(await at(page), 'after the order').toBe('tax'); await expect(said(page)).toHaveText('Tax is number 5 of 6');
  await item(page, 'sum').click(); await on(page, 'take').focus(); await keys(page, 'Enter'); expect((await lists(page))[1]).toEqual(['number', 'customer', 'state', 'tax', 'due']); expect(await at(page), 'the button has it still').toBe('take');
  await item(page, 'by').click(); await item(page, 'phone').focus(); await keys(page, 'Enter'); expect((await lists(page))[1].at(-1)).toBe('by'); expect(await at(page), 'one that stays keeps it').toBe('phone');
});
test('a form that is off, or a button that is: no key changes the lists', async ({ page }) => {
  await open(page, `<fieldset disabled>${CLEAN}</fieldset>`, { css: CSS }); await item(page, 'tax').focus(); await keys(page, 'Space', 'Enter'); await item(page, 'due').click(); expect(await lists(page)).toEqual([FROM, TO]); expect(await told(page)).toEqual([]);
  await page.locator('fieldset').evaluate((e: any) => { e.disabled = false; }); await on(page, 'add').evaluate((e: any) => { e.disabled = true; }); await item(page, 'tax').focus(); await keys(page, 'Enter'); expect((await lists(page))[1]).toEqual(TO);
});
test('one that comes while the search has letters is hidden when it has them not', async ({ page }) => {
  await open(page, CLEAN, { css: CSS }); await page.getByLabel('Find one that is not in the list').fill('tax'); await page.evaluate(() => { for (const v of ['zebra', 'taxi']) { const one = (window as any).one('[data-value="tax"]').cloneNode(true); one.dataset.value = v; one.firstElementChild.textContent = v; (window as any).one('[data-el="from"] [data-el="list"]').append(one); } }); await expect(item(page, 'taxi')).toBeVisible(); await expect(item(page, 'zebra')).toBeHidden();
});
test('it goes with a form; a search does not send it, and a reset brings all of it back', async ({ page }) => {
  await open(page, `<form id="form">${HTML}<button>Send</button><button type="reset">Reset</button></form>`, { css: CSS, app: "window.sent = 0; root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); window.sent++; });" });
  expect(await page.evaluate(() => new FormData(document.querySelector('form')!).get('columns'))).toBe(TO.join('\n')); await item(page, 'order').focus(); await keys(page, 'Enter'); await item(page, 'customer').focus(); await keys(page, 'Delete'); await page.getByLabel('Find one that is not in the list').fill('tax'); await keys(page, 'Enter'); expect(await page.evaluate(() => (window as any).sent)).toBe(0);
  await page.getByRole('button', { name: 'Reset' }).click(); await expect.poll(() => lists(page), 'the ticks of the beginning too').toEqual([FROM.map(v => ['due', 'order'].includes(v) ? `${v}*` : v), TO]); expect(await field(page)).toEqual(TO); await expect(page.locator('[data-el="item"]:visible')).toHaveCount(13); await expect(page.locator('[data-new]')).toHaveCount(0);
});
test('with no button for it, nothing goes back', async ({ page }) => {
  await open(page, CLEAN.replace(/<button[^>]*data-el="take".*?<\/button>/, ''), { css: CSS }); await item(page, 'sum').focus(); await keys(page, 'Delete'); expect((await lists(page))[1]).toEqual(TO);
});
test('beside each other and equally high; in a narrow place under each other; the list scrolls, and the page does not', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 }); await open(page, CLEAN, { css: CSS }); const box = async (n: string) => (await page.locator(`[data-el="${n}"]`).boundingBox())!; let [a, b] = [await box('from'), await box('to')]; expect([a.y, a.height]).toEqual([b.y, b.height]); expect(a.height, 'as high as its name says').toBe(380); expect(b.x).toBeGreaterThan(a.x + a.width);
  await page.evaluate(() => { for (let i = 0; i < 40; i++) { const one = (window as any).one('[data-value="tax"]').cloneNode(true); one.dataset.value = `more${i}`; (window as any).one('[data-el="from"] [data-el="list"]').append(one); } }); expect((await box('from')).height).toBe(a.height); await item(page, 'address').focus(); await keys(page, 'End'); await expect(item(page, 'more39')).toBeInViewport(); expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.setViewportSize({ width: 390, height: 800 }); [a, b] = [await box('from'), await box('to')]; expect(b.y).toBeGreaterThan(a.y + a.height); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
test('axe finds nothing: at rest, with nothing in a list, and with none found', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const look = async (state: string) => expect((await new AxeBuilder({ page }).include('#part').analyze()).violations.map(v => v.id), state).toEqual([]);
  await look('at rest'); await item(page, 'customer').focus(); await keys(page, 'Control+a', 'Delete'); await item(page, 'number').evaluate(e => e.remove()); await expect(page.locator('[data-el="to"] [data-el="none"]')).toBeVisible(); await look('nothing in it'); await page.getByLabel('Find one that is not in the list').fill('xyz'); await look('none found');
});
