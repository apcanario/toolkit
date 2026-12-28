// The bar over a table and the facts of a record, on the bare markup: the focus when a filter goes, one word for all filters, the place for the actions of the ticked rows, and the layout at each width.
// Read: www.w3.org/WAI/WCAG22/Understanding/status-messages.html, www.w3.org/WAI/ARIA/apg/patterns/toolbar/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

/** The bar of parts/table-bar.html, with the place for the actions of the ticked rows, and a line under it that must not move. */
const INSTEAD = '<div data-el="instead" id="instead" aria-label="With 2 invoices" role="group" hidden><p data-el="count">2 ticked</p><button type="button" id="away">Away</button></div>';
const bar = ({ instead = false } = {}) => `<button type="button" id="before">Before</button>${instead ? bare('table-bar').replace('</form>', `</form>${INSTEAD}`) : bare('table-bar')}<div id="under">The table</div><button type="button" id="after">After</button>`;
const CSS = '[data-el="upper"] { gap: 8px 16px } [data-el="lower"] { gap: 0 8px; min-height: 40px } input { width: 100%; box-sizing: border-box } [data-part="search"] { display: flex; margin: 0 } ul { display: flex; flex-wrap: wrap; margin: 0; padding: 0; list-style: none } #instead { display: flex } #instead p { margin: 0 } #acts { flex: 1 }';
/** What has the focus, in one word. */
const has = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.closest('[data-part="tag"]')?.dataset.value ?? (e.id === 'instead' ? 'instead' : e.dataset.el === 'tool' || e.dataset.el === 'more' ? e.textContent.trim() : e.dataset.el ?? e.id); });
const key = async (page: Page, name: string, want: string) => { await page.keyboard.press(name); await drawn(page); expect(await has(page), name).toBe(want); };
const run = async (page: Page, f: string) => { await page.evaluate(`{ const one = window.one; ${f} }`); await drawn(page); };
const tag = (value: string) => `<li data-part="tag" data-el="tag" data-value="${value}"><span data-el="words">${value}</span><button type="button" data-el="remove" aria-label="Remove"></button></li>`;
const all = (page: Page) => page.getByRole('button', { name: 'Take all away' }), count = (page: Page) => page.locator('[data-el="lower"] > [data-el="count"]');

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1000, height: 700 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('all filters go with one press: the app hears it one time with all of them, can refuse, and the focus is at the count', async ({ page }) => {
    await open(page, bar(), { shadow, css: CSS }); await expect(page.getByRole('group', { name: 'Search and filters of the invoices' })).toBeVisible(); await expect(count(page)).toHaveAttribute('role', 'status');
    await page.evaluate(() => { (window as any).no = (d: any) => 'clear' in d; }); await all(page).click(); await drawn(page); await expect(page.locator('[data-part="tag"]')).toHaveCount(2); await told(page);
    await page.evaluate(() => { (window as any).no = null; }); await all(page).focus(); await page.keyboard.press('Enter'); await drawn(page);
    expect(await told(page)).toEqual([{ of: 'table-bar', clear: true, values: ['late', 'porto'] }]); await expect(page.locator('[data-part="tag"]')).toHaveCount(0); await expect(all(page)).toBeHidden(); expect(await has(page)).toBe('count');
    // with a filter again it is there from the second one on
    await run(page, `one('ul').innerHTML = '${tag('a')}';`); await expect(all(page)).toBeHidden(); await run(page, `one('ul').innerHTML = '${tag('a')}${tag('b')}';`); await expect(all(page)).toBeVisible();
  });
});
test('by key: the search, the tools as one stop, each filter, all of them; one filter after the other goes, and the last one gives the focus to the count', async ({ page }) => {
  await open(page, bar(), { css: CSS }); await page.locator('#before').focus();
  await key(page, 'Tab', 'input'); await page.keyboard.type('mill'); await key(page, 'Tab', 'clear'); await key(page, 'Shift+Tab', 'input'); await key(page, 'Escape', 'input'); await expect(page.locator('input')).toHaveValue('');
  await key(page, 'Tab', 'Filters'); await key(page, 'ArrowRight', 'Columns'); await key(page, 'ArrowLeft', 'Filters'); await key(page, 'Tab', 'late'); await key(page, 'Tab', 'porto'); await key(page, 'Tab', 'all-off'); await key(page, 'Tab', 'after');
  await key(page, 'Shift+Tab', 'all-off'); await key(page, 'Shift+Tab', 'porto'); await key(page, 'Shift+Tab', 'late'); await told(page);
  await key(page, 'Delete', 'porto'); await expect(all(page)).toBeHidden(); await key(page, 'Enter', 'count'); expect((await told(page)).map(e => [e.of, e.value, e.on])).toEqual([['tag', 'late', false], ['tag', 'porto', false]]);
  // the count is no stop of the Tab key
  await key(page, 'Tab', 'after'); await key(page, 'Shift+Tab', 'Filters');
});
test('a filter that cannot go stays and is not counted; one with no value is told by its words; a mouse moves no focus', async ({ page }) => {
  await open(page, bar(), { css: CSS }); await run(page, `one('ul').innerHTML = '<li data-part="tag" data-el="tag"><span data-el="words">This year</span></li>${tag('a').replace('type="button"', 'type="button" disabled')}${tag('b').replace(' data-value="b"', '')}${tag('c')}';`);
  await page.locator('#before').focus(); await page.evaluate(() => (window as any).one('[data-el="all-off"]').click()); await drawn(page);
  expect(await told(page)).toEqual([{ of: 'table-bar', clear: true, values: ['b', 'c'] }]); await expect(page.locator('[data-part="tag"]')).toHaveCount(2); await expect(all(page)).toBeHidden(); expect(await has(page)).toBe('before');
});
test('the actions of the ticked rows take the place of the search and the tools: nothing under them moves, and the focus goes there and back', async ({ page }) => {
  await open(page, bar({ instead: true }), { css: CSS }); const at = () => page.evaluate(() => (window as any).one('#under').getBoundingClientRect().top), upper = () => page.locator('[data-el="upper"]').boundingBox(), place = page.locator('#instead');
  for (const width of [390, 1000]) {
    await page.setViewportSize({ width, height: 700 }); await drawn(page); const [was, room] = [await at(), await upper()];
    await page.locator('input').focus(); await run(page, "one('#instead').hidden = false;"); expect(await has(page), `${width}`).toBe('instead'); expect(await at()).toBe(was);
    const box = await place.boundingBox(); expect([box!.x, box!.width]).toEqual([room!.x, room!.width]); expect(Math.abs(box!.y + box!.height / 2 - room!.y - room!.height / 2), 'in the middle of the room of both').toBeLessThan(1); for (const s of ['input', '[data-el="tool"]']) await expect(page.locator(s).first()).toBeHidden(); await expect(count(page)).toHaveText('12 of 500 invoices');
    await page.locator('#away').focus(); await run(page, "one('#instead').hidden = true;"); expect(await has(page)).toBe('count'); expect(await at()).toBe(was); await expect(page.locator('input')).toBeVisible(); await expect(place).toBeHidden();
    // the app that gives the focus itself keeps it, and a focus that stands elsewhere stays
    await run(page, "one('#instead').hidden = false; one('#after').focus();"); await page.locator('#away').focus(); await run(page, "one('#instead').hidden = true; one('#before').focus();"); expect(await has(page)).toBe('before');
    await page.locator('[data-value="late"] button').focus(); await run(page, "one('#instead').hidden = false;"); expect(await has(page)).toBe('late'); await run(page, "one('#instead').hidden = true;");
  }
  // the actions have a count of their own: the one that is said is that of the bar
  await expect(place.locator('[data-el="count"]')).not.toHaveAttribute('role');
});
test('with the parts that tick rows: the first tick brings their line into the bar and nothing moves; taking all ticks away gives the bar back', async ({ page }) => {
  const line = '<div data-part="act-on-many" data-el="acts" id="acts" data-count="0" data-none="None ticked" data-text="{count} ticked"><p data-el="said">None ticked</p><button type="button" data-el="clear" aria-label="Take all ticks away">x</button><div data-part="toolbar" data-el="toolbar" aria-label="For the ticked rows"><button type="button" data-el="tool" value="paid">Paid</button><button type="button" data-el="tool" value="void">Void</button></div></div>';
  const rows = `<div data-part="work-table" data-el="work-table"><div data-part="table" data-el="table" id="under"><table data-el="grid"><caption>Orders</caption><thead><tr><td data-tick><input type="checkbox" aria-label="All"></td><th scope="col">Name</th></tr></thead><tbody>${[1, 2, 3].map(n => `<tr><td data-tick><input type="checkbox" value="${n}" aria-label="Tick ${n}"></td><th scope="row">Order ${n}</th></tr>`).join('')}</tbody></table></div><div data-part="nothing-here" data-el="none" hidden><h2 data-el="title">None</h2></div><div data-el="foot"></div></div>`;
  const all = bare('table-bar').replace('</form>', `</form><div data-el="instead" id="instead" role="group" aria-label="With the ticked rows" hidden>${line}</div>`);
  for (const width of [390, 1000]) {
    await page.setViewportSize({ width, height: 700 }); await open(page, `<div data-part="pick-rows" data-el="pick-rows" id="pick">${all}${rows}<textarea data-el="value" hidden autocomplete="off"></textarea></div>`, { css: CSS, app: "new MutationObserver(() => { root.querySelector('#instead').hidden = !+root.querySelector('#acts').dataset.count; }).observe(root.querySelector('#acts'), { attributeFilter: ['data-count'] });" }); await drawn(page);
    const at = () => page.evaluate(() => (window as any).one('#under').getBoundingClientRect().top), was = await at(), two = page.getByRole('checkbox', { name: 'Tick 2' }), place = page.locator('#instead');
    await expect(place).toBeHidden(); await two.focus(); await page.keyboard.press('Space'); await drawn(page); await expect(place).toBeVisible(); await expect(place.locator('[data-el="said"]')).toHaveText('1 ticked'); await expect(page.locator('input[type="search"]')).toBeHidden(); expect(await at()).toBe(was); await expect(two).toBeFocused();
    await told(page); await place.getByRole('button', { name: 'Void' }).click(); expect((await told(page)).filter(e => e.act).map(e => [e.of, e.act])).toEqual([['acts', 'void'], ['pick', 'void']]); await expect(count(page)).toHaveText('12 of 500 invoices');
    await place.getByRole('button', { name: 'Take all ticks away' }).focus(); await page.keyboard.press('Enter'); await drawn(page); await expect(two).not.toBeChecked(); await expect(place).toBeHidden(); await expect(page.locator('input[type="search"]')).toBeVisible(); expect(await at()).toBe(was); await expect(two, 'pick-rows gives it back to its row').toBeFocused();
  }
});
test('the layout: beside each other or one under the other, the first filter moves nothing, no part of it stands out, and from right to left it is turned round', async ({ page }) => {
  for (const dir of ['', 'rtl']) {
    await open(page, bar(), { css: CSS, dir }); const box = (s: string) => page.locator(s).first().boundingBox();
    for (const [width, beside] of [[320, false], [390, false], [599, false], [600, true], [1024, true], [1440, true]] as [number, boolean][]) {
      await page.setViewportSize({ width, height: 700 }); await drawn(page); const [a, b] = [await box('[data-part="search"]'), await box('[data-part="toolbar"]')];
      expect(a!.y + a!.height <= b!.y, `${width}: one under the other`).toBe(!beside); if (beside) expect(dir ? b!.x + b!.width <= a!.x : a!.x + a!.width <= b!.x, `${width}: beside`).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}`).toBe(true);
    }
    const tools = await box('[data-part="toolbar"]'), last = await page.locator('[data-el="tool"]').last().boundingBox(); expect(Math.abs(dir ? last!.x - tools!.x : last!.x + last!.width - tools!.x - tools!.width), 'the tools stand at the end').toBeLessThan(1);
    const at = () => page.evaluate(() => (window as any).one('#under').getBoundingClientRect().top); await run(page, "one('ul').replaceChildren();"); const none = await at(); await run(page, `one('ul').innerHTML = '${tag('a')}';`); expect(await at()).toBe(none);
  }
});
test('a bar with no tools, with no search, with neither: what is there has the whole width', async ({ page }) => {
  await open(page, bar({ instead: true }), { css: CSS }); const line = await page.locator('[data-el="upper"]').boundingBox();
  await run(page, "one('[data-part=\"search\"]').remove();"); const tools = await page.locator('[data-part="toolbar"]').boundingBox(); expect([tools!.x, tools!.y, tools!.width]).toEqual([line!.x, (await page.locator('[data-el="upper"]').boundingBox())!.y, line!.width]);
  await open(page, bar({ instead: true }), { css: CSS }); await run(page, "one('[data-part=\"toolbar\"]').remove();"); const high = (await page.locator('[data-el="upper"]').boundingBox())!, find = (await page.locator('[data-part="search"]').boundingBox())!; expect([find.width, find.height]).toEqual([high.width, high.height]);
  await run(page, "one('#instead').hidden = false; one('[data-part=\"search\"]').remove(); one('[data-el=\"count\"]:not(#instead *)').remove();"); await page.locator('#away').focus(); await run(page, "one('#instead').hidden = true;"); expect(await has(page), 'no count: the set').toBe('tags');
});
test('tags of another list in the bar are no filters of it: they stay, and are not counted', async ({ page }) => {
  await open(page, bar({ instead: true }), { css: CSS }); await run(page, `one('#instead').insertAdjacentHTML('beforeend', '<ul data-el="tags">${tag('x')}${tag('y')}</ul>');`); await all(page).click(); await drawn(page);
  expect(await told(page)).toEqual([{ of: 'table-bar', clear: true, values: ['late', 'porto'] }]); await expect(page.locator('#instead [data-part="tag"]')).toHaveCount(2); await expect(all(page)).toBeHidden();
});
test('the app takes a filter away itself, later, or draws all of them again: the focus is at the filter in its place, then at the count', async ({ page }) => {
  await open(page, bar(), { css: CSS }); await run(page, `window.no = () => true; one('ul').innerHTML = '${tag('a')}${tag('b')}${tag('c')}';`); const go = (f: string) => run(page, f);
  await page.locator('[data-value="b"] button').focus(); await page.keyboard.press('Delete'); await go(`one('ul').innerHTML = '${tag('a')}${tag('c')}';`); expect(await has(page), 'the one in its place').toBe('c');
  await go(`one('ul').innerHTML = '${tag('n')}${tag('a')}${tag('c')}';`); expect(await has(page), 'the same one, drawn again').toBe('c');
  await go("one('[data-value=\"c\"]').remove();"); expect(await has(page)).toBe('a'); await go("one('ul').replaceChildren();"); expect(await has(page)).toBe('count');
  // a person who let go is not called back, and an app that gives the focus elsewhere keeps it
  await go(`one('ul').innerHTML = '${tag('a')}';`); await page.locator('[data-value="a"] button').focus(); await page.evaluate(() => (document.activeElement as HTMLElement).blur()); await drawn(page); await go("one('ul').replaceChildren();"); expect(await has(page)).toBe('');
  await go(`one('ul').innerHTML = '${tag('a')}';`); await page.locator('[data-value="a"] button').focus(); await go("one('ul').replaceChildren(); one('#after').focus();"); expect(await has(page)).toBe('after');
});
test('in a shadow root: the app takes the last filter away and gives the focus to a place outside: it stays there; with no count the empty set has it', async ({ page }) => {
  await open(page, bar(), { css: CSS, shadow: true }); await run(page, `one('ul').innerHTML = '${tag('a')}';`); await page.locator('[data-value="a"] button').focus();
  await page.evaluate(() => { const out = document.createElement('button'); out.id = 'out'; document.body.append(out); (window as any).one('ul').replaceChildren(); out.focus(); }); await drawn(page); expect(await page.evaluate(() => document.activeElement!.id)).toBe('out');
  await run(page, `one('[data-el="count"]').remove(); one('ul').innerHTML = '${tag('a')}';`); await page.locator('[data-value="a"] button').focus(); await run(page, "one('ul').replaceChildren();"); expect(await has(page)).toBe('tags');
});
test('data-controlled: the library writes nothing, and the app hears all of it', async ({ page }) => {
  await open(page, bar().replace('data-el="table-bar"', 'data-el="table-bar" data-controlled'), { css: CSS }); await expect(count(page)).not.toHaveAttribute('role'); await all(page).click(); await drawn(page);
  expect(await told(page)).toEqual([{ of: 'table-bar', clear: true, values: ['late', 'porto'] }]); await expect(page.locator('[data-part="tag"]')).toHaveCount(2); await expect(all(page)).toBeVisible();
});

const LONG = 'Lopadotemachoselachogaleokranioleipsanodrimhypotrimmatosilphiokarabomelitokatakechymeno';
const facts = (more = '') => bare('record-facts').replace('data-el="record-facts"', `data-el="record-facts"${more}`).replace('240.00', LONG);
/** How many columns the short facts stand in. */
const columns = (page: Page) => page.evaluate(() => new Set([...(window as any).root.querySelectorAll('[data-el="fact"]:not([data-wide])')].map((e: Element) => Math.round(e.getBoundingClientRect().left))).size);
for (const dir of ['', 'rtl']) test(`the facts: as many columns as have room, a long value is whole, a wide one takes the line${dir && ', from right to left'}`, async ({ page }) => {
  await open(page, `<div id="room">${facts()}</div>`, { css: 'dl { column-gap: 20px; font-size: 16px } #room { padding: 16px }', dir });
  for (const [width, want] of [[320, 1], [360, 2], [390, 2], [1024, 4], [1440, 4], [1920, 4]]) {
    await page.setViewportSize({ width, height: 900 }); await drawn(page); expect(await columns(page), `${width}`).toBe(want); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}`).toBe(true);
    const [wide, list] = await Promise.all(['[data-wide]', 'dl'].map(s => page.locator(s).boundingBox())); expect(wide!.width, `${width}`).toBe(list!.width);
    expect(await page.locator('dd').evaluateAll(all => all.filter(e => e.scrollWidth > e.clientWidth).length), `${width}: cut`).toBe(0);
  }
  // it asks its own room and not that of the window: a panel
  await page.evaluate(() => { (window as any).one('#room').style.width = '358px'; }); await drawn(page); expect(await columns(page)).toBe(2);
  expect(await page.locator('dt, dd').evaluateAll(all => all.every(e => getComputedStyle(e).marginInlineStart === '0px'))).toBe(true);
});
test('the facts with the names at the side: each name on the line of its value, one column on a phone and three at most', async ({ page }) => {
  await open(page, `<div id="room">${facts(' data-names="side"')}</div>`, { css: 'dl { column-gap: 20px; font-size: 16px } #room { padding: 16px }' });
  for (const [width, want] of [[320, 1], [390, 1], [1024, 3], [1440, 3], [1920, 3]]) {
    await page.setViewportSize({ width, height: 900 }); await drawn(page); expect(await columns(page), `${width}`).toBe(want);
    expect(await page.locator('[data-el="fact"]').evaluateAll(all => all.every(e => { const [a, b] = [...e.children].map(c => c.getBoundingClientRect()); return Math.abs(a.top - b.top) < 1 && a.right <= b.left; }))).toBe(true);
    // the value of a wide fact stands under those of the first column, and goes on to the end of the line
    const [first, wide, list] = await Promise.all(['dd', '[data-wide] dd', 'dl'].map(s => page.locator(s).first().boundingBox())); expect(Math.abs(wide!.x - first!.x), `${width}: wide`).toBeLessThan(1); expect(Math.abs(wide!.x + wide!.width - list!.x - list!.width)).toBeLessThan(1);
  }
});
test('axe finds nothing: the bar with filters, with none, with the actions in its place; and the facts, which a screen reader has as names with values', async ({ page }) => {
  const axe = async () => (await new AxeBuilder({ page }).analyze()).violations.map(v => v.id), css = `${CSS} button { min-height: 28px; color: #000; background: #eee }`, wrap = (html: string) => `<main><h1>Invoices</h1><h2>All</h2>${html}</main>`;
  await open(page, wrap(bar({ instead: true })), { css }); expect(await axe()).toEqual([]); await run(page, "one('#instead').hidden = false;"); expect(await axe()).toEqual([]); await run(page, "one('#instead').hidden = true; one('ul').replaceChildren();"); expect(await axe()).toEqual([]);
  await open(page, wrap(facts()), { css }); expect(await axe()).toEqual([]);
  expect(await page.locator('section').ariaSnapshot()).toContain('term: Paid on\n  - definition: Not paid yet');
});
