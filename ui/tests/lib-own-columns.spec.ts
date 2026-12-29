// Columns that a person makes wider, moves or takes away, on the bare markup: by key, by press and by drag, and what the app hears.
// Read: www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html (what a drag does one press does too)
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { steady } from './steady';

const PART = bare('own-columns').replace('>Trays<', '>Oven mitts and trays<').replace('data-el="own-columns">', 'data-el="own-columns" id="own">'), PAGE = `<button type="button" id="before">Before</button>${PART}<button type="button" id="after">After</button>`;
const CSS = 'th, td { height: 30px; padding: 0 8px; } table button { min-width: 0; padding: 0 } [data-part="popover"] { width: 420px }';
const line = (page: Page, column: string) => page.locator(`[data-line="${column}"]`), act = (page: Page, column: string, value: string) => line(page, column).locator(`[value="${value}"]`), tick = (page: Page, column: string) => line(page, column).locator('input'), opener = (page: Page) => page.locator('[data-el="open"]'), box = (page: Page) => page.locator('[data-el="box"]'), bar = (page: Page, column: string) => page.locator(`thead [data-column="${column}"] [data-bar]`);
/** The columns that one sees: of the head, of each row, and of the lines in the box; all of them must be the same. */
const seen = async (page: Page) => { const all = await page.evaluate(() => { const { one } = window as any, of = (row: any) => [...row.cells].filter((c: any) => c.checkVisibility() && c.dataset.column).map((c: any) => c.dataset.column).join(' '); return [...one('[data-el="grid"]').rows].filter((row: any) => !row.matches("[data-more]")).map(of); }); expect(new Set(all).size, all.join(' | ')).toBe(1); return all[0]; };
const lines = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-line]')].map((l: any) => l.dataset.line).join(' '));
const wide = (page: Page, column: string) => page.locator(`thead [data-column="${column}"]`).evaluate(e => Math.round(e.getBoundingClientRect().width));
const heard = async (page: Page) => (await told(page)).filter(e => e.of === 'own').map(({ of, ...rest }) => rest);
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.id || [e.closest('[data-line]')?.dataset.line, e.value === 'on' ? 'tick' : e.value || e.dataset.el].filter(Boolean).join(' ') : ''; });
const press = async (page: Page, ...all: [string, string][]) => { for (const [i, [key, want]] of all.entries()) { await page.keyboard.press(key); expect(await at(page), `${i + 1}: ${key}`).toBe(want); } };
/** Hold the bar of a column and pull it. */
const pull = async (page: Page, column: string, by: number, up = true) => { const r = (await bar(page, column).boundingBox())!, x = r.x + r.width / 2, y = r.y + r.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + by / 2, y); await page.mouse.move(x + by, y + 40); if (up) await page.mouse.up(); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1000, height: 600 } });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root' : 'in the document'}: all by key: Tab goes through one line, the arrows go from line to line, and a column that moves keeps the focus`, async ({ page }) => {
  await open(page, PAGE, { shadow, css: CSS }); await opener(page).focus(); await page.keyboard.press('Enter'); await expect(box(page)).toBeVisible(); expect(await seen(page)).toBe('customer what day price');
  // the names stay: their tick is off, and they do not move
  await expect(tick(page, 'customer')).toBeDisabled(); await expect(act(page, 'customer', 'later')).toHaveAttribute('aria-disabled', 'true'); await expect(act(page, 'what', 'earlier')).toHaveAttribute('aria-disabled', 'true'); await expect(act(page, 'price', 'later')).toHaveAttribute('aria-disabled', 'true'); await expect(act(page, 'day', 'earlier')).toHaveAttribute('aria-disabled', 'false');
  await press(page, ['Tab', 'customer narrower'], ['ArrowDown', 'what narrower'], ['Shift+Tab', 'what tick'], ['Shift+Tab', 'open'], ['Tab', 'what tick'], ['ArrowDown', 'day tick'], ['ArrowUp', 'what tick'], ['ArrowUp', 'what tick'], ['End', 'price tick'], ['Home', 'what tick'], ['Tab', 'what narrower'], ['Tab', 'what wider'], ['Tab', 'what earlier'], ['Tab', 'what later'], ['Enter', 'what later']);
  expect(await seen(page)).toBe('customer day what price'); expect(await lines(page)).toBe('customer day what price'); await expect(page.locator('[data-el="said"]')).toHaveText('For what is column 3 of 4');
  await press(page, ['Space', 'what later'], ['Space', 'what later']); expect(await seen(page)).toBe('customer day price what'); await expect(act(page, 'what', 'later')).toHaveAttribute('aria-disabled', 'true');
  await press(page, ['Tab', 'reset'], ['Enter', 'reset']); expect(await seen(page)).toBe('customer what day price'); await expect(page.locator('[data-el="reset"]')).toHaveAttribute('aria-disabled', 'true'); await press(page, ['Escape', 'open']); await expect(box(page)).toBeHidden();
  const all = await heard(page); expect(all.map(({ columns, ...e }) => e)).toEqual([{ column: 'what', to: 2 }, { column: 'what', to: 3 }, { reset: true }]); expect(all[0].columns).toEqual(['customer', 'day', 'what', 'price'].map(column => ({ column, hidden: false, wide: null })));
});
test('a tick takes a column away and brings it back, in each row; the name of the row stays', async ({ page }) => {
  await open(page, PAGE, { css: CSS }); await opener(page).click(); await line(page, 'day').locator('label').click(); expect(await seen(page)).toBe('customer what price'); await expect(tick(page, 'day')).not.toBeChecked(); await expect(act(page, 'day', 'wider')).toHaveAttribute('aria-disabled', 'true'); await expect(act(page, 'day', 'later')).toHaveAttribute('aria-disabled', 'false');
  await expect(page.getByRole('columnheader', { name: 'Day' })).toHaveCount(0); await act(page, 'day', 'wider').click({ force: true });
  await tick(page, 'day').press('Space'); expect(await seen(page)).toBe('customer what day price');
  expect((await heard(page)).map(({ columns, ...e }) => [e, columns.find((c: any) => c.column === 'day').hidden])).toEqual([[{ column: 'day', hidden: true }, true], [{ column: 'day', hidden: false }, false]]);
});
test('wider and narrower: 24 px for one press; a head and a number are never cut, words are, and a name takes a second line', async ({ page }) => {
  await open(page, PAGE, { css: CSS }); await opener(page).click(); const first = await wide(page, 'what');
  await act(page, 'what', 'narrower').click(); expect(await wide(page, 'what')).toBe(first - 24); await expect(page.locator('[data-el="said"]')).toHaveText(`For what is ${first - 24} px wide`); await act(page, 'what', 'wider').click(); await act(page, 'what', 'wider').click(); expect(await wide(page, 'what')).toBe(first + 24);
  const told = await heard(page); expect(told.at(-1)).toMatchObject({ column: 'what', wide: first + 24 }); expect(told.at(-1).columns[1]).toEqual({ column: 'what', hidden: false, wide: first + 24 });
  for (const column of ['price', 'what', 'customer']) { const button = act(page, column, 'narrower'); for (let i = 0; i < 40 && await button.getAttribute('aria-disabled') === 'false'; i++) await button.click(); await expect(button).toHaveAttribute('aria-disabled', 'true'); }
  const cut = await page.evaluate(() => [...(window as any).root.querySelectorAll('tr > [data-column]')].filter((c: any) => c.scrollWidth > c.clientWidth + 1).map((c: any) => `${c.localName} ${c.dataset.column}`)); expect(new Set(cut)).toEqual(new Set(['td what']));
  expect(await page.locator('tbody th').first().evaluate(e => e.getBoundingClientRect().height)).toBeGreaterThan(30); expect(await wide(page, 'price')).toBeGreaterThanOrEqual(44);
  // each width that is told is the one that one sees, but for the column that takes the room that is left
  expect(await page.evaluate(() => (window as any).lib['own-columns'].columnsOf((window as any).one('#own')).filter((c: any) => c.wide).map((c: any) => c.wide - Math.round((window as any).one(`thead [data-column="${c.column}"]`).getBoundingClientRect().width)))).toEqual([0, 0, 0]);
  await act(page, 'what', 'wider').click(); await expect(act(page, 'what', 'narrower')).toHaveAttribute('aria-disabled', 'false');
  // a head that gets shorter lets its column get narrower
  const least = await wide(page, 'what') - 24; await page.evaluate(() => { (window as any).one('thead [data-column="what"]').firstChild.data = 'F'; }); await act(page, 'what', 'narrower').click(); await act(page, 'what', 'narrower').click(); expect(await wide(page, 'what')).toBeLessThan(least);
  for (let i = 0; i < 40 && await act(page, 'day', 'wider').getAttribute('aria-disabled') === 'false'; i++) await act(page, 'day', 'wider').click(); expect(await wide(page, 'day')).toBe(640);
});
test('the app hears a width that is there, and at the end of its way nothing', async ({ page }) => {
  await open(page, PAGE, { css: CSS }); await opener(page).click(); const button = act(page, 'what', 'narrower'); for (let i = 0; i < 40 && await button.getAttribute('aria-disabled') === 'false'; i++) await button.click();
  const all = await heard(page), least = all.at(-1).wide; expect(least).toBe(await wide(page, 'what')); expect(least).toBeGreaterThan(44); expect(all.at(-1).columns[1].wide).toBe(least); expect(new Set(all.map(e => e.wide)).size).toBe(all.length);
  await page.evaluate(wide => (window as any).lib['own-columns'].setColumns((window as any).one('#own'), [{ column: 'customer' }, { column: 'what', wide }]), least); await expect(button).toHaveAttribute('aria-disabled', 'false'); await button.click(); await expect(button).toHaveAttribute('aria-disabled', 'true'); expect(await heard(page)).toEqual([]);
  // with no rows the table is hidden, and has no width that one can read
  await act(page, 'what', 'wider').click(); await told(page); await page.evaluate(() => (window as any).one('tbody').replaceChildren()); await expect(page.locator('[data-el="table"]')).toBeHidden(); await act(page, 'what', 'wider').click(); await act(page, 'day', 'wider').click(); expect((await heard(page)).map(e => [e.column, e.wide])).toEqual([['what', least + 48]]);
});
test('all have a width: the last one takes the room that is left, and the one that a person changes has what it asks for', async ({ page }) => {
  await open(page, PAGE, { css: CSS }); const set = (columns: any[]) => page.evaluate(c => (window as any).lib['own-columns'].setColumns((window as any).one('#own'), c), columns);
  await set([{ column: 'customer', wide: 150 }, { column: 'what', wide: 160 }, { column: 'day', wide: 100 }, { column: 'price', wide: 90 }]); expect([await wide(page, 'customer'), await wide(page, 'what'), await wide(page, 'day')]).toEqual([150, 160, 100]); expect(await wide(page, 'price')).toBeGreaterThan(400);
  await opener(page).click(); await act(page, 'price', 'narrower').click(); expect(await wide(page, 'day')).toBeGreaterThan(100); expect(await wide(page, 'what')).toBe(160);
  // no room is left: each has its own, and the box goes to the side
  await set([{ column: 'what', wide: 500 }, { column: 'day', wide: 400 }, { column: 'price', wide: 300 }, { column: 'customer', wide: 200 }]); expect([await wide(page, 'customer'), await wide(page, 'what'), await wide(page, 'day'), await wide(page, 'price')]).toEqual([200, 500, 400, 300]); expect(await page.locator('[data-el="table"]').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
});
for (const dir of ['ltr', 'rtl']) test(`a drag of the bar, ${dir}: the edge goes along, the app hears it one time, Escape brings the width back, and nothing is sorted`, async ({ page }) => {
  const on = dir === 'rtl' ? -1 : 1; await open(page, PAGE, { css: CSS, dir }); const first = await wide(page, 'day'); await pull(page, 'day', 60 * on, false); expect(await wide(page, 'day')).toBe(first + 60); expect(await heard(page)).toEqual([]); await expect(page.locator('#own')).toHaveAttribute('data-drags', '');
  await page.mouse.up(); expect(await wide(page, 'day')).toBe(first + 60); await expect(page.locator('#own')).not.toHaveAttribute('data-drags'); expect((await told(page)).map(e => [e.column, e.wide, e.order])).toEqual([['day', first + 60, undefined]]);
  await pull(page, 'day', 40 * on, false); await page.keyboard.press('Escape'); expect(await wide(page, 'day')).toBe(first + 60); await page.mouse.up(); expect(await wide(page, 'day')).toBe(first + 60); expect(await heard(page)).toEqual([]);
  // a press that trembles is no drag, and two quick ones take the width away
  await pull(page, 'day', 2); expect(await heard(page)).toEqual([]); const held = (await bar(page, 'day').boundingBox())!; await page.mouse.move(held.x + held.width / 2, held.y + held.height / 2); await page.mouse.down();
  await page.evaluate(() => { const { one, lib } = window as any; const row = one('tbody tr'); row.append(row.cells[1]); }); await page.mouse.up(); expect(await seen(page)).toBe('customer what day price'); await bar(page, 'day').dblclick(); expect(await heard(page)).toMatchObject([{ column: 'day', wide: null }]); expect(await wide(page, 'day')).toBe(first);
});
test('a drag in a dialog: Escape is for the drag, and not for the dialog', async ({ page }) => {
  await open(page, `<dialog id="d">${PART}</dialog>`, { css: `${CSS} dialog { width: 800px }`, app: 'root.getElementById("d").showModal();' }); await pull(page, 'day', 30, false); await page.keyboard.press('Escape'); await page.mouse.up(); await expect(page.locator('#d')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#d')).toBeHidden();
});
test('the app says no, or draws it itself: nothing changes', async ({ page }) => {
  await open(page, PAGE, { css: CSS }); await opener(page).click(); const first = await wide(page, 'day'); await page.evaluate(() => { (window as any).no = (d: any) => 'columns' in d; });
  const all = async (times: number) => { await tick(page, 'day').click(); await act(page, 'day', 'later').click(); await act(page, 'day', 'wider').click(); await box(page).evaluate((e: any) => e.hidePopover()); await pull(page, 'day', 50); await opener(page).click(); expect(await seen(page)).toBe('customer what day price'); await expect(tick(page, 'day')).toBeChecked(); expect(await wide(page, 'day')).toBe(first); expect(await page.locator('thead [data-wide]').count()).toBe(0); expect(await heard(page)).toHaveLength(times); };
  await all(4);
  // also when each has a width, and one of them takes the room that is left
  const widths = () => Promise.all(['customer', 'what', 'day', 'price'].map(c => wide(page, c))); await page.evaluate(() => (window as any).lib['own-columns'].setColumns((window as any).one('#own'), ['customer', 'what', 'day', 'price'].map(column => ({ column, wide: 120 })))); const before = await widths(); await act(page, 'price', 'wider').click(); expect(await widths()).toEqual(before); await page.evaluate(() => (window as any).lib['own-columns'].setColumns((window as any).one('#own'), ['customer', 'what', 'day', 'price'].map(column => ({ column })))); await told(page);
  await page.evaluate(() => { (window as any).no = null; (window as any).one('#own').dataset.controlled = ''; }); await all(4);
});
test('rows that come later find their columns, a sort sorts by the right one, and a column that the app hides is away', async ({ page }) => {
  await open(page, PAGE, { css: CSS }); await opener(page).click(); await act(page, 'price', 'earlier').click(); await act(page, 'price', 'earlier').click(); await tick(page, 'what').click(); expect(await seen(page)).toBe('customer price day');
  await page.evaluate(() => { const body = (window as any).one('tbody'); body.insertAdjacentHTML('beforeend', '<tr><th scope="row" data-column="customer">Quay</th><td data-column="what">Rope</td><td data-column="day" data-value="20260101">1 Jan</td><td data-column="price" data-number data-value="9.00">9.00</td></tr>'); }); expect(await seen(page)).toBe('customer price day'); await box(page).evaluate((e: any) => e.hidePopover());
  await page.getByRole('button', { name: 'Price', exact: true }).click(); expect(await page.locator('tbody th').allTextContents()).toEqual(['Quay', 'Harbour School', 'North Garage', 'Mill Bakery', 'Old Mill Press']);
  await page.evaluate(() => { (window as any).one('thead [data-column="day"]').hidden = true; }); await expect.poll(() => seen(page)).toBe('customer price'); await expect(tick(page, 'day')).not.toBeChecked();
});
test('as they were kept: a column that is gone is left out, a new one is at the end, the names stay in front; no event', async ({ page }) => {
  await open(page, PAGE, { css: CSS }); const set = (columns: any[]) => page.evaluate(c => { const { lib, one } = window as any; lib['own-columns'].setColumns(one('#own'), c); return lib['own-columns'].columnsOf(one('#own')); }, columns);
  expect(await set([{ column: 'price', hidden: false, wide: 120 }, { column: 'gone', hidden: true, wide: 90 }, { column: 'price', hidden: true, wide: 50 }, { column: 'customer', hidden: true, wide: null }, { column: 'day', hidden: true, wide: 9999 }])).toEqual([{ column: 'customer', hidden: false, wide: null }, { column: 'price', hidden: false, wide: 120 }, { column: 'day', hidden: true, wide: 640 }, { column: 'what', hidden: false, wide: null }]);
  expect(await seen(page)).toBe('customer price what'); expect(await wide(page, 'price')).toBe(120); expect(await heard(page)).toEqual([]); await opener(page).click(); await page.locator('[data-el="reset"]').click(); expect(await seen(page)).toBe('customer what day price'); expect(await page.locator('thead [data-wide]').count()).toBe(0);
});
test('the app draws the part again while it hears it: the new one has the columns', async ({ page }) => {
  await open(page, PAGE, { css: CSS, app: `root.addEventListener('partchange', e => { if (e.target.id === 'own' && e.detail.to) { const now = e.target.cloneNode(true); now.querySelector('[data-el="box"]').removeAttribute('data-hangs'); e.target.replaceWith(now); } });` });
  await opener(page).click(); await act(page, 'price', 'earlier').click(); expect(await seen(page)).toBe('customer what price day'); expect(await lines(page)).toBe('customer what price day'); await opener(page).click(); await page.locator('[data-el="reset"]').click(); expect(await seen(page)).toBe('customer what day price');
});
test('with ticks, a menu and rows that open: what is not a column stays where it is', async ({ page }) => {
  const full = PART.replace(/<tr><th scope="col"/, '<tr><td data-tick></td><th scope="col"').replace('</th></tr></thead>', '</th><td data-act></td></tr></thead>').replace(/<tr>(<th scope="row".*)<\/tr>/g, (_, cells) => `<tr data-row="r"><td data-tick><button type="button" value="r" aria-label="More"></button></td>${cells}<td data-act><button type="button" value="r" aria-label="Actions"></button></td></tr><tr data-more><td colspan="6"><div data-inner><div data-body>More</div></div></td></tr>`);
  await open(page, full.replace('<div data-part="work-table"', '<div data-part="open-rows" data-el="open-rows"><div data-part="work-table"').replace('<div data-part="popover"', '</div><div data-part="popover"'), { css: CSS }); await opener(page).click(); await act(page, 'what', 'later').click(); await tick(page, 'day').click(); expect(await seen(page)).toBe('customer what price');
  expect(await page.evaluate(() => [...(window as any).root.querySelectorAll('tbody tr:not([data-more])')].every((r: any) => r.cells[0].matches('[data-tick]') && r.cells[r.cells.length - 1].matches('[data-act]')))).toBe(true); expect(await page.locator('[data-more] td').first().evaluate((e: any) => e.colSpan)).toBe(5);
  const [cell, table] = await page.evaluate(() => { const { one } = window as any; one('tbody [data-tick] button').click(); return [one('[data-more] td'), one('[data-el="grid"]')].map(e => Math.round(e.getBoundingClientRect().width)); }); expect(cell).toBe(table);
});
test('what has the same name before the table and in it is left alone: the box says where a column is, and its lines go along', async ({ page }) => {
  await open(page, PART.replace('<div data-part="work-table"', '<ul data-el="list"><li data-line="price">No</li></ul><p data-el="said" data-moved="no">Old</p><div data-part="work-table"').replace('<div data-el="foot"></div>', '<div data-el="foot"><div data-part="waiting" data-el="waiting"><span data-el="sign" hidden></span><p data-el="said" role="status"><span data-el="start" hidden>On its way</span></p></div></div>').replace('<ul data-el="list"><li', '<div data-part="choice"><ul data-el="list"><li').replace('Old</p>', 'Old</p></div>'), { css: CSS });
  await opener(page).click(); await act(page, 'price', 'earlier').click(); await expect(box(page).locator('[data-el="said"]')).toHaveText('Price is column 3 of 4'); expect(await box(page).locator('[data-line]').evaluateAll(all => all.map((l: any) => l.dataset.line))).toEqual(['customer', 'what', 'price', 'day']); await expect(page.getByText('Old', { exact: true })).toBeVisible();
});
test('500 rows of 20 columns: one column moves in time, and a drag does not touch the cells', async ({ page }) => {
  const names = Array.from({ length: 20 }, (_, i) => `c${i}`), rows = Array.from({ length: 500 }, (_, y) => `<tr>${names.map((n, x) => x ? `<td data-column="${n}">word ${y} ${x}</td>` : `<th scope="row" data-column="${n}">Row ${y}</th>`).join('')}</tr>`).join(''), html = PART.replace(/<thead>[\s\S]*<\/tbody>/, `<thead><tr>${names.map((n, i) => `<th scope="col" data-column="${n}"${i ? '' : ' data-stays'}>${n}<span data-bar aria-hidden="true"></span></th>`).join('')}</tr></thead><tbody>${rows}</tbody>`).replace(/<li[\s\S]*<\/li>/, names.map(n => `<li data-line="${n}"><label><input type="checkbox" checked>${n}</label><button type="button" value="earlier" aria-label="${n} earlier"></button></li>`).join(''));
  await open(page, html, { css: CSS }); let at = 10;
  // each round moves it one place more
  const { slow, said } = await steady(page, 2000, rounds => { at -= rounds; return page.evaluate(rounds => Array.from({ length: rounds }, () => { const { one } = window as any, from = performance.now(); one('[data-line="c10"] [value="earlier"]').click(); one('tbody').offsetHeight; return [performance.now() - from]; }), rounds); }); expect(slow, said).toEqual([]); expect((await seen(page)).split(' ').indexOf('c10')).toBe(at);
  await pull(page, 'c1', 20, false); await page.evaluate(() => { const w = window as any; w.wrote = 0; new MutationObserver(r => { w.wrote += r.length; }).observe(w.one('tbody'), { subtree: true, attributes: true, childList: true }); }); await page.mouse.move(300, 60); await page.mouse.move(320, 60); expect(await page.evaluate(() => (window as any).wrote)).toBe(0); await page.mouse.up();
});
test('axe finds nothing: closed, open, with one away and one wider; at 390 px nothing goes over the edge', async ({ page }) => {
  await open(page, `<main><h1>Bills</h1><h2>This year</h2>${PART}</main>`, { css: `${CSS} [data-part="popover"] { width: auto }` }); const clean = async () => expect((await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze()).violations.map(v => v.id)).toEqual([]);
  await clean(); await opener(page).click(); await tick(page, 'day').click(); await act(page, 'what', 'wider').click(); await clean(); await page.setViewportSize({ width: 390, height: 600 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); await clean();
  // a width of a large window is no width of a phone: the names take half of the box and no more
  await page.evaluate(() => (window as any).lib['own-columns'].setColumns((window as any).one('#own'), [{ column: 'customer', wide: 500 }])); expect(await wide(page, 'customer')).toBeLessThanOrEqual(195);
});
