// A foot bar on the bare markup: its place, how high it says that it is, and that nothing of the page is under it.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open } from './desk-page';
import { drawn } from './drawn';

const PART = bare('foot-bar'), ROWS = Array.from({ length: 50 }, (_, i) => `<p><a href="#${i}">Order ${i}</a></p>`).join('');
const CSS = '[data-part="foot-bar"] { background: #fff; border-top: 1px solid } [data-el="link"] { min-height: 60px } main a { display: block; min-height: 30px; } svg { width: 24px; height: 24px }';
const bar = (page: Page) => page.locator('[data-part="foot-bar"]'), foot = (page: Page) => page.evaluate(() => document.documentElement.style.getPropertyValue('--foot'));
/** In the body itself, where the library keeps room for it. */
const home = async (page: Page, html = '', css = CSS) => { await open(page, '<main id="main"></main>', { css: `${css} #host { display: contents }` }); await page.evaluate(([part, rows]) => { document.body.insertAdjacentHTML('afterbegin', part); document.getElementById('main')!.innerHTML = rows; }, [PART, html || ROWS]); await expect.poll(() => foot(page)).not.toBe(''); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`by key, ${shadow ? 'in a shadow root' : 'in the document'}: each place is a stop, in its order, and Enter goes there`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await open(page, PART, { shadow, css: CSS }); for (const name of ['Today', '3 new Orders', 'Stock', 'Shop']) { await page.keyboard.press('Tab'); await expect(page.getByRole('link', { name, exact: true })).toBeFocused(); }
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Enter'); await expect(page).toHaveURL(/#stock$/); await expect(page.getByRole('link', { name: 'Today' }), 'the app says which one is open').toHaveAttribute('aria-current', 'page'); expect(await foot(page)).toBe('61px');
});
test('over the whole foot of the window, with places that are equally wide, and it does not go with the page', async ({ page }) => {
  for (const width of [320, 390, 599]) {
    await page.setViewportSize({ width, height: 600 }); await home(page); await page.evaluate(() => scrollTo(0, 500)); const b = (await bar(page).boundingBox())!, all = await page.locator('[data-el="entry"]').evaluateAll(e => e.map(x => x.getBoundingClientRect().width)); expect([b.x, b.width, Math.round(b.y + b.height)]).toEqual([0, width, 600]); for (const w of all) expect(Math.abs(w - width / 4), String(width)).toBeLessThan(1);
    const [sign, words] = [await page.locator('[data-el="mark"]').last().boundingBox(), await page.locator('[data-el="link"] > [data-el="words"]').last().boundingBox()]; expect(sign!.y + sign!.height).toBeLessThanOrEqual(words!.y);
  }
});
test('where it is wide the sign stands beside the words, no place gets wider than it needs, and they stand in the middle', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 }); await home(page); const [sign, words] = [await page.locator('[data-el="mark"]').last().boundingBox(), await page.locator('[data-el="link"] > [data-el="words"]').last().boundingBox()], all = await page.locator('[data-el="entry"]').evaluateAll(e => e.map(x => { const r = x.getBoundingClientRect(); return [r.left, r.right]; })); expect(sign!.x + sign!.width).toBeLessThanOrEqual(words!.x); expect(all[0][1] - all[0][0]).toBe(220); expect(all[0][0]).toBe(1440 - all[3][1]);
});
test('--foot is how high it is: it follows larger letters, goes when the bar is away, and comes back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await home(page); expect(await foot(page)).toBe('61px'); await page.evaluate(() => { document.body.style.fontSize = '40px'; }); await expect.poll(async () => parseInt(await foot(page))).toBeGreaterThan(80); expect(parseInt(await foot(page))).toBe(Math.round((await bar(page).boundingBox())!.height));
  await bar(page).evaluate(e => { (e as HTMLElement).style.display = 'none'; }); await expect.poll(() => foot(page)).toBe(''); await bar(page).evaluate(e => { (e as HTMLElement).style.display = ''; }); await expect.poll(() => foot(page)).not.toBe(''); await bar(page).evaluate(e => e.remove()); await expect.poll(() => foot(page)).toBe('');
});
test('the room for the line of a phone is under the places, and is not in --foot', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await home(page, '', `${CSS} [data-part="foot-bar"] { padding-bottom: 34px }`); expect(await foot(page)).toBe('61px'); expect((await bar(page).boundingBox())!.height).toBe(95);
});
test('the last row of the page is not under it, and neither is what has the focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await home(page); await page.evaluate(() => scrollTo(0, 1e6)); await drawn(page); const last = await page.locator('main a').last().boundingBox(), b = await bar(page).boundingBox(); expect(last!.y + last!.height).toBeLessThanOrEqual(b!.y);
  await page.evaluate(() => scrollTo(0, 0)); await page.locator('main a').first().focus(); for (let i = 0; i < 49; i++) { await page.keyboard.press('Tab'); /* WebKit scrolls a moment after the focus came */ await drawn(page); const over = await page.evaluate(() => document.activeElement!.getBoundingClientRect().bottom > document.querySelector('[data-part="foot-bar"]')!.getBoundingClientRect().top); expect(over, `row ${i + 1}`).toBe(false); }
});
test('a floating button stands over it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await open(page, `${PART}${bare('floating-button')}`, { css: CSS }); await expect.poll(() => foot(page)).toBe('61px'); const f = await page.locator('[data-part="floating-button"]').boundingBox(), b = await bar(page).boundingBox(); expect(Math.round(b!.y - f!.y - f!.height)).toBe(16);
});
test('a floating button in a frame of its own takes nothing from the page', async ({ page }) => {
  await open(page, `${PART}<div style="position: relative; height: 200px">${bare('floating-button').replace('data-shrinks', 'data-in="frame"')}</div>`, { css: CSS }); await expect.poll(() => foot(page)).toBe('61px'); expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingBottom)).toBe('61px');
});
test('of two bars one goes: --foot is that of the other', async ({ page }) => {
  await open(page, `<div id="a">${PART}</div><div id="b">${PART}</div>`, { css: CSS }); await expect.poll(() => foot(page)).toBe('61px'); await page.locator('#a nav').evaluate(e => { e.style.display = 'none'; }); await page.waitForTimeout(80); expect(await foot(page)).toBe('61px'); await page.locator('#a nav').evaluate(e => e.remove()); await page.waitForTimeout(80); expect(await foot(page)).toBe('61px'); await page.locator('#b nav').evaluate(e => e.remove()); await expect.poll(() => foot(page)).toBe('');
});
test('a box that is moved holds the bar too', async ({ page }) => {
  for (const css of ['translate: 0 1px', 'will-change: transform', 'perspective: 100px']) { await open(page, `<div id="frame" style="${css}; width: 390px; height: 300px">${PART}</div>`, { css: CSS }); await expect.poll(() => page.locator('#frame').evaluate(e => e.style.getPropertyValue('--foot')), css).toBe('61px'); expect(await foot(page)).toBe(''); await page.unrouteAll(); }
});
test('in a frame it stands at the foot of that box, and --foot is of that box', async ({ page }) => {
  await open(page, `<div id="frame" style="contain: layout; width: 390px; height: 400px; margin: 20px">${PART}<div style="height: 100%; overflow: auto">${ROWS}</div></div>`, { css: CSS }); const [f, b] = [await page.locator('#frame').boundingBox(), await bar(page).boundingBox()]; expect([b!.x, b!.width, b!.y + b!.height]).toEqual([f!.x, 390, f!.y + 400]);
  expect(await foot(page)).toBe(''); expect(await page.locator('#frame').evaluate(e => e.style.getPropertyValue('--foot'))).toBe('61px');
});
test('the app writes --foot itself: the library leaves it', async ({ page }) => {
  await open(page, PART.replace('data-el="foot-bar"', 'data-el="foot-bar" data-controlled'), { css: CSS }); expect(await foot(page)).toBe(''); await page.unrouteAll(); await home(page); await bar(page).evaluate(e => { e.setAttribute('data-controlled', ''); document.documentElement.style.setProperty('--foot', '9px'); (e as HTMLElement).style.height = '99px'; }); await page.waitForTimeout(80); expect(await foot(page)).toBe('9px');
});
test('on paper it is not there, and neither is its room', async ({ page }) => {
  await home(page); await page.emulateMedia({ media: 'print' }); await expect(bar(page)).toBeHidden(); expect(await page.evaluate(() => getComputedStyle(document.body).paddingBottom)).toBe('0px');
});
test('long words and letters twice as large: they take two lines, and nothing goes out of its place', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 }); await home(page, '', `${CSS} body { font-size: 28px } `); await page.locator('[data-el="link"] > [data-el="words"]').last().evaluate(e => { e.textContent = 'Neighbourhood shop'; }); const out = await page.locator('[data-el="link"]').evaluateAll(all => all.filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => e.textContent)); expect(out).toEqual([]); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
test('what a screen reader hears, and axe finds nothing', async ({ page }) => {
  await open(page, PART, { css: CSS }); const nav = page.getByRole('navigation', { name: 'Main' }); await expect(nav.getByRole('listitem')).toHaveCount(4); await expect(nav.locator('[aria-current="page"]')).toHaveText('Today');
  expect((await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => v.id)).toEqual([]);
});
