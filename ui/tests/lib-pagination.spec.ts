// The pages of a list on the bare markup: 1 page, 7, 400, and nobody knows how many.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, press, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const pages = ({ at = 1, count = 400 as number | null, slots = 7, more = '' } = {}) => `<button type="button" id="before">Before</button><nav data-part="pagination" data-el="pagination" id="p" data-at="${at}"${count === null ? '' : ` data-count="${count}"`}${more} aria-label="Pages of invoices"><button type="button" data-el="step" data-step="-1" aria-label="Page before"></button><button type="button" data-el="step" data-step="1" aria-label="Page after"></button>
<div data-el="pages" data-text="Page {at}">${Array.from({ length: slots }, (_, i) => `${i === 1 || i === slots - 1 ? '<span data-el="gap" aria-hidden="true">…</span>' : ''}<button type="button" data-el="page"></button>`).join('')}</div>
<div data-el="go"><label for="to">Go to page</label><input data-el="input" id="to" type="number"><button type="button" data-el="take">Go</button></div><label data-el="rows">Rows <select data-el="size" id="size"><option>20</option><option>50</option><option>100</option></select></label><output data-el="output">First words</output></nav><button type="button" id="after">After</button>`;
const CSS = '#p button { min-width: 44px; height: 44px; padding: 0 4px; border: 0 } #p [data-el="gap"] { width: 44px; text-align: center } #p input { width: 60px }';
const wide = async (page: Page, width: number) => { await page.setViewportSize({ width, height: 600 }); await drawnAfter(page, 30); };
/** What a person sees: the numbers with the current one in brackets, and which of the rest is there. */
const now = (page: Page) => page.evaluate(() => {
  const el = (window as any).one('#p') as HTMLElement, shown = (e: Element) => e.getClientRects().length > 0, name = (e: HTMLElement) => e.getAttribute('aria-current') === 'page' ? `[${e.textContent}]` : e.textContent, steps = [...el.querySelectorAll('[data-step]')];
  return { row: [...el.querySelectorAll<HTMLElement>('[data-el="page"], [data-el="gap"]')].filter(shown).map(name).join(' '), steps: steps.filter(shown).map(s => s.getAttribute('aria-disabled') === 'true' ? 'off' : 'on').join(' '), go: shown(el.querySelector('[data-el="go"]')!), size: shown(el.querySelector('[data-el="rows"]')!) };
});
const row = async (page: Page) => (await now(page)).row;
const on = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement as HTMLElement; return e?.dataset.el === 'page' ? e.textContent : e?.getAttribute('aria-label') || e?.id || e?.textContent; });
const put = async (page: Page, at: number, count?: number | null) => { await page.evaluate(([at, count]) => { const p = (window as any).one('#p'); p.dataset.at = at; if (count === null) delete p.dataset.count; else if (count !== undefined) p.dataset.count = count; }, [at, count] as const); await drawn(page); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1024, height: 600 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('1 page, 7, 400, and nobody knows how many', async ({ page }) => {
    await open(page, pages({ count: 1 }), { shadow, css: CSS }); expect(await now(page), '1').toEqual({ row: '', steps: '', go: false, size: true }); await expect(page.locator('#p output')).toBeVisible();
    await put(page, 1, 0); expect(await now(page), 'none').toEqual({ row: '', steps: '', go: false, size: true });
    await put(page, 1, 7); expect(await now(page), '7').toEqual({ row: '[1] 2 3 4 5 6 7', steps: 'off on', go: false, size: true }); await put(page, 7); expect(await now(page)).toEqual({ row: '1 2 3 4 5 6 [7]', steps: 'on off', go: false, size: true });
    for (const [at, want] of [[1, '[1] 2 3 4 5 … 400'], [4, '1 2 3 [4] 5 … 400'], [5, '1 … 4 [5] 6 … 400'], [200, '1 … 199 [200] 201 … 400'], [396, '1 … 395 [396] 397 … 400'], [397, '1 … 396 [397] 398 399 400'], [400, '1 … 396 397 398 399 [400]']] as const) { await put(page, at, 400); expect(await now(page), `400, at ${at}`).toEqual({ row: want, steps: at === 1 ? 'off on' : at === 400 ? 'on off' : 'on on', go: true, size: true }); }
    for (const [at, want] of [[1, '[1] …'], [2, '1 [2] …'], [6, '1 2 3 4 5 [6] …'], [7, '1 … 4 5 6 [7] …'], [31, '1 … 28 29 30 [31] …']] as const) { await put(page, at, null); expect(await now(page), `no end, at ${at}`).toEqual({ row: want, steps: at === 1 ? 'off on' : 'on on', go: false, size: true }); }
    await put(page, 32, 32); expect(await now(page), 'the end is found').toEqual({ row: '1 … 28 29 30 31 [32]', steps: 'on off', go: true, size: true });
  });
  test('a press on a number, on a step, and the field: the app hears the page, and the focus goes with its number', async ({ page }) => {
    await open(page, pages({ at: 7 }), { shadow, css: CSS }); await page.getByRole('button', { name: 'Page 8' }).click(); expect(await row(page)).toBe('1 … 7 [8] 9 … 400'); expect(await on(page)).toBe('8'); await page.keyboard.press('Enter'); expect(await told(page), 'the open page is no way').toEqual([{ of: 'p', at: 8 }]);
    await page.getByRole('button', { name: 'Page after' }).focus(); for (let i = 0; i < 3; i++) await page.keyboard.press('Space'); expect(await row(page)).toBe('1 … 10 [11] 12 … 400'); expect(await on(page)).toBe('Page after');
    await page.getByRole('button', { name: 'Page 400' }).click(); expect(await on(page)).toBe('400'); expect(await told(page)).toEqual([9, 10, 11, 400].map(at => ({ of: 'p', at }))); await page.getByRole('button', { name: 'Page after' }).focus(); await page.keyboard.press('Enter'); expect(await told(page), 'the end').toEqual([]);
    const field = page.getByLabel('Go to page'); await field.fill('212'); await field.press('Enter'); expect(await row(page)).toBe('1 … 211 [212] 213 … 400'); await expect(field).toHaveValue(''); expect(await on(page)).toBe('to'); await field.fill('212'); await field.press('Enter'); await expect(field, 'the open page').toHaveValue(''); await field.fill('3'); await page.getByRole('button', { name: 'Go', exact: true }).click(); expect(await row(page)).toBe('1 2 [3] 4 5 … 400');
    await told(page); for (const wrong of ['401', '0', '-3', '2.5']) { await field.fill(wrong); await field.press('Enter'); await expect(field, wrong).toHaveValue(wrong); expect(await field.evaluate((e: HTMLInputElement) => e.validity.valid)).toBe(false); expect(await on(page)).toBe('to'); } await field.fill(''); await page.getByRole('button', { name: 'Go', exact: true }).click(); expect(await on(page)).toBe('to'); expect(await told(page)).toEqual([]);
  });
});
test('by key: Tab goes through all of it, and a step at its end is reached and heard as off', async ({ page }) => {
  await open(page, pages({ at: 1 }), { css: CSS }); await page.locator('#before').focus(); for (const want of ['Page before', 'Page after', '1', '2', '3', '4', '5', '400', 'to', 'Go', 'size', 'after']) { await page.keyboard.press('Tab'); expect(await on(page)).toBe(want); }
  await expect(page.getByRole('button', { name: 'Page before', disabled: true })).toHaveCount(1); await expect(page.getByRole('navigation', { name: 'Pages of invoices' })).toHaveCount(1);
});
test('other rows on a page: the first row stays in view, the app writes how many pages there are; when it says no the select goes back', async ({ page }) => {
  await open(page, pages({ at: 8 }), { css: CSS, app: `root.addEventListener('partchange', e => { if (e.detail.size && !e.defaultPrevented) one('#p').dataset.count = Math.ceil(7990 / e.detail.size); });` });
  const size = page.getByLabel('Rows'); await size.selectOption('50'); expect(await told(page), 'row 141 is on page 3 of 50').toEqual([{ of: 'p', at: 3, size: 50 }]); expect(await row(page)).toBe('1 2 [3] 4 5 … 160'); await size.selectOption('20'); expect(await told(page)).toEqual([{ of: 'p', at: 6, size: 20 }]);
  await page.evaluate(() => { (window as any).no = (d: any) => d.size; }); await size.selectOption('100'); await expect(size).toHaveValue('20'); expect(await row(page)).toBe('1 … 5 [6] 7 … 400'); await page.evaluate(() => { (window as any).no = (d: any) => d.at === 7; }); await page.getByRole('button', { name: 'Page 7' }).click(); expect(await row(page)).toBe('1 … 5 [6] 7 … 400');
});
test('five places where seven have no room, on one line, from right to left too; the places keep their number, so nothing moves', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await wide(page, 390); await open(page, pages({ at: 7 }), { css: CSS, dir }); expect(await row(page)).toBe('1 … [7] … 400'); const box = async () => (await page.locator('[data-el="pages"]').boundingBox())!; const was = await box(), step = (await page.locator('[data-step="1"]').boundingBox())!; expect(Math.abs(was.y - step.y)).toBeLessThan(3);
    for (const [at, want] of [[1, '[1] 2 3 … 400'], [3, '1 2 [3] … 400'], [4, '1 … [4] … 400'], [398, '1 … [398] 399 400']] as const) { await put(page, at); expect(await row(page)).toBe(want); expect(await box()).toEqual(was); }
    await wide(page, 1024); expect(await row(page)).toBe('1 … 397 [398] 399 400'.replace('397 [398]', '396 397 [398]')); await wide(page, 390); expect(await row(page)).toBe('1 … [398] 399 400'); await put(page, 6, null); expect(await row(page)).toBe('1 … 5 [6] …');
    await wide(page, 320); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320); await wide(page, 1024);
  }
});
test('it comes to rest: no number is written again and again', async ({ page }) => {
  await wide(page, 390); await open(page, pages({ at: 7 }), { css: CSS }); const writes = await page.evaluate(() => new Promise<number>(done => { let n = 0; new MutationObserver(list => { n += list.length; }).observe((window as any).one('#p'), { subtree: true, childList: true, characterData: true, attributes: true }); setTimeout(() => done(n), 200); })); expect(writes).toBe(0);
});
test('the focus is not lost when one page is left; the place in words is written when the app asks for it', async ({ page }) => {
  await open(page, pages({ at: 7, more: ' data-text="{at} of {count}"' }), { css: CSS }); await expect(page.locator('#p output')).toHaveText('7 of 400'); await page.getByRole('button', { name: 'Page 8' }).focus(); await put(page, 1, 1); expect(await on(page)).toBe('size'); await put(page, 1, 400); await page.locator('#to').focus(); await put(page, 2, 5); expect(await on(page)).toBe('2');
  await put(page, 9); expect(await row(page), 'a page that is not there any more').toBe('1 2 3 4 [5]'); await put(page, 2, null); await expect(page.locator('#p output'), 'no word for how many, and not the ones of before').toHaveText(''); await put(page, 2, 5); await expect(page.locator('#p output')).toHaveText('2 of 5');
  await page.locator('[data-el="rows"]').evaluate(e => e.remove()); await page.getByRole('button', { name: 'Page 3' }).focus(); await put(page, 1, 1); expect(await on(page), 'no select: the part').toBe('Pages of invoices');
});
test('a number that stays in the field stops no form when the field goes, and goes when an app opens that page later', async ({ page }) => {
  await open(page, `<form id="f">${pages({ at: 7 })}<button id="send">Send</button></form>`, { css: CSS, app: `window.sent = 0; one('#f').addEventListener('submit', e => { e.preventDefault(); sent++; });` }); const field = page.locator('#to');
  await field.fill('300'); await put(page, 1, 7); await page.locator('#send').click(); expect(await page.evaluate(() => (window as any).sent)).toBe(1); await put(page, 1, 400); await expect(field).toHaveValue(''); await put(page, 1, null); await expect(field).not.toHaveAttribute('max');
  await put(page, 1, 400); await page.evaluate(() => { (window as any).no = () => true; }); await field.fill('50'); await field.press('Enter'); await expect(field).toHaveValue('50'); await put(page, 50); await expect(field).toHaveValue('');
});
test('in a flex box or a grid that puts it in the middle: five places, and seven again', async ({ page }) => {
  for (const css of ['display: flex; justify-content: center', 'display: grid; justify-items: center']) { await wide(page, 1024); await open(page, pages({ at: 7 }), { css: `${CSS} #host { ${css}; flex-wrap: wrap } #p > :is([data-el="go"], [data-el="rows"], output) { display: none }` }); for (const [px, want] of [[1024, '1 … 6 [7] 8 … 400'], [390, '1 … [7] … 400'], [1024, '1 … 6 [7] 8 … 400']] as const) { await wide(page, px); expect(await row(page), css).toBe(want); } }
  await wide(page, 800); await open(page, pages({ at: 7 }), { css: `${CSS} #p { margin: 0 16px }` }); expect(await page.evaluate(() => [document.documentElement.scrollWidth, (window as any).one('#p').getBoundingClientRect().right]), 'a margin at its sides').toEqual([800, 784]);
});
test('in rcl the signs are there in the forced colours of the system too', async ({ browser, browserName }) => {
  test.skip(browserName === 'webkit', 'it has no forced colours');
  const page = await (await browser.newContext({ forcedColors: 'active', viewport: { width: 700, height: 700 } })).newPage(); await page.goto(new URL('../../docs/plans/ar-18/tabs-pages.html?at=7&size=finger', import.meta.url).href);
  for (const [name, side] of [['[data-step]', '::before'], ['[data-el="tab"][aria-selected="true"]', '::after'], ['[data-el="page"][aria-current]', '::after'], ['#more', '::after'], ['.d-pick', '::after']]) { const [adjust, ground] = await page.locator(name).first().evaluate((e, side) => { const s = getComputedStyle(e, side); return [s.forcedColorAdjust, s.backgroundColor]; }, side); expect(adjust, name).toBe('none'); expect(ground, name).not.toMatch(/^rgba\(.*, 0\)$/); }
  await page.context().close();
});
test('data-controlled: the library writes nothing and says what a person wants; Enter in the field sends no form round it', async ({ page }) => {
  await open(page, `<form id="f">${pages({ at: 7, more: ' data-controlled' })}</form>`, { css: CSS, app: `window.sent = 0; one('#f').addEventListener('submit', e => { e.preventDefault(); sent++; }); one('[data-el="page"]').textContent = '3';` }); const was = await page.locator('#p').evaluate(e => e.outerHTML);
  await page.getByRole('button', { name: '3' }).click(); await page.getByLabel('Rows').focus(); await page.getByLabel('Rows').selectOption('50'); await page.getByLabel('Go to page').fill('9'); await page.keyboard.press('Enter'); expect(await told(page)).toEqual([{ of: 'p', at: 3 }, { of: 'p', at: 3, size: 50 }, { of: 'p', at: 9 }]); expect(await page.locator('#p').evaluate(e => e.outerHTML)).toBe(was); expect(await page.evaluate(() => (window as any).sent)).toBe(0);
});
test('axe finds nothing: 1 page, 400, no known end, and narrow', async ({ page }) => {
  await open(page, `<h1>Invoices</h1>${bare('pagination')}`, { css: `[data-el="step"]::before { content: "x" } ${CSS.replaceAll('#p', 'nav')}` }); const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); for (const count of [null, 1]) { await page.locator('nav').evaluate((e, count) => { if (count) e.dataset.count = String(count); else delete e.dataset.count; }, count); await drawn(page); expect(await faults()).toEqual([]); } await page.locator('nav').evaluate(e => { e.dataset.count = '400'; }); await wide(page, 390); expect(await faults()).toEqual([]);
});
