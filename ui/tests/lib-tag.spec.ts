// The tag on the bare markup: one that a person can take away, and one that only says something.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const words = (page: Page) => page.locator('[data-el="words"]').allInnerTexts();
/** The name of what has the focus, as a screen reader hears it. */
const heard = (page: Page) => page.evaluate(() => { const root = (window as any).root, e = root.activeElement; return !e || e === document.body ? '' : (e.getAttribute('aria-labelledby')?.split(' ').map((id: string) => { const x = root.getElementById(id); return x === e ? e.ariaLabel : x.textContent; }).join(' ') ?? e.ariaLabel ?? e.id); });
const press = async (page: Page, key: string, want: string) => { await page.keyboard.press(key); expect(await heard(page), key).toBe(want); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const MORE = bare('tag').replace('</ul>', '<li data-part="tag" data-el="tag" data-value="big"><span data-el="words">Over 1,000</span><button type="button" data-el="remove" aria-label="Remove"></button></li></ul>');
for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a tag goes by key; the focus is on the next one, then on the one before, and at the end on the set; one with words only is no stop', async ({ page }) => {
    await open(page, `<button type="button" id="before">Before</button>${MORE}`, { shadow });
    await expect(page.getByRole('button', { name: 'Remove Late' })).toHaveCount(1); await expect(page.getByRole('list', { name: 'Filters that are on' })).toBeVisible();
    await page.locator('#before').focus(); await press(page, 'Tab', 'Remove Late'); await press(page, 'Tab', 'Remove Porto');
    await press(page, 'Delete', 'Remove Over 1,000'); expect(await told(page)).toEqual([{ of: 'tag', value: 'porto', on: false }]); expect(await words(page)).toEqual(['12 invoices', 'Late', 'Over 1,000']);
    await press(page, 'Enter', 'Remove Late'); await press(page, 'Space', 'Filters that are on');
    expect(await words(page)).toEqual(['12 invoices']); expect((await told(page)).map(t => t.value)).toEqual(['big', 'late']);
  });
});
test('Backspace takes it away too; a key that is held takes one and not all; a key with Ctrl is of the browser', async ({ page }) => {
  await open(page, MORE); await page.getByRole('button', { name: 'Remove Late' }).focus();
  await page.keyboard.press('Control+Backspace'); expect(await words(page)).toHaveLength(4);
  await page.keyboard.down('Backspace'); await page.keyboard.down('Backspace'); await page.keyboard.down('Backspace'); await page.keyboard.up('Backspace');
  expect(await words(page)).toEqual(['12 invoices', 'Porto', 'Over 1,000']); expect(await heard(page)).toBe('Remove Porto');
});
test('the app can keep a tag; one that is off stays; a press on the words does nothing; a tag alone goes too', async ({ page }) => {
  await open(page, `${bare('tag')}<p><span data-part="tag" data-el="tag" id="own"><span data-el="words">Draft</span><button type="button" data-el="remove" aria-label="Remove"></button></span></p>`);
  await page.evaluate(() => { (window as any).no = () => true; }); await page.getByRole('button', { name: 'Remove Late' }).press('Enter'); expect(await words(page)).toHaveLength(4); expect(await heard(page)).toBe('Remove Late');
  await page.evaluate(() => { (window as any).no = null; (window as any).one('[data-value="porto"] button').setAttribute('aria-disabled', 'true'); });
  await page.getByRole('button', { name: 'Remove Porto' }).press('Enter'); await page.getByText('Late').click(); expect(await words(page)).toHaveLength(4);
  // the next one is off, so the focus goes to the set
  await page.getByRole('button', { name: 'Remove Late' }).press('Enter'); expect(await heard(page)).toBe('Filters that are on');
  await told(page); await page.getByRole('button', { name: 'Remove Draft' }).click(); expect(await told(page)).toEqual([{ of: 'own', value: 'Draft', on: false }]); await expect(page.locator('#own')).toHaveCount(0);
});
test('data-controlled: the app takes it out, and the focus goes on', async ({ page }) => {
  await open(page, MORE.replaceAll('data-part="tag"', 'data-part="tag" data-controlled'), { app: `root.addEventListener('partchange', e => { if (window.go) e.detail.item.remove(); });` });
  const button = page.locator('[data-value="late"] button'); await button.press('Enter'); await expect(button).toBeFocused(); expect(await button.getAttribute('aria-labelledby')).toBe(null);
  await page.evaluate(() => { (window as any).go = true; }); await button.press('Enter'); await expect(page.locator('[data-value="porto"] button')).toBeFocused();
});
test('axe finds nothing', async ({ page }) => {
  await open(page, `<main><h1>Page</h1>${bare('tag')}</main>`);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id)).toEqual([]);
});
