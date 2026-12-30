// The work table on the bare markup: on its way, there, nothing here, failed; the keys of the rows, one menu for all of them, what stays at its side, and 500 rows of 20 columns.
// Read: www.w3.org/WAI/ARIA/apg/patterns/table/, grid/ and WCAG 2.2, 2.4.11.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const LONG = 'Oven mitts, four trays and the long shelf for the shop window';
const line = (n: number, columns = 6) => `<tr><th scope="row">Customer ${n}</th><td>${n}</td><td data-long>${LONG}</td>${Array.from({ length: columns - 4 }, (_, i) => `<td data-number>${n * (i + 3) % 97}</td>`).join('')}<td data-act><button type="button" value="${n}" aria-label="Actions for ${n}"></button></td></tr>`;
const lines = (n: number, columns = 6) => Array.from({ length: n }, (_, i) => line(i + 1, columns)).join('');
const table = (rows: string, { more = '', columns = 6, menu = true } = {}) => `<button type="button" id="before">Before</button><div data-part="work-table" data-el="work-table" id="work"${more}><div data-part="table" data-el="table" id="box" style="max-height: 300px"><table data-el="grid" id="grid"><caption>Orders</caption><thead><tr><th scope="col"><button type="button">Name</button></th><th scope="col" id="second">No</th><th scope="col">What</th>${Array.from({ length: columns - 4 }, (_, i) => `<th scope="col" data-number><button type="button">N${i}</button></th>`).join('')}<td data-act></td></tr></thead><tbody id="rows">${rows}</tbody></table></div>
<div data-part="nothing-here" data-el="none" id="none" hidden><h2 data-el="title">No orders</h2><button type="button" data-el="offer" id="next">Write one</button></div>
<div data-el="foot"><div data-part="waiting" data-el="waiting" data-after="0"><span data-el="sign" aria-hidden="true" hidden>…</span><p data-el="said"><span data-el="start" hidden>On their way</span><span data-el="done" hidden>There</span><span data-el="failed" hidden>Did not come</span></p></div><button type="button" data-el="again" hidden>Load again</button><button type="button" data-el="whole">Whole words</button></div>
${menu ? '<div data-part="menu" data-el="menu" id="menu" popover><button type="button" data-el="item" value="open">Open</button><button type="button" data-el="item" value="void">Void</button></div>' : ''}</div><button type="button" id="after">After</button>`;
const CSS = 'th, td { padding: 6px 10px; background: Canvas; } [data-act] button { width: 28px; min-width: 28px; height: 28px }';
/** A menu that a look fades out: the focus is on its item for that time. */
const FADE = '[data-part="menu"] { opacity: 0; transition: opacity .24s, display .24s allow-discrete, overlay .24s allow-discrete } [data-part="menu"]:popover-open { opacity: 1 }';
const is = async (page: Page, state: string, rows?: string) => { await page.evaluate(([state, rows]) => { const one = (window as any).one; if (rows !== undefined) one('#rows').innerHTML = rows; if (state) one('#work').dataset.is = state; else one('#work').removeAttribute('data-is'); }, [state, rows]); await drawn(page); };
/** What a person sees of the five things. */
const sees = (page: Page) => page.evaluate(() => Object.fromEntries(Object.entries({ table: '#box', none: '#none', start: '[data-el="start"]', failed: '[data-el="failed"]', again: '[data-el="again"]', whole: '[data-el="whole"]' }).filter(([, s]) => (window as any).one(s).getClientRects().length).map(([name]) => [name, true])));
/** What has the focus: its name for a button of a row, its id for a box. */
const has = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.getAttribute('aria-label') ?? (e.id || e.textContent.trim()); });
const key = async (page: Page, name: string, want: string) => { await page.keyboard.press(name); expect(await has(page), name).toBe(want); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 900, height: 700 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('on its way, there, nothing here, failed: each shows what it says, and rows that are there stay', async ({ page }) => {
    await open(page, table('', { more: ' data-is="work"' }), { shadow, css: CSS }); await drawnAfter(page, 150); const grid = page.locator('#grid');
    expect(await sees(page)).toEqual({ table: true, start: true }); await expect(grid).toHaveAttribute('aria-busy', 'true'); await expect(page.locator('#work')).toHaveAttribute('data-bare', '');
    await is(page, 'done', lines(3)); expect(await sees(page)).toEqual({ table: true, whole: true }); await expect(grid).not.toHaveAttribute('aria-busy'); await expect(page.locator('#work')).not.toHaveAttribute('data-bare');
    await is(page, 'work'); expect(await sees(page)).toEqual({ table: true, start: true, whole: true }); await expect(page.locator('#rows tr')).toHaveCount(3);
    await is(page, 'failed'); expect(await sees(page)).toEqual({ table: true, failed: true, again: true, whole: true });
    await is(page, 'done', ''); expect(await sees(page)).toEqual({ none: true });
    await is(page, 'failed'); expect(await sees(page)).toEqual({ table: true, failed: true, again: true });
    await is(page, '', lines(2)); expect(await sees(page)).toEqual({ table: true, whole: true });
    // rows that the app only hides are not there
    await page.evaluate(() => { for (const row of (window as any).root.querySelectorAll('#rows tr')) row.hidden = true; }); await drawn(page); expect(await sees(page)).toEqual({ none: true });
  });
  test('one menu for all rows: it hangs on the button of its row, has its name, and the app hears which row', async ({ page }) => {
    await open(page, table(lines(6)), { shadow, css: CSS }); const act = (n: number) => page.getByRole('button', { name: `Actions for ${n}`, exact: true });
    await act(3).click(); await expect(page.getByRole('menu', { name: 'Actions for 3' })).toBeVisible(); await drawn(page); expect(await has(page)).toBe('Open');
    await expect(act(3)).toHaveAttribute('aria-expanded', 'true'); expect(await page.locator('[aria-expanded="true"]').count()).toBe(1);
    const [a, b] = [await act(3).boundingBox(), await page.locator('#menu').boundingBox()]; expect(Math.abs(b!.y - a!.y - a!.height)).toBeLessThan(6);
    await page.getByRole('menuitem', { name: 'Void' }).click(); expect(await has(page)).toBe('Actions for 3'); await expect(act(3)).toHaveAttribute('aria-expanded', 'false');
    expect((await told(page)).filter(e => e.of === 'work').map(({ act, ...rest }) => rest)).toEqual([{ of: 'work', row: '3', value: 'void', on: true }]);
    // a second press on the button of an open menu closes it
    await act(5).click(); await expect(page.getByRole('menu', { name: 'Actions for 5' })).toBeVisible(); await act(5).click(); await expect(page.locator('#menu')).toBeHidden(); await act(5).focus(); await page.keyboard.press('Enter'); await expect(page.locator('#menu')).toBeVisible();
    await key(page, 'Escape', 'Actions for 5');
  });
});
test('by key: the buttons of the rows are one stop, the arrows go from row to row, and Enter opens the menu', async ({ page }) => {
  await open(page, table(lines(30)), { css: CSS }); await page.locator('#before').focus();
  await key(page, 'Tab', 'box'); await key(page, 'Tab', 'Name'); await key(page, 'Tab', 'N0'); await key(page, 'Tab', 'N1'); await key(page, 'Tab', 'Actions for 1'); await key(page, 'ArrowUp', 'Actions for 1');
  await key(page, 'ArrowDown', 'Actions for 2'); await key(page, 'PageDown', 'Actions for 12'); await key(page, 'End', 'Actions for 30'); await key(page, 'ArrowDown', 'Actions for 30'); await key(page, 'PageUp', 'Actions for 20'); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown'); await key(page, 'PageDown', 'Actions for 30'); await key(page, 'PageUp', 'Actions for 20');
  await key(page, 'Enter', 'Open'); await key(page, 'ArrowDown', 'Void'); await key(page, 'Escape', 'Actions for 20');
  await key(page, 'Tab', 'Whole words'); await key(page, 'Shift+Tab', 'Actions for 20'); await key(page, 'Home', 'Actions for 1'); await key(page, 'Shift+Tab', 'N1');
  // sorted: the stop stays with its row
  await page.getByRole('button', { name: 'Name' }).click(); await page.getByRole('button', { name: 'Name' }).click(); await drawn(page); expect(await page.locator('#rows tr:first-child th').textContent()).toBe('Customer 30'); await key(page, 'Tab', 'N0'); await key(page, 'Tab', 'N1'); await key(page, 'Tab', 'Actions for 1'); await key(page, 'ArrowUp', 'Actions for 2');
});
test('the focus is never lost: a row goes, all go, the table goes, a button goes', async ({ page }) => {
  await open(page, table(lines(4)), { css: CSS }); const drop = async (n: number) => { await page.evaluate(n => (window as any).one(`[value="${n}"]`).closest('tr').remove(), n); await drawn(page); };
  await page.locator('[value="2"]').focus(); await drop(2); expect(await has(page)).toBe('Actions for 3'); await page.locator('[value="4"]').focus(); await drop(4); expect(await has(page)).toBe('Actions for 3');
  // the app draws all rows again: the one with this value
  await is(page, '', lines(9)); expect(await has(page)).toBe('Actions for 3');
  await is(page, '', ''); expect(await has(page)).toBe('none');
  await page.locator('#next').focus(); await is(page, 'work'); expect(await has(page)).toBe('box');
  await is(page, 'failed'); expect(await has(page)).toBe('box'); await page.getByRole('button', { name: 'Load again' }).focus(); await is(page, 'work'); expect(await has(page)).toBe('box');
  await is(page, 'done'); expect(await has(page)).toBe('none');
  // a person who went on is not called back
  await is(page, '', lines(3)); await page.locator('[value="1"]').focus(); await page.evaluate(() => (document.activeElement as HTMLElement).blur()); await drawn(page); await drop(1); expect(await has(page)).toBe('');
});
test('the focus stays with the row that the app draws again, moves, hides or turns off, also with its menu open', async ({ page }) => {
  await open(page, table(lines(5)), { css: CSS }); const run = async (f: string) => { await page.evaluate(`{ const one = window.one, act = n => one('[value="' + n + '"]'), rows = one('#rows'); ${f} }`); await drawnAfter(page, 60); }, menu = page.locator('#menu');
  // the menu is open, and all rows are drawn again: it hangs on the new button, and says the row
  await page.locator('[value="3"]').click(); await page.keyboard.press('ArrowDown'); await run(`rows.innerHTML = '${lines(5)}';`); await expect(menu).toBeVisible(); expect(await has(page)).toBe('Void'); await expect(page.locator('[value="3"]')).toHaveAttribute('aria-expanded', 'true'); await expect(page.getByRole('menu', { name: 'Actions for 3' })).toBeVisible();
  await told(page); await page.keyboard.press('Enter'); expect((await told(page)).filter(e => e.of === 'work').map(e => [e.row, e.value])).toEqual([['3', 'void']]); expect(await has(page)).toBe('Actions for 3');
  // its row goes: the menu closes, and the row in its place has the focus
  await page.keyboard.press('Enter'); await run("act(3).closest('tr').remove();"); await expect(menu).toBeHidden(); expect(await has(page)).toBe('Actions for 4');
  await run("rows.prepend(act(4).closest('tr'));"); expect(await has(page), 'a new order').toBe('Actions for 4');
  await run('act(4).disabled = true;'); expect(await has(page), 'turned off').toBe('Actions for 1'); await run("act(1).closest('tr').hidden = true;"); expect(await has(page), 'hidden').toBe('Actions for 2');
  // the app has given the focus to another place in the same moment: it stays there
  await run("act(2).closest('tr').remove(); document.getElementById('after').focus();"); expect(await has(page)).toBe('after');
});
test('the menu of a row fades out while its row goes, is hidden or turned off, or all go: the focus is at what comes', async ({ page }) => {
  for (const [what, f, want] of [['goes', "act.closest('tr').remove()", 'Actions for 3'], ['hidden', "act.closest('tr').hidden = true", 'Actions for 3'], ['off', 'act.disabled = true', 'Actions for 3'], ['all go', "one('#rows').replaceChildren()", 'none']]) {
    await open(page, table(lines(4)), { css: CSS + FADE }); await page.locator('[value="2"]').click(); await drawnAfter(page, 300); await page.evaluate(`{ const one = window.one, act = one('[value="2"]'); ${f}; }`); await drawnAfter(page, 400); expect(await has(page), what).toBe(want);
  }
});
test('in a shadow root: a row goes, and the app gives the focus to a place outside: it stays there', async ({ page }) => {
  await open(page, table(lines(3)), { css: CSS, shadow: true }); await page.locator('[value="2"]').focus(); await page.evaluate(() => { const out = document.createElement('button'); out.id = 'out'; document.body.append(out); (window as any).one('[value="2"]').closest('tr').remove(); out.focus(); }); await drawnAfter(page, 60); expect(await page.evaluate(() => document.activeElement!.id)).toBe('out');
});
test('a press that is not a mouse’s: the open menu closes at its button, and goes to another one; a press that ends elsewhere takes no key away', async ({ page }) => {
  await open(page, table(lines(6)), { css: CSS }); const click = (n: number) => page.evaluate(n => (window as any).one(`[value="${n}"]`).click(), n), menu = page.locator('#menu');
  await click(2); await expect(menu).toBeVisible(); await click(2); await expect(menu).toBeHidden(); await click(2); await click(5); await expect(page.getByRole('menu', { name: 'Actions for 5' })).toBeVisible(); await drawn(page);
  expect(await page.locator('[aria-expanded="true"]').evaluateAll(all => all.map(e => (e as HTMLButtonElement).value))).toEqual(['5']); const [a, b] = [await page.locator('[value="5"]').boundingBox(), await menu.boundingBox()]; expect(Math.abs(b!.y - a!.y - a!.height)).toBeLessThan(6);
  await page.locator('[value="5"]').hover(); await page.mouse.down(); await page.mouse.move(5, 5); await page.mouse.up(); await expect(menu).toBeHidden(); await page.locator('[value="5"]').focus(); await page.keyboard.press('Enter'); await expect(menu).toBeVisible();
});
test('long words are cut, and one button shows all of them whole; a name and a number are never cut', async ({ page }) => {
  await open(page, table(lines(3).replace('Customer 1', 'The kitchens and the gardens of the old mill')), { css: CSS }); await page.setViewportSize({ width: 390, height: 700 }); await drawn(page);
  const cut = () => page.locator('#rows > tr > *').evaluateAll(all => all.filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.hasAttribute('data-long'))), whole = page.getByRole('button', { name: 'Whole words' });
  expect(await cut()).toEqual([true, true, true]); await expect(whole).toHaveAttribute('aria-pressed', 'false'); await whole.click(); await drawn(page); await expect(whole).toHaveAttribute('aria-pressed', 'true'); expect(await cut()).toEqual([]);
  expect(await told(page)).toEqual([{ of: 'work', whole: true }]); await page.evaluate(() => { (window as any).no = (d: any) => 'whole' in d; }); await whole.click(); await drawn(page); expect(await cut()).toEqual([]);
});
for (const dir of ['', 'rtl']) test(`a place to the side that the app sets just before or just after a focus stays${dir && ', from right to left'}`, async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'a limit in Safari, that lib/work-table.js names: it cannot be told from the scroll of the browser itself');
  await open(page, table(lines(40, 14), { more: ' data-fixed="2"', columns: 14 }), { css: CSS, dir });
  for (const order of ['before', 'after']) {
    await page.evaluate(() => { const w = window as any; w.one('#box').scrollLeft = 0; document.querySelector<HTMLElement>('body')!.focus(); (document.activeElement as HTMLElement)?.blur(); }); await drawnAfter(page, 60);
    await page.evaluate(([order, x]) => { const w = window as any, go = () => { w.one('#box').scrollLeft = x; }; if (order === 'before') go(); w.one('thead button').focus(); if (order === 'after') go(); }, [order, dir ? -200 : 200] as const); await drawnAfter(page, 100);
    expect(await page.locator('#box').evaluate(e => Math.abs(e.scrollLeft)), order).toBe(200);
  }
});
for (const dir of ['', 'rtl']) test(`two columns stay, and the buttons at the end; nothing with the focus lies under them${dir && ', from right to left'}`, async ({ page }) => {
  await open(page, table(lines(40, 14), { more: ' data-fixed="2"', columns: 14 }), { css: CSS, dir }); await drawn(page);
  /** From the side where a line begins: where a cell of the third row starts and ends, in the box. */
  const place = (n: number) => page.evaluate(([n, rtl]) => { const one = (window as any).one, b = one('#box').getBoundingClientRect(), r = one(`#rows tr:nth-child(3) > :nth-child(${n})`).getBoundingClientRect(); return (rtl ? [b.right - r.right, b.right - r.left] : [r.left - b.left, r.right - b.left]).map(Math.round); }, [n, dir] as const), roll = (x: number) => page.evaluate(x => { (window as any).one('#box').scrollLeft = x; }, dir ? -x : x);
  await roll(300); const [first, second, end, width] = [await place(1), await place(2), await place(14), await page.locator('#box').evaluate(e => e.clientWidth)]; expect(first[0]).toBe(0); expect(second[0]).toBe(first[1]); expect(end[1]).toBe(width);
  await expect(page.locator('#work')).toHaveAttribute('data-two', '');
  // back through the heads: each one that has the focus is whole, between what stays
  await roll(5000); await page.locator('#rows [data-act] button').first().focus();
  for (let i = 9; i >= 0; i--) { await key(page, 'Shift+Tab', `N${i}`); const free = await page.evaluate(rtl => { const r = document.activeElement!.getBoundingClientRect(), one = (window as any).one, a = one('#second').getBoundingClientRect(), z = one('thead [data-act]').getBoundingClientRect(); return rtl ? Math.min(a.left - r.right, r.left - z.right) : Math.min(r.left - a.right, z.left - r.right); }, dir); expect(free, `N${i}`).toBeGreaterThan(-1); }
  // up the rows: the button is under the head at no time
  await page.locator('[value="40"]').focus(); for (let i = 39; i > 25; i--) { await key(page, 'ArrowUp', `Actions for ${i}`); expect(await page.evaluate(() => document.activeElement!.getBoundingClientRect().top - (window as any).one('thead th').getBoundingClientRect().bottom)).toBeGreaterThan(-1); } for (let i = 0; i < 2; i++) await page.keyboard.press('PageUp'); await key(page, 'PageDown', 'Actions for 16'); await page.locator('[value="10"]').focus();
  // what stays is in view: with the focus on it the rows do not go to the side
  const side = () => page.locator('#box').evaluate(e => Math.abs(e.scrollLeft)); /* the focus before this one is at rest first */ await drawn(page); await roll(200); await drawn(page); await key(page, 'ArrowDown', 'Actions for 11'); await drawn(page); expect(await side()).toBe(200); await page.getByRole('button', { name: 'Name' }).focus(); /* WebKit scrolls a moment later, and the part takes it back */ await drawn(page); expect(await side()).toBe(200);
  // on a phone the second one goes with the others, and comes back
  await page.setViewportSize({ width: 320, height: 700 }); await drawnAfter(page, 60); await expect(page.locator('#work')).not.toHaveAttribute('data-two'); await roll(200); expect((await place(1))[0]).toBe(0); expect((await place(2))[1]).toBeLessThan((await place(1))[1]);
  await page.setViewportSize({ width: 900, height: 700 }); await drawnAfter(page, 60); await expect(page.locator('#work')).toHaveAttribute('data-two', '');
});
test('500 rows of 20 columns: one menu, one stop of the Tab key, and a sort in less than two seconds', async ({ page }) => {
  await open(page, table(lines(500, 20), { columns: 20 }), { css: CSS }); await drawn(page);
  expect(await page.evaluate(() => ({ cells: document.querySelectorAll('#rows > tr > *').length, stops: document.querySelectorAll('#rows [tabindex="0"]').length, rest: document.querySelectorAll('#rows [tabindex="-1"]').length, menus: document.querySelectorAll('[role="menu"]').length }))).toEqual({ cells: 10000, stops: 1, rest: 499, menus: 1 });
  // the middle of five, with the layout and the picture after it: 0.2 s on the computer that wrote this (docs/plans/ar-18/measure-9.mjs), and up to 0.9 s with other suites beside it
  const ms = await page.evaluate(async () => { const times: number[] = []; for (let i = 0; i < 5; i++) { const from = performance.now(); document.querySelectorAll<HTMLElement>('thead button')[4].click(); await new Promise(done => setTimeout(done)); await new Promise(done => requestAnimationFrame(() => setTimeout(done))); times.push(performance.now() - from); } return times.sort((a, b) => a - b)[2]; });
  expect(ms).toBeLessThan(2000);
});
test('data-controlled: the app has the state, and the menu, the keys and the row still work; with no menu a button is the app’s', async ({ page }) => {
  await open(page, table(lines(3), { more: ' data-controlled data-fixed="2"' }), { css: CSS }); await expect(page.locator('#work')).toHaveAttribute('data-two', ''); await is(page, 'work', ''); expect(await sees(page)).toEqual({ table: true, whole: true }); await is(page, '', lines(3)); expect(await page.locator('#rows [tabindex]').count()).toBe(0);
  await page.locator('[value="2"]').click(); await page.getByRole('menuitem', { name: 'Open' }).click(); expect((await told(page)).filter(e => e.of === 'work').map(e => [e.row, e.value])).toEqual([['2', 'open']]); await key(page, 'ArrowDown', 'Actions for 3');
  await open(page, table(lines(3), { menu: false }), { css: CSS }); await page.locator('[value="2"]').click(); expect(await has(page)).toBe('Actions for 2'); await expect(page.locator('[value="2"]')).not.toHaveAttribute('aria-haspopup'); await key(page, 'ArrowDown', 'Actions for 3');
});
test('axe finds nothing: with rows, on their way, failed, with none, with the menu open; and nothing here alone', async ({ page }) => {
  const clean = async (what: string) => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${what}: ${v.id}`)).toEqual([]);
  await open(page, `<main><h1>Page</h1>${bare('work-table')}</main>`); await clean('rows'); await expect(page.getByRole('table', { name: 'Invoices of this year' })).toBeVisible();
  await page.locator('[value="1041"]').click(); await expect(page.getByRole('menu', { name: 'Actions for invoice 1041' })).toBeVisible(); await clean('menu'); await page.keyboard.press('Escape');
  for (const state of ['work', 'failed', 'done']) { await page.evaluate(state => { const e = document.querySelector<HTMLElement>('[data-part="work-table"]')!; e.querySelector('tbody')!.replaceChildren(); e.dataset.is = state; }, state); await drawn(page); await clean(state); }
  await expect(page.getByRole('heading', { name: 'No invoices this year' })).toBeVisible(); expect(await at(page)).toContain('No invoices this year');
  await open(page, `<main><h1>Page</h1><h2>Work</h2>${bare('nothing-here')}</main>`); await clean('alone'); await press(page, 'Tab', 'Write the first one');
});
