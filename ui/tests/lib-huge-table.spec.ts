// A table of 10,000 rows of which some are in the page: which rows it asks for, the room of the others, the place and the ticks after a scroll, by key alone, and what a screen reader is told.
// Read: www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/, table/ and grid/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

const HIGH = 30;
/** ticks: round pick-rows; acts: a button in each row. */
const table = ({ total = 10000, ticks = true, acts = false, more = '', rows = '', head = '' } = {}) => {
  const work = `<div data-part="work-table" data-el="work-table" id="work"><div data-part="table" data-el="table" id="box"><table data-el="grid" id="grid"><caption>Orders</caption><thead><tr>${ticks ? '<td data-tick><input type="checkbox" id="lead" aria-label="Tick all"></td>' : ''}<th scope="col" data-names data-longest="Customer 10,000"><button type="button">Name</button></th><th scope="col" data-number data-longest="10,000"><button type="button">No</button></th><th scope="col"${head}>Words</th>${acts ? '<td data-act></td>' : ''}</tr></thead><tbody id="rows">${rows}</tbody></table></div><div data-el="foot"><p data-el="place" id="place" data-text="{from} to {to} of {total}">0</p></div>${acts ? '<div data-part="menu" data-el="menu" id="menu" popover><button type="button" data-el="item" value="void">Void</button></div>' : ''}</div>`;
  return `<button type="button" id="before">Before</button><div data-part="huge-table" data-el="huge-table" id="huge" data-total="${total}"${more}>${ticks ? `<div data-part="pick-rows" data-el="pick-rows" id="pick">${work}<textarea data-el="value" hidden autocomplete="off"></textarea><input type="checkbox" data-el="entire" hidden><div data-part="act-on-many" data-el="acts" id="many" data-none="None" data-one="1 ticked" data-text="{count} ticked"><p data-el="said" id="said">None</p><button type="button" data-el="clear" id="clear">Clear</button></div></div>` : work}</div><button type="button" id="after">After</button>`;
};
const CSS = `#box { height: 330px; width: 520px } th, td { box-sizing: border-box; height: ${HIGH}px; padding: 0 8px; background: Canvas } input { margin: 0 } td button { min-height: 0; height: 20px } #many { height: 40px } #huge.high :is(th, td) { height: 48px }`;
/** An app: a list of numbers, 10000 down to 1. window.late: ms until the words of a row are there; window.anew: all rows are written again, as with innerHTML; window.gone: rows that cannot be ticked. */
const APP = `const { putRows, showRows, goToRow } = lib['huge-table'], huge = one('#huge'), total = +huge.dataset.total, w = window;
Object.assign(w, { list: Array.from({ length: total }, (_, i) => total - i), asked: [], showRows, goToRow, picksOf: lib['pick-rows'].picksOf, late: 0, anew: false, off: [], quiet: false });
const kind = n => !!one('#lead') && n, cells = (n, off) => (one('#lead') ? '<td data-tick><input type="checkbox" value="' + n + '" aria-label="Tick ' + n + '"' + (off ? ' disabled' : '') + '></td>' : '') + '<th scope="row">Customer ' + n + '</th><td data-number>' + n + '</td><td>' + 'word '.repeat(n > 9900 ? 1 : 1 + n % 30) + '</td>' + (one('#menu') ? '<td data-act><button type="button" value="' + n + '" aria-label="Acts of ' + n + '"></button></td>' : '');
w.make = at => { const tr = document.createElement('tr'), n = w.list[at]; if (!w.late) tr.innerHTML = cells(n, w.off.includes(n)); else { tr.setAttribute('aria-busy', 'true'); tr.innerHTML = cells(n).replace(/<input[^>]*>|<button.*?button>/g, ''); setTimeout(() => { tr.innerHTML = cells(n, w.off.includes(n)); tr.removeAttribute('aria-busy'); }, w.late); } return tr; };
huge.addEventListener('partchange', ({ detail: d }) => {
  if (d.rows) { w.asked.push(d); if (w.quiet) return; if (w.anew) one('#rows').innerHTML = d.rows.map(at => { const tr = w.make(at); tr.dataset.at = at; return tr.outerHTML; }).join(''); else putRows(huge, d, w.make); }
  if (d.order) w.list.sort((a, b) => (a - b) * (d.order === 'ascending' ? 1 : -1));
  if (d.span && !w.silent) { const [from, to] = d.span.map(v => w.list.indexOf(+v)).sort((a, b) => a - b); d.values = w.list.slice(from, to + 1).filter(n => !w.off.includes(n)); }
});`;
const start = (page: Page, more = {}, { css = '', ...rest } = {} as any) => open(page, table(more), { css: CSS + css, app: APP, ...rest });
const run = async (page: Page, f: string) => { const out = await page.evaluate(`{ const { one, root } = window; ${f} }`); await drawn(page); await drawn(page); return out as any; };
const to = (page: Page, top: number) => run(page, `one('#box').scrollTop = ${top};`);
/** What a person sees: the first row and the last one of which one sees the middle, by what stands there. */
const seen = (page: Page) => page.evaluate(() => {
  const { one, root } = window as any, r = one('#box').getBoundingClientRect(), head = one('thead th').getBoundingClientRect(), rows = [...root.querySelectorAll('#rows tr')].filter((e: any) => { const b = e.getBoundingClientRect(), y = b.top + 15; return y > head.bottom && y < r.top + one('#box').clientHeight; }).map((e: any) => +e.querySelector('th').textContent.replace('Customer ', ''));
  return { first: rows[0], last: rows.at(-1), many: rows.length, top: one('#box').scrollTop, place: one('#place').textContent };
});
const has = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.getAttribute('aria-label') ?? (e.id && !e.id.startsWith('part-') ? e.id : e.textContent.trim()); });
/** Is the row of the focus in view in full? */
const inView = (page: Page) => page.evaluate(() => { const { one, root } = window as any, b = root.activeElement.closest('tr').querySelector('th').getBoundingClientRect(), top = one('thead th').getBoundingClientRect().bottom, r = one('#box').getBoundingClientRect(); return b.top >= top - 1 && b.top + 30 <= r.top + one('#box').clientHeight + 1; });
const key = async (page: Page, name: string, want: string) => { await page.keyboard.press(name); expect(await has(page), name).toBe(want); expect(await inView(page), `${name}: in view`).toBe(true); await drawn(page); };
const picks = (page: Page) => page.evaluate(() => { const { all, values, except, count } = (window as any).picksOf((window as any).one('#pick')); return { all, values: values.map(Number), except: except.map(Number), count }; });
const tick = (page: Page, n: number) => page.getByRole('checkbox', { name: `Tick ${n}`, exact: true });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 600 } });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root' : 'in the document'}: a scroll shows the right rows, the bar is that of the whole list, and few rows are in the page`, async ({ page }) => {
  await start(page, {}, { shadow });
  const high = await page.evaluate(() => { const { one } = window as any; return one('#box').scrollHeight - one('caption').offsetHeight - one('thead').offsetHeight; }); expect(Math.abs(high - 10000 * HIGH)).toBeLessThan(2);
  expect(await seen(page)).toMatchObject({ first: 10000, top: 0, place: expect.stringMatching(/^1 to \d+ of 10,000$/) });
  for (const at of [700, 150000, 149000, 90, 299000, 1e9, 0]) {
    await to(page, at); const now = await seen(page), begin = await page.evaluate(() => { const { one } = window as any; return Math.max(0, one('#box').scrollTop - one('caption').offsetHeight); });
    expect(now.first, `at ${at}`).toBe(10000 - Math.round(begin / HIGH - .01)); expect(now.first - now.last + 1, 'no hole').toBe(now.many); expect(now.many).toBeGreaterThan(8);
    expect(now.place).toMatch(new RegExp(`^${(Math.floor(begin / HIGH + .02) + 1).toLocaleString('en')} to [\\d,]+ of 10,000$`)); expect(await page.locator('#rows tr').count()).toBeLessThan(70);
  }
  await to(page, 1e9); expect((await seen(page)).last).toBe(1);
});
test('a small step asks for nothing, and a row that is there stays the same', async ({ page }) => {
  await start(page); await to(page, 3000); await run(page, "window.asked.length = 0; window.node = one('[data-at=\"100\"]');"); await to(page, 3090); expect(await run(page, 'window.asked.length')).toBe(0);
  await to(page, 3600); const asked = await run(page, 'window.asked.map(d => [d.rows[0], d.rows.at(-1), d.fresh])'); expect(asked.length).toBe(1); expect(asked[0][2]).toBe(false); expect(asked[0][0]).toBeLessThan(118); expect(asked[0][1]).toBeGreaterThan(130);
  expect(await run(page, "window.node === one('[data-at=\"100\"]')")).toBe(true);
});
test('a screen reader gets the number of the list and of each row, with the head as row 1', async ({ page }) => {
  await start(page); const is = () => page.evaluate(() => { const { one, root } = window as any; return { count: one('#grid').getAttribute('aria-rowcount'), head: one('thead tr').getAttribute('aria-rowindex'), wrong: [...root.querySelectorAll('#rows tr')].filter((e: any) => +e.getAttribute('aria-rowindex') !== 10002 - +e.querySelector('th').textContent.replace('Customer ', '')).length }; });
  expect(await is()).toEqual({ count: '10001', head: '1', wrong: 0 }); await tick(page, 9999).focus(); /* WebKit scrolls to it a moment later, and would take the next line back */ await drawn(page); await to(page, 200000); expect(await is()).toEqual({ count: '10001', head: '1', wrong: 0 });
  const cdp = await page.context().newCDPSession(page).catch(() => null);
  if (cdp) { const { nodes } = await cdp.send('Accessibility.getFullAXTree'), rows = nodes.filter((n: any) => !n.ignored && n.role?.value === 'row'); expect(rows.length, 'the room that is kept is no row').toBe(await page.locator('tr').count()); }
  await run(page, "window.list = window.list.slice(0, 40); window.showRows(one('#huge'), 40);"); expect((await is()).count).toBe('41'); expect((await seen(page)).last).toBe(9961);
});
test('no column moves while one scrolls, a number is never cut, and all rows are of one height', async ({ page }) => {
  await start(page, { acts: true }, { css: '#box { width: 300px !important }' }); const wide = () => page.locator('thead tr > *').evaluateAll(all => all.map(e => Math.round(e.getBoundingClientRect().width))), was = await wide();
  for (const at of [5000, 280000, 299999]) { await to(page, at); expect(await wide()).toEqual(was); expect(await page.evaluate(() => [...(window as any).root.querySelectorAll('#rows tr:not([data-gap])')].filter((e: any) => Math.abs(e.getBoundingClientRect().height - 30) > .1 || [...e.querySelectorAll('[data-number]')].some((c: any) => c.scrollWidth > c.clientWidth + 1) || e.querySelector('th').scrollWidth > e.querySelector('th').clientWidth + 1).length)).toBe(0); }
});
test('what is ticked stays after a scroll, and is there again', async ({ page }) => {
  await start(page); await tick(page, 9998).click(); await to(page, 150000); await tick(page, 4990).click(); await run(page, 'root.activeElement.blur();'); await to(page, 290000); expect(await page.locator('[value="9998"], [value="4990"]').count()).toBe(0); expect(await page.locator('#lead').evaluate((e: any) => [e.checked, e.indeterminate]), 'of the list, and not of the rows that are here').toEqual([false, true]); expect(await picks(page)).toMatchObject({ values: [9998, 4990], count: 2 }); await expect(page.locator('#said')).toHaveText('2 ticked');
  await to(page, 0); await expect(tick(page, 9998)).toBeChecked(); await expect(tick(page, 9997)).not.toBeChecked(); await to(page, 150000); await expect(tick(page, 4990)).toBeChecked();
});
test('the tick in the head and Control+A are for all of the list', async ({ page }) => {
  await start(page); await page.locator('#lead').click(); expect(await picks(page)).toEqual({ all: true, values: [], except: [], count: 10000 }); await expect(page.locator('#said')).toHaveText('10,000 ticked'); await to(page, 200000); await expect(tick(page, 3330)).toBeChecked();
  await tick(page, 3330).click(); expect(await picks(page)).toMatchObject({ all: true, except: [3330], count: 9999 }); expect(await page.locator('#lead').evaluate((e: any) => e.indeterminate)).toBe(true);
  await page.locator('#lead').click(); expect((await picks(page)).count).toBe(10000); await page.locator('#lead').click(); expect(await picks(page)).toMatchObject({ all: false, count: 0 });
  await tick(page, 3331).focus(); await told(page); await page.keyboard.press('Control+a'); expect((await picks(page)).count).toBe(10000); await page.keyboard.press('Control+a'); expect((await told(page)).filter((e: any) => e.of === 'pick').length, 'nothing new, nothing told').toBe(1);
});
test('Shift ticks all from the one to the other, also those that are not here: the app says which', async ({ page }) => {
  await start(page); await run(page, 'window.off = [9000];'); await tick(page, 9995).click(); await to(page, 60000); await tick(page, 7995).click({ modifiers: ['Shift'] });
  const now = await picks(page); expect(now.count).toBe(2000); expect(now.values).not.toContain(9000); expect(now.values).toContain(8000); expect([Math.min(...now.values), Math.max(...now.values)]).toEqual([7995, 9995]);
  // an app that does not answer: the one row
  await page.locator('#clear').click(); await run(page, 'window.silent = true;'); await tick(page, 7990).click({ modifiers: ['Shift'] }); expect((await picks(page)).values).toEqual([7990]);
});
test('the row with the focus stays in the page when one scrolls away, and the arrows go on from there', async ({ page }) => {
  await start(page); await tick(page, 9998).focus(); await run(page, 'window.node = root.activeElement;'); await to(page, 210000); expect(await run(page, 'window.node === root.activeElement && window.node.isConnected')).toBe(true); expect(await has(page)).toBe('Tick 9998'); const far = await seen(page); expect(far.first).toBeLessThan(3100); expect(far.first - far.last + 1).toBe(far.many);
  await key(page, 'ArrowDown', 'Tick 9997'); expect((await seen(page)).first).toBeGreaterThan(9980);
  // from below, over the room under the last row
  await key(page, 'End', 'Tick 1'); await to(page, 0); expect((await seen(page)).first).toBe(10000); expect(await has(page)).toBe('Tick 1'); await key(page, 'ArrowUp', 'Tick 2');
});
test('a key on a row that is out of view brings it back first', async ({ page }) => {
  await start(page, { acts: true }); await tick(page, 9998).focus(); await to(page, 150000); await page.keyboard.press('Space'); expect(await inView(page)).toBe(true); expect((await picks(page)).values).toEqual([9998]);
  await page.keyboard.press('Tab'); expect(await has(page)).toBe('Acts of 9998'); await to(page, 150000); await page.keyboard.press('Enter'); await expect(page.getByRole('menuitem', { name: 'Void' })).toBeVisible(); expect((await seen(page)).first).toBeGreaterThan(9980);
});
test('by key through 10,000 rows: one on, a page on, to the end and back, and the row is always there', async ({ page }) => {
  await start(page); await tick(page, 10000).focus(); await key(page, 'ArrowUp', 'Tick 10000'); await key(page, 'ArrowDown', 'Tick 9999'); for (let i = 0; i < 40; i++) await page.keyboard.press('ArrowDown'); expect(await has(page)).toBe('Tick 9959'); expect(await inView(page)).toBe(true);
  await key(page, 'PageDown', 'Tick 9950'); await key(page, 'PageUp', 'Tick 9959'); await key(page, 'End', 'Tick 1'); await key(page, 'ArrowDown', 'Tick 1'); await key(page, 'PageUp', 'Tick 10'); await key(page, 'Home', 'Tick 10000'); await key(page, 'ArrowDown', 'Tick 9999'); await key(page, 'PageDown', 'Tick 9990'); await key(page, 'ArrowUp', 'Tick 9991'); await key(page, 'ArrowUp', 'Tick 9992');
  await key(page, 'Shift+ArrowDown', 'Tick 9991'); expect((await picks(page)).values).toEqual([9992, 9991]); await to(page, 100000); await key(page, 'Shift+ArrowDown', 'Tick 9990'); expect((await picks(page)).values).toEqual([9992, 9991, 9990]);
  // one that is off is passed, and at the end one goes back to the last that is not
  await run(page, "window.off = [9988, 1, 2]; window.showRows(one('#huge'));"); expect(await has(page)).toBe('Tick 9990'); await key(page, 'ArrowDown', 'Tick 9989'); await key(page, 'ArrowDown', 'Tick 9987'); await key(page, 'End', 'Tick 3'); await key(page, 'ArrowUp', 'Tick 4'); await key(page, 'PageDown', 'Tick 3');
});
test('the Tab key comes in at a row that one sees, and goes back to the one of before', async ({ page }) => {
  await start(page, { acts: true }); await tick(page, 9998).focus(); await page.locator('#after').focus(); await to(page, 25); await key(page, 'Shift+Tab', 'Acts of 9998'); await key(page, 'Shift+Tab', 'Tick 9998'); await page.locator('#before').focus(); await to(page, 150015);
  const { first } = await seen(page), stops = await page.locator('#rows [tabindex="0"]').evaluateAll(all => all.map(e => (e as any).value)); expect(new Set(stops).size, stops.join()).toBe(1); expect(stops.length).toBe(2); expect(first - +stops[0]).toBeGreaterThanOrEqual(0); expect(first - +stops[0]).toBeLessThan(2);
  const top = (await seen(page)).top; await page.locator('thead button').last().focus(); await drawn(page); expect((await seen(page)).top, 'the head has the focus').toBe(top); await key(page, 'Tab', `Tick ${stops[0]}`); expect((await seen(page)).top, 'nothing moves').toBe(top); await key(page, 'Tab', `Acts of ${stops[0]}`); await key(page, 'ArrowDown', `Acts of ${+stops[0] - 1}`); await key(page, 'End', 'Acts of 1');
});
test('straight in a dialog, with a height of its own: the rows are seen, the head stays, and the last ones come', async ({ page }) => {
  for (const high of ['height: 300px', 'max-height: 300px; height: 90vh']) {
    await open(page, `<dialog id="d" style="${high}">${table()}</dialog>`, { css: `${CSS} #box { height: auto }`, app: `${APP} root.getElementById('d').showModal();` }); await drawn(page); await drawn(page);
    const { first, many } = await seen(page); expect(first, high).toBe(10000); expect(many, high).toBeGreaterThan(3); expect(many, high).toBeLessThan(40);
    await to(page, 1e9); await to(page, 1e9); const end = await seen(page); expect(end.last, high).toBe(1); expect(end.many, high).toBeGreaterThan(3);
    expect((await page.locator('#box').boundingBox())!.height, 'the height of the dialog is its limit').toBeLessThanOrEqual(300); await expect(page.locator('[data-flat]')).toHaveCount(0);
  }
});
test('a head sorts the list and not the rows that are here: the app does it, and one is at the top', async ({ page }) => {
  await start(page); await to(page, 90000); await told(page); await page.getByRole('button', { name: 'No' }).click(); await drawn(page); expect(await seen(page)).toMatchObject({ first: 1, top: 0 }); expect(await page.locator('thead [aria-sort]').evaluateAll(all => all.map(e => [e.textContent, e.getAttribute('aria-sort')]))).toEqual([['No', 'ascending']]);
  expect((await run(page, 'window.asked.at(-1).fresh'))).toBe(true); await page.getByRole('button', { name: 'No' }).click(); await drawn(page); expect((await seen(page)).first).toBe(10000); await to(page, 1e9); expect((await seen(page)).last).toBe(1);
  // the app says no
  await run(page, "window.no = d => d.order; window.asked.length = 0;"); const name = (await page.getByRole('button', { name: 'Name' }).boundingBox())!; /* by its place: Playwright scrolls to a button before a click, in WebKit also to one of a head that sticks */ await page.mouse.click(name.x + name.width / 2, name.y + name.height / 2); await drawn(page); expect(await run(page, 'window.asked.length')).toBe(0); expect((await seen(page)).last).toBe(1);
});
test('another list: shorter, none, longer again; and a row that goes gives the focus to the one in its place', async ({ page }) => {
  await start(page, { acts: true }); await to(page, 299000); await run(page, "window.list = window.list.slice(0, 500); window.showRows(one('#huge'), 500);"); expect(await seen(page)).toMatchObject({ last: 9501, place: expect.stringContaining('to 500 of 500') });
  await page.getByRole('button', { name: 'Acts of 9505' }).click(); await page.getByRole('menuitem', { name: 'Void' }).click(); await run(page, "window.list = window.list.filter(n => n !== 9505); window.showRows(one('#huge'), 499);"); expect(await has(page)).toBe('Acts of 9504');
  await run(page, "window.list = []; window.showRows(one('#huge'), 0);"); await expect(page.locator('#rows tr')).toHaveCount(0); expect(await page.locator('#place').textContent()).toBe('');
  await run(page, "window.list = Array.from({ length: 10000 }, (_, i) => 10000 - i); window.showRows(one('#huge'), 10000, { top: true });"); expect(await seen(page)).toMatchObject({ first: 10000, top: 0 });
});
test('rows that are higher now: the one at the top stays there', async ({ page }) => {
  await start(page); await to(page, 120000 + 18); const was = await seen(page); await run(page, "one('#huge').classList.add('high');"); await drawn(page); const now = await seen(page); expect(Math.abs(now.first - was.first)).toBeLessThanOrEqual(1); expect(now.first - now.last + 1).toBe(now.many); await run(page, "one('#huge').classList.remove('high');"); await drawn(page); expect((await seen(page)).first).toBe(was.first);
});
test('rows on their way: they are there at once with no words, and a key waits for its row', async ({ page }) => {
  await start(page); await tick(page, 9998).focus(); await run(page, 'window.late = 150;'); await page.keyboard.press('End'); expect(await has(page)).toBe('Tick 9998'); await page.keyboard.press('ArrowUp'); await expect.poll(() => has(page)).toBe('Tick 2'); expect(await inView(page)).toBe(true);
  // who scrolls away meanwhile is not called back
  await page.keyboard.press('Home'); await page.locator('#box').hover(); await page.mouse.wheel(0, 90000); await page.waitForTimeout(350); expect(await has(page)).toBe('Tick 2'); expect((await seen(page)).top).toBeGreaterThan(1000); await page.mouse.wheel(0, -200000); await page.waitForTimeout(350); expect((await seen(page)).first).toBe(10000); expect(await has(page)).toBe('Tick 2');
});
test('who goes elsewhere while a row is on its way is not called back: a head, a place outside, nowhere', async ({ page }) => {
  await start(page); await run(page, 'window.late = 120;');
  for (const away of ['thead button', '#after', '']) { await tick(page, 9998).focus(); await page.keyboard.press('End'); if (away) await page.locator(away).first().focus(); else await run(page, 'root.activeElement.blur();'); const was = await has(page); await page.waitForTimeout(250); expect(await has(page), away).toBe(was); await to(page, 0); await page.waitForTimeout(200); }
});
test('rows on their way: a row that is off is passed when it is there, and one that went gives the focus to the next when that is there', async ({ page }) => {
  await start(page, { acts: true }); await tick(page, 9998).focus(); await run(page, 'window.late = 120; window.off = [1];'); await page.keyboard.press('End'); await expect.poll(() => has(page)).toBe('Tick 2'); expect(await inView(page)).toBe(true);
  await page.keyboard.press('Home'); await expect.poll(() => has(page)).toBe('Tick 10000'); await key(page, 'Tab', 'Acts of 10000'); await run(page, "window.list = window.list.slice(1); window.showRows(one('#huge'), 9999);"); await expect.poll(() => has(page)).toBe('Acts of 9999');
});
test('Shift and an arrow go past a row that is off', async ({ page }) => {
  await start(page); await run(page, "window.off = [9997]; window.showRows(one('#huge'));"); await tick(page, 9999).focus(); await key(page, 'Shift+ArrowDown', 'Tick 9998'); await key(page, 'Shift+ArrowDown', 'Tick 9996'); await key(page, 'Shift+ArrowDown', 'Tick 9995'); expect((await picks(page)).values).toEqual([9999, 9998, 9996, 9995]);
});
for (const acts of [false, true]) test(`an app that writes all rows anew a moment later: one can scroll away, ${acts ? 'from a button' : 'from a tick'}`, async ({ page }) => {
  await start(page, { acts: true }); await run(page, "window.quiet = true; one('#huge').addEventListener('partchange', ({ detail: d }) => { if (d.rows) setTimeout(() => { one('#rows').innerHTML = d.rows.map(at => { const tr = window.make(at); tr.dataset.at = at; return tr.outerHTML; }).join(''); }, 20); });");
  const name = acts ? 'Acts of 9998' : 'Tick 9998'; await (acts ? page.getByRole('button', { name, exact: true }) : tick(page, 9998)).focus(); await page.keyboard.press('Shift'); await to(page, 60000); await page.waitForTimeout(150); expect((await seen(page)).top).toBe(60000); expect(await has(page)).toBe(name);
});
test('an app that writes all rows anew: the focus stays, and nothing moves', async ({ page }) => {
  await start(page); await run(page, 'window.anew = true;'); await tick(page, 9998).focus(); await to(page, 150000); expect(await has(page)).toBe('Tick 9998'); expect(await seen(page)).toMatchObject({ first: expect.any(Number), top: 150000 }); await key(page, 'ArrowDown', 'Tick 9997');
});
test('to a row of the list in code, and a box with no height does not draw 10,000 rows', async ({ page }) => {
  await start(page); await run(page, "window.goToRow(one('#huge'), 6000);"); const { first, last } = await seen(page); expect(Math.abs((first + last) / 2 - 4000)).toBeLessThan(2);
  await start(page, {}, { css: '#box { height: auto !important }' }); expect(await page.locator('#rows tr').count()).toBeLessThan(280);
});
test('a list that comes later, and rows that the page came with', async ({ page }) => {
  await start(page, { total: 0 }); await expect(page.locator('#rows tr')).toHaveCount(0); await run(page, "window.list = Array.from({ length: 10000 }, (_, i) => 10000 - i); window.showRows(one('#huge'), 10000);"); expect(await seen(page)).toMatchObject({ first: 10000 }); await to(page, 60000); expect((await seen(page)).first).toBeLessThan(8010);
  await open(page, bare('huge-table')); expect(await page.locator('tbody tr').count()).toBe(5); await expect(page.locator('[data-el="place"]')).toHaveText('1 to 5 of 5'); await expect(page.locator('table')).toHaveAttribute('aria-rowcount', '6');
});
test('data-controlled: the library asks and keeps the room, and writes no state', async ({ page }) => {
  await start(page, { more: ' data-controlled' }); await to(page, 150000); expect((await seen(page)).first).toBeLessThan(5010); expect(await page.locator('[aria-rowindex], [aria-rowcount]').count()).toBe(0); expect(await page.locator('#place').textContent()).toBe('0');
});
test('with own-columns round it: a row that comes later has the columns of now', async ({ page }) => {
  const line = (c: string) => `<li data-line="${c}"><label><input type="checkbox" checked>${c}</label><button type="button" value="later" aria-label="${c}: later"></button></li>`;
  const html = table({ ticks: false }).replace('<div data-part="huge-table"', '<div data-part="own-columns" id="own"><div data-part="huge-table"').replace('<button type="button" id="after">', `<div data-part="popover" data-el="box" id="columns" popover><ul data-el="list">${['name', 'no', 'words'].map(line).join('')}</ul></div></div><button type="button" id="after">`).replace('<th scope="col" data-names', '<th scope="col" data-column="name" data-stays data-names').replace('<th scope="col" data-number', '<th scope="col" data-column="no" data-number').replace('<th scope="col">Words', '<th scope="col" data-column="words">Words');
  await open(page, html, { css: CSS, app: `${APP} const plain = w.make; w.make = at => { const tr = plain(at); ['name', 'no', 'words'].forEach((c, i) => { tr.cells[i].dataset.column = c; }); return tr; };` });
  await run(page, "lib['own-columns'].setColumns(one('#own'), [{ column: 'name', wide: 200 }, { column: 'words', wide: null }, { column: 'no', hidden: true }]);"); await to(page, 150000);
  expect(await page.evaluate(() => [...(window as any).root.querySelectorAll('#rows tr')].filter((e: any) => [...e.cells].map((c: any) => c.dataset.column + (c.hidden ? '-' : '')).join() !== 'name,words,no-').length)).toBe(0); expect(await page.locator('thead [data-column="name"]').evaluate(e => Math.round(e.getBoundingClientRect().width))).toBe(200);
});
test('from right to left, and at 390 px: the names stay at their side', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 }); await start(page, {}, { dir: 'rtl', css: '#box { width: 360px !important } thead th:last-child { min-width: 500px }' }); await to(page, 150000); await run(page, "one('#box').scrollLeft = -200;");
  const [box, name] = await page.evaluate(() => { const { one, root } = window as any; return [one('#box').getBoundingClientRect(), [...root.querySelectorAll('#rows tr')][30].cells[0].getBoundingClientRect()].map((r: any) => r.right); }); expect(Math.abs(box - name)).toBeLessThan(2);
});
test('axe finds nothing: at the top, far down with the focus on a row that is out of view, and with rows on their way', async ({ page }) => {
  await start(page, { acts: true }); const faults = async () => (await new AxeBuilder({ page }).include('#huge').analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`);
  expect(await faults()).toEqual([]); await tick(page, 9998).focus(); await to(page, 150000); expect(await faults()).toEqual([]); await run(page, 'window.late = 60000;'); await to(page, 20000); expect(await faults()).toEqual([]);
});
