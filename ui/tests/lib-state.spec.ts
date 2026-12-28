// The state on the bare markup: words with a kind. It has no code, so this holds that the library leaves it alone, how it is heard, and that its words are never cut away from their sign.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { bare, open, told } from './desk-page';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const contract = JSON.parse(readFileSync(new URL('../lib/parts/state.json', import.meta.url), 'utf8'));
const TABLE = '<table><caption>Invoices</caption><thead><tr><th scope="col">Customer</th><th scope="col">State</th></tr></thead><tbody><tr><th scope="row">Mill Bakery</th><td><span data-part="state" data-el="state" data-kind="fault">Late</span></td></tr></tbody></table>';

test('the bare markup has each kind of the contract once, and each one says it in its own words', async ({ page }) => {
  await open(page, bare('state'));
  const all = await page.locator('[data-part="state"]').evaluateAll(list => list.map(e => [(e as HTMLElement).dataset.kind ?? '', e.textContent!.trim()]));
  const kinds = Object.entries(contract.states as Record<string, string>).filter(([name]) => name !== 'dense').map(([, s]) => s.match(/data-kind="(\w+)"/)?.[1] ?? '');
  expect(all.map(a => a[0]).sort()).toEqual(kinds.sort());
  expect(new Set(all.map(a => a[1])).size).toBe(all.length); expect(all.every(a => a[1])).toBe(true);
});
for (const shadow of [false, true]) test(`it is read in its place, and the keyboard does not stop there${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, `<button type="button" id="before">Before</button>${TABLE}<h2>Invoice 1042 <span data-part="state" data-el="state" data-kind="work">On its way</span></h2><button type="button" id="after">After</button>`, { shadow });
  await expect(page.getByRole('cell', { name: 'Late', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Invoice 1042 On its way', exact: true })).toBeVisible();
  await expect(page.locator('[data-part="state"]').first()).not.toHaveAttribute('role'); await expect(page.locator('[data-part="state"]').first()).not.toHaveAttribute('tabindex');
  await page.locator('#before').focus(); await page.keyboard.press('Tab');
  expect(await page.evaluate(() => (window as any).root.activeElement.id)).toBe('after');
  await page.getByText('Late').click(); expect(await told(page)).toEqual([]);
});
test('axe finds nothing: the six kinds, in a table and beside a title', async ({ page }) => {
  await open(page, `<main><h1>Invoices</h1>${bare('state')}${TABLE}<h2>Invoice 1042 <span data-part="state" data-el="state" data-kind="work">On its way</span></h2></main>`);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
});
