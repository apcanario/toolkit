// Stars on the bare markup: they are given by key and by press, taken back, and go with the form; and a score is full to a part of a star.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const HTML = `<form id="form"><input id="before" aria-label="Before">${bare('stars')}<button type="reset" id="reset">Reset</button></form>`, CSS = '[data-el="item"] { width: 44px; height: 44px }';
const says = (page: Page) => page.locator('[data-el="says"]'), clear = (page: Page) => page.locator('[data-el="clear"]'), star = (page: Page, n: number) => page.locator(`[name="rye"][value="${n}"]`);
const value = (page: Page) => page.evaluate(() => new FormData((window as any).one('form')).get('rye'));
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e?.id || e?.value || e?.dataset.el; });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`by key, ${shadow ? 'in a shadow root' : 'in the document'}: one stop at the chosen star, the arrows give more and less, and the words follow`, async ({ page }) => {
  await open(page, HTML, { shadow, css: CSS }); await page.locator('#before').focus(); await page.keyboard.press('Tab'); expect(await at(page)).toBe('4');
  await page.keyboard.press('ArrowRight'); await expect(says(page)).toHaveText('5 stars: very good'); expect(await value(page)).toBe('5'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await expect(says(page)).toHaveText('3 stars: fair'); expect(await value(page)).toBe('3');
  await page.keyboard.press('Tab'); expect(await at(page)).toBe('clear');
});
test('taken back by key: no star, the words say so, the button goes, the focus is on the first star, and the form hears it', async ({ page }) => {
  await open(page, HTML, { css: CSS, app: "window.heard = []; for (const type of ['input', 'change']) root.querySelector('form').addEventListener(type, e => heard.push(`${type} ${new FormData(root.querySelector('form')).get('rye')}`));" });
  await clear(page).focus(); await page.keyboard.press('Enter'); await expect(says(page)).toHaveText('No stars yet'); await expect(clear(page)).toBeHidden(); expect(await at(page)).toBe('1'); expect(await value(page)).toBe(null); expect(await page.evaluate(() => (window as any).heard)).toEqual(['input null', 'change null']); expect(await told(page)).toEqual([{ of: 'stars', value: '' }]);
  await page.keyboard.press('Space'); await expect(says(page)).toHaveText('1 star: poor'); await expect(clear(page)).toBeVisible();
});
test('by press: each star has all of its place, with nothing between two; a second press on it takes nothing back', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const items = page.locator('[data-el="item"]'), boxes = await items.evaluateAll(all => all.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top]; }));
  for (let i = 1; i < 5; i++) { expect(boxes[i][0]).toBe(boxes[i - 1][1]); expect(boxes[i][2]).toBe(boxes[0][2]); }
  await page.mouse.click(boxes[1][1] - 1, boxes[1][2] + 2); await expect(star(page, 2)).toBeChecked(); await expect(says(page)).toHaveText('2 stars: weak'); await page.mouse.click(boxes[1][0] + 2, boxes[1][2] + 40); await expect(star(page, 2)).toBeChecked(); await clear(page).click(); await expect(star(page, 2)).not.toBeChecked();
});
test('the app says no, or draws it: the stars stay', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await page.evaluate(() => { (window as any).no = () => true; }); await clear(page).click(); await expect(star(page, 4)).toBeChecked(); await expect(clear(page)).toBeVisible();
  await page.unrouteAll(); await open(page, HTML.replace('<fieldset data-part="stars"', '<fieldset data-controlled data-part="stars"'), { css: CSS }); await clear(page).click(); await expect(star(page, 4)).toBeChecked(); expect(await told(page)).toEqual([{ of: 'stars', value: '' }]); await star(page, 2).check(); await expect(says(page)).toHaveText('4 stars: good');
});
test('a reset brings the first ones back, also outside the form; a set that is off has no way back', async ({ page }) => {
  await open(page, HTML, { css: CSS }); await star(page, 1).check(); await page.locator('#reset').click(); await expect(says(page)).toHaveText('4 stars: good');
  await page.unrouteAll(); await open(page, `<form id="form"><button type="reset" id="reset">Reset</button></form>${bare('stars').replaceAll('name="rye"', 'name="rye" form="form"')}`, { css: CSS }); await star(page, 1).check(); await page.locator('#reset').click(); await expect(says(page)).toHaveText('4 stars: good');
  await page.locator('fieldset').evaluate(e => { (e as HTMLFieldSetElement).disabled = true; }); await expect(clear(page)).toBeHidden();
});
test('a score: the full stars and a part of the next one, never more than five, and it follows the app', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const score = page.locator('[data-kind="shown"]').first(), full = () => score.evaluate(e => [(e as HTMLElement).style.getPropertyValue('--whole'), (e as HTMLElement).style.getPropertyValue('--piece')].join());
  expect(await full()).toBe('4,0.3'); for (const [n, want] of [['3.5', '3,0.5'], ['5', '5,0'], ['7', '5,0'], ['', '0,0'], ['-1', '0,0'], ['x', '0,0']]) { await score.evaluate((e, v) => e.setAttribute('data-at', v), n); await expect.poll(full, n).toBe(want); }
  await expect(score.locator('input')).toHaveCount(0); await expect(page.locator('[data-small]')).toHaveText('4.3 of 5 stars');
});
test('what a screen reader hears, and axe finds nothing: with stars, and with none', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  await expect(page.getByRole('group', { name: 'How was the rye bread?' }).getByRole('radio')).toHaveCount(5); await expect(page.getByRole('radio', { name: '4 stars: good' })).toBeChecked(); await expect(says(page), 'the radio says it, and the line does not say it again').toHaveAttribute('aria-live', 'off'); expect(await axe()).toEqual([]); await clear(page).click(); expect(await axe()).toEqual([]);
});
test('a fieldset round it that is off as the page comes, and goes on: the way back is there', async ({ page }) => {
  await open(page, `<form id="form"><fieldset id="all" disabled>${bare('stars')}</fieldset></form>`, { css: CSS }); await expect(clear(page)).toBeHidden(); await page.locator('#all').evaluate(e => { (e as HTMLFieldSetElement).disabled = false; }); await expect(clear(page)).toBeVisible();
});
test('Enter that is held on the way back sends no form', async ({ page }) => {
  await open(page, HTML.replace('</form>', '<button>Send</button></form>'), { css: CSS, app: "window.sent = 0; root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); window.sent++; });" }); const sent = () => page.evaluate(() => (window as any).sent);
  await clear(page).focus(); for (let i = 0; i < 3; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect(await at(page)).toBe('1'); expect(await sent()).toBe(0); await page.keyboard.press('Enter'); expect(await sent(), 'a new press does').toBe(1);
});
test('from right to left the first star is at the right, and ArrowLeft gives one more', async ({ page }) => {
  await open(page, HTML, { css: CSS, dir: 'rtl' }); await star(page, 4).focus(); await page.keyboard.press('ArrowLeft'); await expect(says(page)).toHaveText('5 stars: very good'); await page.keyboard.press('ArrowRight'); await expect(says(page)).toHaveText('4 stars: good'); await page.keyboard.press('ArrowDown'); await expect(says(page)).toHaveText('5 stars: very good');
});
