// The help button on the bare markup: a click opens a few words that stay, by mouse, by key and by finger, at a field and in a dialog.
// Read: www.w3.org/WAI/ARIA/apg/patterns/disclosure/, and the toggletip of Carbon for the Tab key.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const help = (id: string, more = '', box = '') => `<div data-part="help-button"><button type="button" data-el="opener" id="${id}-sign" popovertarget="${id}" aria-label="Help: ${id}">?</button><div data-el="box" id="${id}" popover ${box}><p data-el="text">What ${id} is for</p>${more}</div></div>`;
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.id || e?.textContent.trim(); });
const place = async (page: Page, s: string) => { const r = (await page.locator(s).boundingBox())!; return { left: r.x, top: r.y, right: r.x + r.width, bottom: r.y + r.height }; };
const CSS = '[data-part="help-button"] { display: inline-block } [popover] { width: 200px } p { margin: 0 }';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 500 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('by key: Enter and Space open and close it, the focus stays, Tab goes through what is in it and closes it, Escape gives the focus back', async ({ page }) => {
    await open(page, `<button type="button" id="before">Before</button>${help('tax', '<a data-el="link" id="more" href="#more">More</a>')}<input id="next" aria-label="Next">`, { shadow, css: CSS });
    const sign = page.locator('#tax-sign'), box = page.locator('#tax');
    await expect(sign).toHaveAttribute('aria-expanded', 'false'); await expect(sign).toHaveAttribute('aria-controls', 'tax'); await expect(box).toHaveAttribute('role', 'note');
    for (const key of ['Enter', 'Space']) { await sign.focus(); await page.keyboard.press(key); await expect(box).toBeVisible(); await expect(sign).toHaveAttribute('aria-expanded', 'true'); expect(await at(page)).toBe('tax-sign'); await page.keyboard.press(key); await expect(box).toBeHidden(); await expect(sign).toHaveAttribute('aria-expanded', 'false'); expect(await at(page)).toBe('tax-sign'); }
    expect(await told(page)).toEqual([true, false, true, false].map(open => ({ of: 'tax', open })));
    await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('more'); await expect(box).toBeVisible();
    await page.keyboard.press('Shift+Tab'); expect(await at(page), 'and back').toBe('tax-sign'); await expect(box).toBeVisible();
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('next'); await expect(box).toBeHidden(); await expect(sign).toHaveAttribute('aria-expanded', 'false');
    await sign.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Escape'); await expect(box).toBeHidden(); expect(await at(page)).toBe('tax-sign');
  });
  test('words alone: when the focus goes on from the sign the box closes, on and back, and does not lie over what has the focus', async ({ page }) => {
    await open(page, `<button type="button" id="before">Before</button>${help('tax')}<input id="next" aria-label="Next">`, { shadow, css: CSS });
    for (const [key, want] of [['Tab', 'next'], ['Shift+Tab', 'before']]) { await page.locator('#tax-sign').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#tax')).toBeVisible(); await page.keyboard.press(key); await drawnAfter(page, 30); expect(await at(page)).toBe(want); await expect(page.locator('#tax')).toBeHidden(); }
  });
});
test('by mouse: hover and focus open nothing; it stays open while the mouse goes; its sign, a click beside it and a second help close it', async ({ page }) => {
  await open(page, `${help('tax')}${help('day')}<input id="next" aria-label="Next">`, { css: `${CSS} [data-part="help-button"] { margin-inline-end: 260px }` });
  await page.hover('#tax-sign'); await page.locator('#tax-sign').focus(); await page.waitForTimeout(700); await expect(page.locator('#tax')).toBeHidden();
  await page.click('#tax-sign'); await page.mouse.move(600, 450); await page.waitForTimeout(400); await expect(page.locator('#tax')).toBeVisible();
  await page.click('#day-sign'); await expect(page.locator('#day')).toBeVisible(); await expect(page.locator('#tax')).toBeHidden(); await expect(page.locator('#tax-sign')).toHaveAttribute('aria-expanded', 'false');
  await page.click('#day-sign'); await expect(page.locator('#day')).toBeHidden(); await page.click('#day-sign'); await page.mouse.click(600, 450); await expect(page.locator('#day')).toBeHidden();
  await page.click('#day-sign'); await page.click('#next'); await drawnAfter(page, 30); expect(await at(page), 'the field keeps the focus').toBe('next'); await expect(page.locator('#day')).toBeHidden();
});
test('the box hangs under its sign, over it at the foot, and is never outside the window; from right to left too', async ({ page }) => {
  for (const dir of ['', 'rtl']) for (const [style, hangs] of [['left: 300px; top: 200px', 'under'], ['right: 0; top: 0', 'under'], ['left: 0; bottom: 0', 'over']]) {
    await open(page, help('tax').replace('<div data-part', `<div style="position: absolute; ${style}" data-part`), { css: CSS, dir }); await page.click('#tax-sign'); await drawn(page);
    const box = await place(page, '#tax'), sign = await place(page, '#tax-sign'), gap = hangs === 'under' ? box.top - sign.bottom : sign.top - box.bottom; expect(Math.round(gap), `${dir} ${style}`).toBe(4); expect(Math.min(box.left, box.top, 700 - box.right, 500 - box.bottom), `${dir} ${style}`).toBeGreaterThanOrEqual(0);
  }
});
test('data-from="end": it ends where its sign ends, and from right to left it begins there', async ({ page }) => {
  for (const [dir, edge] of [['', 'right'], ['rtl', 'left']] as const) { await open(page, help('tax', '', 'data-from="end"').replace('<div data-part', '<div style="position: absolute; left: 340px; top: 200px" data-part'), { css: CSS, dir }); await page.click('#tax-sign'); await drawn(page); const box = await place(page, '#tax'), sign = await place(page, '#tax-sign'); expect(Math.abs(box[edge] - sign[edge]), dir).toBeLessThan(1.1); }
});
test('in a dialog the first Escape closes the help, and the second the dialog', async ({ page }) => {
  await open(page, `<dialog id="d" aria-label="Customer">${help('tax')}</dialog>`, { css: CSS }); await page.evaluate(() => (window as any).one('#d').showModal()); await page.click('#tax-sign'); await page.keyboard.press('Escape'); await expect(page.locator('#tax')).toBeHidden(); await expect(page.locator('#d')).toBeVisible(); expect(await at(page)).toBe('tax-sign'); await page.keyboard.press('Escape'); await expect(page.locator('#d')).toBeHidden();
});
test('a click on the words keeps them, also where a dialog or the main place of the page takes the focus', async ({ page }) => {
  for (const [name, html] of [['a page', help('tax', '<a data-el="link" id="more" href="#more">More</a>')], ['a main place', `<main tabindex="-1">${help('tax', '<a data-el="link" id="more" href="#more">More</a>')}</main>`], ['a dialog', `<dialog id="d" aria-label="Customer">${help('tax', '<a data-el="link" id="more" href="#more">More</a>')}</dialog>`]]) {
    await open(page, html, { css: CSS }); await page.evaluate(() => (window as any).one('#d')?.showModal());
    for (const link of [false, true]) { await page.locator('#tax-sign').click(); if (link) await page.locator('#more').focus(); await page.locator('#tax [data-el="text"]').click(); await drawnAfter(page, 30); await expect(page.locator('#tax'), `${name}, from the ${link ? 'link' : 'sign'}`).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#tax')).toBeHidden(); }
  }
});
test('a click on the words keeps them, in a shadow root whose place outside takes the focus', async ({ page }) => {
  await open(page, help('tax'), { css: CSS, shadow: true }); await page.evaluate(() => { document.getElementById('host')!.parentElement!.tabIndex = -1; }); await page.locator('#tax-sign').click(); await page.locator('#tax [data-el="text"]').click(); await drawnAfter(page, 30); expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true); await expect(page.locator('#tax')).toBeVisible();
});
test('at a field the names stay apart, and a click on the label goes to the field', async ({ page }) => {
  await open(page, bare('help-button'), { css: CSS }); await expect(page.getByRole('textbox', { name: 'VAT number', exact: true })).toHaveCount(1); await expect(page.getByRole('button', { name: 'Help: VAT number' })).toHaveCount(1); await page.locator('label').click(); expect(await at(page)).toBe('vat'); await expect(page.locator('#vat-help')).toBeHidden();
});
test('the app says no; ids that are missing; a role of the app; markup that comes later; data-controlled on the box', async ({ page }) => {
  await open(page, `${help('tax')}<div id="late"></div>`, { css: CSS }); await page.evaluate(() => { (window as any).no = (d: any) => d.open; }); await page.click('#tax-sign'); await drawn(page); await expect(page.locator('#tax')).toBeHidden(); await expect(page.locator('#tax-sign')).toHaveAttribute('aria-expanded', 'false');
  await page.evaluate(html => { (window as any).no = null; (window as any).one('#late').innerHTML = html; }, help('new', '', 'role="group"').replace(' id="new" ', ' ').replace(' popovertarget="new"', '')); const sign = page.locator('#new-sign'), box = page.locator('#late [popover]'); await expect(sign).toHaveAttribute('aria-expanded', 'false'); await sign.click(); await expect(box).toBeVisible(); await expect(sign).toHaveAttribute('aria-expanded', 'true'); await expect(box).toHaveAttribute('role', 'group');
  await open(page, `${help('own', '', 'data-controlled')}<input id="next" aria-label="Next">`, { css: CSS }); await page.locator('#own-sign').focus(); await page.keyboard.press('Enter'); await drawn(page); const [r, s] = [await place(page, '#own'), await place(page, '#own-sign')]; expect(Math.round(r.top - s.bottom)).toBe(4);
  for (const name of ['aria-expanded', 'aria-controls']) expect(await page.locator('#own-sign').getAttribute(name), name).toBe(null); expect(await page.locator('#own').getAttribute('role')).toBe(null); await page.keyboard.press('Tab'); await drawnAfter(page, 30); await expect(page.locator('#own')).toBeHidden(); expect(await at(page)).toBe('next');
});
test('with no script a click opens it', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await open(page, bare('help-button'), { script: false, css: CSS }); await expect(page.locator('#vat-help')).toBeHidden(); await page.getByRole('button').click(); await expect(page.locator('#vat-help')).toBeVisible(); await page.context().close();
});
test('axe finds nothing: closed, and open', async ({ page }) => {
  await open(page, `<h1>Page</h1>${bare('help-button')}`, { css: `${CSS} a { line-height: 28px }` }); const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await page.getByRole('button').click(); expect(await faults()).toEqual([]);
});
