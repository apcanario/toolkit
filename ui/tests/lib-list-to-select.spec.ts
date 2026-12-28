// A list of rows of which one is chosen, on the bare markup: by press, by key, by letter; what a screen reader is told; a row that goes; an app that says no or draws it again.
// Read: www.w3.org/WAI/ARIA/apg/patterns/listbox/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

const NAMES: [string, string][] = [['mill', 'Mill Bakery'], ['harbour', 'Harbour School'], ['hill', 'Hill Library'], ['elan', 'Élan Theatre'], ['old', 'Old Mill Press'], ['oak', 'Old Oak'], ['west', 'West Clinic']];
const row = ([value, name]: [string, string], more = '') => `<li data-el="item" data-value="${value}"${more}><span data-el="name">${name}</span> <span data-el="end">9:40</span> <span data-el="about">Some words</span></li>`;
const list = ({ on = '', off = '', more = '' } = {}) => `<button type="button" id="before">Before</button><ul data-part="list-to-select" data-el="list-to-select" id="list" aria-label="Messages"${more}>${NAMES.map(n => row(n, `${n[0] === on ? ' aria-selected="true"' : ''}${n[0] === off ? ' aria-disabled="true"' : ''}`)).join('')}</ul><button type="button" id="after">After</button>`;
const has = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.dataset.value ?? e.id; });
const chosen = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[aria-selected="true"]')].map((e: any) => e.dataset.value).join());
const key = async (page: Page, name: string, want: string) => { await page.keyboard.press(name); expect(await has(page), name).toBe(want); };
const run = async (page: Page, f: string) => { await page.evaluate(`{ const { one, root, sync } = window; ${f} }`); await drawn(page); };
const item = (page: Page, value: string) => page.locator(`[data-value="${value}"]`);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a press, Enter and Space choose, one time each, and not one that is off', async ({ page }) => {
    await open(page, list({ on: 'mill', off: 'hill' }), { shadow }); await item(page, 'harbour').click(); expect(await chosen(page)).toBe('harbour'); expect(await has(page)).toBe('harbour'); await item(page, 'harbour').click();
    await key(page, 'ArrowDown', 'hill'); await page.keyboard.press('Enter'); await item(page, 'hill').click({ force: true }); expect(await chosen(page)).toBe('harbour'); await expect(item(page, 'hill')).not.toHaveAttribute('aria-selected');
    await key(page, 'ArrowDown', 'elan'); await page.keyboard.press('Enter'); expect(await chosen(page)).toBe('elan'); await key(page, 'ArrowDown', 'old'); await page.keyboard.press('Space'); expect(await chosen(page)).toBe('old');
    expect(await told(page)).toEqual(['harbour', 'elan', 'old'].map(value => ({ of: 'list', value, on: true })));
  });
  test('by key: the arrows, a page, Home and End, and nothing is chosen on the way', async ({ page }) => {
    await open(page, list({ on: 'mill' }), { shadow }); await page.locator('#before').focus(); await key(page, 'Tab', 'mill'); await key(page, 'ArrowUp', 'mill'); await key(page, 'ArrowDown', 'harbour'); await key(page, 'End', 'west'); await key(page, 'ArrowDown', 'west'); await key(page, 'Home', 'mill'); await key(page, 'PageDown', 'west'); await key(page, 'PageUp', 'mill');
    expect(await chosen(page)).toBe('mill'); expect(await told(page)).toEqual([]); await run(page, "one('[data-value=harbour]').hidden = true;"); await key(page, 'ArrowDown', 'hill');
    for (const k of ['Control+ArrowDown', 'Shift+ArrowDown', 'Alt+ArrowDown']) await key(page, k, 'hill');
  });
});
test('one stop: at the chosen one, or at the first, and back there', async ({ page }) => {
  await open(page, list()); await page.locator('#before').focus(); await key(page, 'Tab', 'mill'); await key(page, 'End', 'west'); await key(page, 'Tab', 'after'); await key(page, 'Shift+Tab', 'mill'); await key(page, 'ArrowDown', 'harbour'); await page.keyboard.press('Enter'); await key(page, 'End', 'west'); await key(page, 'Shift+Tab', 'before'); await key(page, 'Tab', 'harbour');
  await run(page, "one('[data-value=old]').setAttribute('aria-selected', 'true'); one('[data-value=harbour]').setAttribute('aria-selected', 'false');"); await page.locator('#before').focus(); await key(page, 'Tab', 'old'); expect(await page.locator('[tabindex="0"]').count()).toBe(1);
});
test('by letter: a name, a word with a space, the same letter again, and no accent', async ({ page }) => {
  await open(page, list({ on: 'mill' })); await item(page, 'mill').focus(); await key(page, 'h', 'harbour'); await key(page, 'h', 'hill'); await page.waitForTimeout(800); await key(page, 'e', 'elan'); await page.waitForTimeout(800);
  for (const k of ['o', 'l', 'd']) await page.keyboard.press(k); expect(await has(page)).toBe('old'); await page.keyboard.press('Space'); await key(page, 'o', 'oak'); expect(await chosen(page)).toBe('mill');
});
test('a screen reader hears a list, the name, the place, and which one is chosen', async ({ page }) => {
  await open(page, list({ on: 'hill', off: 'old' })); await expect(page.getByRole('listbox', { name: 'Messages' })).toBeVisible(); await expect(page.getByRole('option')).toHaveCount(7); await expect(page.getByRole('option', { selected: true })).toHaveText(/^Hill Library/); await expect(page.getByRole('option', { name: 'Old Mill Press 9:40 Some words', disabled: true })).toHaveCount(1);
  // an app that writes two: the first one counts, and only one is said
  await run(page, "one('[data-value=west]').setAttribute('aria-selected', 'true');"); await expect(page.getByRole('option', { selected: true })).toHaveCount(1);
});
test('a row that goes gives the focus to the one in its place, and one that is drawn again keeps it', async ({ page }) => {
  await open(page, list({ on: 'mill' })); await item(page, 'hill').click(); await run(page, "one('[data-value=hill]').remove();"); expect(await has(page)).toBe('elan'); expect(await chosen(page)).toBe('');
  await run(page, "one('#list').innerHTML = one('#list').innerHTML;"); expect(await has(page)).toBe('elan'); await key(page, 'End', 'west'); await run(page, "one('[data-value=west]').remove();"); expect(await has(page)).toBe('oak'); await run(page, "one('[data-value=oak]').hidden = true;"); expect(await has(page)).toBe('old');
  // nobody is in the list: a row that goes calls nobody
  await page.locator('#after').focus(); await run(page, "one('[data-value=old]').remove();"); expect(await has(page)).toBe('after'); await item(page, 'harbour').focus(); await item(page, 'harbour').blur(); await drawn(page); await page.waitForTimeout(50); await run(page, "one('[data-value=mill]').remove();"); expect(await has(page)).toBe('');
});
test('the app says no, or draws the state itself, or draws the list again in its listener', async ({ page }) => {
  await open(page, list({ on: 'mill' })); await run(page, 'window.no = () => true;'); await item(page, 'west').click(); expect(await chosen(page)).toBe('mill'); await run(page, 'window.no = null;');
  await run(page, "one('#list').addEventListener('partchange', e => { const now = one('#list').outerHTML; setTimeout(() => {}); const next = document.createRange().createContextualFragment(now); one('#list').replaceWith(next); one('[data-value=' + e.detail.value + ']').setAttribute('aria-selected', 'true'); one('[data-value=mill]').setAttribute('aria-selected', 'false'); }, { once: true });"); await item(page, 'old').click(); await drawn(page); expect(await chosen(page)).toBe('old'); expect(await has(page)).toBe('old');
  await open(page, list({ on: 'mill', more: ' data-controlled' })); await run(page, "for (const e of root.querySelectorAll('li')) e.tabIndex = -1;"); const was = await page.locator('#list').innerHTML(); await item(page, 'west').click({ force: true }); expect((await told(page)).map((e: any) => e.value)).toEqual(['west']); expect(await page.locator('#list').innerHTML()).toBe(was);
});
test('the rows stand on a grid, and no word is cut', async ({ page }) => {
  await open(page, list().replace('Some words', 'Some words '.repeat(30)).replace('Mill Bakery', 'Mill Bakery and all the shops of the family'), { css: '#list { width: 220px; height: 120px }' });
  const rows = await page.locator('[data-el="item"]').evaluateAll(all => all.map(e => { const [name, end, about] = ['name', 'end', 'about'].map(n => e.querySelector(`[data-el="${n}"]`)!), r = (x: Element) => x.getBoundingClientRect(); return { left: r(name).left, right: r(end).right, under: r(about).top >= r(name).bottom - 1 && Math.abs(r(about).right - r(end).right) < 1, high: r(about).height, whole: [name, about].every(x => x.scrollWidth <= x.clientWidth + 1) }; }));
  expect(new Set(rows.map(r => r.left)).size).toBe(1); expect(new Set(rows.map(r => Math.round(r.right))).size).toBe(1); expect(rows.every(r => r.under && r.whole)).toBe(true); expect(await page.evaluate(() => { const l = (window as any).one('#list'); return [l.scrollHeight > l.clientHeight, l.scrollWidth <= l.clientWidth]; })).toEqual([true, true]);
});
test('axe finds nothing: with one chosen, with none, and with one that is off', async ({ page }) => {
  for (const html of [bare('list-to-select'), list(), list({ on: 'mill', off: 'old' })]) { await open(page, `<main><h1>Messages</h1>${html}</main>`); expect((await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`)).toEqual([]); }
});
