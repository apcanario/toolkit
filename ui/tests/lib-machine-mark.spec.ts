// The machine mark on the bare markup: a press opens how a machine came to a thing, by mouse and by key, in a page and in a line of text.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const HTML = `<button type="button" id="before">Before</button>${bare('machine-mark')}<input id="next" aria-label="Next">`;
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.id || e?.getAttribute('popovertarget') || e?.dataset.el; });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 600 } });

for (const shadow of [false, true]) test(`by key, ${shadow ? 'in a shadow root' : 'in the document'}: Enter and Space open and close it, Tab goes through the link and closes it, Escape gives the focus back`, async ({ page }) => {
  await open(page, HTML, { shadow }); const mark = page.locator('[popovertarget="week-mark"]'), box = page.locator('#week-mark');
  await expect(mark).toHaveAttribute('aria-expanded', 'false'); await expect(mark).toHaveAttribute('aria-controls', 'week-mark'); await expect(box).toHaveAttribute('role', 'note');
  for (const key of ['Enter', 'Space']) { await mark.focus(); await page.keyboard.press(key); await expect(box).toBeVisible(); await expect(mark).toHaveAttribute('aria-expanded', 'true'); expect(await at(page)).toBe('week-mark'); await page.keyboard.press(key); await expect(box).toBeHidden(); }
  expect(await told(page)).toEqual([true, false, true, false].map(open => ({ of: 'week-mark', open })));
  await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('link'); await expect(box).toBeVisible(); await page.keyboard.press('Escape'); await expect(box).toBeHidden(); expect(await at(page)).toBe('week-mark');
  await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('sales-mark'); await expect(box).toBeHidden(); await expect(mark).toHaveAttribute('aria-expanded', 'false');
});
test('words alone: the box closes when the focus goes on, and a press on the words keeps it', async ({ page }) => {
  await open(page, `<main tabindex="-1">${HTML}</main>`); const mark = page.locator('[popovertarget="sales-mark"]'), box = page.locator('#sales-mark');
  await mark.click(); await box.locator('[data-el="text"]').click(); await drawnAfter(page, 30); await expect(box).toBeVisible(); await page.keyboard.press('Escape'); await expect(box).toBeHidden();
  await mark.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('next'); await expect(box).toBeHidden();
});
test('hover and focus open nothing; a second mark, and a click beside it, close the first one; the box is at its button and in the window', async ({ page }) => {
  await open(page, HTML, { css: '[popover] { width: 300px }' }); const week = page.locator('[popovertarget="week-mark"]'), sales = page.locator('[popovertarget="sales-mark"]');
  await week.hover(); await week.focus(); await page.waitForTimeout(400); await expect(page.locator('#week-mark')).toBeHidden();
  await week.click(); await drawn(page); const [b, m] = [(await page.locator('#week-mark').boundingBox())!, (await week.boundingBox())!]; expect(Math.round(b.y - m.y - m.height)).toBe(4); expect(b.x).toBeGreaterThanOrEqual(8);
  await page.mouse.click(690, 590); await expect(page.locator('#week-mark')).toBeHidden();
  await sales.click(); await expect(page.locator('#sales-mark')).toBeVisible(); await week.click(); await expect(page.locator('#sales-mark')).toBeHidden(); await expect(sales).toHaveAttribute('aria-expanded', 'false');
});
test('in a sentence: spans alone, and the sentence stays one', async ({ page }) => {
  await open(page, '<p id="line">Due in May: 4,900 <span data-part="machine-mark" data-small><button type="button" data-el="opener" aria-label="Machine: how it came to 4,900"></button><span data-el="box" popover><span data-el="text">From three years</span></span></span> in all</p>');
  await expect(page.locator('#line [data-el="box"]')).toHaveCount(1); await page.getByRole('button', { name: 'Machine: how it came to 4,900' }).click(); await expect(page.getByText('From three years')).toBeVisible();
});
test('a screen reader hears who made it, on the button; with data-controlled on the box the app writes', async ({ page }) => {
  await open(page, HTML); await expect(page.getByRole('button', { name: 'Written by a machine' })).toHaveCount(1); await expect(page.getByRole('button', { name: 'Machine: how it came to 48,200' })).toHaveCount(1);
  await open(page, HTML.replace('id="week-mark" popover', 'id="week-mark" popover data-controlled')); await expect(page.locator('#week-mark')).not.toHaveAttribute('role'); await page.locator('[popovertarget="week-mark"]').click(); await expect(page.locator('#week-mark')).toBeVisible(); await expect(page.locator('[popovertarget="week-mark"]')).not.toHaveAttribute('aria-expanded'); await page.keyboard.press('Escape'); await expect(page.locator('#week-mark')).toBeHidden();
});
test('axe finds nothing: closed, and open', async ({ page }) => {
  await open(page, HTML); const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast', 'heading-order']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  expect(await axe()).toEqual([]); await page.locator('[popovertarget="week-mark"]').click(); expect(await axe()).toEqual([]);
});
test('a link in the box closes it; and a mark that is hidden takes the strip with it', async ({ page }) => {
  await open(page, HTML); await page.locator('[popovertarget="week-mark"]').click(); await page.locator('#week-mark [data-el="link"]').click(); await expect(page.locator('#week-mark')).toBeHidden();
  const place = () => page.locator('[data-el="made"]').evaluate(e => getComputedStyle(e).position); expect(await place()).toBe('relative'); await page.evaluate(() => { (window as any).one('[data-el="made"] [data-part]').hidden = true; }); expect(await place()).toBe('static');
});
