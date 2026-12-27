// The way back up on the bare markup: one line at 1440, 1024 and 390 px, the middle folds, and the current page is marked.
// Read: www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const step = (name: string) => `<li data-el="step"><a data-el="link" href="#${name}">${name}</a></li>`;
const WAY = `<nav data-part="breadcrumbs" data-el="breadcrumbs" id="way" aria-label="Breadcrumb"><ol data-el="path">${step('Tern')}<li data-el="step"><button type="button" data-el="open" id="b" popovertarget="mid" aria-label="3 steps between" aria-expanded="false" data-away>…</button><ol data-el="fold" id="mid">${['Customers', 'Groups', 'Bakeries'].map(step).join('')}</ol></li>${step('Mill Bakery')}<li data-el="step"><span data-el="here" aria-current="page">Invoice 1042</span></li></ol></nav><h1>Invoice 1042</h1><button type="button" id="first">First</button>`;
const CSS = '#way a, #way span { padding: 6px 10px } #mid:popover-open { display: grid }';
const wide = async (page: Page, width: number) => { await page.setViewportSize({ width, height: 600 }); await drawnAfter(page, 30); };
/** One line? Does anything stand out, and are all words whole? */
const line = (page: Page) => page.evaluate(() => {
  const el = (window as any).one('#way') as HTMLElement, r = el.getBoundingClientRect(), there = [...el.querySelectorAll<HTMLElement>('a, span, button')].filter(e => e.getClientRects().length && !e.closest(':popover-open')), boxes = there.map(e => e.getBoundingClientRect());
  return { names: there.map(e => e.textContent), lines: Math.max(...boxes.map(b => b.top)) < Math.min(...boxes.map(b => b.bottom)) ? 1 : 2, out: boxes.some(b => b.left < r.left - .5 || b.right > r.right + .5) || document.documentElement.scrollWidth > innerWidth, cut: there.filter(e => e.scrollWidth > e.clientWidth && e.localName !== 'button').map(e => e.textContent) };
});
const ALL = ['Tern', 'Customers', 'Groups', 'Bakeries', 'Mill Bakery', 'Invoice 1042'], SHORT = ['Tern', '…', 'Mill Bakery', 'Invoice 1042'], fine = { lines: 1, out: false, cut: [] as string[] };
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.id || e?.textContent.trim(); });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1440, height: 600 } });

for (const shadow of [false, true]) for (const dir of ['', 'rtl']) test.describe(`${shadow ? 'in a shadow root' : 'in the document'}${dir && ', from right to left'}`, () => {
  test('right at 1440, 1024 and 390 px: one line, the middle folds, and the current page is marked', async ({ page }) => {
    await open(page, WAY, { shadow, dir, css: CSS }); for (const px of [1440, 1024]) { await wide(page, px); expect(await line(page), `${px} px`).toEqual({ ...fine, names: ALL }); }
    await wide(page, 390); expect(await line(page)).toEqual({ ...fine, names: SHORT }); await expect(page.getByText('Invoice 1042').first()).toHaveAttribute('aria-current', 'page'); const button = page.getByRole('button', { name: '3 steps between' }); await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.click(); await expect(button).toHaveAttribute('aria-expanded', 'true'); await expect(page.locator('#mid a')).toHaveText(['Customers', 'Groups', 'Bakeries']); await expect(page.getByRole('link', { name: 'Groups' })).toBeVisible(); expect(await told(page)).toEqual([{ of: 'mid', open: true }]); const box = (await page.locator('#mid').boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(390);
    await wide(page, 1440); expect(await line(page)).toEqual({ ...fine, names: ALL });
  });
});
test('by key: the button opens the steps, Tab goes into them, Escape gives the focus back, and a link closes the box', async ({ page }) => {
  await open(page, WAY, { css: CSS }); for (const want of ['Tern', 'Customers', 'Groups', 'Bakeries', 'Mill Bakery', 'first']) { await page.keyboard.press('Tab'); expect(await at(page)).toBe(want); }
  await wide(page, 390); await page.locator('#b').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('Customers'); await page.keyboard.press('Escape'); await expect(page.locator('#mid')).toBeHidden(); expect(await at(page)).toBe('b'); await page.keyboard.press('Space'); await expect(page.locator('#mid')).toBeVisible(); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await expect(page.locator('#mid')).toBeHidden(); expect(page.url()).toContain('#Customers');
  await page.evaluate(() => (window as any).one('#way').addEventListener('click', (e: Event) => { if ((e.target as HTMLElement).closest('a')) e.preventDefault(); })); await page.locator('#b').click(); await page.getByRole('link', { name: 'Groups' }).click(); await expect(page.locator('#mid'), 'a router took the click').toBeHidden(); expect(page.url()).toContain('#Customers');
});
test('when it folds the focus goes to the button, and back when there is room; a longer word folds it, and with the box open the same width asks nothing', async ({ page }) => {
  await open(page, WAY, { css: CSS }); await page.getByRole('link', { name: 'Groups' }).focus(); await wide(page, 390); expect(await at(page)).toBe('b'); await wide(page, 1440); expect(await at(page)).toBe('Customers'); await page.locator('#first').focus(); await wide(page, 390); expect(await at(page)).toBe('first');
  await page.locator('#b').click(); await page.evaluate(() => { (window as any).one('[data-el="here"]').textContent = 'Invoice 7'; }); await drawnAfter(page, 50); await expect(page.locator('#mid')).toBeVisible();
  await wide(page, 700); expect((await line(page)).names.length).toBe(6); await page.evaluate(() => { (window as any).one('a').textContent = 'Tern, the program for all of the invoices of this year'; }); await drawnAfter(page, 50); expect((await line(page)).names.length).toBe(4);
});
test('folded and still no room: the last step is cut first, and it never takes a second line', async ({ page }) => {
  await open(page, WAY.replace('>Invoice 1042</span>', '>Invoice 1042 for the bread of the whole winter and the next one</span>'), { css: `${CSS} #host { display: grid }` }); await wide(page, 390); expect(await line(page)).toMatchObject({ lines: 1, out: false, cut: ['Invoice 1042 for the bread of the whole winter and the next one'] });
  await page.evaluate(() => { (window as any).one('[href="#Mill Bakery"]').textContent = 'The bakery at the old mill behind the harbour'; }); await wide(page, 300); expect(await line(page)).toMatchObject({ lines: 1, out: false }); expect((await line(page)).cut.length).toBe(2);
});
test('folded and still no room, in a look that takes all least widths away: the current page, the button and the first step keep their place', async ({ page }) => {
  const at = (first: string, over: string) => WAY.replace('>Tern<', `>${first}<`).replace('>Mill Bakery<', `>${over}<`), css = `${CSS} *, *::before { min-width: 0; box-sizing: border-box } #way button { flex: none; width: 44px; min-width: 44px } #way [data-el="step"] { font: 14px/1.2 sans-serif }`;
  for (const [first, over] of [['Tern', 'International Bakery Partnership of the North'], ['A very long name of an app of a company that never ends', 'Mill Bakery']]) for (const px of [390, 320]) {
    await open(page, at(first, over), { css }); await wide(page, px); expect(await line(page), `${first}, ${over}, ${px}`).toMatchObject({ lines: 1, out: false });
    const w = await page.locator('#way [data-el="path"] > *').evaluateAll(all => all.map(e => Math.round(e.getBoundingClientRect().width))); expect(w[3], 'the current page').toBeGreaterThanOrEqual(56); expect(w[1], 'the button').toBe(44); expect(w[0], 'the first').toBeGreaterThan(30); expect(w[2], 'the one over it').toBeGreaterThan(20); await expect(page.locator('#way')).toHaveAttribute('data-cut', '');
  }
  await wide(page, 1440); await expect(page.locator('#way')).not.toHaveAttribute('data-cut'); expect((await line(page)).cut).toEqual([]);
});
test('at each width from 320 to 900 px a step is cut only when the middle is folded', async ({ page }) => {
  await open(page, WAY, { css: CSS }); const bad: number[] = [], folds = new Set<boolean>();
  for (let px = 320; px <= 900; px += 20) { await wide(page, px); const folded = await page.locator('#mid').evaluate(e => e.hasAttribute('popover')), now = await line(page); folds.add(folded); expect(now, `${px} px`).toMatchObject({ lines: 1, out: false }); if (now.cut.length && !folded) bad.push(px); }
  expect(bad).toEqual([]); expect(folds.size, 'it saw both').toBe(2);
});
test('with no button nothing folds; data-controlled: the library writes nothing; the bare markup stays as it is', async ({ page }) => {
  await open(page, WAY.replace('popovertarget="mid"', ''), { css: CSS }); await wide(page, 390); expect((await line(page)).out).toBe(false); expect(await page.locator('#way [popover]').count()).toBe(0);
  await open(page, WAY.replace('id="way"', 'id="way" data-controlled'), { css: CSS }); const was = await page.locator('#way').evaluate(e => e.outerHTML); await wide(page, 1440); await wide(page, 390); expect(await page.locator('#way').evaluate(e => e.outerHTML)).toBe(was);
  await wide(page, 1440); await open(page, WAY, { css: CSS }); await page.locator('#way').evaluate(e => e.setAttribute('data-controlled', '')); await wide(page, 390); expect(await page.locator('#way [popover]').count(), 'said later').toBe(0);
  await wide(page, 1440); await open(page, bare('breadcrumbs')); expect(await page.locator('nav').evaluate(e => { e.removeAttribute('data-row'); return e.outerHTML; })).toBe(await page.evaluate(html => { const t = document.createElement('template'); t.innerHTML = html; return (t.content.firstElementChild as HTMLElement).outerHTML; }, bare('breadcrumbs')));
});
test('with no script all steps are there', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 600 } })).newPage(); await open(page, WAY, { script: false, css: CSS }); for (const name of ['Tern', 'Bakeries', 'Mill Bakery']) await expect(page.getByRole('link', { name })).toBeVisible(); await expect(page.locator('#b')).toBeHidden(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); const top = async (s: string) => (await page.locator(s).boundingBox())!.y; expect(await top('[aria-current]'), 'a second line, and no step is pressed together').toBeGreaterThan(await top('#way a >> nth=0') + 10); await page.context().close();
});
test('axe finds nothing: in the line, folded, and with the box open', async ({ page }) => {
  await open(page, WAY, { css: `${CSS} #way { line-height: 30px }` }); await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(1); const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await wide(page, 390); expect(await faults()).toEqual([]); await page.locator('#b').click(); expect(await faults()).toEqual([]); await wide(page, 1440); await open(page, `${bare('breadcrumbs')}<h1>Page</h1>`); expect(await faults()).toEqual([]);
});
