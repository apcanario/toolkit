// Rows that open, on the bare markup: the arrow before the name shows what is below the row, by key and by press, and the table stays what it is: sorted, ticked, with a menu.
// The button and its keys are those of www.w3.org/WAI/ARIA/apg/patterns/disclosure/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawnAfter } from './drawn';

const NAMES = ['Mill', 'Quay', 'Fair', 'Abbey', 'Clinic', 'Docks', 'East', 'Gate', 'Hall', 'Inn', 'Jetty', 'Kiln'];
type Row = { open?: boolean, off?: boolean, none?: boolean, late?: boolean };
const LATE = '<div data-part="waiting" data-el="waiting"><span data-el="sign" hidden></span><p data-el="said" role="status"><span data-el="start" hidden>On its way</span><span data-el="done" hidden>It is there</span><span data-el="failed" hidden>It did not come</span></p></div><button type="button" data-again hidden>Load again</button>';
const row = (i: number, { open: on, off, none, late }: Row = {}, tick = false, act = false) => `<tr id="row-${i}"><td data-tick><button type="button" id="t${i}" value="${i}" aria-label="More about ${NAMES[i]}"${on === undefined ? '' : ` aria-expanded="${on}"`}${off ? ' disabled' : ''}></button>${tick ? `<input type="checkbox" id="k${i}" value="${i}" aria-label="Tick ${NAMES[i]}">` : ''}</td><th scope="row">${NAMES[i]}</th><td>${100 - i}</td>${act ? `<td data-act><button type="button" id="a${i}" value="${i}" aria-label="Actions for ${NAMES[i]}"></button></td>` : ''}</tr>${none ? '' : `<tr data-more id="m${i}"><td colspan="${act ? 4 : 3}"><div data-inner>${late ? LATE : ''}<div data-body><a href="#x" id="in${i}">In ${NAMES[i]}</a></div></div></td></tr>`}`;
const table = (rows: string, { tick = false, act = false } = {}) => { const body = `<div data-part="work-table" data-el="work-table" id="work"><div data-part="table" data-el="table"><table data-el="grid"><caption>Orders</caption><thead><tr><td data-tick><button type="button" id="every" aria-label="More about all"></button>${tick ? '<input type="checkbox" aria-label="All" id="k">' : ''}</td><th scope="col"><button type="button" id="sort">Name</button></th><th scope="col" data-number>Price</th>${act ? '<td data-act></td>' : ''}</tr></thead><tbody id="rows">${rows}</tbody></table></div><div data-el="foot"></div>${act ? '<div data-part="menu" data-el="menu" id="menu" popover><button type="button" data-el="item" value="x">Do it</button></div>' : ''}</div>`;
  return `<button type="button" id="before">Before</button><div data-part="open-rows" data-el="open-rows" id="open">${tick ? `<div data-part="pick-rows" data-el="pick-rows" id="pick">${body}<textarea data-el="value" hidden></textarea></div>` : body}</div><button type="button" id="after">After</button>`; };
const some = (n: number, how: Row = {}, more = {}) => table(NAMES.slice(0, n).map((_, i) => row(i, how, (more as any).tick, (more as any).act)).join(''), more);
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.id || e.dataset.el || (e.hasAttribute('data-again') ? 'again' : '?') : ''; });
const press = async (page: Page, ...all: [string, string][]) => { for (const [i, [key, want]] of all.entries()) { await page.keyboard.press(key); expect(await at(page), `${i + 1}: ${key}`).toBe(want); } };
/** The rows that one sees, in their order. */
const seen = (page: Page) => page.evaluate(() => [...(window as any).one('#rows').rows].filter((r: any) => r.checkVisibility()).map((r: any) => r.id));
const heard = async (page: Page) => (await told(page)).filter(e => e.of === 'open').map(({ of, turn, more, ...rest }) => rest);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 800, height: 600 } });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root' : 'in the document'}: by key: one stop for all arrows, Enter and Space open and close, the arrow keys go from row to row, and Tab goes into what is open`, async ({ page }) => {
  await open(page, some(12), { shadow }); expect((await seen(page)).length).toBe(12); await expect(page.locator('#t0')).toHaveAttribute('aria-controls', 'm0'); await expect(page.locator('#t0')).toHaveAttribute('aria-expanded', 'false'); await page.locator('#before').focus(); await press(page, ['Tab', 'table'], ['Tab', 'every'], ['Tab', 'sort'], ['Tab', 't0'], ['Enter', 't0']); await expect(page.locator('#t0')).toHaveAttribute('aria-expanded', 'true'); await expect(page.locator('#m0')).toBeVisible(); await press(page, ['Tab', 'in0'], ['Shift+Tab', 't0'], ['Space', 't0']); await expect(page.locator('#m0')).toBeHidden(); await expect(page.locator('#t0')).toHaveAttribute('aria-expanded', 'false');
  await press(page, ['ArrowDown', 't1'], ['ArrowUp', 't0'], ['ArrowUp', 't0'], ['PageDown', 't10'], ['End', 't11'], ['ArrowDown', 't11'], ['PageUp', 't1'], ['Home', 't0'], ['ArrowDown', 't1'], ['Tab', 'after'], ['Shift+Tab', 't1']);
  expect(await heard(page)).toEqual([{ row: '0', open: true }, { row: '0', open: false }]);
});
test('a press opens one and leaves the others; what the markup has open is open; one that is off does nothing; words of a row open nothing', async ({ page }) => {
  await open(page, table(row(0, { open: true }) + row(1) + row(2, { off: true, none: true }) + row(3))); expect(await seen(page)).toEqual(['row-0', 'm0', 'row-1', 'row-2', 'row-3']);
  await page.locator('#t3').click(); await page.locator('#t2').click({ force: true }); await page.locator('#row-1 th').click(); expect(await seen(page)).toEqual(['row-0', 'm0', 'row-1', 'row-2', 'row-3', 'm3']); await page.locator('#t2').evaluate((e: HTMLElement) => e.focus()); await page.locator('#t1').focus(); await press(page, ['ArrowDown', 't3']);
});
test('all at once: it opens what is closed, says if all are open, and closes them; a row that is hidden or off is not one of them', async ({ page }) => {
  await open(page, table(row(0, { open: true }) + row(1) + row(2, { off: true }) + row(3) + row(4))); await page.evaluate(() => { (window as any).one('#row-4').hidden = true; }); const every = page.locator('#every');
  await expect(every).toHaveAttribute('aria-expanded', 'false'); await every.click(); await expect(every).toHaveAttribute('aria-expanded', 'true'); expect(await seen(page)).toEqual(['row-0', 'm0', 'row-1', 'm1', 'row-2', 'row-3', 'm3']);
  await page.locator('#t1').click(); await expect(every).toHaveAttribute('aria-expanded', 'false'); await every.click(); await every.click(); expect(await seen(page)).toEqual(['row-0', 'row-1', 'row-2', 'row-3']);
  expect(await heard(page)).toEqual([{ all: true, open: true, rows: ['1', '3'] }, { row: '1', open: false }, { all: true, open: true, rows: ['1'] }, { all: true, open: false, rows: ['0', '1', '3'] }]);
  await page.evaluate(() => (window as any).one('#rows').replaceChildren()); await expect(every).toBeDisabled();
});
test('a sort takes what is below a row along, and a row that the app hides hides it', async ({ page }) => {
  await open(page, table(row(0, { open: true }) + row(1) + row(2, { none: true }) + row(3, { open: true }))); await page.locator('#sort').click(); expect(await seen(page)).toEqual(['row-3', 'm3', 'row-2', 'row-0', 'm0', 'row-1']); await page.locator('#sort').click(); expect(await seen(page)).toEqual(['row-1', 'row-0', 'm0', 'row-2', 'row-3', 'm3']);
  await page.evaluate(() => { (window as any).one('#row-0').hidden = true; }); await expect(page.locator('#m0')).toBeHidden(); await page.evaluate(() => { (window as any).one('#row-0').hidden = false; }); await expect(page.locator('#m0')).toBeVisible(); await expect(page.locator('#m1')).toBeHidden();
});
test('what comes late: the wait stands below the row and is said, then what there is; after a bad end one can load it again', async ({ page }) => {
  await open(page, table(row(0, { late: true }) + row(1, { late: true })), { app: `root.addEventListener('partchange', e => { const d = e.detail; if (e.target.id === 'open' && (d.open || d.again)) d.more.dataset.is = 'work'; });` }); const is = (state: string) => page.evaluate(state => { (window as any).one('#m0').dataset.is = state; }, state);
  await page.locator('#t0').click(); await expect(page.locator('#m0 [data-el="start"]')).toBeVisible(); await expect(page.locator('#m0 [data-body]')).toBeHidden(); await expect(page.locator('#m0 [data-again]')).toBeHidden(); await expect(page.locator('#m1')).toBeHidden();
  await is('failed'); await expect(page.locator('#m0 [data-el="failed"]')).toBeVisible(); await expect(page.locator('#m0 [data-body]')).toBeHidden(); await page.keyboard.press('Tab'); expect(await at(page)).toBe('again'); await page.keyboard.press('Enter'); await expect(page.locator('#m0 [data-again]')).toBeHidden(); await expect.poll(() => at(page), 'its button is gone').toBe('t0');
  await is('done'); await expect(page.locator('#m0 [data-body]')).toBeVisible(); await expect(page.locator('#m0 [data-el="done"]')).toBeAttached(); await expect(page.locator('#m0 [data-el="start"]')).toBeHidden(); expect(await heard(page)).toEqual([{ row: '0', open: true }, { row: '0', again: true }]);
});
test('a wait, a button and a menu below a row are not those of the table', async ({ page }) => {
  await open(page, table(row(0, { open: true, late: true }) + row(1), { act: true }).replace('<div data-body>', '<div data-body><div data-part="nothing-here" data-el="none">None</div><button type="button" data-el="whole" id="own">Own</button><div data-part="menu" data-el="menu" id="other" popover></div>').replace('<div data-el="foot"></div>', `<div data-el="foot">${LATE.replace('data-again', 'data-el="again"')}</div>`));
  await page.evaluate(() => { (window as any).one('#m0').dataset.is = 'done'; (window as any).one('#work').dataset.is = 'work'; }); await expect(page.locator('#work > [data-el="foot"] [data-el="waiting"]')).toHaveAttribute('data-is', 'work'); await expect(page.locator('#m0 [data-el="waiting"]')).toHaveAttribute('data-is', 'done');
  await expect(page.locator('#m0 [data-el="none"]')).toBeVisible(); await page.locator('#own').click(); await expect(page.locator('#own')).not.toHaveAttribute('aria-pressed'); await page.evaluate(() => { (window as any).one('#work').dataset.is = 'failed'; }); await expect(page.locator('#work > [data-el="foot"] [data-el="again"]')).toBeVisible(); await expect(page.locator('#m0 [data-again]')).toBeHidden();
});
test('the menu of a row and the arrow of a row: Tab goes from one to the other in one row', async ({ page }) => {
  await open(page, some(4, {}, { act: true })); await page.locator('#t2').focus(); await press(page, ['Tab', 'a2'], ['ArrowDown', 'a3'], ['Shift+Tab', 't3'], ['ArrowUp', 't2'], ['Tab', 'a2']); await page.keyboard.press('Enter'); await expect(page.locator('#menu')).toBeVisible(); await page.keyboard.press('Escape'); expect(await at(page)).toBe('a2');
});
test('with ticks: the arrow stands before the tick, Tab goes from one to the other in one row, a press ticks nothing', async ({ page }) => {
  await open(page, some(4, {}, { tick: true, act: true })); await page.locator('#t2').focus(); await press(page, ['Tab', 'k2'], ['Tab', 'a2'], ['Shift+Tab', 'k2'], ['ArrowDown', 'k3'], ['Shift+Tab', 't3'], ['Enter', 't3'], ['Tab', 'k3'], ['Space', 'k3']); await expect(page.locator('#m3')).toBeVisible();
  expect(await page.evaluate(() => (window as any).one('[data-el="value"]').value)).toBe('3'); expect(await heard(page)).toEqual([{ row: '3', open: true }]);
});
test('a row that closes round the focus gives it to its arrow', async ({ page }) => {
  await open(page, some(3, { open: true })); await page.locator('#in1').focus(); await page.evaluate(() => { const w = window as any; w.lib['open-rows'].openRow(w.one('#open'), '1', false); }); expect(await heard(page)).toEqual([]); await expect.poll(() => at(page)).toBe('t1'); await page.locator('#in2').focus(); await page.evaluate(() => (window as any).one('#every').click()); await expect(page.locator('#m2')).toBeVisible();
  await page.evaluate(() => (window as any).one('#every').click()); await expect.poll(() => at(page)).toBe('t2');
});
test('a row that goes gives the focus to the arrow in its place, and one that is drawn again keeps it; a person who let go is not called back', async ({ page }) => {
  await open(page, some(4, { open: true })); const take = (i: number) => page.evaluate(i => { (window as any).one(`#row-${i}`).remove(); (window as any).one(`#m${i}`).remove(); }, i);
  await page.locator('#t1').focus(); await take(1); await expect.poll(() => at(page)).toBe('t2'); await page.locator('#in3').focus(); await take(3); await expect.poll(() => at(page)).toBe('t2'); await page.evaluate(() => { const rows = (window as any).one('#rows'), html = rows.innerHTML; rows.innerHTML = html; rows.prepend(...[...rows.rows].slice(-2)); }); await expect.poll(() => at(page)).toBe('t2');
  await page.mouse.click(700, 580); await drawnAfter(page, 50); await take(2); await drawnAfter(page, 50); expect(await at(page)).toBe('');
});
test('ticks stay ticks with a part below a row that has a value of its own', async ({ page }) => {
  for (const part of ['record-facts', 'tag-field']) {
    await open(page, some(3, { open: true }, { tick: true }).replace('<a href="#x" id="in0">In Mill</a>', bare(part))); await page.locator('#k1').click(); await expect(page.locator('#k1')).toBeChecked();
    expect(await page.evaluate(() => (window as any).one('#pick > [data-el="value"]').value), part).toBe('1');
  }
});
test('the app draws the rows, or all of the part, again while it hears the press: the row opens, and the focus stays', async ({ page }) => {
  for (const id of ['rows', 'open']) {
    await open(page, some(3), { app: `root.addEventListener('partchange', e => { if (e.detail.open || e.detail.all) { const it = one('#${id}'); it.outerHTML = it.outerHTML; } });` }); await page.locator('#t1').click(); await expect(page.locator('#m1')).toBeVisible(); await expect.poll(() => at(page)).toBe('t1');
    await page.locator('#every').click(); await expect(page.locator('#m0')).toBeVisible(); await expect(page.locator('#m2')).toBeVisible();
  }
});
test('all rows go: the focus is on what stands in their place; the app hides a row and what is below it: on the arrow in its place', async ({ page }) => {
  const none = '<div data-part="nothing-here" data-el="none" id="none" hidden><h2 data-el="title">None</h2></div><div data-el="foot">';
  for (const from of ['#t1', '#in1']) { await open(page, some(3, { open: true }).replace('<div data-el="foot">', none)); await page.locator(from).focus(); await page.evaluate(() => (window as any).one('#rows').replaceChildren()); await expect.poll(() => at(page)).toBe('none'); }
  await open(page, some(3, { open: true })); await page.locator('#in1').focus(); await page.evaluate(() => { for (const id of ['#row-1', '#m1']) (window as any).one(id).hidden = true; }); await expect.poll(() => at(page)).toBe('t2');
});
test('a wait in what there is to see is the app’s, and a sort leaves the order of a table in an open row alone', async ({ page }) => {
  await open(page, some(2, { open: true }).replace('<a href="#x" id="in0">In Mill</a>', `${LATE.replace('data-el="waiting"', 'data-el="waiting" data-is="work" id="own"').replace('data-again hidden', 'data-again id="mine"')}<div data-part="table" data-el="table"><table data-el="grid"><thead><tr><th aria-sort="ascending" id="inner"><button type="button">x</button></th></tr></thead><tbody><tr><td>1</td></tr></tbody></table></div>`));
  await expect(page.locator('#own')).toHaveAttribute('data-is', 'work'); await expect(page.locator('#mine')).toBeVisible(); await page.locator('#mine').click(); await page.locator('#sort').click(); await expect(page.locator('#inner')).toHaveAttribute('aria-sort', 'ascending'); expect(await heard(page)).toEqual([]);
});
test('the small question below a row: the thing goes, and the focus is on the arrow in its place', async ({ page }) => {
  const ask = bare('small-question').replace(/^<button.*?<\/button>\n/, ''), del = (i: number) => `<button type="button" id="d${i}" popovertarget="sure" value="${i}" data-name="${NAMES[i]}">Delete</button>`;
  await open(page, [0, 1, 2].reduce((html, i) => html.replace(`<a href="#x" id="in${i}">In ${NAMES[i]}</a>`, del(i)), table(row(0) + row(1, { open: true }) + row(2))) + ask, { app: `root.addEventListener('partchange', e => { if (e.detail.yes) for (const id of ['row-', 'm']) root.getElementById(id + e.detail.value).remove(); });` });
  await page.locator('#d1').click(); await page.locator('[data-el="act"]').click(); await expect.poll(() => at(page)).toBe('t2');
});
test('what is below a row is as wide as the box, and stays in view while the columns go to the side', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, some(2, { open: true }), { dir, css: 'td { padding: 0 } [data-part="table"] table { width: 1500px } #open { width: 400px }' }); await drawnAfter(page, 100); const box = page.locator('[data-part="table"]'), inner = page.locator('#m0 [data-inner]'), a = (await box.boundingBox())!; const same = async () => { const b = (await inner.boundingBox())!; expect([Math.round(b.x), Math.round(b.width)]).toEqual([Math.round(a.x), Math.round(a.width)]); };
    await same(); await box.evaluate((e, by) => { e.scrollLeft = by; }, dir ? -600 : 600); await drawnAfter(page, 50); await same();
  }
});
test('the app says no, and an app that draws the state', async ({ page }) => {
  await open(page, some(2)); await page.evaluate(() => { (window as any).no = () => true; }); await page.locator('#t0').click(); await page.locator('#every').click(); expect(await seen(page)).toEqual(['row-0', 'row-1']); await expect(page.locator('#t0')).toHaveAttribute('aria-expanded', 'false');
  await open(page, some(2, { open: false }).replace('id="open"', 'id="open" data-controlled')); await expect(page.locator('#m0'), 'the app hides it').toBeVisible(); await expect(page.locator('#t0')).not.toHaveAttribute('aria-controls'); await page.locator('#t0').click(); await expect(page.locator('#t0')).toHaveAttribute('aria-expanded', 'false'); expect(await heard(page)).toEqual([{ row: '0', open: true }]);
});
test('with no script all of it is there', async ({ page }) => { await open(page, some(2), { script: false }); await expect(page.locator('#in1')).toBeVisible(); });
test('axe finds nothing: closed, open, on its way and after a bad end', async ({ page }) => {
  const clean = async (state: string) => expect((await new AxeBuilder({ page }).analyze()).violations.map(v => v.id), state).toEqual([]), is = (state: string) => page.evaluate(state => { (window as any).one('#m0').dataset.is = state; }, state);
  await open(page, `<main><h1>Page</h1>${bare('open-rows')}</main>`, { css: 'button { min-height: 28px }' }); await clean('one open'); await page.locator('thead [data-tick] button').click(); await clean('all open'); await expect(page.getByRole('button', { name: 'What is in the order of Quay kiosk' })).toHaveAttribute('aria-expanded', 'true');
  await open(page, `<main><h1>Page</h1>${table(row(0, { late: true, open: true }) + row(1, { off: true, none: true }), { act: true })}</main>`, { css: 'button { min-height: 28px }' }); await is('work'); await expect(page.locator('#m0 [data-el="start"]')).toBeVisible(); await clean('on its way'); await is('failed'); await expect(page.locator('#m0 [data-again]')).toBeVisible(); await clean('failed');
});
