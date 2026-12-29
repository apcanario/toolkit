// A floating button on the bare markup: its place, its menu by key, the words that go and come, and that the focus is not under it.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

const PART = bare('floating-button'), ROWS = Array.from({ length: 60 }, (_, i) => `<p><a href="#${i}">Order ${i}</a></p>`).join(''), HTML = `${PART}<main style="padding-bottom: 100px">${ROWS}</main>`;
const CSS = 'button { min-width: 44px; min-height: 44px; padding: 0 20px; font: inherit; } main a { display: block; min-height: 30px; }';
const part = (page: Page) => page.locator('[data-part="floating-button"]'), button = (page: Page) => page.getByRole('button', { name: 'New', exact: true });
const at = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.textContent.trim()), small = (page: Page) => part(page).evaluate(e => e.hasAttribute('data-small'));
/** Two frames after it: the browser tells of a scroll with the next picture. */
const go = async (page: Page, y: number, of = '') => { await page.evaluate(([y, of]) => { ((of ? (window as any).one(of) : document.scrollingElement) as Element).scrollTop = y as number; return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(0)))); }, [y, of] as const); return small(page); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`all by key, ${shadow ? 'in a shadow root' : 'in the document'}: it is reached before the page, the menu opens over it, and Escape gives the focus back`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS }); await page.keyboard.press('Tab'); await expect(button(page)).toBeFocused(); await expect(button(page)).toHaveAttribute('aria-haspopup', 'menu');
  await page.keyboard.press('Enter'); await expect(button(page)).toHaveAttribute('aria-expanded', 'true'); expect(await at(page)).toBe('Order');
  const [b, m] = [await button(page).boundingBox(), await page.getByRole('menu').boundingBox()]; expect(m!.y + m!.height, 'over the button').toBeLessThanOrEqual(b!.y); expect(Math.abs(m!.x + m!.width - b!.x - b!.width), 'and it ends where that ends').toBeLessThanOrEqual(1);
  await page.keyboard.press('ArrowDown'); expect(await at(page)).toBe('Invoice'); await page.keyboard.press('Escape'); await expect(button(page)).toBeFocused(); await expect(page.getByRole('menu')).toBeHidden();
  await page.keyboard.press('ArrowUp'); expect(await at(page)).toBe('Customer'); await told(page); await page.keyboard.press('Enter'); expect(await told(page)).toContainEqual({ of: 'begin', value: 'customer', on: true }); await expect(button(page)).toBeFocused();
});
test('at the foot of the window, equally far from both edges, from right to left too, and over what the page keeps free', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  const gaps = () => part(page).evaluate(e => { const r = e.getBoundingClientRect(), w = document.documentElement.clientWidth; return [Math.round(r.left), Math.round(w - r.right), Math.round(innerHeight - r.bottom)]; });
  await open(page, HTML, { css: CSS }); let [, right, foot] = await gaps(); expect([right, foot]).toEqual([16, 16]); await go(page, 900); [, right, foot] = await gaps(); expect([right, foot], 'it does not go with the page').toEqual([16, 16]);
  await page.evaluate(() => { document.documentElement.style.setProperty('--foot', '50px'); document.documentElement.dir = 'rtl'; }); const [left, , over] = await gaps(); expect([left, over]).toEqual([16, 66]);
  await page.emulateMedia({ media: 'print' }); await expect(part(page)).toBeHidden();
});
test('the words go on the way down and come back on the way up, and the name stays', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const wide = (await button(page).boundingBox())!.width;
  expect(await go(page, 6), 'a finger that rests').toBe(false); expect(await go(page, 40)).toBe(true); await expect(button(page), 'its name is heard').toBeVisible(); expect((await button(page).boundingBox())!.width).toBeLessThan(wide);
  expect(await go(page, 400)).toBe(true); expect(await go(page, 395), 'a little way up').toBe(true); expect(await go(page, 380)).toBe(false); expect(await go(page, 500)).toBe(true); expect(await go(page, 4), 'at the top').toBe(false);
});
test('with its menu open the words stay; and without data-shrinks they never go', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await button(page).click(); await go(page, 300); expect(await small(page)).toBe(false);
  await page.keyboard.press('Escape'); expect(await go(page, 500)).toBe(true); await part(page).evaluate(e => { e.removeAttribute('data-shrinks'); (window as any).sync(e); }); expect(await small(page)).toBe(false); expect(await go(page, 700)).toBe(false);
});
test('in a frame it stands at the foot of that box, and what scrolls there counts; what scrolls elsewhere does not', async ({ page }) => {
  const box = (id: string, more = '') => `<div id="${id}" style="height: 200px; overflow: auto">${ROWS}</div>${more}`;
  await open(page, `<div id="frame" style="position: relative; height: 200px">${PART.replace('data-shrinks', 'data-shrinks data-in="frame"')}${box('in')}</div>${box('out')}<div style="height: 3000px"></div>`, { css: CSS });
  const [f, b] = [await page.locator('#frame').boundingBox(), await button(page).boundingBox()]; expect(Math.round(f!.y + f!.height - b!.y - b!.height)).toBe(16);
  expect(await go(page, 200, '#out')).toBe(false); expect(await go(page, 200)).toBe(false); expect(await go(page, 200, '#in')).toBe(true);
});
test('what scrolls beside a button of the page does not count', async ({ page }) => {
  await open(page, `${PART}<div id="out" style="height: 200px; overflow: auto">${ROWS}</div>${ROWS}`, { css: CSS }); expect(await go(page, 200, '#out')).toBe(false); expect(await go(page, 200)).toBe(true);
});
test('the app draws the state itself: the library writes nothing', async ({ page }) => {
  await open(page, HTML.replace('data-shrinks', 'data-shrinks data-controlled'), { css: CSS }); expect(await go(page, 400)).toBe(false);
  await open(page, HTML, { css: CSS }); await part(page).evaluate(e => e.setAttribute('data-controlled', '')); expect(await go(page, 400), 'from later on too').toBe(false);
});
test('what has the focus by key is not under it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await open(page, HTML, { css: CSS }); await page.locator('main a').first().focus();
  for (let i = 0; i < 59; i++) { await page.keyboard.press('Tab'); /* WebKit scrolls a moment after the focus came */ await drawn(page); const over = await page.evaluate(() => { const a = document.activeElement!.getBoundingClientRect(), b = document.querySelector('[data-part="floating-button"]')!.getBoundingClientRect(); return a.right > b.left && a.bottom > b.top && a.top < b.bottom; }); expect(over, `row ${i + 1}`).toBe(false); }
});
test('with no menu it is a button, and the click is of the app', async ({ page }) => {
  await open(page, '<div data-part="floating-button" data-el="floating-button"><button type="button" data-el="button" aria-label="New order"></button></div>', { css: CSS, app: "window.clicks = 0; root.querySelector('button').addEventListener('click', () => window.clicks++);" });
  await page.getByRole('button', { name: 'New order' }).focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Space'); expect(await page.evaluate(() => (window as any).clicks)).toBe(2); expect(await told(page)).toEqual([]);
});
test('axe finds nothing: closed, open and small', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const look = async (state: string) => expect((await new AxeBuilder({ page }).include('[data-part="floating-button"]').analyze()).violations.map(v => v.id), state).toEqual([]);
  await look('closed'); await button(page).click(); await look('open'); await page.keyboard.press('Escape'); await go(page, 300); await look('small');
});
