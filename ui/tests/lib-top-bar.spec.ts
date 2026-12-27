// The bar at the top of an app on the bare markup: it is right at 1440, 1024 and 390 px, what has no room folds into its button, and the current page is marked in both places.
// Read: www.w3.org/WAI/ARIA/apg/practices/landmark-regions/ and G1 of WCAG 2.2.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

// five pages, a search, two tools: more than the bare markup has, and as wide as an app has it
const BAR = `<header data-part="top-bar" data-el="top-bar" id="bar"><a data-el="skip" href="#content">To the content</a><a data-el="name" href="#home">Tern</a>
<button type="button" data-el="open" popovertarget="pages" id="p" data-away>Pages: <span data-el="now"></span></button><nav data-el="fold" id="pages" aria-label="Pages">${['Today', 'Invoices', 'Customers', 'Goods', 'Reports'].map(p => `<a data-el="link" href="#${p}"${p === 'Goods' ? ' aria-current="page"' : ''}>${p}</a>`).join('')}</nav>
<button type="button" data-el="open" popovertarget="find" id="s" aria-label="Search" data-away>S</button><form data-el="fold" id="find" role="search" aria-label="All of Tern"><input data-el="input" type="search" name="words" aria-label="Words"></form>
<div data-el="end"><button type="button" data-el="tool">Help</button><button type="button" data-el="tool">Account</button></div></header>
<main id="content"><h1>Goods</h1><button type="button" id="first">First</button><p style="height: 2000px">Long</p><button type="button" id="last">Last</button></main>`;
const CSS = '#pages:not([popover]) { display: flex } #pages:popover-open { display: grid } #bar a:not([data-el="skip"]) { padding: 12px 16px } #bar { min-height: 48px; background: #fff } #find input { width: 200px }';
const wide = async (page: Page, width: number) => { await page.setViewportSize({ width, height: 600 }); await drawnAfter(page, 30); };
/** What stands in the row, and does anything stand out of it, or take a second line? */
const row = (page: Page) => page.evaluate(() => {
  const bar = (window as any).one('#bar') as HTMLElement, r = bar.getBoundingClientRect(), there = [...bar.children].filter(e => e.getClientRects().length && !e.matches('[data-el="skip"], :popover-open'));
  return { row: there.map(e => e.id || (e as HTMLElement).dataset.el), out: there.filter(e => { const b = e.getBoundingClientRect(); return b.left < r.left - .5 || b.right > r.right + .5 || b.bottom > r.bottom + .5; }).length, page: document.documentElement.scrollWidth > innerWidth, full: r.left === 0 && r.right === document.documentElement.clientWidth };
});
const fine = { out: 0, page: false, full: true }, ALL = ['name', 'pages', 'find', 'end'], NONE = ['name', 'p', 's', 'end'];
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.id || e?.textContent.trim(); });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1440, height: 600 } });

for (const shadow of [false, true]) for (const dir of ['', 'rtl']) test.describe(`${shadow ? 'in a shadow root' : 'in the document'}${dir && ', from right to left'}`, () => {
  test('right at 1440, 1024 and 390 px: one row, nothing out of it, and the current page is marked', async ({ page }) => {
    await open(page, BAR, { shadow, dir, css: CSS });
    for (const px of [1440, 1024]) { await wide(page, px); expect(await row(page), `${px} px`).toEqual({ ...fine, row: ALL }); await expect(page.getByRole('link', { name: 'Goods' })).toHaveAttribute('aria-current', 'page'); await expect(page.getByRole('link', { name: 'Goods' })).toBeVisible(); }
    await wide(page, 390); expect(await row(page), '390 px').toEqual({ ...fine, row: NONE }); const button = page.getByRole('button', { name: 'Pages: Goods', exact: true }); await expect(button, 'folded, the button says it').toBeVisible(); await expect(button).toHaveAttribute('aria-expanded', 'false'); await expect(page.getByRole('link', { name: 'Goods' })).toHaveCount(0);
    await button.click(); await expect(button).toHaveAttribute('aria-expanded', 'true'); await expect(page.getByRole('navigation', { name: 'Pages' }).getByRole('link')).toHaveText(['Today', 'Invoices', 'Customers', 'Goods', 'Reports']); await expect(page.getByRole('link', { name: 'Goods' })).toHaveAttribute('aria-current', 'page');
    const box = (await page.locator('#pages').boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(390); expect(await told(page)).toEqual([{ of: 'pages', open: true }]);
    // the search folds first; and all comes back
    await wide(page, 760); expect((await row(page)).row).toEqual(['name', 'pages', 's', 'end']); await wide(page, 1440); expect(await row(page)).toEqual({ ...fine, row: ALL });
  });
});
test('the first stop is the link to the content: the focus goes there, and not under the bar', async ({ page }) => {
  for (const shadow of [false, true]) {
    await open(page, BAR, { shadow, css: `${CSS} html { scroll-padding-top: 60px }` }); const skip = page.getByRole('link', { name: 'To the content' }); const over = () => skip.evaluate(e => { const r = e.getBoundingClientRect(); return (e.getRootNode() as Document).elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === e; }); expect(await over(), 'nobody sees it, and nobody taps it').toBe(false); await page.keyboard.press('Tab'); await expect(skip).toBeFocused(); expect(await over()).toBe(true);
    await page.keyboard.press('Enter'); expect(await at(page)).toBe('content'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('first');
    await page.evaluate(() => scrollTo(0, 900)); await drawn(page); expect(await page.evaluate(() => (window as any).one('#bar').getBoundingClientRect().top), 'it stays at the top').toBe(0);
    await skip.focus(); await page.keyboard.press('Enter'); await drawn(page); expect(await page.evaluate(() => (window as any).one('h1').getBoundingClientRect().top >= (window as any).one('#bar').getBoundingClientRect().bottom - 1)).toBe(true);
  }
});
test('what has the focus on the page does not stand under the bar', async ({ page }) => {
  await open(page, BAR, { css: CSS }); // the rule of top-bar.css asks for a bar that is a child of the body, as in an app
  await page.evaluate(() => document.body.prepend(document.getElementById('bar')!)); await page.locator('#last').focus(); await page.evaluate(() => scrollTo(0, document.getElementById('first')!.getBoundingClientRect().top + scrollY - 10)); await page.keyboard.press('Shift+Tab'); await drawn(page); expect(await at(page)).toBe('first'); expect(await page.evaluate(() => document.getElementById('first')!.getBoundingClientRect().top >= document.getElementById('bar')!.getBoundingClientRect().bottom)).toBe(true);
});
test('by key: a box opens, Escape closes it and gives the focus back; a search has the focus when it opens; a link closes the box', async ({ page }) => {
  await open(page, BAR, { css: CSS }); await wide(page, 390); await page.locator('#p').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#pages')).toBeVisible(); await page.keyboard.press('Tab'); expect(await at(page)).toBe('Today'); await page.keyboard.press('Escape'); await expect(page.locator('#pages')).toBeHidden(); expect(await at(page)).toBe('p');
  await page.keyboard.press('Tab'); expect(await at(page)).toBe('s'); await page.keyboard.press('Space'); await expect(page.getByRole('searchbox')).toBeFocused(); await page.keyboard.type('mill'); await page.keyboard.press('Escape'); expect(await at(page)).toBe('s'); await expect(page.locator('#find')).toBeHidden();
  await page.locator('#p').click(); await page.getByRole('link', { name: 'Invoices' }).click(); await expect(page.locator('#pages')).toBeHidden(); expect(page.url()).toContain('#Invoices'); expect(await at(page)).toBe('p');
  // the router of an app takes the link: the box goes too
  await page.evaluate(() => (window as any).one('#pages').addEventListener('click', (e: Event) => e.preventDefault())); await page.locator('#p').click(); await page.getByRole('link', { name: 'Reports' }).click(); await expect(page.locator('#pages')).toBeHidden(); expect(page.url()).toContain('#Invoices');
  await page.locator('#p').click(); await page.locator('#p').click(); await expect(page.locator('#pages'), 'the button closes it too').toBeHidden();
});
test('when it folds the focus goes to the button, and back to the page when there is room; an open box closes with the width', async ({ page }) => {
  await open(page, BAR, { css: CSS }); await page.getByRole('link', { name: 'Today' }).focus(); await wide(page, 390); expect(await at(page)).toBe('p'); await wide(page, 1440); expect(await at(page), 'the current page').toBe('Goods');
  await page.getByRole('searchbox').focus(); await wide(page, 760); expect(await at(page)).toBe('s'); await wide(page, 1440); await expect(page.getByRole('searchbox')).toBeFocused();
  await page.locator('#first').focus(); await wide(page, 390); expect(await at(page), 'a focus on the page stays').toBe('first'); await page.locator('#p').click(); await page.evaluate(() => { (window as any).one('[data-el="tool"]').textContent = 'Helping'; }); await drawnAfter(page, 50); await expect(page.locator('#pages'), 'the same width: it stays open').toBeVisible(); await wide(page, 1440); await expect(page.locator('#pages')).toBeVisible(); expect(await row(page)).toEqual({ ...fine, row: ALL });
});
test('an app that draws its pages itself moves the mark, and the button follows; a word that is longer folds', async ({ page }) => {
  await open(page, BAR.replace('#Today"', '#Today" aria-current="false"'), { css: CSS }); await page.getByRole('link', { name: 'Today' }).focus(); await wide(page, 390); await wide(page, 1440); expect(await at(page), '"false" is not the current one').toBe('Goods'); await wide(page, 390); await page.evaluate(() => { const one = (window as any).one; one('[aria-current="page"]').removeAttribute('aria-current'); one('#pages a').setAttribute('aria-current', 'page'); }); await drawn(page); await expect(page.locator('#p')).toHaveText('Pages: Today');
  await page.evaluate(() => (window as any).one('[aria-current]').setAttribute('aria-current', 'false')); await drawn(page); await expect(page.locator('[data-el="now"]')).toHaveText('');
  await wide(page, 860); const was = (await row(page)).row; await page.evaluate(() => { (window as any).one('#pages a').textContent = 'Today and all of the days of this long week and the next one'; }); await drawnAfter(page, 50); const now = await row(page); expect(now.row).not.toEqual(was); expect(now.out).toBe(0);
});
test('no room for all of it even when it is folded: the name of the page is cut, and nothing stands out', async ({ page }) => {
  await open(page, BAR.replace('>Goods<', '>Goods that nobody has asked for<'), { css: `${CSS} #host { display: grid }` }); await wide(page, 390); expect(await row(page)).toEqual({ ...fine, row: NONE });
});
test('a fold with no button stays in the row; data-controlled: the library folds nothing', async ({ page }) => {
  await open(page, BAR.replace('popovertarget="pages"', 'popovertarget="none"'), { css: CSS }); await wide(page, 390); expect((await row(page)).row).toEqual(['name', 'pages', 's', 'end']);
  await wide(page, 1440); await open(page, BAR.replace('id="bar"', 'id="bar" data-controlled'), { css: CSS }); await wide(page, 390); expect(await page.locator('#bar [popover]').count()).toBe(0); await expect(page.locator('[data-el="now"]')).toHaveText('');
  await wide(page, 1440); await open(page, BAR, { css: CSS }); await page.locator('#bar').evaluate(e => e.setAttribute('data-controlled', '')); await wide(page, 390); expect(await page.locator('#bar [popover]').count(), 'said later').toBe(0);
});
test('with no script all of it is there, in as many rows as it needs', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 600 } })).newPage(); await open(page, BAR, { script: false, css: CSS }); for (const name of ['Today', 'Reports']) await expect(page.getByRole('link', { name })).toBeVisible(); await expect(page.getByRole('searchbox')).toBeVisible(); await expect(page.locator('#p')).toBeHidden(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); await page.context().close();
});
test('axe finds nothing: in the row, folded, and with each box open; it is the banner of the page', async ({ page }) => {
  await open(page, BAR, { css: `${CSS} #bar button { min-height: 44px }` }); await expect(page.getByRole('banner')).toHaveCount(1); await expect(page.getByRole('search', { name: 'All of Tern' })).toBeVisible();
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await wide(page, 390); expect(await faults()).toEqual([]); for (const id of ['#p', '#s']) { await page.locator(id).click(); expect(await faults(), id).toEqual([]); await page.keyboard.press('Escape'); }
  await open(page, `${bare('top-bar')}<main id="content"><h1>Page</h1></main>`); expect(await faults(), 'the bare markup').toEqual([]);
});
