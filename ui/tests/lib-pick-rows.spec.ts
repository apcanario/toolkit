// Rows that one ticks, and the line for many, on the bare markup: one, some, all of the page, all of the list; what is said; by key alone; a sort, a filter and another page; what a person does with them.
// Read: www.w3.org/WAI/ARIA/apg/patterns/checkbox/, listbox/, grid/ and toolbar/, and WCAG 2.2, 4.1.3.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { steady } from './steady';
import { drawn, drawnAfter } from './drawn';

const line = (n: number, more = '') => `<tr><td data-tick><input type="checkbox" value="${n}" aria-label="Tick ${n}"${more}></td><th scope="row">Customer ${n}</th><td>${n}</td>${[3, 5, 7].map(i => `<td data-number>${n * i % 97}</td>`).join('')}<td data-act><button type="button" value="${n}" aria-label="Actions for ${n}"></button></td></tr>`;
const lines = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => line(from + i)).join('');
const tools = ['remind', 'paid', 'void'], WORDS = 'data-none="Nothing is ticked" data-one="1 order ticked" data-text="{count} orders ticked"';
const many = (more = '') => `<div data-part="act-on-many" data-el="acts" id="many" ${WORDS}${more}><p data-el="said" id="said">Nothing is ticked</p><button type="button" data-el="clear" id="clear">None</button><button type="button" data-el="every" id="every" hidden>All of them</button><div data-part="toolbar" data-el="toolbar" id="bar" aria-label="With the ticked">${tools.map(t => `<button type="button" data-el="tool" value="${t}">${t}</button>`).join('')}<button type="button" data-el="more" popovertarget="rest" data-away>More</button><div data-part="menu" data-el="menu" id="rest" popover>${tools.map(t => `<button type="button" data-el="item" value="${t}">${t}</button>`).join('')}</div></div></div>`;
const list = (rows: string, { more = ' data-total="4000"', picked = '', fixed = '' } = {}) => `<button type="button" id="before">Before</button><form id="form"><div data-part="pick-rows" data-el="pick-rows" id="pick"${more}><div data-part="work-table" data-el="work-table" id="work"${fixed}><div data-part="table" data-el="table" id="box" style="max-height: 300px"><table data-el="grid"><caption>Orders</caption><thead><tr><td data-tick><input type="checkbox" id="lead" aria-label="Tick all on this page"></td><th scope="col"><button type="button">Name</button></th><th scope="col" data-number><button type="button">No</button></th>${['A', 'B', 'C'].map(n => `<th scope="col" data-number><button type="button">${n}</button></th>`).join('')}<td data-act></td></tr></thead><tbody id="rows">${rows}</tbody></table></div><div data-part="nothing-here" data-el="none" id="none" hidden><h2 data-el="title">No orders</h2></div></div>
<textarea data-el="value" name="orders" autocomplete="off" hidden>${picked}</textarea><input type="checkbox" data-el="entire" name="all" hidden>${many()}</div></form><button type="button" id="after">After</button>`;
const CSS = 'th, td { padding: 6px 10px; background: Canvas } #work { width: 560px } #many { height: 44px; width: 560px }';
const app = "window.mod = lib['pick-rows'];";

/** What a person sees: the ticked rows of the page, the tick in the head, and the words. */
const is = (page: Page) => page.evaluate(() => { const { one, root } = window as any, lead = one('#lead'); return { on: [...root.querySelectorAll('#rows input')].filter((e: any) => e.checked).map((e: any) => +e.value), lead: lead.indeterminate ? lead.checked ? 'some and all' : 'some' : lead.checked ? 'all' : 'none', says: one('#said').textContent }; });
const picks = (page: Page) => page.evaluate(() => { const { all, values, except, count } = (window as any).mod.picksOf((window as any).one('#pick')); return { all, values: values.map(Number), except: except.map(Number), count }; });
const has = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.getAttribute('aria-label') ?? (e.id && !e.id.startsWith('part-') ? e.id : e.textContent.trim()); });
const key = async (page: Page, name: string, want: string) => { await page.keyboard.press(name); expect(await has(page), name).toBe(want); };
const mine = async (page: Page) => (await told(page)).filter(e => e.of === 'pick').map(({ of, tool, ...rest }) => rest);
const run = async (page: Page, f: string) => { await page.evaluate(`{ const { one, root, mod, sync } = window; ${f} }`); await drawn(page); };
const tick = (page: Page, n: number) => page.getByRole('checkbox', { name: `Tick ${n}`, exact: true });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 600 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('one, some with Shift, all on this page, none: the ticks, the box in the head and the words say the same', async ({ page }) => {
    await open(page, list(lines(1, 9)), { shadow, css: CSS, app }); expect(await is(page)).toEqual({ on: [], lead: 'none', says: 'Nothing is ticked' });
    await tick(page, 2).click(); expect(await is(page)).toEqual({ on: [2], lead: 'some', says: '1 order ticked' });
    await tick(page, 5).click({ modifiers: ['Shift'] }); expect(await is(page)).toEqual({ on: [2, 3, 4, 5], lead: 'some', says: '4 orders ticked' });
    expect(await mine(page)).toEqual([{ all: false, values: ['2'], except: [], count: 1, on: true, row: '2' }, { all: false, values: ['2', '3', '4', '5'], except: [], count: 4, on: true, row: '5' }]);
    // back up, and off: what the row that was pressed gets, all of them get
    await tick(page, 3).click({ modifiers: ['Shift'] }); expect((await is(page)).on).toEqual([2]);
    await page.locator('#lead').click(); expect(await is(page)).toEqual({ on: [1, 2, 3, 4, 5, 6, 7, 8, 9], lead: 'all', says: '9 orders ticked' }); await page.locator('#lead').click(); expect(await is(page)).toEqual({ on: [], lead: 'none', says: 'Nothing is ticked' });
    // a click with no Shift after one with it is one row
    await tick(page, 1).click(); await tick(page, 6).click(); expect((await is(page)).on).toEqual([1, 6]); await page.locator('#clear').click(); expect((await is(page)).on).toEqual([]);
  });
  test('how many is said in a live region that is always there, and the line keeps its place', async ({ page }) => {
    await open(page, list(lines(1, 4)), { shadow, css: CSS, app }); const said = page.getByRole('status').filter({ hasText: 'ticked' }), high = () => page.locator('#many').boundingBox(), was = await high();
    await run(page, "window.heard = []; window.node = one('#said'); new MutationObserver(() => window.heard.push(one('#said').textContent)).observe(one('#said'), { characterData: true, childList: true, subtree: true });");
    await expect(said).toHaveText('Nothing is ticked'); for (const name of ['#clear', '#every', '#bar']) await expect(page.locator(name)).toBeHidden();
    await tick(page, 1).click(); await expect(said).toHaveText('1 order ticked'); await tick(page, 2).click(); await tick(page, 2).click(); await tick(page, 1).click(); await expect(page.locator('#bar')).toBeHidden(); expect(await high()).toEqual(was);
    expect(await page.evaluate(() => [(window as any).heard, (window as any).node === (window as any).one('#said')])).toEqual([['1 order ticked', '2 orders ticked', '1 order ticked', 'Nothing is ticked'], true]);
    // the same number, other rows of the app: nothing to say
    await run(page, `one('#rows').innerHTML = '${lines(5, 8)}';`); expect(await page.evaluate(() => (window as any).heard.length)).toBe(4);
  });
});
test('by key: one stop for all ticks, the arrows go, Space ticks, Shift takes some, Control+A all, Escape none', async ({ page }) => {
  await open(page, list(lines(1, 30)), { css: CSS, app }); await page.locator('#before').focus();
  await key(page, 'Tab', 'box'); await key(page, 'Tab', 'Tick all on this page'); for (const n of ['Name', 'No', 'A', 'B', 'C']) await key(page, 'Tab', n);
  await key(page, 'Tab', 'Tick 1'); await key(page, 'ArrowUp', 'Tick 1'); await key(page, 'ArrowDown', 'Tick 2'); await key(page, 'PageDown', 'Tick 12'); await key(page, 'End', 'Tick 30'); await key(page, 'ArrowDown', 'Tick 30'); await key(page, 'PageUp', 'Tick 20'); await key(page, 'Home', 'Tick 1');
  expect((await is(page)).on).toEqual([]); await page.keyboard.press('Space'); await key(page, 'ArrowDown', 'Tick 2'); await key(page, 'ArrowDown', 'Tick 3'); await key(page, 'ArrowDown', 'Tick 4'); await page.keyboard.press('Shift+Space'); expect((await is(page)).on).toEqual([1, 2, 3, 4]);
  // a press with no pointer and no key, as of a screen reader, after one with Shift; and a browser that does not say Shift with the click of a key
  const press = (n: number, shift?: boolean) => page.evaluate(([n, shift]) => { const e = (window as any).one(`#rows [value="${n}"]`); if (shift !== undefined) e.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', shiftKey: shift as boolean, bubbles: true })); e.click(); }, [n, shift]);
  await press(8); expect((await is(page)).on).toEqual([1, 2, 3, 4, 8]); await press(10, true); expect((await is(page)).on).toEqual([1, 2, 3, 4, 8, 9, 10]); await press(8, true); expect((await is(page)).on).toEqual([1, 2, 3, 4]);
  await told(page); await key(page, 'Shift+ArrowDown', 'Tick 5'); await key(page, 'Shift+ArrowDown', 'Tick 6'); expect(await is(page)).toEqual({ on: [1, 2, 3, 4, 5, 6], lead: 'some', says: '6 orders ticked' }); expect((await mine(page)).map(e => [e.count, e.on, e.row])).toEqual([[5, true, '5'], [6, true, '6']]);
  await page.keyboard.press('Escape'); expect(await is(page)).toEqual({ on: [], lead: 'none', says: 'Nothing is ticked' }); expect(await has(page)).toBe('Tick 6');
  // from a row with no tick: this one and the one before
  await key(page, 'Shift+ArrowUp', 'Tick 5'); expect((await is(page)).on).toEqual([5, 6]);
  await page.keyboard.press('Control+a'); expect((await is(page)).lead).toBe('all'); await told(page); await page.keyboard.press('Control+a'); expect(await mine(page), 'nothing new, nothing told').toEqual([]);
  // from the tick of a row Tab goes to the button of that row, and then to the line
  await key(page, 'Tab', 'Actions for 5'); await key(page, 'Tab', 'clear'); await key(page, 'Tab', 'every'); await key(page, 'Tab', 'remind'); await key(page, 'ArrowRight', 'paid'); await key(page, 'Tab', 'after'); await page.keyboard.press('Shift+Tab'); await key(page, 'Shift+Tab', 'every'); await key(page, 'Shift+Tab', 'clear'); await key(page, 'Shift+Tab', 'Actions for 5'); await key(page, 'ArrowDown', 'Actions for 6'); await key(page, 'Shift+Tab', 'Tick 6'); await key(page, 'ArrowUp', 'Tick 5'); await key(page, 'Tab', 'Actions for 5'); await key(page, 'Tab', 'clear');
  await key(page, 'Enter', 'Tick 5'); expect((await is(page)).on).toEqual([]);
});
test('Escape with nothing ticked is for the dialog round it', async ({ page }) => {
  await open(page, `<dialog id="d">${list(lines(1, 3))}</dialog>`, { css: CSS, app }); await run(page, "one('#d').showModal();"); await tick(page, 2).click();
  await page.keyboard.press('Escape'); await expect(page.locator('#d')).toBeVisible(); expect((await is(page)).on).toEqual([]); await page.keyboard.press('Escape'); await expect(page.locator('#d')).toBeHidden();
});
test('a sort, a filter and another page keep what is ticked, also what is not in the page', async ({ page }) => {
  await open(page, list(lines(1, 5)), { css: CSS, app }); await tick(page, 1).click(); await tick(page, 4).click();
  await page.getByRole('button', { name: 'No', exact: true }).click(); await page.getByRole('button', { name: 'No', exact: true }).click(); await drawn(page); expect(await page.locator('#rows tr:first-child th').textContent()).toBe('Customer 5'); expect((await is(page)).on).toEqual([4, 1]);
  await run(page, `one('#rows').innerHTML = '${lines(6, 10)}';`); expect(await is(page)).toEqual({ on: [], lead: 'none', says: '2 orders ticked' }); await tick(page, 7).click(); expect(await is(page)).toEqual({ on: [7], lead: 'some', says: '3 orders ticked' });
  await run(page, `one('#rows').innerHTML = '${lines(1, 5)}';`); expect(await is(page)).toEqual({ on: [1, 4], lead: 'some', says: '3 orders ticked' });
  // rows that the app hides are not of "all on this page", and stay ticked
  await run(page, "for (const n of [1, 2]) one('#rows [value=\"' + n + '\"]').closest('tr').hidden = true;"); await page.locator('#lead').click(); expect((await picks(page)).values.sort()).toEqual([1, 3, 4, 5, 7]); expect((await is(page)).lead).toBe('all'); await page.locator('#lead').click(); expect((await picks(page)).values).toEqual([1, 7]);
});
test('all of the list: offered after all of the page, and a row that is taken out is not in it', async ({ page }) => {
  await open(page, list(lines(1, 5)), { css: CSS, app }); const every = page.locator('#every');
  await tick(page, 1).click(); await expect(every).toBeHidden(); await page.locator('#lead').click(); await expect(every).toBeVisible(); await told(page); await every.focus(); await every.click();
  expect(await is(page)).toEqual({ on: [1, 2, 3, 4, 5], lead: 'all', says: '4,000 orders ticked' }); await expect(every).toBeHidden(); expect(await has(page), 'the button went').toBe('clear'); expect((await mine(page))[0]).toEqual({ all: true, values: [], except: [], count: 4000, on: true, row: null });
  await run(page, `one('#rows').innerHTML = '${lines(6, 10)}';`); expect((await is(page)).on).toEqual([6, 7, 8, 9, 10]); await tick(page, 8).click(); expect(await is(page)).toEqual({ on: [6, 7, 9, 10], lead: 'some', says: '3,999 orders ticked' }); expect(await picks(page)).toEqual({ all: true, values: [], except: [8], count: 3999 });
  await tick(page, 8).click(); expect((await picks(page)).count).toBe(4000); await page.locator('#clear').click(); expect(await picks(page)).toEqual({ all: false, values: [], except: [], count: 0 }); await expect(every).toBeHidden();
  // the page is the whole list, or nobody knows how many there are: nothing to offer
  for (const more of [' data-total="5"', '']) { await open(page, list(lines(1, 5), { more }), { css: CSS, app }); await page.locator('#lead').click(); expect((await is(page)).lead).toBe('all'); await expect(every).toBeHidden(); }
  // all but all of it is nothing
  await open(page, list(lines(1, 3), { more: ' data-total="3"' }), { css: CSS, app }); await run(page, "mod.pick(one('#pick'), ['1', '2'], { all: true });"); expect((await is(page)).says).toBe('1 order ticked'); await tick(page, 3).click(); expect(await picks(page)).toEqual({ all: false, values: [], except: [], count: 0 });
});
test('all of the list but one, and the number of the list goes to none or is not known: the row that was taken out is never the ticked one', async ({ page }) => {
  await open(page, list(lines(1, 5)), { css: CSS, app }); await page.locator('#lead').click(); await page.locator('#every').click(); await tick(page, 3).click(); expect(await picks(page)).toEqual({ all: true, values: [], except: [3], count: 3999 });
  for (const f of ['one("#pick").dataset.total = 0', 'delete one("#pick").dataset.total']) { await run(page, `${f}; sync(one('#pick'));`); expect(await picks(page), f).toEqual({ all: true, values: [], except: [3], count: 0 }); expect((await is(page)).says).toBe('Nothing is ticked'); }
  await run(page, "one('#pick').dataset.total = 4000; sync(one('#pick'));"); expect(await is(page)).toEqual({ on: [1, 2, 4, 5], lead: 'some', says: '3,999 orders ticked' });
  // rows and no number: a person can still take all away
  await run(page, "delete one('#pick').dataset.total; sync(one('#pick'));"); await tick(page, 1).focus(); await page.keyboard.press('Escape'); expect(await is(page)).toEqual({ on: [], lead: 'none', says: 'Nothing is ticked' }); expect(await picks(page)).toEqual({ all: false, values: [], except: [], count: 0 });
  // with nothing that carries "all of the list" it is not on offer, and takes no tick away
  await open(page, list(lines(1, 5)).replace(/<input type="checkbox" data-el="entire"[^>]*>/, ''), { css: CSS, app }); await page.locator('#lead').click(); await expect(page.locator('#every')).toBeHidden(); await page.evaluate(() => (window as any).one('#every').click()); await run(page, "mod.pick(one('#pick'), ['1'], { all: true });"); expect(await is(page)).toEqual({ on: [1, 2, 3, 4, 5], lead: 'all', says: '5 orders ticked' });
  // the number of the list is that of the rows that can be ticked
  await open(page, list(lines(1, 2) + line(3, ' disabled') + lines(4, 5), { more: ' data-total="4"' }), { css: CSS, app }); await page.locator('#lead').click(); expect((await is(page)).says).toBe('4 orders ticked'); await expect(page.locator('#every')).toBeHidden();
});
test('a row that is off is ticked by nothing', async ({ page }) => {
  await open(page, list(lines(1, 2) + line(3, ' disabled') + lines(4, 5)), { css: CSS, app }); await page.locator('#lead').click(); expect(await is(page)).toEqual({ on: [1, 2, 4, 5], lead: 'all', says: '4 orders ticked' }); await page.locator('#every').click(); expect((await is(page)).on).toEqual([1, 2, 4, 5]);
  await page.locator('#clear').click(); await tick(page, 1).click(); await tick(page, 5).click({ modifiers: ['Shift'] }); expect((await is(page)).on).toEqual([1, 2, 4, 5]); await tick(page, 2).focus(); await key(page, 'ArrowDown', 'Tick 4');
});
test('what to do with them: the tool, or its item in the menu, and the app hears which rows; the work is done, and the focus is at the rows', async ({ page }) => {
  await open(page, list(lines(1, 6)), { css: CSS, app }); await tick(page, 2).click(); await tick(page, 3).click(); await told(page); await page.getByRole('button', { name: 'paid' }).click();
  expect(await mine(page)).toEqual([{ act: 'paid', all: false, values: ['2', '3'], except: [], count: 2 }]);
  // in a narrow place the tool is in the menu
  await page.locator('#many').evaluate(e => { e.style.width = '290px'; }); await drawnAfter(page, 60); await page.getByRole('button', { name: 'More' }).click(); await page.getByRole('menuitem', { name: 'void' }).click(); expect((await mine(page)).map(e => [e.act, e.values])).toEqual([['void', ['2', '3']]]); expect(await has(page)).toBe('More');
  await run(page, "for (const n of [2, 3]) one('#rows [value=\"' + n + '\"]').closest('tr').remove(); mod.pick(one('#pick'));"); expect(await is(page)).toEqual({ on: [], lead: 'none', says: 'Nothing is ticked' }); expect(await has(page), 'the row in the place of the last one').toBe('Tick 5'); expect(await mine(page), 'in code: no event').toEqual([]);
  // a tool that is off does nothing
  await tick(page, 1).click(); await page.locator('#many').evaluate(e => { e.style.width = ''; e.querySelector('[value="paid"]')!.setAttribute('aria-disabled', 'true'); }); await drawnAfter(page, 60); await told(page); await page.locator('[data-el="tool"][value="paid"]').click({ force: true }); expect(await mine(page)).toEqual([]);
});
test('no frame shows tools that have no room', async ({ page }) => {
  await open(page, list(lines(1, 3)), { css: `${CSS} #many { width: 250px }`, app }); expect(await page.evaluate(() => { const { one } = window as any; one('#rows input').click(); const bar = one('#bar').getBoundingClientRect(); return [...one('#bar').children].filter((e: any) => !e.popover && e.getClientRects().length && (e.getBoundingClientRect().right > bar.right + 1 || e.getBoundingClientRect().top > bar.top + 20)).length; })).toBe(0); await expect(page.getByRole('button', { name: 'More' })).toBeVisible();
  // the number gets longer, and the app wrote it: before the next picture the tools fit
  await open(page, many(' data-count="3"'), { css: `${CSS} #many { width: 360px }` }); await expect(page.getByRole('button', { name: 'void' })).toBeVisible(); expect(await page.evaluate(async () => { const { one } = window as any; one('#many').dataset.count = 1234567; await Promise.resolve(); await Promise.resolve(); return [one('#said').textContent, one('#bar').scrollWidth > one('#bar').clientWidth + 1]; })).toEqual(['1,234,567 orders ticked', false]);
});
test('the focus stays with the ticks: a row goes, is drawn again, hidden or off, all go', async ({ page }) => {
  await open(page, list(lines(1, 5)), { css: CSS, app }); await tick(page, 3).focus();
  await run(page, `one('#rows').innerHTML = '${lines(2, 5)}';`); expect(await has(page)).toBe('Tick 3'); await run(page, "one('#rows [value=\"3\"]').closest('tr').remove();"); expect(await has(page)).toBe('Tick 4');
  await run(page, "one('#rows [value=\"4\"]').closest('tr').hidden = true;"); expect(await has(page)).toBe('Tick 5'); await run(page, "one('#rows [value=\"5\"]').disabled = true;"); expect(await has(page)).toBe('Tick 2');
  await run(page, "one('#rows').replaceChildren();"); expect(await has(page)).toBe('none');
  // the tick in the head goes with its table
  await run(page, `one('#rows').innerHTML = '${lines(1, 2)}';`); await page.locator('#lead').focus(); await run(page, "one('#rows').replaceChildren();"); expect(await has(page)).toBe('none');
  // a person who went on is not called back
  await run(page, `one('#rows').innerHTML = '${lines(1, 5)}';`); await tick(page, 1).focus(); await page.evaluate(() => (document.activeElement as HTMLElement).blur()); await drawnAfter(page, 30); await run(page, "one('#rows [value=\"1\"]').closest('tr').remove();"); expect(await has(page)).toBe('');
});
test('the app says no: nothing changes, not the box in the head either; data-controlled: the app draws all', async ({ page }) => {
  await open(page, list(lines(1, 4), { picked: '2' }), { css: CSS, app }); await run(page, 'window.no = () => true;'); const was = await is(page); expect(was).toEqual({ on: [2], lead: 'some', says: '1 order ticked' });
  await tick(page, 1).click(); expect(await is(page)).toEqual(was); await page.locator('#lead').click(); expect(await is(page)).toEqual(was); await page.locator('#clear').click(); expect(await is(page)).toEqual(was);
  await open(page, list(lines(1, 4), { more: ' data-controlled data-total="9"' }), { css: CSS, app }); await tick(page, 1).click(); expect((await mine(page)).map(e => e.values)).toEqual([['1']]); expect((await is(page)).on).toEqual([]);
});
test('in a form: the values go out, a reset brings the first ones back', async ({ page }) => {
  await open(page, list(lines(1, 4), { picked: '2\n9' }), { css: CSS, app }); expect(await is(page)).toEqual({ on: [2], lead: 'some', says: '2 orders ticked' }); const sent = () => page.evaluate(() => [...new FormData((window as any).one('#form'))].map(([k, v]) => `${k}: ${String(v).split(/\r?\n/)}`));
  await tick(page, 3).click(); expect(await sent()).toEqual(['orders: 2,9,3']); await page.locator('#lead').click(); await page.locator('#every').click(); expect(await sent()).toEqual(['orders: ', 'all: on']);
  await run(page, "one('#form').reset();"); await drawnAfter(page, 30); expect(await is(page)).toEqual({ on: [2], lead: 'some', says: '2 orders ticked' }); expect(await sent()).toEqual(['orders: 2,9']);
});
for (const dir of ['', 'rtl']) test(`the ticks and the names stay at their side${dir && ', from right to left'}, and a second column where there is room`, async ({ page }) => {
  await open(page, list(lines(1, 30), { fixed: ' data-fixed="2"' }), { css: `${CSS} #work { width: 640px } td { min-width: 110px } td[data-tick], td[data-act] { min-width: 0 } #rows [data-act] button { min-width: 28px }`, dir, app }); await drawnAfter(page, 60); await expect(page.locator('#work')).toHaveAttribute('data-two', '');
  const place = (n: number) => page.evaluate(([n, rtl]) => { const one = (window as any).one, b = one('#box').getBoundingClientRect(), r = one(`#rows tr:nth-child(2) > :nth-child(${n})`).getBoundingClientRect(); return (rtl ? [b.right - r.right, b.right - r.left] : [r.left - b.left, r.right - b.left]).map(Math.round); }, [n, dir] as const), roll = (x: number) => page.evaluate(x => { (window as any).one('#box').scrollLeft = x; }, dir ? -x : x);
  await roll(40); const [a, b, c] = [await place(1), await place(2), await place(3)]; expect(a[0]).toBe(0); expect(b[0]).toBe(a[1]); expect(c[0]).toBe(b[1]); await tick(page, 4).focus(); expect(Math.abs(await page.locator('#box').evaluate(e => e.scrollLeft)), 'the rows do not go to the side').toBe(40);
  await page.locator('#work').evaluate(e => { e.style.width = '330px'; }); await drawnAfter(page, 60); await expect(page.locator('#work')).not.toHaveAttribute('data-two'); await roll(150); expect((await place(1))[0]).toBe(0); expect((await place(2))[0]).toBe((await place(1))[1]); expect((await place(3))[0]).toBeLessThan((await place(2))[1]);
});
test('the line alone: the app has the number, and hears what was pressed; a language with more forms', async ({ page }) => {
  await open(page, `<div lang="pl">${many(' data-few="{count} zamówienia" data-many="{count} zamówień" data-count="0"')}</div><button id="last">Last</button>`, { css: CSS }); const count = async (n: number) => { await run(page, `one('#many').dataset.count = ${n};`); return page.locator('#said').textContent(); };
  expect(await count(1)).toBe('1 order ticked'); expect(await count(3)).toBe('3 zamówienia'); expect(await count(12345)).toBe(`${(12345).toLocaleString('pl')} zamówień`); await run(page, "one('#many').lang = 'not a language';"); expect(await count(3)).toBe('3 orders ticked');
  await told(page); await page.locator('#clear').click(); await page.locator('[data-el="tool"][value="paid"]').click(); expect((await told(page)).map(({ tool, ...rest }) => rest)).toEqual([{ of: 'many', clear: true }, { of: 'many', act: 'paid' }]); await expect(page.locator('#said')).toHaveText('3 orders ticked');
  // a tool that opens a menu has nothing to say yet
  await run(page, "one('#bar [value=\"void\"]').setAttribute('popovertarget', 'rest');"); await page.evaluate(() => (window as any).one('#bar [value="void"]').click()); expect((await told(page)).filter(e => e.of === 'many')).toEqual([]); await page.keyboard.press('Escape'); await run(page, "one('#bar [value=\"void\"]').removeAttribute('popovertarget');");
  // the number goes to none while the focus is in the line
  await page.locator('[data-el="tool"][value="paid"]').focus(); expect(await count(0)).toBe('Nothing is ticked'); expect(await has(page)).toBe('said');
});
test('500 rows: one stop, and a tick of all in less than a second', async ({ page }) => {
  await open(page, list(lines(1, 500)), { css: CSS, app }); expect(await page.locator('#rows [data-tick] [tabindex="0"]').count()).toBe(1);
  // each round ticks all of them, and takes the ticks away before it
  const { slow, said } = await steady(page, 1000, rounds => page.evaluate(async rounds => { const { one } = window as any, lead = one('#lead') as HTMLInputElement, shown = () => new Promise(done => requestAnimationFrame(() => setTimeout(done))), all: number[][] = []; for (let i = 0; i < rounds; i++) { if (lead.checked) { lead.click(); await shown(); } const from = performance.now(); lead.click(); await shown(); all.push([performance.now() - from]); } return all; }, rounds));
  expect((await is(page)).says).toBe('500 orders ticked'); expect(slow, said).toEqual([]);
});
test('axe finds nothing: none ticked, some, all of the list, and the menu open; and the line alone', async ({ page }) => {
  const clean = async (what: string) => expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${what}: ${v.id}`)).toEqual([]);
  await open(page, `<main><h1>Page</h1><h2>Work</h2>${bare('pick-rows')}</main>`, { app, css: '[data-tick] input { width: 24px; height: 24px }' }); await expect(page.locator('[data-part="act-on-many"] [data-el="said"]')).toHaveText('2 ticked'); await clean('some');
  await page.getByRole('checkbox', { name: 'Tick all on this page' }).click(); await page.getByRole('button', { name: 'All 214' }).click(); await clean('all'); await page.getByRole('button', { name: 'Take all ticks away' }).click(); await clean('none');
  await open(page, `<main style="width: 280px"><h1>Page</h1>${bare('act-on-many')}</main>`); await drawn(page); await page.getByRole('button', { name: 'More' }).click(); await clean('alone, the menu open');
});
