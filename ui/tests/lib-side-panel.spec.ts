// The panel beside the page on the bare markup: the page stays in use beside it, over the page it is a sheet, and the focus goes back to the row it was opened from.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const ROWS = ['one', 'two', 'three'], row = (id: string) => `<button type="button" data-opens="p" id="${id}">${id}</button>`;
const panel = (more = '', body = '<p>Words</p><label>Note <input id="note"></label>') => `<div data-el="frame" id="frame"><div data-el="page" id="page">${ROWS.map(row).join('')}<input id="find" aria-label="Find"><p id="long" style="height: 2000px">Page</p></div>
<dialog data-part="side-panel" id="p" data-side="(min-width: 900px)"${more}><div data-el="head"><h2 data-el="heading" id="name">Mill Bakery</h2><button type="button" data-el="close" id="x" aria-label="Close">x</button></div><div data-el="body" id="body">${body}</div>
<div data-el="foot"><button type="button" data-opens="ask" id="drop">Delete</button></div></dialog></div>
<dialog data-part="dialog" id="ask" role="alertdialog"><div data-el="head"><h2 data-el="heading">Delete it?</h2></div><div data-el="body">It goes.</div><div data-el="foot"><button type="button" data-el="close" id="keep">Keep it</button></div></dialog>`;
const CSS = '* { margin: 0 } dialog { border: 0; background: #ddd } dialog::backdrop { background: #0005 }';
const on = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.id || 'none');
const opened = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('dialog[open]')].map((d: Element) => `${d.id}${d.matches(':modal') ? ' over' : ''}`).join());
const says = (page: Page) => page.evaluate(rows => rows.map(id => (window as any).one(`#${id}`).getAttribute('aria-expanded')).join(), ROWS);
const escape = async (page: Page) => { await page.keyboard.press('Escape'); await drawn(page); };
const wide = async (page: Page, width: number, height = 600) => { await page.setViewportSize({ width, height }); await drawnAfter(page, 30); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1024, height: 600 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('the page stays in use: nothing of it is covered, it scrolls, a press and a letter reach it, and Escape there is its own', async ({ page }) => {
    await open(page, panel(), { shadow, css: CSS }); await page.locator('#two').click(); expect([await opened(page), await on(page), await says(page)]).toEqual(['p', 'name', 'false,true,false']);
    const at = async (id: string) => (await page.locator(id).boundingBox())!, own = await at('#page'), side = await at('#p'); expect([own.x, own.width + side.width, side.x], 'side by side').toEqual([0, 1024, own.width]); expect([side.width, side.y, side.height]).toEqual([360, 0, 600]);
    await page.locator('#find').click(); await page.keyboard.type('mill'); await expect(page.locator('#find')).toHaveValue('mill'); expect(await opened(page), 'a click in the page').toBe('p'); await escape(page); expect(await opened(page), 'Escape in the page').toBe('p'); expect(await on(page)).toBe('find');
    await page.mouse.move(300, 300); await page.mouse.wheel(0, 700); await expect.poll(() => page.evaluate(() => scrollY)).toBe(700); expect((await at('#p')).y, 'it stays in view').toBe(0); await page.evaluate(() => scrollTo(0, 0));
    await page.locator('#note').focus(); for (const want of ['drop', 'none']) { await page.keyboard.press('Tab'); if (want !== 'none') expect(await on(page)).toBe(want); } expect(await page.evaluate(() => (window as any).one('#p').contains((window as any).root.activeElement)), 'Tab leaves it').toBe(false);
  });
  test('a dialog over it: Escape closes the one on top, and the focus goes back two times, beside the page and over it', async ({ page }) => {
    for (const [px, name] of [[1024, 'p'], [390, 'p over']] as const) {
      await wide(page, px); await open(page, panel(), { shadow, css: CSS }); await page.locator('#two').focus(); await page.keyboard.press('Enter'); await page.locator('#drop').focus(); await page.keyboard.press('Enter'); expect([await opened(page), await on(page)]).toEqual([`${name},ask over`, 'keep']);
      await escape(page); expect([await opened(page), await on(page)], 'the first Escape').toEqual([name, 'drop']); await escape(page); expect([await opened(page), await on(page), await says(page)], 'the second Escape').toEqual(['', 'two', 'false,false,false']);
    }
  });
  test('another row takes it over, and the focus goes back to that one; the same row closes it', async ({ page }) => {
    await open(page, panel(), { shadow, css: CSS }); for (const id of ['one', 'three']) { await page.locator(`#${id}`).click(); expect(await on(page)).toBe('name'); } expect(await says(page)).toBe('false,false,true'); expect(await told(page)).toEqual([{ of: 'p', open: true }, { of: 'p', open: true }]);
    await escape(page); expect([await opened(page), await on(page)]).toEqual(['', 'three']); await page.locator('#one').click(); await page.locator('#x').click(); await drawn(page); expect([await opened(page), await on(page)]).toEqual(['', 'one']); await page.locator('#one').click(); await page.locator('#one').click(); expect([await opened(page), await on(page), await says(page)], 'the same row').toEqual(['', 'one', 'false,false,false']);
    await page.locator('#two').click(); await page.locator('#find').focus(); await page.evaluate(() => (window as any).lib['side-panel'].hide((window as any).one('#p'))); await drawn(page); expect(await on(page), 'the focus was in the page').toBe('find'); await page.evaluate(() => { const w = window as any; w.lib['side-panel'].show(w.one('#p'), w.one('#three')); }); expect([await on(page), await says(page)], 'your own code opens it').toEqual(['name', 'false,false,true']); await escape(page); expect(await on(page)).toBe('three');
    await page.locator('#two').click(); await page.locator('#two').evaluate(e => { e.outerHTML = e.outerHTML.replace(/ aria-[a-z]+="[a-z]+"/g, ''); }); await drawn(page); expect(await says(page), 'a row that is drawn again').toBe('false,true,false'); await escape(page); expect(await on(page)).toBe('two');
  });
  test('over the page it holds the focus; the window gets wider or narrower: it stays open, with what was typed, the place in it and the focus', async ({ page }) => {
    await wide(page, 390); await open(page, panel('', '<label>Note <input id="note"></label><p style="height: 3000px">Words</p>'), { shadow, css: CSS, app: `window.ended = 0; one('#p').addEventListener('close', () => ended++);` }); await page.locator('#one').click(); expect(await opened(page)).toBe('p over'); const r = (await page.locator('#p').boundingBox())!; expect([r.x, r.y, r.width, r.height]).toEqual([0, 0, 390, 600]);
    await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await page.locator('#drop').focus(); await page.keyboard.press('Tab'); expect(await on(page), 'Tab goes round').toBe('x'); await page.locator('#note').fill('call'); await page.locator('#body').evaluate(e => { e.scrollTop = 40; });
    for (const [px, name] of [[1024, 'p'], [700, 'p over'], [1200, 'p']] as const) { await wide(page, px); expect([await opened(page), await on(page), await says(page)], `${px}`).toEqual([name, 'note', 'true,false,false']); expect(await page.locator('#body').evaluate(e => e.scrollTop)).toBe(40); await expect(page.locator('#note')).toHaveValue('call'); }
    await page.locator('#find').focus(); await wide(page, 700); expect(await on(page), 'the page waits now').toBe('name'); expect(await page.evaluate(() => (window as any).ended), 'nobody closed it').toBe(0); await page.mouse.click(20, 300); await drawn(page); expect([await opened(page), await on(page)], 'a click beside it: back to where the person was').toEqual(['', 'find']); expect(await page.evaluate(() => (window as any).ended)).toBe(1);
  });
});
test('another row took it over, and then the window gets narrower: the focus goes back to that row', async ({ page }) => {
  await open(page, panel(), { css: CSS }); await page.locator('#one').click(); await page.locator('#three').click(); await wide(page, 600); expect([await opened(page), await on(page), await says(page)]).toEqual(['p over', 'name', 'false,false,true']); await escape(page); expect([await opened(page), await on(page), await says(page)]).toEqual(['', 'three', 'false,false,false']);
});
test('Escape is not for the panel while a menu in it is open; and the app can say no to each way', async ({ page }) => {
  await open(page, panel('', '<button type="button" id="more" popovertarget="m">More</button><div data-part="menu" id="m" popover><button type="button" data-el="item">Copy</button></div>'), { css: CSS }); await page.locator('#one').click(); await page.locator('#more').click(); await escape(page); expect(await opened(page)).toBe('p'); expect(await on(page)).toBe('more');
  await page.evaluate(() => { (window as any).no = (d: any) => !d.open; }); await told(page); await escape(page); await page.locator('#x').click(); await page.locator('#one').click(); expect(await opened(page)).toBe('p'); expect(await told(page)).toEqual(Array(3).fill({ of: 'p', open: false }));
  await page.evaluate(() => { (window as any).no = (d: any) => d.open; }); await page.locator('#two').click(); expect(await says(page), 'another row is refused').toBe('true,false,false'); await page.locator('#x').focus(); await escape(page); await page.locator('#two').click(); expect(await opened(page)).toBe('');
});
test('the window gets narrower or wider while a question is over the panel: the question stays on top, and the focus goes back two times', async ({ page }) => {
  for (const shadow of [false, true]) for (const [from, to, before, after] of [[1024, 600, 'p', 'p over'], [600, 1024, 'p over', 'p']] as const) {
    await wide(page, from); await open(page, panel(), { shadow, css: CSS }); await page.locator('#two').click(); await page.locator('#drop').click(); await wide(page, to); await page.evaluate(() => (window as any).sync((window as any).one('#p'))); expect([await opened(page), await on(page)]).toEqual([`${before},ask over`, 'keep']);
    await escape(page); expect([await opened(page), await on(page)], `${from} to ${to}, the first Escape`).toEqual([after, 'drop']); await escape(page); expect([await opened(page), await on(page)], 'the second').toEqual(['', 'two']);
  }
  await wide(page, 1024); await open(page, `${panel('', '')}`.replace('It goes.', '<button type="button" data-opens="top" id="more">More</button>') + '<dialog data-part="dialog" id="top" aria-label="Top"><button type="button" id="in">In</button></dialog>', { css: CSS });
  for (const id of ['two', 'drop', 'more']) await page.locator(`#${id}`).click(); await wide(page, 600); for (const want of [['p,ask over', 'more'], ['p over', 'drop'], ['', 'two']]) { await escape(page); expect([await opened(page), await on(page)], 'two over it').toEqual(want); }
});
test('the app draws the panel again when it hears of a row: the new one opens, with the focus in it', async ({ page }) => {
  await open(page, panel(), { css: CSS, app: `one('#frame').addEventListener('partchange', e => { if (e.detail.open) one('#p').outerHTML = one('#p').outerHTML.replace(/Mill Bakery|Row [a-z]+/, 'Row ' + e.detail.item.id); });` });
  for (const id of ['one', 'three']) { await page.locator(`#${id}`).click(); await drawn(page); expect([await opened(page), await on(page)], id).toEqual(['p', 'name']); await expect(page.locator('#name')).toHaveText(`Row ${id}`); } await escape(page); expect([await opened(page), await on(page)]).toEqual(['', 'three']);
});
test('the app draws the box again when it hears that it closes, with its `open`: it closes all the same, and the focus goes back', async ({ page }) => {
  for (const how of ['button', 'Escape', 'the same row']) {
    await open(page, `<div id="all">${panel()}</div>`, { css: CSS, app: `one('#all').addEventListener('partchange', e => { if (!e.detail.open) e.target.outerHTML = e.target.outerHTML; });` }); await page.locator('#two').click();
    if (how !== 'the same row') { await page.locator('#drop').click(); if (how === 'button') await page.locator('#keep').click(); else await escape(page); await drawn(page); expect([await opened(page), await on(page)], `the dialog, ${how}`).toEqual(['p', 'drop']); }
    if (how === 'button') await page.locator('#x').click(); else if (how === 'Escape') await escape(page); else await page.locator('#two').click(); await drawn(page); expect([await opened(page), await on(page), await says(page)], how).toEqual(['', 'two', 'false,false,false']);
  }
});
test('two quick presses on a row open the panel, and do not close it', async ({ page }) => {
  await open(page, panel(), { css: CSS }); await page.locator('#two').dblclick(); expect([await opened(page), await on(page)]).toEqual(['p', 'name']);
});
test('a native box in it that the library does not know: its Escape is its own', async ({ page }) => {
  await open(page, panel('', '<button type="button" id="more" popovertarget="m">More</button><div id="m" popover><button type="button" id="in">In</button></div>'), { css: CSS }); await page.locator('#one').click(); await page.locator('#more').click(); await escape(page); expect(await opened(page), 'the focus is at its button').toBe('p'); await expect(page.locator('#m')).toBeHidden(); await escape(page); expect(await opened(page)).toBe('');
});
test('in a frame with a height of its own, under a bar, from right to left, and a low window: whole, and its end can be reached', async ({ page }) => {
  await open(page, panel('', '<p style="height: 3000px">Words</p>'), { css: `${CSS} #frame { height: 400px } #page { overflow: auto }`, dir: 'rtl' }); await page.locator('#one').click(); let r = (await page.locator('#p').boundingBox())!; expect([r.x, r.y, r.width, r.height]).toEqual([0, 0, 360, 400]); await expect(page.locator('#drop')).toBeInViewport({ ratio: .98 });
  await wide(page, 600); r = (await page.locator('#p').boundingBox())!; expect([r.x, r.width], 'over the page, at the side where a line ends').toEqual([0, 360]);
  await wide(page, 1024); await open(page, `<div style="height: 56px"></div>${panel()}`, { css: `${CSS} #frame { --side-panel-top: 56px }` }); await page.locator('#one').click(); await page.evaluate(() => scrollTo(0, 500)); await drawn(page); r = (await page.locator('#p').boundingBox())!; expect([r.y, r.height]).toEqual([56, 544]);
  await wide(page, 640, 256); await open(page, panel('', '<p style="height: 900px">Words</p>'), { css: CSS }); await page.locator('#one').click(); await page.locator('#drop').scrollIntoViewIfNeeded(); await expect(page.locator('#drop')).toBeInViewport({ ratio: .98 });
});
test('with no data-side it always stands beside the page; open in the markup it is beside it too', async ({ page }) => {
  await wide(page, 700); await open(page, panel(' open').replace(' data-side="(min-width: 900px)"', ''), { css: CSS }); expect(await opened(page)).toBe('p'); await page.locator('#find').click(); expect(await opened(page)).toBe('p');
  await open(page, panel(' open'), { css: CSS }); await drawn(page); expect(await opened(page), 'no room beside the page').toBe('p over'); expect(await on(page)).toBe('name');
});
test('data-controlled: the library writes nothing and asks', async ({ page }) => {
  await open(page, panel(' data-controlled aria-label="P"').replace(' id="ask"', ' id="ask" aria-label="A"'), { css: CSS, app: `one('#p').addEventListener('partchange', e => { if (e.target.id === 'p' && e.detail.open) one('#p').show(); });` }); const was = await page.locator('#p').evaluate(e => e.outerHTML);
  await page.locator('#one').click(); await page.locator('#x').click(); await page.locator('#note').press('Escape'); expect(await opened(page)).toBe('p'); expect(await told(page)).toEqual([true, false, false].map(open => ({ of: 'p', open }))); expect(await page.locator('#p').evaluate(e => e.outerHTML.replace(' open=""', ''))).toBe(was); expect(await says(page)).toBe(',,');
});
test('axe finds nothing in the bare markup: closed, beside the page, and over it', async ({ page }) => {
  await open(page, `<main><h1>Customers</h1>${bare('side-panel')}</main>`, { css: CSS }); const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await page.getByRole('button', { name: 'Mill Bakery' }).click(); await expect(page.getByRole('dialog', { name: 'Mill Bakery' })).toBeVisible(); await expect(page.getByRole('button', { name: 'Lake School' }), 'a screen reader finds the page').toBeVisible(); expect(await faults()).toEqual([]); await wide(page, 390); expect(await faults()).toEqual([]);
});
