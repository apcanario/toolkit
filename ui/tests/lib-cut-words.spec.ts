// Words that are cut, on the bare markup: the button is there only when something is cut, and all the words can be read by hand, by key, by a link and by a search in the page.
// Read: www.w3.org/WAI/ARIA/apg/patterns/disclosure/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const LONG = 'The bakery is closed on Monday, so bring the flour on Tuesday before seven. The door at the back is open then. Ring two times, and put the bags on the wooden boards and not on the floor, for it is wet in the morning.';
const BUTTON = '<button type="button" data-el="all" id="all"><span data-el="more">Show all</span><span data-el="less" hidden>Show less</span></button>';
const cut = (words: string, { lines = 2, more = '', width = 300 } = {}) => `<div id="place" style="width: ${width}px"><div data-part="cut-words" data-el="cut-words" id="cut" data-lines="${lines}"${more}><p data-el="words" id="words">${words}</p>${BUTTON}</div></div><button type="button" id="after">After</button>`;
const CSS = '#words { font: 16px/20px Arial, sans-serif }', button = (page: Page) => page.locator('#all'), high = async (page: Page) => (await page.locator('#words').boundingBox())!.height;
const run = async (page: Page, f: string) => { await page.evaluate(f); await drawn(page); await drawn(page); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`a press shows all of it and cuts it again, ${shadow ? 'in a shadow root' : 'in the document'}`, async ({ page }) => {
  await open(page, cut(LONG), { shadow, css: CSS }); expect(await high(page)).toBe(40); await expect(button(page)).toHaveAccessibleName('Show all'); await expect(button(page)).toHaveAttribute('aria-expanded', 'false'); await expect(button(page)).toHaveAttribute('aria-controls', 'words');
  await button(page).click(); expect(await high(page)).toBeGreaterThan(60); await expect(button(page)).toHaveAccessibleName('Show less'); await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
  await button(page).click(); expect(await high(page)).toBe(40); await expect(button(page)).toHaveAccessibleName('Show all'); expect(await told(page)).toEqual([{ of: 'cut', open: true }, { of: 'cut', open: false }]);
});
test('by key: Enter and Space show all of it and cut it again, and the focus stays on the button', async ({ page }) => {
  await open(page, cut(LONG), { css: CSS }); await page.keyboard.press('Tab'); await expect(button(page)).toBeFocused();
  for (const [key, says] of [['Enter', 'Show less'], ['Space', 'Show all'], ['Enter', 'Show less']]) { await page.keyboard.press(key); await expect(button(page)).toHaveAccessibleName(says); await expect(button(page)).toBeFocused(); }
});
test('with nothing cut there is no button; it comes and goes with the width, the words and the place', async ({ page }) => {
  await open(page, cut('Short words.'), { css: CSS }); await expect(button(page)).toBeHidden(); await run(page, `one('#words').textContent = ${JSON.stringify(LONG)}`); await expect(button(page)).toBeVisible();
  await run(page, "one('#place').style.width = '4000px'"); await expect(button(page)).toBeHidden(); await run(page, "one('#place').style.width = '300px'"); await expect(button(page)).toBeVisible();
  await run(page, "one('#words').textContent = 'Short.'"); await expect(button(page)).toBeHidden();
});
test('where the place comes later, it is measured when it is there, and not before', async ({ page }) => {
  await open(page, `<div id="far" hidden>${cut(LONG)}</div>`, { css: CSS }); expect(await button(page).evaluate(e => (e as HTMLElement).hidden), 'nobody knows yet').toBe(false); await run(page, "one('#far').hidden = false"); await expect(button(page)).toBeVisible();
  await run(page, "one('#far').hidden = true; one('#words').textContent = 'Short.'"); await run(page, "one('#far').hidden = false"); await expect(button(page)).toBeHidden();
});
test('a button that is open goes when all of it has room, and is back when it has not', async ({ page }) => {
  await open(page, cut(LONG, { more: ' data-open' }), { css: CSS }); await expect(button(page)).toBeVisible(); await run(page, "one('#place').style.width = '4000px'"); await expect(button(page)).toBeHidden(); await run(page, "one('#place').style.width = '300px'"); await expect(button(page)).toHaveAccessibleName('Show less');
});
test('one line: the button does not make its own need, and does not come and go', async ({ page }) => {
  await open(page, cut('Words that nearly fill the line of it', { lines: 1, width: 900, more: ' class="gap"' }), { css: `${CSS} .gap { column-gap: 16px }` }); const full = await page.locator('#words').evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); return Math.ceil(r.getBoundingClientRect().width); }); await run(page, "one('#place').style.width = '100px'"); await expect(button(page)).toBeVisible();
  await run(page, `one('#place').style.width = '${full + 4}px'`); await expect(button(page), 'also when it was there before').toBeHidden(); await run(page, "window.flips = 0; new MutationObserver(r => { flips += r.length; }).observe(one('#all'), { attributes: true, attributeFilter: ['hidden'] }); one('#place').style.width = '" + (full - 20) + "px'"); await expect(button(page)).toBeVisible();
  for (let i = 0; i < 5; i++) await drawn(page); expect(await page.evaluate('flips')).toBe(1); expect(await high(page)).toBe(20);
});
test('cut in the middle: the end stands whole, and open one reads one name', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, bare('cut-words').replaceAll('<p ', '<p dir="auto" '), { css: 'body { width: 340px } p { font: 16px/20px Arial, sans-serif }', dir }); const name = page.locator('[data-part="cut-words"]').nth(1), end = (await name.locator('[data-el="end"]').boundingBox())!, start = (await name.locator('[data-el="start"]').boundingBox())!, all = (await name.locator('[data-el="words"]').boundingBox())!;
    expect(start.height).toBe(20); expect(await name.locator('[data-el="end"]').evaluate(e => e.scrollWidth - e.clientWidth), 'nothing of the end is cut').toBeLessThanOrEqual(0); expect(end.x).toBeGreaterThanOrEqual(start.x + start.width - 1); expect(end.x + end.width).toBeLessThanOrEqual(all.x + all.width + 1); await name.getByRole('button').click(); expect(await name.locator('[data-el="words"]').evaluate(e => (e as HTMLElement).innerText)).toBe('Quotation for the kitchen of the school by the river, second version, 2026-1104.pdf');
  }
});
test('a link in what is cut takes the focus: all of it is shown', async ({ page }) => {
  await open(page, cut(`${LONG} <a href="#rules" id="rules">The rules of the house</a>`), { css: CSS }); await page.keyboard.press('Tab'); await expect(page.locator('#rules')).toBeFocused(); await expect(page.locator('#cut')).toHaveAttribute('data-open', ''); await expect(page.locator('#rules')).toBeInViewport(); expect(await told(page)).toEqual([{ of: 'cut', open: true }]); expect(await page.locator('#words').evaluate(e => e.scrollTop)).toBe(0);
});
test('a link that lies under the last line on a line of its own: a browser may say that it is in view, and all of it is shown; one that a person sees opens nothing', async ({ page }) => {
  await open(page, cut(`${LONG}<br><a href="#rules" id="rules">Rules</a>`), { css: CSS }); await page.keyboard.press('Tab'); await expect(page.locator('#rules')).toBeFocused(); await expect(page.locator('#cut')).toHaveAttribute('data-open', ''); await expect(page.locator('#rules')).toBeInViewport(); expect(await told(page)).toEqual([{ of: 'cut', open: true }]);
  await open(page, cut(`<a href="#rules" id="rules">Rules</a> ${LONG}`), { css: CSS }); await page.keyboard.press('Tab'); await expect(page.locator('#rules')).toBeFocused(); await drawnAfter(page, 60); await expect(page.locator('#cut')).not.toHaveAttribute('data-open'); expect(await told(page)).toEqual([]);
});
test('a button that has the focus stays when nothing is cut any more, until a person goes on', async ({ page }) => {
  await open(page, cut(LONG), { css: CSS }); await button(page).focus(); await run(page, "one('#place').style.width = '4000px'"); await expect(button(page)).toBeFocused(); await page.keyboard.press('Tab'); await expect(page.locator('#after')).toBeFocused(); await expect(button(page)).toBeHidden();
});
test('the app says no, or draws it itself; what it opened is open from the first', async ({ page }) => {
  await open(page, cut(LONG), { css: CSS }); await run(page, 'window.no = () => true'); await button(page).click(); expect(await high(page)).toBe(40); await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
  await open(page, cut(LONG, { more: ' data-controlled' }), { css: CSS }); await button(page).click(); expect(await told(page)).toEqual([{ of: 'cut', open: true }]); await expect(button(page)).not.toHaveAttribute('aria-expanded'); expect(await high(page)).toBe(40);
  await open(page, cut(LONG, { more: ' data-open' }), { css: CSS }); expect(await high(page)).toBeGreaterThan(60); await expect(button(page)).toHaveAccessibleName('Show less');
});
test('cut again far down, the button is in view', async ({ page }) => {
  await open(page, `<div style="height: 500px"></div>${cut(Array(60).fill(LONG).join(' '))}<div style="height: 3000px"></div>`, { css: `${CSS} html { overflow-anchor: none }` }); await button(page).click(); await button(page).scrollIntoViewIfNeeded(); expect(await page.evaluate('scrollY')).toBeGreaterThan(1500); await button(page).press('Enter'); await expect(button(page)).toBeInViewport();
});
test('all the words are heard while they are cut, and on paper all of them stand with no button', async ({ page }) => {
  // the app draws it: on paper no script has the time to
  await open(page, cut(LONG, { more: ' data-controlled' }), { css: CSS }); await expect(page.getByRole('paragraph')).toHaveText(LONG); await page.emulateMedia({ media: 'print' }); expect(await high(page)).toBeGreaterThan(60); await expect(button(page)).toBeHidden();
});
test('one in another, and a person in the words: each has its own button and its own words', async ({ page }) => {
  const inner = cut('Short.').replaceAll('id="', 'id="in-').replace('<button type="button" id="in-after">After</button>', ''), who = '<span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters"></span></span><span data-el="text"><span data-el="name">Mill Bakery</span><span data-el="more" id="does">Customer</span></span></span>';
  await open(page, cut(`${who} ${LONG}`).replaceAll('<p data-el="words" id="words">', '<div data-el="words" id="words">').replace('</p>', `${inner}</div>`), { css: CSS });
  await page.evaluate(() => new Promise(done => setTimeout(done, 200))); // it answers: the two do not write on one button in turn
  await expect(page.locator('#in-all')).toBeHidden(); await button(page).click(); await expect(button(page)).toHaveAccessibleName('Show less'); await expect(page.locator('#does')).toBeVisible(); expect(await told(page)).toEqual([{ of: 'cut', open: true }]);
});
test('cut in the middle and open, the button goes when there is room; in a narrow place nothing lies over it', async ({ page }) => {
  const two = '<span data-el="start">Quotation for the kitchen of the school, </span><span data-el="end">2026-1104-second.pdf</span>';
  await open(page, cut(two, { lines: 1, width: 300, more: ' data-open' }), { css: CSS }); await expect(button(page)).toBeVisible(); await run(page, "one('#place').style.width = '2000px'"); await expect(button(page)).toBeHidden();
  await open(page, cut(two, { lines: 1, width: 120 }), { css: CSS }); await expect(button(page)).toBeVisible(); const end = (await page.locator('[data-el="end"]').boundingBox())!; expect(end.x + end.width).toBeLessThanOrEqual((await button(page).boundingBox())!.x + 1);
});
test('axe finds nothing: cut, open, and with nothing to cut', async ({ page }) => {
  await open(page, `<main><h1>Note</h1>${cut(LONG)}</main>`, { css: CSS }); const faults = async () => (await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  expect(await faults()).toEqual([]); await button(page).click(); expect(await faults()).toEqual([]); await run(page, "one('#words').textContent = 'Short.'"); expect(await faults()).toEqual([]);
});
