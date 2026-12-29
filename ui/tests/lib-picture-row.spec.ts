// A row of pictures on the bare markup: what is in view, the buttons, the keys, a finger, and what is said.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const PART = bare('picture-row'), CSS = 'button { width: 44px; height: 44px } [data-part="picture-row"] { --row-gap: 16px } #host { width: 358px }';
const NAMES = ['Rain cover', 'Ground sheet', 'Lamp', 'Pegs, 10', 'Stove', 'Sleeping bag', 'Mug'], PLAIN = PART.replace(/<a data-el="link"[^>]*>|<\/a>(?=<\/li>)/g, '').replace(/<a data-el="all".*?<\/a>/, '');
const at = (page: Page) => page.locator('[data-el="at"]'), said = (page: Page) => page.locator('[data-el="told"]'), before = (page: Page) => page.getByRole('button', { name: 'Pictures before' }), after = (page: Page) => page.getByRole('button', { name: 'More pictures' });
/** The names of the items that are whole in view, and none that is cut. */
const seen = (page: Page) => page.evaluate(() => { const box = (window as any).one('[data-el="list"]').getBoundingClientRect(); return [...(window as any).root.querySelectorAll('[data-el="item"]')].filter(e => { const r = e.getBoundingClientRect(), into = Math.min(r.right, box.right) - Math.max(r.left, box.left); if (into > 5 && into < r.width - 1) throw new Error('an item is cut'); return into > 5; }).map(e => e.querySelector('[data-el="name"]').textContent); });
const stands = async (page: Page, words: string, names?: string[]) => { await expect(at(page)).toHaveText(words); await page.waitForTimeout(400); await expect(at(page)).toHaveText(words); if (names) expect(await seen(page)).toEqual(names); };
const focused = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.querySelector('[data-el="name"]')?.textContent ?? (window as any).root.activeElement?.dataset?.el);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root, ' : ''}all by key: Tab goes to each link, the arrows to the next one, Home and End to the ends`, async ({ page }) => {
  await open(page, PART, { shadow, css: CSS }); await stands(page, '1 to 2 of 7', NAMES.slice(0, 2)); await page.keyboard.press('Tab'); expect(await focused(page)).toBe('all');
  for (const name of NAMES.slice(0, 4)) { await page.keyboard.press('Tab'); expect(await focused(page)).toBe(name); } await page.waitForTimeout(300); expect(await seen(page)).toContain('Pegs, 10');
  await page.keyboard.press('End'); expect(await focused(page)).toBe('Mug'); await stands(page, '6 to 7 of 7', NAMES.slice(5)); await page.keyboard.press('ArrowRight'); expect(await focused(page), 'no way round').toBe('Mug');
  await page.keyboard.press('ArrowLeft'); expect(await focused(page)).toBe('Sleeping bag'); await stands(page, '6 to 7 of 7'); await page.keyboard.press('ArrowLeft'); expect(await focused(page)).toBe('Stove'); await stands(page, '5 to 6 of 7', NAMES.slice(4, 6));
  await page.keyboard.press('Home'); expect(await focused(page)).toBe('Rain cover'); await stands(page, '1 to 2 of 7'); await page.keyboard.press('ArrowLeft'); expect(await focused(page)).toBe('Rain cover');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Lamp'); await stands(page, '2 to 3 of 7', NAMES.slice(1, 3)); await expect(said(page), 'the link is heard itself').toHaveText('');
  await page.keyboard.press('Control+ArrowRight'); expect(await focused(page), 'a key with Control is not ours').toBe('Lamp');
});
test('the buttons go on by as many as are in view, the focus stays, and what is in view is said one time', async ({ page }) => {
  await open(page, PART, { css: CSS }); await expect(before(page)).toHaveAttribute('aria-disabled', 'true'); await expect(after(page)).toHaveAttribute('aria-disabled', 'false');
  await page.evaluate(() => { (window as any).says = []; new MutationObserver(() => (window as any).says.push((window as any).one('[data-el="told"]').textContent)).observe((window as any).one('[data-el="told"]'), { childList: true, characterData: true, subtree: true }); });
  await after(page).focus(); await page.keyboard.press('Enter'); await stands(page, '3 to 4 of 7', NAMES.slice(2, 4)); await expect(before(page)).toHaveAttribute('aria-disabled', 'false'); await expect(after(page)).toBeFocused(); await expect(said(page)).toHaveText('3 to 4 of 7'); expect(await page.evaluate(() => (window as any).says)).toEqual(['3 to 4 of 7']);
  await page.keyboard.press('Space'); await stands(page, '5 to 6 of 7'); await page.keyboard.press('Enter'); await stands(page, '6 to 7 of 7', NAMES.slice(5)); await expect(after(page)).toHaveAttribute('aria-disabled', 'true'); await expect(after(page), 'at the end it keeps the focus').toBeFocused();
  expect((await told(page)).map(t => t.at)).toEqual([3, 5, 6]); await page.keyboard.press('Enter'); await stands(page, '6 to 7 of 7'); expect(await told(page), 'off is off').toEqual([]);
  for (const words of ['4 to 5 of 7', '2 to 3 of 7', '1 to 2 of 7']) { await before(page).click(); await stands(page, words); } await expect(before(page)).toHaveAttribute('aria-disabled', 'true');
});
test('two fast presses count as two', async ({ page }) => {
  await open(page, PART, { css: CSS }); await page.evaluate(() => { const b = (window as any).one('[data-el="after"]'); b.click(); b.click(); }); await stands(page, '5 to 6 of 7');
  await page.evaluate(() => { const b = (window as any).one('[data-el="before"]'); b.click(); setTimeout(() => b.click(), 60); }); await stands(page, '1 to 2 of 7');
});
test('it glides, and with less motion it is there at once', async ({ page }) => {
  const now = () => page.evaluate(() => { (window as any).one('[data-el="after"]').click(); return (window as any).one('[data-el="list"]').scrollLeft; });
  await open(page, PART, { css: CSS }); expect(await now()).toBeLessThan(100); await page.unrouteAll(); await page.emulateMedia({ reducedMotion: 'reduce' }); await open(page, PART, { css: CSS }); expect(await now()).toBeGreaterThan(300); await expect(said(page)).toHaveText('3 to 4 of 7');
});
test('how many stand in view goes with the width, and only whole ones do; the app can say how many', async ({ page }) => {
  for (const [width, many] of [[320, 2], [519, 2], [520, 3], [799, 3], [800, 4], [1099, 4], [1100, 5]]) { await page.setViewportSize({ width: 1300, height: 700 }); await open(page, PART, { css: `${CSS} #host { width: ${width}px }` }); await stands(page, `1 to ${many} of 7`, NAMES.slice(0, many)); expect(await page.evaluate(() => { const r = (s: string) => (window as any).one(s).getBoundingClientRect(); return Math.abs(r('[data-el="item"] img').left - r('[data-part]').left); }), 'it begins where the page does').toBeLessThan(1); await page.unrouteAll(); }
  await open(page, PART, { css: `${CSS} #host { width: 700px; --row-view: 1 }` }); await stands(page, '1 of 7', NAMES.slice(0, 1)); await after(page).click(); await stands(page, '2 of 7', NAMES.slice(1, 2));
});
test('another width while it stands: whole items, and the words are right', async ({ page }) => {
  await open(page, PART, { css: CSS }); await stands(page, '1 to 2 of 7'); await page.evaluate(() => { document.getElementById('host')!.style.width = '900px'; }); await stands(page, '1 to 4 of 7'); await page.evaluate(() => { document.getElementById('host')!.style.width = ''; }); await stands(page, '1 to 2 of 7'); await after(page).click(); await stands(page, '3 to 4 of 7'); await page.evaluate(() => { document.getElementById('host')!.style.width = '600px'; }); await stands(page, '3 to 5 of 7', NAMES.slice(2, 5));
});
test('a row that stands between two places: more than half of an item counts, a step is as long as ever, and the words come with the hand', async ({ page }) => {
  await open(page, PART, { css: `${CSS} ul[data-el="list"] { scroll-snap-type: none }` }); await stands(page, '1 to 2 of 7'); const to = (part: number) => page.evaluate(async p => { const w = window as any, list = w.one('[data-el="list"]'), items = w.root.querySelectorAll('[data-el="item"]'); list.scrollLeft = Math.round((items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left) * p); await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); return w.one('[data-el="at"]').textContent; }, part);
  expect(await to(.2)).toBe('1 to 2 of 7'); expect(await to(.8), 'before it rests').toBe('2 to 3 of 7'); expect(await to(.49), 'one is whole, and two are halves').toBe('2 of 7'); await after(page).click(); await stands(page, '4 to 5 of 7');
});
test('one at a time, and it stands between two: the larger piece counts', async ({ page }) => {
  await open(page, PART, { css: `${CSS} #host { --row-view: 1 } ul[data-el="list"] { scroll-snap-type: none }` }); await stands(page, '1 of 7'); const to = (x: number) => page.evaluate(async px => { const w = window as any, list = w.one('[data-el="list"]'); list.scrollLeft = 2 * 374 + px; await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); return [w.one('[data-el="at"]').textContent, w.one('[data-el="before"]').ariaDisabled]; }, x);
  expect(await to(184)).toEqual(['3 of 7', 'false']); expect(await to(190)).toEqual(['4 of 7', 'false']);
});
test('a card with nothing to press is no stop: the arrows, Home and End go past it', async ({ page }) => {
  let n = 0; await open(page, PART.replace(/<a data-el="link"[^>]*>(.*?)<\/a>(?=<\/li>)/gs, (all, inside) => [1, 3, 7].includes(++n) ? inside : all), { css: CSS }); await page.locator('[data-el="link"]').first().focus(); await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Pegs, 10'); await page.keyboard.press('ArrowLeft'); expect(await focused(page)).toBe('Ground sheet'); await page.keyboard.press('ArrowLeft'); expect(await focused(page)).toBe('Ground sheet');
  await page.keyboard.press('End'); expect(await focused(page)).toBe('Sleeping bag'); await page.keyboard.press('Home'); expect(await focused(page)).toBe('Ground sheet');
});
test('an item that the app hides does not count', async ({ page }) => {
  await open(page, PART, { css: CSS }); await stands(page, '1 to 2 of 7'); await page.evaluate(() => { (window as any).one('[data-el="item"]').hidden = true; }); await stands(page, '1 to 2 of 6', NAMES.slice(1, 3));
});
test('all of them fit: no buttons, no words, and they come when one more item does', async ({ page }) => {
  await open(page, PART, { css: `${CSS} #host { width: 1200px }`, app: 'for (const e of [...document.querySelectorAll("[data-el=item]")].slice(5)) e.remove();' }); await page.waitForTimeout(100); await expect(page.locator('[data-el="foot"]')).toBeHidden();
  await page.evaluate(() => { const list = (window as any).one('[data-el="list"]'); list.append(list.firstElementChild.cloneNode(true)); }); await expect(at(page)).toHaveText('1 to 5 of 6'); await expect(page.locator('[data-el="foot"]')).toBeVisible();
  await page.evaluate(() => { (window as any).one('[data-el="item"]').hidden = true; }); await expect(page.locator('[data-el="foot"]')).toBeHidden();
});
test('a finger or a wheel moves it: the words follow, and nothing is said or sent', async ({ page }) => {
  await open(page, PART, { css: CSS }); await page.locator('[data-el="list"]').hover(); await page.mouse.wheel(340, 0); await stands(page, '3 to 4 of 7', NAMES.slice(2, 4)); await expect(said(page)).toHaveText(''); expect(await told(page)).toEqual([]);
  const line = await page.locator('[data-part="picture-row"]').evaluate((e: HTMLElement) => [e.style.getPropertyValue('--row-from'), e.style.getPropertyValue('--row-part')].map(Number)); expect(line[0]).toBeCloseTo(2 / 7); expect(line[1]).toBeCloseTo(2 / 7);
});
test('from right to left', async ({ page }) => {
  await open(page, PART, { css: CSS, dir: 'rtl' }); await stands(page, '1 to 2 of 7', NAMES.slice(0, 2)); await after(page).click(); await stands(page, '3 to 4 of 7', NAMES.slice(2, 4)); await page.locator('[data-el="link"]').nth(3).focus(); await page.keyboard.press('ArrowLeft'); expect(await focused(page)).toBe('Stove'); await stands(page, '4 to 5 of 7', NAMES.slice(3, 5)); await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Pegs, 10');
});
test('pictures that nobody can press: the row itself is the stop', async ({ page }) => {
  await open(page, PLAIN, { css: CSS }); const list = page.getByRole('list', { name: 'Goes with the tent' }); await page.keyboard.press('Tab'); await expect(list).toBeFocused(); await page.keyboard.press('ArrowRight'); await stands(page, '2 to 3 of 7', NAMES.slice(1, 3)); await expect(said(page)).toHaveText('2 to 3 of 7'); await page.keyboard.press('ArrowLeft'); await stands(page, '1 to 2 of 7'); await page.keyboard.press('ArrowLeft'); await stands(page, '1 to 2 of 7');
  await page.keyboard.press('End'); await stands(page, '6 to 7 of 7'); await told(page); await page.keyboard.press('End'); expect(await told(page), 'it is there: no event').toEqual([]); await page.keyboard.press('Home'); await stands(page, '1 to 2 of 7'); await page.evaluate(() => { document.getElementById('host')!.style.width = '1300px'; (window as any).root.querySelectorAll('[data-el="item"]').forEach((e: HTMLElement, i: number) => { if (i > 3) e.remove(); }); }); await expect(page.locator('[data-el="list"]'), 'all fit: no stop').not.toHaveAttribute('tabindex', '0');
  await page.unrouteAll(); await open(page, PART, { css: CSS }); await expect(page.locator('[data-el="list"]'), 'its links are the stops').not.toHaveAttribute('tabindex', '0');
});
test('an arrow in a field of a card is for the field', async ({ page }) => {
  await open(page, PART.replace('<span data-el="more">64 €</span></a>', '</a><input id="many" value="12">'), { css: CSS }); await page.locator('#many').focus(); await page.keyboard.press('End'); await page.keyboard.press('ArrowLeft'); await page.keyboard.type('3'); await expect(page.locator('#many')).toHaveValue('132');
});
test('the app hears it before the row moves, and can keep it', async ({ page }) => {
  await open(page, PART, { css: CSS }); await after(page).click(); await stands(page, '3 to 4 of 7'); expect(await told(page)).toEqual([{ of: 'picture-row', at: 3, by: 'button' }]);
  await page.locator('[data-el="link"]').nth(3).focus(); await page.keyboard.press('ArrowRight'); await stands(page, '4 to 5 of 7'); expect(await told(page)).toEqual([{ of: 'picture-row', at: 4, by: 'focus' }]);
  await page.evaluate(() => { (window as any).no = () => true; }); await after(page).click(); await stands(page, '4 to 5 of 7'); await page.locator('[data-el="link"]').nth(4).focus(); await page.keyboard.press('ArrowRight'); expect(await focused(page), 'the focus never goes where nobody sees it').toBe('Stove'); await stands(page, '4 to 5 of 7');
});
test('show() brings an item into view, and does nothing for one that is there', async ({ page }) => {
  await open(page, PART, { css: CSS }); const show = (n: number) => page.evaluate(i => { const w = window as any; w.lib['picture-row'].show(w.one('[data-part]'), w.root.querySelectorAll('[data-el="item"]')[i]); }, n);
  await show(4); await stands(page, '4 to 5 of 7'); expect((await told(page)).map(t => t.by)).toEqual(['app']); await show(3); await stands(page, '4 to 5 of 7'); expect(await told(page)).toEqual([]); await expect(said(page)).toHaveText('');
});
test('the app draws the row again in its listener: the new one moves, and it keeps the focus', async ({ page }) => {
  await open(page, PART.replace('data-el="picture-row"', 'data-el="picture-row" id="row"'), { css: CSS, app: 'root.addEventListener("partchange", () => { const e = one("#row"), left = e.querySelector("ul").scrollLeft, now = e.cloneNode(true); e.replaceWith(now); now.querySelector("ul").scrollLeft = left; });' });
  await after(page).click(); await stands(page, '3 to 4 of 7', NAMES.slice(2, 4)); await expect(after(page)).toBeFocused(); await page.locator('[data-el="link"]').nth(3).focus(); await page.keyboard.press('ArrowRight'); expect(await focused(page)).toBe('Stove'); await stands(page, '4 to 5 of 7');
});
test('with data-controlled the app does it: the library only tells', async ({ page }) => {
  await open(page, PART.replace('data-el="picture-row"', 'data-el="picture-row" data-controlled').replace('data-el="foot" hidden', 'data-el="foot"'), { css: CSS }); await after(page).click(); await page.waitForTimeout(300); expect(await told(page)).toEqual([{ of: 'picture-row', at: 3, by: 'button' }]); await expect(at(page), 'the words of the markup').toHaveText('1 to 2 of 7'); expect(await seen(page)).toEqual(NAMES.slice(0, 2));
});
test('with no script the row scrolls, with the bar of the browser and no buttons', async ({ page }) => {
  await open(page, PART, { css: CSS, script: false }); await expect(page.locator('[data-el="foot"]')).toBeHidden(); const s = await page.locator('[data-el="list"]').evaluate(e => [e.scrollWidth > e.clientWidth, getComputedStyle(e).scrollbarWidth, getComputedStyle(e).overflowX]); expect(s).toEqual([true, 'auto', 'auto']);
  await page.unrouteAll(); await open(page, PART, { css: CSS }); await expect.poll(() => page.locator('[data-el="list"]').evaluate(e => getComputedStyle(e).scrollbarWidth), 'the line stands in for it').toBe('none');
});
test('on paper all items are there', async ({ page }) => {
  await open(page, PART.replace('data-el="picture-row"', 'data-el="picture-row" data-controlled').replace('data-el="foot" hidden', 'data-el="foot"'), { css: CSS }); await expect(page.locator('[data-el="foot"]')).toBeVisible(); await page.emulateMedia({ media: 'print' }); await expect(page.locator('[data-el="foot"]')).toBeHidden(); const [list, last] = [await page.locator('[data-el="list"]').boundingBox(), await page.locator('[data-el="item"]').last().boundingBox()]; expect(last!.x + last!.width).toBeLessThanOrEqual(list!.x + list!.width); expect(last!.y).toBeGreaterThan(list!.y + 100);
});
test('what a screen reader hears, and axe finds nothing', async ({ page }) => {
  for (const html of [PART, PLAIN]) {
    await open(page, `<main>${html}</main>`, { css: CSS }); await stands(page, '1 to 2 of 7'); const group = page.getByRole('group', { name: 'Goes with the tent' }); await expect(group.getByRole('listitem'), 'also those that are not in view').toHaveCount(7); await expect(said(page)).toHaveAttribute('role', 'status');
    expect((await new AxeBuilder({ page }).disableRules(['region', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => v.id)).toEqual([]); await page.unrouteAll();
  }
});
