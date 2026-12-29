// Skip link on the bare markup and on a page with a side menu and a bar that sticks: the first Tab shows it, by key, by mouse and by finger it brings the focus past the navigation.
// Read: G1 of WCAG 2.2 (www.w3.org/WAI/WCAG22/Techniques/general/G1).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press } from './desk-page';

const link = (page: Page) => page.locator('[data-part="skip-link"]');
/** Does a person see it? Its box is there always, so the pixels of its place are asked: is it in front, and not see-through. */
const seen = (page: Page) => link(page).evaluate(el => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.opacity === '1' && s.clipPath === 'none' && r.top >= 0 && r.left >= 0 && (el.getRootNode() as Document).elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el; });
const has = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.id ?? '');
/** The markup of the component in a page: with a navigation that it jumps past, and content. */
const PLAIN = bare('skip-link').replace('<div data-el="content"', '<nav data-el="nav" aria-label="Pages"><a href="#today">Today</a> <a href="#people">People</a></nav>\n<div data-el="content"').replace('The content of the page', 'Orders');
const LONG = '<style>nav[data-el="nav"] { height: 900px } #orders { height: 3000px }</style>';
/** A page as one has it: the link, a bar that sticks, the menu at the side, the content. The top-bar keeps no link of its own here. */
const whole = () => `<style>html { scroll-padding-top: 60px } .page { display: flex } #orders { height: 3000px } button, a { min-height: 44px }</style><a data-part="skip-link" data-el="skip-link" href="#orders">To the content</a>${bare('top-bar').replace(/<a data-el="skip".*?<\/a>\n/, '')}<div class="page">${bare('side-nav')}<main id="orders"><h1>Orders</h1><a href="#114">Order 114</a></main></div>`;

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1024, height: 600 } });

for (const shadow of [false, true]) test(`by key: the first Tab shows it, Enter brings the focus and the page to the content${shadow ? ', in a shadow root' : ''}`, async ({ page }) => {
  await open(page, PLAIN.replace('Orders</div>', '<a href="#114">Order 114</a></div>') + LONG, { shadow });
  expect(await seen(page), 'before').toBe(false); await expect(link(page), 'and not only behind something').toHaveCSS('opacity', '0');
  await press(page, 'Tab', 'To the content'); expect(await seen(page)).toBe(true);
  await page.keyboard.press('Enter'); expect(await has(page)).toBe('orders'); expect(await seen(page), 'after').toBe(false);
  const top = await page.locator('#orders').evaluate(el => el.getBoundingClientRect().top); expect(Math.abs(top), 'the content is at the start of the window').toBeLessThan(1);
  await press(page, 'Tab', 'Order 114');
});
test('it takes no room, and who goes on with Tab comes to the navigation', async ({ page }) => {
  await open(page, PLAIN);
  const place = () => page.locator('nav').boundingBox(), before = await place(); expect(before!.y, 'the navigation begins where the page does').toBe(0);
  await press(page, 'Tab', 'To the content'); expect(await place()).toEqual(before);
  await press(page, 'Tab', 'Today'); expect(await seen(page)).toBe(false);
});
test('with a side-nav and a bar that sticks: over both, past both, and the head of the content is not under the bar', async ({ page }) => {
  await open(page, whole());
  await press(page, 'Tab', 'To the content'); expect(await seen(page), 'over the bar').toBe(true);
  await page.evaluate(() => scrollTo(0, 900)); expect(await seen(page), 'also where the page is far down').toBe(true);
  await page.keyboard.press('Enter'); expect(await has(page)).toBe('orders');
  const [bar, head] = await page.evaluate(() => [document.querySelector('[data-part="top-bar"]')!.getBoundingClientRect().bottom, document.querySelector('h1')!.getBoundingClientRect().top]); expect(head, 'under the bar').toBeGreaterThanOrEqual(bar!);
  await press(page, 'Tab', 'Order 114');
});
test('from right to left it stands at the right', async ({ page }) => {
  await open(page, PLAIN, { dir: 'rtl' }); await page.keyboard.press('Tab');
  const b = (await link(page).boundingBox())!; expect(Math.round(b.x + b.width)).toBe(1024);
});
test('by mouse, while it is seen; a press with a key held is of the browser, and an app that takes the press keeps it', async ({ page }) => {
  await open(page, PLAIN + LONG); await page.keyboard.press('Tab');
  await link(page).click(); expect(await has(page)).toBe('orders');
  await page.evaluate(() => { scrollTo(0, 0); (window as any).one('[data-part="skip-link"]').focus(); document.addEventListener('click', e => { (window as any).browser = !e.defaultPrevented; e.preventDefault(); }); });
  await link(page).click({ modifiers: ['Control'] }); expect(await page.evaluate(() => (window as any).browser), 'the library leaves it').toBe(true); expect(await at(page)).toBe('To the content');
  await page.evaluate(() => (window as any).one('[data-part="skip-link"]').addEventListener('click', (e: Event) => e.preventDefault())); await link(page).click(); expect(await at(page)).toBe('To the content');
});
test('it lies over nothing while it is away: a press there goes to what a person sees', async ({ page }) => {
  await open(page, `${PLAIN}<style>nav { position: fixed; top: 0; left: 0 }</style>`);
  expect(await page.evaluate(() => { const r = document.querySelector('[data-part="skip-link"]')!.getBoundingClientRect(); return document.elementFromPoint(r.x + 4, r.y + 4)!.textContent; })).toContain('Today');
});
test('with no script it is a link of the browser, and an id that is not there does nothing', async ({ page }) => {
  await open(page, PLAIN + LONG, { script: false }); await page.keyboard.press('Tab'); expect(await seen(page)).toBe(true);
  await page.keyboard.press('Enter'); await expect(page).toHaveURL(/#orders$/);
  await open(page, PLAIN.replace('#orders', '#gone')); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); expect(await at(page)).toBe('To the content');
});
test('a link to another page is left to the browser, one to this page in full is not; an id with a sign in it', async ({ page }) => {
  const go = async (href: string, id: string) => { await open(page, PLAIN.replace('#orders', href).replace('id="orders"', `id="${id}"`)); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); };
  for (const [href, id] of [['/page.html#orders', 'orders'], ['#caf%C3%A9', 'café'], ['#50%', '50%'], ['#a%20b', 'a%20b']]) { await go(href!, id!); expect(await has(page), href).toBe(id); }
  const asked = page.waitForRequest('**/other.html', { timeout: 5000 }); await go('/other.html#orders', 'orders'); await asked;
});
test('a screen reader hears a link, and axe finds nothing', async ({ page }) => {
  await open(page, whole()); expect(await link(page).evaluate(el => el === document.querySelector('a, button')), 'the first of the page').toBe(true);
  await expect(page.getByRole('link', { name: 'To the content' })).toHaveCount(1);
  for (const key of ['', 'Tab']) { if (key) await page.keyboard.press(key); expect((await new AxeBuilder({ page }).include('[data-part="skip-link"]').analyze()).violations).toEqual([]); }
});
test.describe('by finger', () => {
  test.use({ hasTouch: true });
  test('a tap on it, while it has the focus', async ({ page }) => { await open(page, PLAIN + LONG); await page.keyboard.press('Tab'); await link(page).tap(); expect(await has(page)).toBe('orders'); });
});
