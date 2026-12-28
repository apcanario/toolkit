// A table in levels on the bare markup: rows that open, the arrows through rows and cells, rows that come later.
// The keys are those of www.w3.org/WAI/ARIA/apg/patterns/treegrid/, with the focus on the rows first.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawnAfter } from './drawn';

const row = (value: string, level: number, more = '', last = '9') => `<tr data-el="row" data-value="${value}" id="r-${value}" aria-level="${level}" ${more}><th scope="row" data-el="name" id="${value}-0">${value} <span data-el="waits" hidden>On its way</span><span data-el="fault" hidden>It did not come</span></th><td data-number id="${value}-1">1</td><td data-number id="${value}-2">${last}</td></tr>`;
const ROWS = row('kitchen', 1, 'aria-expanded="true"') + row('flour', 2) + row('rye', 3) + row('spelt', 3) + row('butter', 2, '', '<button type="button" id="see">See</button>') + row('vans', 1, 'aria-expanded="false"') + row('rent', 1);
const table = (rows = ROWS, more = '') => `<button type="button" id="before">Before</button><div data-part="table-in-levels" data-el="table-in-levels" id="part" ${more}><div data-el="box"><table data-el="grid"><caption>Costs</caption><thead><tr><th scope="col">For what</th><th scope="col">Planned</th><th scope="col">Spent</th></tr></thead><tbody>${rows}</tbody></table></div><p data-el="said" role="status" data-done="The rows are there"></p></div><button type="button" id="after">After</button>`;
const CSS = 'th, td { height: 44px; box-sizing: border-box; padding-block: 0; background: #fff }';
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.id.replace(/^r-/, '') : ''; });
const seen = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('tbody tr')].filter((e: any) => e.getClientRects().length).map((e: any) => e.dataset.value).join(' '));
const stops = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('#part [tabindex="0"]')].map((e: any) => e.id.replace(/^r-/, '')).join(' '));
const keys = async (page: Page, ...all: [string, string][]) => { for (const [i, [key, want]] of all.entries()) { await page.keyboard.press(key); expect(await at(page), `${i + 1}: ${key}`).toBe(want); } };
const START = 'kitchen flour butter vans rent';

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root' : 'in the document'}: the rows by key: up and down, Right opens, Left closes and goes to the row above, Home and End`, async ({ page }) => {
  await open(page, table(), { shadow, css: CSS }); expect(await seen(page)).toBe(START);
  await page.locator('#before').focus(); await keys(page, ['Tab', 'kitchen'], ['ArrowUp', 'kitchen'], ['ArrowDown', 'flour'], ['ArrowRight', 'flour']); expect(await seen(page)).toBe('kitchen flour rye spelt butter vans rent');
  await keys(page, ['ArrowDown', 'rye'], ['ArrowDown', 'spelt'], ['ArrowLeft', 'flour'], ['ArrowLeft', 'flour']); expect(await seen(page)).toBe(START);
  await keys(page, ['ArrowLeft', 'kitchen'], ['End', 'rent'], ['ArrowDown', 'rent'], ['ArrowLeft', 'rent'], ['Home', 'kitchen'], ['PageDown', 'rent'], ['PageUp', 'kitchen']);
  expect(await told(page)).toEqual([{ of: 'part', value: 'flour', open: true }, { of: 'part', value: 'flour', open: false }]);
});
test('the cells by key: Right goes in, up and down keep the column, Left from the first cell is the row again, Ctrl with Home and End', async ({ page }) => {
  await open(page, table(), { css: CSS }); await page.locator('#before').focus();
  await keys(page, ['Tab', 'kitchen'], ['ArrowRight', 'kitchen-0'], ['ArrowRight', 'kitchen-1'], ['ArrowDown', 'flour-1'], ['ArrowRight', 'flour-2'], ['ArrowRight', 'flour-2'], ['ArrowDown', 'see'], ['ArrowDown', 'vans-2'], ['ArrowUp', 'see'], ['ArrowLeft', 'butter-1']);
  await keys(page, ['Control+End', 'rent-1'], ['Control+Home', 'kitchen-1'], ['Home', 'kitchen-0'], ['End', 'kitchen-2'], ['Home', 'kitchen-0'], ['Enter', 'kitchen-0']); expect(await seen(page)).toBe('kitchen vans rent');
  await keys(page, ['Space', 'kitchen-0'], ['ArrowLeft', 'kitchen']); expect(await seen(page)).toBe(START);
  expect(await page.evaluate(() => document.querySelectorAll('td[tabindex], th[tabindex]').length), 'a cell that lost the focus is no stop').toBe(0);
});
test('from right to left the arrows to the side change places', async ({ page }) => {
  await open(page, table(), { dir: 'rtl', css: CSS }); await page.locator('#before').focus();
  await keys(page, ['Tab', 'kitchen'], ['ArrowDown', 'flour'], ['ArrowLeft', 'flour']); expect(await seen(page)).toContain('rye'); await keys(page, ['ArrowLeft', 'flour-0'], ['ArrowLeft', 'flour-1'], ['ArrowRight', 'flour-0'], ['ArrowRight', 'flour'], ['ArrowRight', 'flour'], ['ArrowRight', 'kitchen']);
});
test('one stop: Tab comes in where one was, goes on to the button in that row, and then out', async ({ page }) => {
  await open(page, table(), { css: CSS }); expect(await stops(page)).toBe('kitchen'); await page.locator('#before').focus();
  await keys(page, ['Tab', 'kitchen'], ['Tab', 'after'], ['Shift+Tab', 'kitchen'], ['ArrowDown', 'flour'], ['ArrowDown', 'butter'], ['Tab', 'see'], ['Tab', 'after'], ['Shift+Tab', 'see'], ['Shift+Tab', 'butter'], ['Shift+Tab', 'before'], ['Tab', 'butter'], ['ArrowRight', 'butter-0'], ['Tab', 'see'], ['Tab', 'after']);
  expect(await stops(page)).toBe('butter see');
});
test('Enter and Space open a row, a held key does it one time, and they leave a row with nothing in it and a button alone', async ({ page }) => {
  await open(page, table(), { css: CSS, app: `window.clicks = 0; root.getElementById('see').addEventListener('click', () => window.clicks++);` }); await page.locator('#before').focus();
  await keys(page, ['Tab', 'kitchen'], ['ArrowDown', 'flour'], ['Enter', 'flour']); expect(await seen(page)).toContain('rye'); await keys(page, ['Space', 'flour']); expect(await seen(page)).toBe(START);
  await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect(await seen(page), 'held').toContain('rye'); await told(page);
  await keys(page, ['End', 'rent'], ['Enter', 'rent'], ['ArrowUp', 'vans'], ['ArrowUp', 'butter'], ['Tab', 'see'], ['Enter', 'see']); expect(await page.evaluate(() => (window as any).clicks)).toBe(1); expect(await told(page)).toEqual([]);
  await open(page, table(ROWS.replace('id="kitchen-0">kitchen', 'id="kitchen-0"><button type="button" id="go">Go</button> kitchen')), { css: CSS }); await page.locator('#go').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Space'); expect(await told(page), 'a button in a row that opens').toEqual([]); expect(await seen(page)).toBe(START);
});
test('a press on the name opens a row, on another cell it gives the focus alone', async ({ page }) => {
  await open(page, table(), { css: CSS }); await page.locator('#flour-0').click(); expect([await seen(page), await at(page)]).toEqual(['kitchen flour rye spelt butter vans rent', 'flour']);
  await page.locator('#kitchen-1').click(); expect(await at(page)).toBe('kitchen'); await page.locator('#rent-0').click(); expect((await told(page)).length).toBe(1);
  await page.locator('#kitchen-0').click(); expect(await seen(page)).toBe('kitchen vans rent'); await page.locator('#kitchen-0').click(); expect(await seen(page), 'what was open in it is open again').toBe('kitchen flour rye spelt butter vans rent');
});
test('a row that closes round the focus has it, also from a cell and when the app closes it', async ({ page }) => {
  await open(page, table(), { css: CSS }); await page.locator('#butter-1').click(); await page.keyboard.press('ArrowRight'); expect(await at(page)).toBe('butter-0');
  await page.evaluate(() => (window as any).one('#r-kitchen').setAttribute('aria-expanded', 'false')); await drawnAfter(page, 20); expect([await at(page), await stops(page)]).toEqual(['kitchen', 'kitchen']);
  // from the row itself, and not from a cell
  await page.evaluate(() => (window as any).one('#r-kitchen').setAttribute('aria-expanded', 'true')); await drawnAfter(page, 20); await keys(page, ['ArrowDown', 'flour']); await page.evaluate(() => (window as any).one('#r-kitchen').setAttribute('aria-expanded', 'false')); await drawnAfter(page, 20); expect([await at(page), await stops(page)]).toEqual(['kitchen', 'kitchen']);
});
test('a row that goes gives the stop to the one in its place', async ({ page }) => {
  await open(page, table(), { css: CSS }); await page.locator('#vans-1').click(); await page.locator('#after').focus(); expect(await stops(page)).toBe('vans');
  await page.evaluate(() => (window as any).one('#r-vans').remove()); await drawnAfter(page, 20); expect(await stops(page)).toBe('rent');
});
test('a screen reader hears a table with levels, its name, how deep a row is and which one of how many', async ({ page }) => {
  await open(page, table(), { css: CSS }); await expect(page.getByRole('treegrid', { name: 'Costs' })).toBeVisible();
  const say = (id: string) => page.locator(`#r-${id}`).evaluate(e => ['level', 'posinset', 'setsize', 'expanded'].map(n => e.getAttribute(`aria-${n}`)).join(' '));
  expect([await say('kitchen'), await say('flour'), await say('spelt'), await say('butter'), await say('rent')]).toEqual(['1 1 3 true', '2 1 2 false', '3 2 2 ', '2 2 2 ', '1 3 3 ']);
});
test('rows that come later: the row says that they are on its way and that they are there, aloud too', async ({ page }) => {
  await open(page, table(), { css: CSS, app: `root.addEventListener('partchange', e => { const { value, open, item } = e.detail; if (value === 'vans' && open) e.detail.until = new Promise(done => { window.come = () => { item.insertAdjacentHTML('afterend', ${JSON.stringify(row('fuel', 2))}); done(); }; }); });` });
  const said = () => page.locator('[data-el="said"]').textContent();
  await page.locator('#vans-0').click(); await expect(page.locator('#r-vans')).toHaveAttribute('aria-busy', 'true'); await expect(page.locator('#r-vans [data-el="waits"]')).toBeVisible(); expect(await said()).toBe('On its way');
  await page.evaluate(() => (window as any).come()); await expect(page.locator('#r-fuel')).toBeVisible(); await expect(page.locator('#r-vans')).not.toHaveAttribute('aria-busy'); await expect(page.locator('#r-vans [data-el="waits"]')).toBeHidden(); expect(await said()).toBe('The rows are there'); expect(await at(page)).toBe('vans');
});
for (const [how, end] of [['fails', 'Promise.reject(new Error("no"))'], ['gives false', 'Promise.resolve(false)']]) test(`rows that do not come: the promise ${how}, the row is closed and says so, and the next opening asks again`, async ({ page }) => {
  await open(page, table(), { css: CSS, app: `window.asked = 0; root.addEventListener('partchange', e => { if (e.detail.value === 'vans' && e.detail.open && ++window.asked) e.detail.until = window.asked === 1 ? ${end} : new Promise(() => {}); });` });
  await page.locator('#vans-0').click(); await expect(page.locator('#r-vans [data-el="fault"]')).toBeVisible(); await expect(page.locator('#r-vans')).toHaveAttribute('aria-expanded', 'false'); expect(await page.locator('[data-el="said"]').textContent()).toBe('It did not come');
  await page.locator('#vans-0').click(); await expect(page.locator('#r-vans [data-el="fault"]')).toBeHidden(); await expect(page.locator('#r-vans [data-el="waits"]')).toBeVisible(); expect(await page.evaluate(() => (window as any).asked)).toBe(2);
});
const LATE = `window.asked = []; root.addEventListener('partchange', e => { const { value, open, late } = e.detail; if (value !== 'vans' || !open) return; window.asked.push(!!late); if (!late) e.detail.until = new Promise(done => { window.come = done; }); });`;
test('closed and opened again while its rows are on their way: the app hears that it asked already, and a closed row says no good end', async ({ page }) => {
  await open(page, table(), { css: CSS, app: LATE }); for (let i = 0; i < 3; i++) await page.locator('#vans-0').click(); expect(await page.evaluate(() => (window as any).asked)).toEqual([false, true]);
  await page.locator('#vans-0').click(); await page.evaluate(() => (window as any).come()); await expect(page.locator('#r-vans')).not.toHaveAttribute('aria-busy'); expect(await page.locator('[data-el="said"]').textContent()).toBe('On its way');
});
test('the app draws the part again and gives a promise: the new row is on its way, and says that nothing came', async ({ page }) => {
  await open(page, table(), { css: CSS, app: `const html = root.getElementById('part').outerHTML; root.addEventListener('partchange', e => { e.detail.until = new Promise((_, no) => { window.fail = no; }); e.target.outerHTML = html.replace('id="r-vans" aria-level="1" aria-expanded="false"', 'id="r-vans" aria-level="1" aria-expanded="true"'); }, { once: true });` });
  await page.locator('#vans-0').click(); await expect(page.locator('#r-vans')).toHaveAttribute('aria-busy', 'true'); await page.evaluate(() => (window as any).fail()); await expect(page.locator('#r-vans [data-el="fault"]')).toBeVisible();
});
test('a branch that goes on in the next tbody is one branch', async ({ page }) => {
  await open(page, table(ROWS.replace('<tr data-el="row" data-value="flour"', '</tbody><tbody><tr data-el="row" data-value="flour"')), { css: CSS }); await page.locator('#flour-1').click(); await keys(page, ['ArrowLeft', 'kitchen'], ['ArrowDown', 'flour']);
  await page.evaluate(() => (window as any).one('#r-kitchen').setAttribute('aria-expanded', 'false')); await drawnAfter(page, 20); expect([await at(page), await stops(page)]).toEqual(['kitchen', 'kitchen']);
});
test('a field in the first cell does its own work, and the row stays as it is', async ({ page }) => {
  await open(page, table(ROWS.replace('data-el="name" id="kitchen-0">kitchen', 'data-el="name" id="kitchen-0"><label><input type="checkbox" id="tick"> kitchen</label>')), { css: CSS });
  await page.locator('#tick').click(); await expect(page.locator('#tick')).toBeChecked(); expect(await told(page)).toEqual([]); expect(await seen(page)).toBe(START);
});
test('the app says no, and nothing opens; with data-controlled the library writes nothing', async ({ page }) => {
  await open(page, table(), { css: CSS }); await page.evaluate(() => { (window as any).no = () => true; }); await page.locator('#flour-0').click(); expect(await seen(page)).toBe(START);
  await open(page, table(ROWS.replace('id="r-flour"', 'id="r-flour" aria-expanded="false"'), 'data-controlled'), { css: CSS }); const was = await page.locator('#part').innerHTML(); await page.locator('#flour-0').click(); await page.locator('#r-flour').evaluate(e => { (e as any).tabIndex = -1; (e as any).focus(); }); await page.keyboard.press('ArrowRight');
  expect(await told(page)).toEqual([{ of: 'part', value: 'flour', open: true }, { of: 'part', value: 'flour', open: true }]); expect((await page.locator('#part').innerHTML()).replace(' tabindex="-1"', '')).toBe(was);
});
test('the app draws the part again in its listener: the new row has the focus', async ({ page }) => {
  await open(page, table(), { css: CSS, app: `const html = root.getElementById('part').outerHTML; root.addEventListener('partchange', e => { e.target.outerHTML = html.replace('id="r-flour" aria-level="2"', 'id="r-flour" aria-level="2" aria-expanded="true"'); }, { once: true });` });
  await page.locator('#before').focus(); await keys(page, ['Tab', 'kitchen'], ['ArrowDown', 'flour'], ['ArrowRight', 'flour'], ['ArrowDown', 'rye']);
});
test('what has the focus never lies under the head or the names', async ({ page }) => {
  const many = Array.from({ length: 30 }, (_, i) => row(`n${i}`, 1)).join('');
  for (const dir of ['', 'rtl']) {
    await open(page, table(many), { dir, css: `${CSS} [data-el="box"] { width: 260px; height: 200px } td { min-width: 140px }` }); await page.locator('#before').focus();
    const clear = () => page.evaluate(() => { const e = document.activeElement!, r = e.getBoundingClientRect(), row = e.closest('tr')!, b = document.querySelector('[data-el="box"]')!.getBoundingClientRect(), head = document.querySelector('thead')!.getBoundingClientRect(), th = row.cells[0].getBoundingClientRect(), side = e.matches('tr, :first-child') || (getComputedStyle(row).direction === 'rtl' ? r.right <= th.left + 1 : r.left >= th.right - 1); return [r.top >= b.top + head.height - 1, r.bottom <= b.bottom + 1, side]; });
    const [ahead, back] = dir ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    await page.keyboard.press('Tab'); for (const key of ['End', 'PageUp', 'ArrowUp', 'ArrowUp', ahead, ahead, ahead, back, 'ArrowUp', 'ArrowUp', 'Control+Home']) { await page.keyboard.press(key); expect(await clear(), `${dir} ${key}`).toEqual([true, true, true]); }
  }
});
test('from right to left a minus stands before its number, as it is written', async ({ page }) => {
  await open(page, table(row('vans', 1, '', '−380')), { dir: 'rtl', css: CSS });
  const [minus, digit] = await page.locator('#vans-2').evaluate(e => [0, 1].map(i => { const r = document.createRange(); r.setStart(e.firstChild!, i); r.setEnd(e.firstChild!, i + 1); return r.getBoundingClientRect().left; })); expect(minus).toBeLessThan(digit);
});
test('with no script all rows are there', async ({ page }) => { await open(page, bare('table-in-levels'), { css: CSS, script: false }); await expect(page.locator('tbody tr')).toHaveCount(9); await expect(page.locator('tbody tr:visible')).toHaveCount(9); });
test('axe finds nothing: at rest, all open, on its way, and in a cell', async ({ page }) => {
  await open(page, bare('table-in-levels'), { css: CSS, app: `root.addEventListener('partchange', e => { e.detail.until = new Promise(() => {}); });` });
  const axe = async () => (await new AxeBuilder({ page }).disableRules(['region', 'landmark-one-main', 'page-has-heading-one', 'color-contrast']).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  expect(await axe()).toEqual([]); await page.getByRole('row', { name: /Vans/ }).locator('th').click(); expect(await axe()).toEqual([]); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); expect(await axe()).toEqual([]);
});
