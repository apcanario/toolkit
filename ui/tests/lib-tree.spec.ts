// A tree on the bare markup: branches that open, one thing that is chosen, the arrows and the first letters.
// The keys are those of www.w3.org/WAI/ARIA/apg/patterns/treeview/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawnAfter } from './drawn';

const node = (value: string, name: string, more = '') => `<li data-el="node"><div data-el="line" data-value="${value}" id="n-${value}" ${more}><span data-el="turn"></span><span data-el="name">${name}</span></div></li>`;
const branch = (value: string, name: string, kids: string, more = '') => node(value, name, more).replace('</div></li>', `<span data-el="waits" hidden>On its way</span></div><ul data-el="group">${kids}</ul></li>`);
const LIST = branch('bills', 'Bills', branch('old', 'Old ones', node('march', 'March') + node('may', 'May'), 'aria-expanded="false"') + node('mill', 'Mill Bakery'), 'aria-expanded="true"') + node('mail', 'Mail') + node('elan', 'Élan') + branch('plans', 'Plans', node('barn', 'Barn')) + node('attic', 'Attic', 'aria-disabled="true"');
const tree = (list = LIST, more = '') => `<ul data-part="tree" data-el="tree" id="tree" aria-label="Papers" ${more}>${list}</ul><button type="button" id="after">After</button>`;
const CSS = '[data-el="turn"] { width: 30px; height: 30px } [data-el="group"] { margin-inline-start: 15px }';
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.id.replace('n-', '') : ''; });
const seen = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="line"]')].filter((e: any) => e.getClientRects().length).map((e: any) => e.dataset.value).join(' '));
const stops = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="line"][tabindex="0"]')].map((e: any) => e.dataset.value).join(' '));
const chosen = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[aria-selected="true"]')].map((e: any) => e.dataset.value).join(' '));
const keys = async (page: Page, ...all: [string, string][]) => { for (const [i, [key, want]] of all.entries()) { await page.keyboard.press(key); expect(await at(page), `${i + 1}: ${key}`).toBe(want); } };
/** So long that the letters of before are no part of the next word. */
const rest = (page: Page) => page.waitForTimeout(750);
const START = 'bills old mill mail elan plans attic';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root' : 'in the document'}: by key: the arrows go up and down, into a branch and out of it, Home and End to the ends, and nothing is chosen on the way`, async ({ page }) => {
  await open(page, tree(), { shadow, css: CSS }); expect(await seen(page)).toBe(START);
  await keys(page, ['Tab', 'bills'], ['ArrowUp', 'bills'], ['ArrowDown', 'old'], ['ArrowRight', 'old']); expect(await seen(page)).toBe('bills old march may mill mail elan plans attic');
  await keys(page, ['ArrowRight', 'march'], ['ArrowRight', 'march'], ['ArrowDown', 'may'], ['ArrowDown', 'mill'], ['ArrowUp', 'may'], ['ArrowLeft', 'old'], ['ArrowLeft', 'old']); expect(await seen(page)).toBe(START);
  await keys(page, ['ArrowDown', 'mill'], ['ArrowUp', 'old'], ['ArrowLeft', 'bills'], ['End', 'attic'], ['ArrowDown', 'attic'], ['ArrowLeft', 'attic'], ['Home', 'bills'], ['ArrowLeft', 'bills']); expect(await seen(page)).toBe('bills mail elan plans attic');
  expect(await chosen(page)).toBe(''); expect(await told(page)).toEqual([{ of: 'tree', value: 'old', open: true }, { of: 'tree', value: 'old', open: false }, { of: 'tree', value: 'bills', open: false }]);
});
test('from right to left the arrows to the side change places', async ({ page }) => {
  await open(page, tree(), { dir: 'rtl', css: CSS }); await keys(page, ['Tab', 'bills'], ['ArrowLeft', 'old'], ['ArrowLeft', 'old'], ['ArrowLeft', 'march'], ['ArrowRight', 'old'], ['ArrowRight', 'old'], ['ArrowRight', 'bills']); expect(await seen(page)).toBe(START);
});
test('by letter: the next one in view that begins with it, round to the top; letters that come soon are one word; an accent does not count', async ({ page }) => {
  await open(page, tree(), { css: CSS }); await keys(page, ['Tab', 'bills'], ['m', 'mill']); await rest(page);
  await keys(page, ['m', 'mail']); await rest(page); await keys(page, ['m', 'mill']); await rest(page); await keys(page, ['b', 'bills']); await rest(page);
  await keys(page, ['m', 'mill'], ['a', 'mail']); await rest(page); await keys(page, ['e', 'elan']); await rest(page); await keys(page, ['z', 'elan']); await rest(page); await keys(page, ['Shift+M', 'mill']); await rest(page);
  await keys(page, ['o', 'old'], ['l', 'old'], ['d', 'old'], [' ', 'old'], ['o', 'old']); expect(await chosen(page), 'a space in a word chooses nothing').toBe(''); await rest(page);
  await keys(page, ['m', 'mill'], ['m', 'mail'], ['m', 'mill']); await rest(page); await keys(page, ['e', 'elan'], ['Space', 'elan']); expect(await chosen(page), 'no name goes on with a space: then it chooses').toBe('elan');
  expect((await told(page)).length, 'what is in a closed branch is not found, and nothing opens').toBe(1);
});
test('Enter and Space choose one, a press on the line too; a press on the arrow opens; the app hears each one time', async ({ page }) => {
  await open(page, tree(), { css: CSS }); await keys(page, ['Tab', 'bills'], ['End', 'attic'], ['Enter', 'attic']); expect(await chosen(page), 'one that is off').toBe('');
  await keys(page, ['Home', 'bills'], ['Enter', 'bills']); expect(await chosen(page)).toBe('bills'); await keys(page, ['ArrowDown', 'old'], ['Space', 'old']); expect(await chosen(page)).toBe('old'); expect(await seen(page), 'to choose is not to open').toBe(START);
  await page.locator('#n-mail').click(); expect([await chosen(page), await at(page)]).toEqual(['mail', 'mail']); await page.locator('#n-elan [data-el="turn"]').click(); await page.locator('#n-attic').click({ force: true }); expect([await chosen(page), await at(page)]).toEqual(['elan', 'attic']);
  expect(await told(page)).toEqual(['bills', 'old', 'mail', 'elan'].map(value => ({ of: 'tree', value, on: true })));
  await page.locator('#n-plans > [data-el="turn"]').click(); expect(await seen(page)).toContain('plans barn'); expect(await chosen(page)).toBe('elan'); await page.locator('#n-plans > [data-el="turn"]').click(); expect(await seen(page)).toBe(START);
  expect(await told(page)).toEqual([true, false].map(open => ({ of: 'tree', value: 'plans', open })));
});
test('one stop: Tab comes in at the chosen one and leaves from anywhere; the next time it is at the chosen one again', async ({ page }) => {
  await open(page, tree(LIST.replace('id="n-mail"', 'id="n-mail" aria-selected="true"')), { css: CSS }); expect(await stops(page)).toBe('mail'); await keys(page, ['Tab', 'mail'], ['End', 'attic']); expect(await stops(page)).toBe('attic');
  await page.keyboard.press('Tab'); expect(await at(page)).toBe('after'); expect(await stops(page)).toBe('mail'); await keys(page, ['Shift+Tab', 'mail'], ['Home', 'bills'], ['Shift+Tab', '']);
});
test('a closed branch says that the chosen one is in it, and Tab comes in there', async ({ page }) => {
  await open(page, tree(LIST.replace('id="n-may"', 'id="n-may" aria-selected="true"')), { css: CSS }); const holds = () => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-holds]')].map((e: any) => e.dataset.value).join(' '));
  expect([await holds(), await stops(page)]).toEqual(['old', 'old']); await keys(page, ['Tab', 'old'], ['ArrowRight', 'old']); expect(await holds()).toBe(''); await keys(page, ['ArrowLeft', 'old'], ['ArrowLeft', 'bills'], ['ArrowLeft', 'bills']); expect(await holds()).toBe('bills old'); expect(await chosen(page)).toBe('may');
});
test('when a branch closes round the focus the branch takes it, also when the app closes it', async ({ page }) => {
  await open(page, tree(), { css: CSS }); await page.locator('#n-mill').click(); await page.evaluate(() => (window as any).one('#n-bills').setAttribute('aria-expanded', 'false')); await drawnAfter(page, 20); expect([await at(page), await stops(page)]).toEqual(['bills', 'bills']);
  await page.locator('#after').focus(); await page.evaluate(() => (window as any).one('#n-bills').setAttribute('aria-expanded', 'true')); await drawnAfter(page, 20); expect([await at(page), await stops(page)]).toEqual(['after', 'mill']);
});
test('a screen reader hears a tree with levels, a name for each line alone, and what is open, chosen and off', async ({ page }) => {
  await open(page, tree(), { css: CSS }); await expect(page.getByRole('tree', { name: 'Papers' })).toBeVisible();
  await expect(page.getByRole('treeitem', { name: 'Bills', exact: true })).toHaveAttribute('aria-expanded', 'true'); await expect(page.getByRole('treeitem', { name: 'Plans', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#n-mail')).not.toHaveAttribute('aria-expanded'); await expect(page.locator('#n-mail')).toHaveAttribute('aria-selected', 'false'); await expect(page.locator('#n-attic')).not.toHaveAttribute('aria-selected'); await expect(page.locator('#n-old + ul')).toHaveAttribute('role', 'group'); expect(await page.evaluate(() => { const one = (window as any).one; return one(`#${one('#n-old').getAttribute('aria-owns')}`) === one('#n-old').nextElementSibling; }), 'it owns its list').toBe(true);
});
test('things that come later: the branch opens, says that it waits, and shows them; a node that lost its group is no branch', async ({ page }) => {
  await open(page, tree(LIST.replace(node('barn', 'Barn'), '')), { css: CSS, app: `root.addEventListener('partchange', e => { if (e.detail.value === 'plans' && e.detail.open) e.detail.item.setAttribute('aria-busy', 'true'); });` });
  await page.locator('#n-plans').focus(); await page.keyboard.press('ArrowRight'); await expect(page.getByRole('treeitem', { name: 'Plans On its way' })).toBeVisible(); await expect(page.locator('#n-plans [data-el="waits"]')).toBeVisible(); await keys(page, ['ArrowRight', 'plans']);
  await page.evaluate(html => { const plans = (window as any).one('#n-plans'); plans.nextElementSibling.innerHTML = html; plans.removeAttribute('aria-busy'); }, node('roof', 'Roof')); await drawnAfter(page, 20); await expect(page.locator('#n-plans [data-el="waits"]')).toBeHidden(); await expect(page.getByRole('treeitem', { name: 'Plans', exact: true })).toBeVisible(); await keys(page, ['ArrowRight', 'roof'], ['ArrowLeft', 'plans']); expect(await stops(page)).toBe('plans');
  await page.evaluate(() => (window as any).one('#n-plans + ul').remove()); await drawnAfter(page, 20); await expect(page.locator('#n-plans')).not.toHaveAttribute('aria-expanded');
});
test('the app says no, and data-controlled: nothing changes, and the arrows still go', async ({ page }) => {
  await open(page, tree(), { css: CSS }); await page.evaluate(() => { (window as any).no = () => true; }); await keys(page, ['Tab', 'bills'], ['Enter', 'bills'], ['ArrowLeft', 'bills']); expect([await chosen(page), await seen(page)]).toEqual(['', START]);
  await open(page, tree(LIST.replace('id="n-bills"', 'id="n-bills" tabindex="0"').replaceAll('<div data-el="line" data-value="old"', '<div data-el="line" tabindex="-1" data-value="old"'), 'data-controlled'), { css: CSS }); const was = await page.locator('#tree').evaluate(e => e.outerHTML);
  await keys(page, ['Tab', 'bills'], ['ArrowDown', 'old'], ['Enter', 'old'], ['ArrowRight', 'old']); expect(await page.locator('#tree').evaluate(e => e.outerHTML)).toBe(was); expect((await told(page)).length).toBe(2);
});
test('an app that draws the tree again in its listener keeps the focus at the same thing', async ({ page }) => {
  await open(page, tree(), { css: CSS, app: `const was = one('#tree').outerHTML; root.addEventListener('partchange', e => { const { value, open } = e.detail; one('#tree').outerHTML = open === undefined ? was.replace('id="n-' + value + '"', 'id="n-' + value + '" aria-selected="true"') : was.replace(/(data-value="old"[^>]*)aria-expanded="false"/, '$1aria-expanded="' + open + '"'); });` });
  await keys(page, ['Tab', 'bills'], ['ArrowDown', 'old'], ['ArrowRight', 'old']); expect(await seen(page)).toContain('march'); expect(await stops(page)).toBe('old'); await keys(page, ['ArrowRight', 'march'], ['ArrowLeft', 'old'], ['ArrowLeft', 'old'], ['Enter', 'old']); expect(await chosen(page)).toBe('old');
});
test('a key with Control or Alt is of the browser, one in a field of a line is of the field, and a key that is held chooses one time', async ({ page }) => {
  await open(page, tree(LIST.replace('>Mail<', '><input id="in" value="Mail"><')), { css: CSS }); await keys(page, ['Tab', 'bills'], ['Control+ArrowDown', 'bills'], ['Alt+m', 'bills'], ['Shift+ArrowDown', 'bills']);
  await page.locator('#in').focus(); await keys(page, ['ArrowDown', 'in'], ['Home', 'in'], ['b', 'in']); await expect(page.locator('#in')).toHaveValue('bMail');
  await page.locator('#n-old').focus(); await page.evaluate(() => { for (const repeat of [false, true, true]) (window as any).one('#n-old').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, cancelable: true })); }); expect((await told(page)).length).toBe(1);
});
test('the line with the focus comes into view, and the page does not jump to the end of its branch', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 300 }); const many = Array.from({ length: 40 }, (_, i) => node(`k${i}`, `Thing ${i}`)).join(''); await open(page, tree(branch('all', 'All', many, 'aria-expanded="true"')), { css: CSS });
  await keys(page, ['Tab', 'all'], ['End', 'k39'], ['ArrowLeft', 'all']); const b = (await page.locator('#n-all').boundingBox())!; expect(b.y).toBeGreaterThanOrEqual(-1); expect(b.y + b.height).toBeLessThanOrEqual(301);
});
test('long names take more lines, also in the eighth level at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 }); let deep = node('end', 'Winterbrotbestellungsbestaetigungsnummer20261228'); for (let i = 8; i; i--) deep = branch(`l${i}`, `Level ${i} with a longer name`, deep, 'aria-expanded="true"');
  await open(page, tree(deep), { css: CSS }); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320); expect(await page.locator('#n-end [data-el="name"]').evaluate((e: HTMLElement) => e.scrollWidth <= e.clientWidth)).toBe(true);
});
test('with no script all of it is open, and one reads it as a list', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await open(page, tree(), { script: false, css: CSS }); for (const id of ['may', 'mill', 'barn', 'attic']) await expect(page.locator(`#n-${id}`)).toBeVisible(); await page.context().close();
});
test('axe finds nothing: at rest, with all open, and on its way', async ({ page }) => {
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  for (const html of [tree(), bare('tree')]) { await open(page, html, { css: CSS }); expect(await faults()).toEqual([]); await page.evaluate(() => (window as any).root.querySelectorAll('[aria-expanded]').forEach((e: any) => { e.setAttribute('aria-expanded', 'true'); e.setAttribute('aria-busy', 'true'); })); await drawnAfter(page, 30); expect(await faults()).toEqual([]); }
});
