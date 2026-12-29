// A used space on the bare markup: what the numbers say, what a person hears and when, and its layout.
// Read: www.w3.org/WAI/ARIA/apg/patterns/meter/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press } from './desk-page';
import { drawn } from './drawn';

const LINES = '<span data-el="near" hidden>Nearly full</span><span data-el="full" hidden>Full</span><span data-el="over" hidden>Over the limit</span>';
const space = ({ value = ' value="6"', high = ' high="9"', more = '', max = ' max="10"' } = {}) => `<div data-part="used-space" data-el="used-space" id="space"${more}><label data-el="label">Files</label><span data-el="value">6 of 10 GB</span><meter data-el="bar" id="bar" min="0"${max}${high}${value}></meter><p data-el="said">${LINES}</p></div>`;
/** The app writes the number and its words in one go. */
const put = async (page: Page, value: number | null, words = `${value} of 10 GB`) => { await page.evaluate(([v, w]) => { const bar = (window as any).one('#bar'); if (v === null) bar.removeAttribute('value'); else bar.setAttribute('value', v); (window as any).one('[data-el="value"]').textContent = w; }, [value, words] as const); await drawn(page); };
const is = (page: Page) => page.locator('#space').getAttribute('data-is'), line = (page: Page) => page.locator('#space [data-el="said"]').evaluate(e => (e as HTMLElement).innerText.trim());
/** The name of the bar in the tree of the browser, and the words of its number. The words come from the attribute: the protocol gives them empty for each role, a slider too (Chromium 1243). */
const heard = async (page: Page) => { const cdp = await page.context().newCDPSession(page); await cdp.send('Accessibility.enable'); const words = await page.locator('#bar').getAttribute('aria-valuetext'); const { nodes } = await cdp.send('Accessibility.getFullAXTree'); return nodes.filter(n => n.role?.value === 'meter').map(n => [n.name?.value, words]); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`the numbers say how it stands, and one line shows${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, space(), { shadow }); expect([await is(page), await line(page)]).toEqual(['good', '']);
  for (const [value, state, says] of [[8.9, 'good', ''], [9, 'near', 'Nearly full'], [9.9, 'near', 'Nearly full'], [10, 'full', 'Full'], [10.1, 'over', 'Over the limit'], [3, 'good', ''], [0, 'good', '']] as const) { await put(page, value); expect([await is(page), await line(page)], `${value}`).toEqual([state, says]); }
});
test('the number alone changes, and its words are rounded and stay: it is seen all the same', async ({ page }) => {
  await open(page, `<div id="there">${space()}</div>`); const only = async (js: string) => { await page.evaluate(js); await drawn(page); return `${await is(page)}, ${await line(page)}`; };
  expect(await only("one('#bar').value = 9.04")).toBe('near, Nearly full'); expect(await only("one('#bar').setAttribute('value', 10)")).toBe('full, Full'); expect(await only("one('#bar').high = 2; one('#bar').value = 5")).toBe('near, Nearly full'); expect(await only("one('#bar').removeAttribute('value')")).toBe('none, ');
  await page.evaluate(html => { (window as any).one('#there').innerHTML = html; }, space()); await drawn(page); expect(await only("one('#bar').value = 10"), 'one that came later').toBe('full, Full');
  await open(page, space({ more: ' data-controlled' })); await page.evaluate("one('#bar').value = 10"); await drawn(page); expect(await is(page), 'the app draws it').toBe(null);
});
test('nobody counted it yet: that is not empty, and not full', async ({ page }) => {
  await open(page, space()); await put(page, null, 'Not counted yet'); expect([await is(page), await line(page)]).toEqual(['none', '']); await put(page, 10); expect(await is(page)).toBe('full');
  await open(page, space({ value: ' value=""' })); expect(await is(page)).toBe('none');
});
test('with no high it is never nearly full, and with no max the end is 1, as in the browser', async ({ page }) => {
  await open(page, space({ high: '' })); await put(page, 9.99); expect(await is(page)).toBe('good'); await put(page, 10); expect(await is(page)).toBe('full');
  await open(page, space({ max: '', high: '', value: ' value="0.5"' })); expect(await is(page)).toBe('good'); await put(page, 1); expect(await is(page)).toBe('full');
});
test('a line is heard when it comes, one time, and no step between', async ({ page }) => {
  await open(page, space()); await expect(page.locator('[data-el="said"]')).toHaveRole('status');
  await page.evaluate(() => { (window as any).says = []; const said = (window as any).one('[data-el="said"]'); new MutationObserver(() => { const now = said.innerText.trim(); if (now !== (window as any).says.at(-1)) (window as any).says.push(now); }).observe(said, { subtree: true, childList: true, characterData: true, attributes: true }); });
  for (const value of [7, 8, 9, 9.2, 9.6, 10, 11, 12]) await put(page, value); expect(await page.evaluate(() => (window as any).says)).toEqual(['Nearly full', 'Full', 'Over the limit']);
  expect(await page.locator('[data-el="said"] [data-el="value"]').count(), 'the number stands outside').toBe(0);
});
test('a person who goes to the bar hears its name and the words of the number', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'reads the accessibility tree of Chromium');
  await open(page, space()); expect(await heard(page)).toEqual([['Files', '6 of 10 GB']]); await put(page, 9.5); expect(await heard(page), 'the line is read right under it').toEqual([['Files', '9.5 of 10 GB']]);
  await put(page, 9.5, ''); expect(await page.locator('#bar').getAttribute('aria-valuetext')).toBe(null);
  await open(page, space().replace('<label data-el="label">Files</label>', '<b data-el="label">Mail</b>')); expect((await heard(page))[0][0]).toBe('Mail');
  await open(page, space().replace('<label data-el="label">Files</label>', '<b data-el="label">Mail</b>').replace('id="bar"', 'id="bar" aria-label="All mail"')); expect((await heard(page))[0][0]).toBe('All mail');
});
test('small: one line, the name and the state are heard with the bar, and nothing speaks by itself', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'reads the accessibility tree of Chromium');
  await open(page, `<table><tr><td>${space({ more: ' data-small', value: ' value="9.5"' })}</td></tr></table>`, { css: 'table { width: 400px }' }); expect(await heard(page)).toEqual([['Files', '6 of 10 GB. Nearly full']]); await expect(page.locator('[data-el="said"]')).toBeHidden(); await put(page, 5); expect(await heard(page)).toEqual([['Files', '5 of 10 GB']]);
  expect(await page.locator('[data-el="said"]').getAttribute('role')).toBe(null); expect((await page.locator('[data-el="label"]').boundingBox())!.width).toBeLessThanOrEqual(1);
  const [a, b] = [(await page.locator('[data-el="value"]').boundingBox())!, (await page.locator('#bar').boundingBox())!]; expect(b.x).toBeGreaterThanOrEqual(a.x + a.width); expect(Math.abs(a.y + a.height / 2 - b.y - b.height / 2)).toBeLessThan(3);
});
test('the keyboard stops at what makes room, and not at the bar', async ({ page }) => {
  await open(page, `<button id="before">Before</button>${bare('used-space')}<button>After</button>`); await page.locator('#before').focus(); await press(page, 'Tab', 'Show the largest mails'); await page.keyboard.press('Enter'); await expect.poll(() => page.evaluate(() => location.hash)).toBe('#large-mails'); await page.locator('[data-el="offer"]').focus(); await press(page, 'Tab', 'After'); expect(await at(page)).toBe('After');
});
test('the bare markup has each way that it stands but over the limit, and small', async ({ page }) => {
  await open(page, bare('used-space')); expect(await page.locator('[data-part="used-space"]').evaluateAll(all => all.map(e => `${(e as HTMLElement).dataset.is}${e.hasAttribute('data-small') ? ' small' : ''}`))).toEqual(['good', 'near', 'full', 'none', 'near small']);
});
test('where the app draws it, the library writes nothing', async ({ page }) => {
  await open(page, space({ more: ' data-controlled', value: ' value="10"' })); expect(await is(page)).toBe(null); expect(await line(page)).toBe(''); expect(await page.locator('#bar').getAttribute('aria-valuetext')).toBe(null);
});
test('the bar is as wide as its place, a long name breaks, and from right to left the name is at the right', async ({ page }) => {
  await page.setViewportSize({ width: 240, height: 500 }); await open(page, space().replace('Files', 'Donaudampfschifffahrtsgesellschaftsrechnungen'), { dir: 'rtl' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(240); const box = async (s: string) => (await page.locator(s).boundingBox())!, [bar, label, value] = [await box('#bar'), await box('[data-el="label"]'), await box('[data-el="value"]')];
  expect(Math.round(bar.width)).toBe(240); expect(label.x).toBeGreaterThanOrEqual(value.x + value.width); expect(await page.locator('[data-el="value"]').evaluate(e => getComputedStyle(e).unicodeBidi)).toBe('plaintext');
});
test('axe finds nothing: as it stands in each way, and small', async ({ page }) => {
  const clean = async (when: string) => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations.map(v => v.id), when).toEqual([]);
  await open(page, `<main><h1>Used space</h1>${bare('used-space')}</main>`); await clean('all'); await open(page, `<main><h1>Used space</h1>${space()}</main>`); await put(page, 12); await clean('over');
});
