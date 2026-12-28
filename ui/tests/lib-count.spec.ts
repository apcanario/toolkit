// A count on a thing, on the bare markup: what one sees, what one hears, and nothing at all at 0.
// Read: www.w3.org/WAI/WCAG22/Understanding/status-messages.html, ant.design/components/badge/, m3.material.io/components/badges/accessibility.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

const count = (n: string, more = '') => `<span data-part="count" data-el="count" id="count" data-count="${n}" data-one="1 new" data-text="{count} new"${more}><span data-el="number" aria-hidden="true">0</span><span data-el="words">0 new</span></span>`;
const thing = (inner: string) => `<button type="button" id="thing">Messages ${inner}</button><button type="button" id="after">After</button>`;
const put = async (page: Page, n: string) => { await page.evaluate(v => { (window as any).one('#count').dataset.count = v; }, n); await drawn(page); };
const sees = (page: Page) => page.locator('#count').evaluate(e => (e as HTMLElement).hidden ? '' : e.querySelector('[data-el="number"]')!.textContent);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`the number is short, and all of it is heard, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await open(page, thing(count('3')), { shadow }); const hears = (name: string) => expect(page.locator('#thing')).toHaveAccessibleName(name); expect(await sees(page)).toBe('3'); await hears('Messages 3 new'); await put(page, '1'); await hears('Messages 1 new'); await put(page, '99'); expect(await sees(page)).toBe('99'); await put(page, '100'); expect(await sees(page)).toBe('99+'); await hears('Messages 100 new'); await put(page, '1204'); await hears('Messages 1,204 new');
  await put(page, '0'); expect(await sees(page)).toBe(''); await hears('Messages'); await put(page, '2'); expect(await sees(page)).toBe('2'); await hears('Messages 2 new');
});
test('another limit, the words of another language, and what is no number', async ({ page }) => {
  await open(page, `<div lang="pl">${thing(count('1204', ' data-most="999" data-few="{count} nowe" data-many="{count} nowych"'))}</div>`); expect(await sees(page)).toBe('999+'); await put(page, '3'); await expect(page.locator('#thing')).toHaveAccessibleName('Messages 3 nowe'); await put(page, '5'); await expect(page.locator('#thing')).toHaveAccessibleName('Messages 5 nowych');
  for (const n of ['', 'many', '-1']) { await put(page, n); expect(await sees(page), n).toBe('5'); } await put(page, '7.9'); expect(await sees(page)).toBe('7');
});
test('a point has words and no number, and goes at 0', async ({ page }) => {
  await open(page, thing('<span data-part="count" data-el="count" id="count" data-count="4" data-text="something new"><span data-el="words"></span></span>')); await expect(page.locator('#thing')).toHaveAccessibleName('Messages something new'); await put(page, '0'); await expect(page.locator('#count')).toBeHidden(); await expect(page.locator('#thing')).toHaveAccessibleName('Messages');
});
test('it is no stop, takes no press, and says nothing aloud', async ({ page }) => {
  await open(page, thing(count('3')), { app: "root.addEventListener('click', e => told.push(e.target.closest('button').id));" }); await page.locator('#count').click(); expect(await told(page)).toEqual(['thing']); await page.locator('#thing').focus(); await page.keyboard.press('Tab'); await expect(page.locator('#after')).toBeFocused(); await expect(page.locator('[role="status"], [aria-live]')).toHaveCount(0);
});
test('where the app draws it, the library writes nothing', async ({ page }) => {
  await open(page, thing(count('3', ' data-controlled'))); const was = await page.locator('#count').innerHTML(); await put(page, '0'); expect(await page.locator('#count').innerHTML()).toBe(was); await expect(page.locator('#count')).toBeVisible();
});
test('the words are heard and not seen, and at a corner it stands at the end of the picture, from right to left too', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, bare('count'), { dir, css: '[data-part="count"] { min-width: 20px; height: 20px } svg { width: 20px; height: 20px }' });
    const at = await page.locator('[data-el="mark"]').first().evaluate(e => { const r = (x: Element) => x.getBoundingClientRect(), a = r(e.querySelector('svg')!), b = r(e.querySelector('[data-part="count"]')!); return { over: a.top + a.height / 2 - b.bottom, side: getComputedStyle(e).direction === 'rtl' ? a.left + a.width / 2 - b.right : b.left - a.left - a.width / 2 }; }); expect(Math.abs(at.over)).toBeLessThan(1); expect(Math.abs(at.side)).toBeLessThan(1);
    expect(await page.locator('[data-el="number"]').nth(1).evaluate(e => { const r = document.createRange(), text = e.firstChild!, left = (i: number) => { r.setStart(text, i); r.setEnd(text, i + 1); return r.getBoundingClientRect().left; }; return left(0) < left(2); }), '99+ and not +99').toBe(true);
    for (const w of await page.locator('[data-el="words"]').all()) expect((await w.boundingBox())!.width).toBe(1);
  }
  await expect(page.getByRole('button')).toHaveCount(5); await expect(page.getByRole('button', { name: 'Notices 7 new' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Changes something new' })).toBeVisible();
});
test('axe finds nothing: with numbers, with a point, and at 0', async ({ page }) => {
  await open(page, `<main><h1>Office</h1>${bare('count')}</main>`); const faults = async () => (await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`); expect(await faults()).toEqual([]); await page.evaluate(() => { for (const e of (window as any).root.querySelectorAll('[data-part="count"]')) e.dataset.count = 0; }); await drawn(page); expect(await faults()).toEqual([]); expect(await page.locator('[data-part="count"]:visible').count()).toBe(0);
});
