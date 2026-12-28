// The large number on the bare markup: it has no code, so this holds how it is heard, that the library leaves it alone, and its layout (large-number.css).
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { bare, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const contract = JSON.parse(readFileSync(new URL('../lib/parts/large-number.json', import.meta.url), 'utf8'));
const LOOK = '[data-el="value"] { font-size: 34px; } [data-el="unit"] { font-size: 16px; } [data-el="group"] { column-gap: 16px; font-size: 16px; }';
/** The place of each element of that name, one for each part. */
const places = (page: any, name: string) => page.locator(`[data-el="${name}"]`).evaluateAll((all: Element[]) => all.map(e => { const { x, y, width, height } = e.getBoundingClientRect(); return { x: Math.round(x), y: Math.round(y), w: Math.round(width), h: Math.round(height) }; }));

test('the bare markup has each way of a trend, one that is on its way, one with no number, and each trend says its way in words', async ({ page }) => {
  await open(page, bare('large-number'));
  const trends = await page.locator('[data-el="trend"]').evaluateAll(all => all.map(e => [(e as HTMLElement).dataset.way, e.hasAttribute('data-bad'), e.textContent]));
  expect(trends).toEqual([['up', false, '8 % more than in November'], ['up', true, '3 more than in November'], ['down', false, '2 fewer than in November'], ['same', false, 'The same as in November']]);
  await expect(page.locator('[data-is="work"] [data-el="value"]')).toHaveText('On its way'); await expect(page.locator('[data-none]')).toHaveText('The shop opens in January');
  for (const name of ['up', 'down', 'the same', 'up and bad', 'down and bad', 'on its way', 'no value']) expect(contract.states).toHaveProperty([name]);
});
for (const shadow of [false, true]) test(`the name, the number and the trend are heard in one go, and the keyboard stops at the link alone${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, `<button type="button" id="before">Before</button>${bare('large-number')}<button type="button" id="after">After</button>`, { shadow });
  await expect(page.getByRole('list', { name: 'December in numbers' }).getByRole('listitem')).toHaveCount(6);
  await expect(page.getByRole('link')).toHaveAccessibleName(/^Late invoices\s+7\s+3 more than in November$/);
  expect(await page.getByRole('listitem').first().innerText()).toMatch(/^Sales\s+12,480 €\s+8 % more than in November$/);
  await page.locator('#before').focus(); await page.keyboard.press('Tab');
  expect(await page.evaluate(() => (window as any).root.activeElement.dataset.el)).toBe('large-number');
  await page.keyboard.press('Enter'); await expect.poll(() => page.evaluate(() => location.hash)).toBe('#late');
  await page.locator('#before').focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  expect(await page.evaluate(() => (window as any).root.activeElement.id)).toBe('after');
  await page.getByText('12,480').click(); expect(await told(page)).toEqual([]);
  expect(await page.locator('[data-part="large-number"]').evaluateAll(all => all.filter(e => e.hasAttribute('role') || e.hasAttribute('tabindex') || e.hasAttribute('aria-live')).length)).toBe(0);
});
test('the names, the numbers and the trends of a line stand at one height, also when a name has two lines', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 600 });
  await open(page, bare('large-number').replace('Late invoices', 'Late invoices of customers who have paid late before'), { css: LOOK });
  const [names, values, trends] = [await places(page, 'name'), await places(page, 'value'), await places(page, 'trend')];
  expect(await page.locator('[data-el="name"]').nth(1).evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects().length; })).toBeGreaterThan(1);
  expect(names[0].y + names[0].h).toBe(names[1].y + names[1].h); expect(names[0].h).toBeLessThan(names[1].h);
  for (const of of [values, trends]) expect(new Set(of.slice(0, 4).map((o: any) => o.y)).size).toBe(1);
  expect(values[1].y).toBeGreaterThanOrEqual(names[1].y + names[1].h);
});
test('all are of one width, as many beside each other as have room, and nothing goes out', async ({ page }) => {
  for (const [wide, columns] of [[256, 2], [200, 1], [358, 2], [700, 5], [1392, 6]]) {
    await page.setViewportSize({ width: wide, height: 700 });
    await open(page, bare('large-number'), { css: LOOK });
    const all = await places(page, 'large-number');
    expect(new Set(all.map((a: any) => a.x)).size, `${wide} px`).toBe(columns); expect(Math.max(...all.map((a: any) => a.w)) - Math.min(...all.map((a: any) => a.w)), `${wide} px`).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${wide} px`).toBe(true); expect(Math.abs(Math.max(...all.map((a: any) => a.x + a.w)) - wide), `${wide} px`).toBeLessThanOrEqual(1);
  }
});
test('one that stands alone in a grid of the page is one thing in it, and not three rows', async ({ page }) => {
  const lone = '<div data-part="large-number" data-el="large-number"><p data-el="name">Sales</p><p data-el="value">12</p><p data-el="trend" data-way="up">1 more</p></div>';
  await open(page, `<div style="display: grid; gap: 40px">${lone}<p id="next">Next</p></div>`, { css: '#next { margin: 0 }' });
  const [name, value, trend] = [(await places(page, 'name'))[0], (await places(page, 'value'))[0], (await places(page, 'trend'))[0]];
  expect(Math.abs(value.y - name.y - name.h)).toBeLessThanOrEqual(1); expect(Math.abs(trend.y - value.y - value.h)).toBeLessThanOrEqual(1);
  expect(Math.abs((await page.locator('#next').boundingBox())!.y - trend.y - trend.h - 40)).toBeLessThanOrEqual(1);
});
test('the wide form has room for long numbers', async ({ page }) => {
  await page.setViewportSize({ width: 720, height: 600 });
  await open(page, bare('large-number').replace('data-el="group"', 'data-el="group" data-wide').replace('12,480', '1,204,300.50'), { css: LOOK });
  expect(new Set((await places(page, 'large-number')).map((a: any) => a.x)).size).toBe(3);
  expect((await places(page, 'value'))[0].h).toBeLessThan(50);
});
test('long words in the place of a number push no trend down, and a number longer than its place stays in it', async ({ page }) => {
  await page.setViewportSize({ width: 358, height: 700 });
  const lone = (more: string) => `<ul data-el="group" role="list" aria-label="Two"><li><div data-part="large-number" data-el="large-number"><p data-el="name">New</p><p data-el="value">3</p><p data-el="trend" data-way="up">1 more than in the whole of November</p></div></li><li><div data-part="large-number" data-el="large-number"><p data-el="name">Shop</p><p data-el="value" data-none style="font-size: 16px">${more}</p></div></li></ul>`;
  await open(page, lone('Later'), { css: LOOK }); const was = (await places(page, 'trend'))[0].y;
  await open(page, lone('The shop opens in the second half of January, with new shelves'), { css: LOOK }); expect((await places(page, 'trend'))[0].y).toBe(was);
  await open(page, bare('large-number').replace('12,480', '1,204,300,500,200,100.50'), { css: LOOK });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.locator('[data-el="value"]').first().evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
});
test('axe finds nothing: in a band, alone and as a link', async ({ page }) => {
  await open(page, `<main><h1>December</h1>${bare('large-number')}<div data-part="large-number" data-el="large-number"><p data-el="name">Sales</p><p data-el="value">12</p></div></main>`);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations.map(v => v.id)).toEqual([]);
});
