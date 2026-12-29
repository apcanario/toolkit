// The toolbar on the bare markup: one stop of the Tab key, the arrows, and what does not fit goes into the menu and comes back. The keys and roles: www.w3.org/WAI/ARIA/apg/patterns/toolbar/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { at, bare, open, press, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

/** What is in the row, and what is in the menu: a list of words each, "|" for a line. */
const parts = (page: Page) => page.evaluate(() => {
  const bar = (window as any).one('[data-part="toolbar"]') as HTMLElement, menu = bar.querySelector('[data-el="menu"]')!, say = (e: Element) => e.localName === 'hr' ? '|' : e.textContent!.trim();
  const row = [...bar.children].filter(e => !e.hasAttribute('popover') && e.getClientRects().length), r = bar.getBoundingClientRect();
  return { row: row.map(say), menu: [...menu.children].filter(e => !(e as HTMLElement).hidden && e.localName !== 'div').map(say), out: row.filter(e => { const b = e.getBoundingClientRect(); return b.left < r.left - 1 || b.right > r.right + 1; }).map(say) };
});
const wide = async (page: Page, px: number) => { await page.evaluate(px => { (window as any).one('#w').style.width = `${px}px`; }, px); await drawnAfter(page, 30); };
const box = (html = bare('toolbar'), px = 600) => `<button type="button" id="before">Before</button><div id="w" style="width: ${px}px">${html}</div><button type="button" id="after">After</button>`;
const ALL = ['New', 'Grid', '|', 'Undo', 'Redo', '|', 'Print'];

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 800, height: 500 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('what does not fit goes into the menu, is used there by key alone, and comes back when there is room', async ({ page }) => {
    await open(page, box(), { shadow });
    expect(await parts(page)).toEqual({ row: ALL, menu: [], out: [] });
    await wide(page, 230);
    expect(await parts(page)).toEqual({ row: ['New', 'Grid', 'More'], menu: ['Undo', 'Redo', '|', 'Print'], out: [] });
    // by key alone: into the row, to its end, into the menu, and the tool does its work
    await page.evaluate(() => { (window as any).hits = []; (window as any).one('#w').addEventListener('click', (e: any) => { if (e.target.dataset.el === 'tool') (window as any).hits.push(e.target.value); }); });
    await page.locator('#before').focus(); await press(page, 'Tab', 'New'); await press(page, 'End', 'More'); await press(page, 'ArrowDown', 'Undo'); await press(page, 'End', 'Print'); await page.keyboard.press('Enter');
    expect(await page.evaluate(() => (window as any).hits)).toEqual(['print']); expect(await at(page), 'the focus goes back to the button of the menu').toBe('More');
    await press(page, 'Tab', 'After'); await press(page, 'Shift+Tab', 'More'); await press(page, 'Shift+Tab', 'Before');
    await wide(page, 600); expect(await parts(page), 'there is room again').toEqual({ row: ALL, menu: [], out: [] });
    for (const [px, row] of [[260, ['New', 'Grid', '|', 'Undo', 'More']], [120, ['New', 'More']], [90, ['More']], [40, ['More']], [600, ALL]] as [number, string[]][]) { await wide(page, px); const now = await parts(page); expect(now.row, `${px} px`).toEqual(row); expect(new Set([...now.row, ...now.menu].filter(w => w !== '|' && w !== 'More')).size, 'no tool is lost').toBe(5); }
  });
  test('when nothing changed the row is not measured again; a new word of a tool in the menu, a new width and other letters are seen', async ({ page }) => {
    await open(page, box(), { shadow });
    await wide(page, 230);
    const small = { row: ['New', 'Grid', 'More'], menu: ['Undo', 'Redo', '|', 'Print'], out: [] };
    expect(await parts(page)).toEqual(small);
    // each step of a fit is a write, and the browser works out the styles and the places after each
    const writes = (code = '') => page.evaluate(code => {
      const bar = (window as any).one('[data-part="toolbar"]'); let n = 0;
      const seen = new MutationObserver(() => {}); seen.observe(bar, { subtree: true, attributes: true });
      const sync = (window as any).sync; sync(bar); new Function('bar', code)(bar); seen.takeRecords(); sync(bar); n = seen.takeRecords().length; seen.disconnect(); return n;
    }, code);
    expect(await writes(), 'nothing changed').toBe(0);
    expect(await writes(), 'nor now').toBe(0);
    expect(await parts(page)).toEqual(small);
    expect(await writes(`bar.querySelector('[value="undo"]').textContent = 'U'`), 'a word that nobody sees').toBeGreaterThan(0);
    expect(await writes(`bar.parentElement.style.width = '600px'`)).toBeGreaterThan(0);
    expect((await parts(page)).menu).toEqual([]);
    expect(await writes(`bar.parentElement.style.width = '230px'`)).toBeGreaterThan(0);
    expect(await writes(`const s = new CSSStyleSheet(); s.replaceSync('[data-part="toolbar"] { gap: 20px }'); bar.getRootNode().adoptedStyleSheets = [s]`), 'the row of another look').toBeGreaterThan(0);
    expect(await writes(`bar.style.setProperty('letter-spacing', '0'); for (const e of bar.children) e.style.letterSpacing = '9px'`)).toBeGreaterThan(0);
    await drawnAfter(page, 30);
    expect((await parts(page)).out, 'other letters: nothing stands out').toEqual([]);
  });
  test('a tool in the menu that gets another size alone, and a menu that stands outside the row, are seen by the next sync', async ({ page }) => {
    await open(page, box(), { shadow, css: '.narrow [data-el="tool"] { min-width: 0; width: 24px; padding: 0; overflow: hidden } .signs [data-el="tool"] > i { width: 9px }  [data-el="tool"] > i { display: inline-block; width: 200px }' });
    const go = (code: string) => page.evaluate(code => { const bar = (window as any).one('[data-part="toolbar"]'), w = bar.parentElement; new Function('bar', 'w', code)(bar, w); (window as any).sync(bar); }, code);
    await wide(page, 330); expect((await parts(page)).row).toEqual(ALL);
    // the last tool has a sign of 200 px, and then one of 9: nobody can read that while it is away
    await go(`bar.querySelector('[value="print"]').prepend(document.createElement('i'))`); expect((await parts(page)).menu).toEqual(['Print']);
    await drawnAfter(page, 30); await go(`w.className = 'signs'`); expect((await parts(page)).menu, 'a smaller sign').toEqual([]);
    await go(`w.className = ''; w.style.width = '180px'`); expect((await parts(page)).menu.length).toBeGreaterThan(2);
    await go(`w.className = 'narrow signs'`); expect((await parts(page)).menu, 'narrow tools').toEqual([]);
    await go(`w.className = ''; w.style.width = '900px'; w.after(bar.querySelector('[data-el="menu"]'))`);
    await go(`bar.getRootNode().getElementById('rest').insertAdjacentHTML('beforeend', '<button data-el="item" value="more">Set up</button>')`);
    expect((await parts(page).catch(() => null)) ?? await page.evaluate(() => (window as any).one('[data-el="more"]').hasAttribute('data-away')), 'an item with no tool: its button is there').toBe(false);
  });
  test('one stop of the Tab key; the arrows go round, Home and End; a tool that is off is found; back in it is the tool of the last time', async ({ page }) => {
    await open(page, box(), { shadow });
    await page.locator('#before').focus(); await press(page, 'Tab', 'New'); await press(page, 'ArrowRight', 'Grid'); await press(page, 'ArrowRight', 'Undo'); await press(page, 'ArrowRight', 'Redo'); await press(page, 'ArrowRight', 'Print'); await press(page, 'ArrowRight', 'New'); await press(page, 'ArrowLeft', 'Print');
    await press(page, 'Home', 'New'); await press(page, 'End', 'Print'); await press(page, 'ArrowLeft', 'Redo'); await press(page, 'ArrowLeft', 'Undo'); await press(page, 'ArrowDown', 'Undo');
    await press(page, 'Tab', 'After'); await press(page, 'Shift+Tab', 'Undo'); await press(page, 'Shift+Tab', 'Before');
    // the mouse says which was the last one too, and a key with another one is not ours
    await page.getByRole('button', { name: 'Grid' }).click(); await page.locator('#after').focus(); await press(page, 'Shift+Tab', 'Grid'); await press(page, 'Control+ArrowRight', 'Grid');
  });
  test('its role, its name and its lines; the item in the menu says what its tool says, on, off, and gone', async ({ page }) => {
    await open(page, box(undefined, 100), { shadow });
    await expect(page.getByRole('toolbar', { name: 'Tools for the plan' })).toHaveCount(1);
    await expect(page.locator('[data-el="toolbar"] > hr').first()).toHaveAttribute('aria-orientation', 'vertical');
    const more = page.getByRole('button', { name: 'More' }), tool = page.locator('[data-el="tool"][value="grid"]');
    await more.click(); await expect(page.getByRole('menuitemcheckbox', { name: 'Grid', checked: true })).toBeVisible(); await expect(page.getByRole('menuitem', { name: 'Redo', disabled: true })).toBeVisible();
    await page.getByRole('menuitemcheckbox', { name: 'Grid' }).click(); await expect(tool).toHaveAttribute('aria-pressed', 'false');
    await more.click(); await expect(page.getByRole('menuitemcheckbox', { name: 'Grid', checked: false })).toBeVisible(); await page.keyboard.press('Escape');
    // the app refuses at the tool, and the tick stays as the tool is
    await page.evaluate(() => { (window as any).no = (d: any) => d.on === true && !d.value; }); await more.click(); await page.getByRole('menuitemcheckbox', { name: 'Grid' }).click(); await expect(tool).toHaveAttribute('aria-pressed', 'false'); await more.click(); await expect(page.getByRole('menuitemcheckbox', { name: 'Grid', checked: false })).toBeVisible(); await page.keyboard.press('Escape');
    // the app turns Redo on again and hides Undo
    await page.evaluate(() => { (window as any).one('[data-el="tool"][value="redo"]').removeAttribute('aria-disabled'); (window as any).one('[data-el="tool"][value="undo"]').hidden = true; });
    await drawn(page); await more.click(); await expect(page.getByRole('menuitem', { name: 'Redo', disabled: false })).toBeVisible(); await expect(page.getByRole('menuitem', { name: 'Undo' })).toHaveCount(0);
  });
  test('the focus stays in the row when its tool goes into the menu, when the button of the menu goes, and when a row with an open menu gets another width', async ({ page }) => {
    await open(page, box(), { shadow });
    await page.getByRole('button', { name: 'Print' }).focus(); await wide(page, 200); expect(await at(page)).toBe('More');
    await wide(page, 600); expect(await at(page), 'the button of the menu is gone').toBe('Print');
    await wide(page, 200); await page.keyboard.press('Enter'); await expect(page.getByRole('menu')).toBeVisible(); await wide(page, 600); await expect(page.getByRole('menu')).toHaveCount(0); expect(await at(page)).toBe('Print');
    // the menu is still there with fewer items in it: it closes all the same
    await wide(page, 200); await page.keyboard.press('End'); await page.keyboard.press('Enter'); await expect(page.getByRole('menu')).toBeVisible(); await wide(page, 260); await expect(page.getByRole('menu')).toHaveCount(0); expect(await at(page)).toBe('More');
    await page.locator('#after').focus(); await wide(page, 200); expect(await at(page), 'a focus that is elsewhere stays there').toBe('After');
  });
});

test('from right to left: the arrows turn, and the first tools stay in the row', async ({ page }) => {
  await open(page, box(), { dir: 'rtl' });
  await page.locator('#before').focus(); await press(page, 'Tab', 'New'); await press(page, 'ArrowLeft', 'Grid'); await press(page, 'ArrowRight', 'New'); await press(page, 'ArrowRight', 'Print');
  await wide(page, 230); expect(await parts(page)).toEqual({ row: ['New', 'Grid', 'More'], menu: ['Undo', 'Redo', '|', 'Print'], out: [] });
});
test('a tool with no item stays in the row; an item with no tool is always in the menu; a tool that opens a menu goes as one with a level below', async ({ page }) => {
  const html = `<div data-part="toolbar" aria-label="Tools"><button data-el="tool" value="save">Save</button><button data-el="tool" value="sort" popovertarget="s1">Sort</button><div data-part="menu" id="s1" popover><button data-el="item" value="name">Name</button></div><button data-el="tool" value="print">Print</button><button data-el="tool" value="find">Find</button>
    <button data-el="more" popovertarget="r" data-away>More</button><div data-part="menu" data-el="menu" id="r" popover><button data-el="item" value="sort" popovertarget="s2">Sort</button><div data-part="menu" id="s2" popover><button data-el="item" value="name">Name</button></div><button data-el="item" value="print">Print</button><button data-el="item" value="find">Find</button><hr data-el="line"><button data-el="item" value="setup">Set up</button></div></div>`;
  await open(page, box(html));
  expect((await parts(page)).row).toEqual(['Save', 'Sort', 'Print', 'Find', 'More']); expect((await parts(page)).menu, 'no line at the top').toEqual(['Set up']);
  await wide(page, 130); expect(await parts(page)).toEqual({ row: ['Save', 'More'], menu: ['Sort', 'Print', 'Find', '|', 'Set up'], out: [] });
  await wide(page, 50); expect((await parts(page)).row, 'also where it does not fit').toEqual(['Save', 'More']); await wide(page, 130);
  await page.getByRole('button', { name: 'More' }).focus(); await press(page, 'Enter', 'Sort'); await press(page, 'ArrowRight', 'Name'); await told(page); await page.keyboard.press('Enter');
  expect((await told(page)).at(-1)).toEqual({ of: 's2', value: 'name', on: true });
  // in the row the arrow down opens the menu of the tool, and the arrows in it are of the menu
  await wide(page, 600); await page.getByRole('button', { name: 'Sort' }).focus(); await press(page, 'ArrowDown', 'Name'); await press(page, 'End', 'Name'); await page.keyboard.press('Escape'); await press(page, 'ArrowRight', 'Print');
});
test('a tool that the app hides with a style is not there: not for the keys, and not in the menu', async ({ page }) => {
  await open(page, box(), { css: '.off { display: none }' });
  const off = (...names: string[]) => page.evaluate(names => { for (const e of (window as any).root.querySelectorAll('[data-el="tool"]')) e.classList.toggle('off', names.includes(e.value)); }, names);
  await off('new', 'undo'); await drawnAfter(page, 60); await page.locator('#before').focus(); await press(page, 'Tab', 'Grid'); await press(page, 'ArrowRight', 'Redo');
  await off('new', 'undo', 'print'); await wide(page, 121); expect(await parts(page)).toEqual({ row: ['Grid', 'More'], menu: ['Redo'], out: [] });
});
test('a tool that goes off while the menu is open is not clicked', async ({ page }) => {
  await open(page, box(undefined, 230)); await page.evaluate(() => { (window as any).hits = 0; (window as any).one('[data-el="tool"][value="print"]').addEventListener('click', () => { (window as any).hits++; }); });
  await page.getByRole('button', { name: 'More' }).click(); await page.evaluate(() => (window as any).one('[data-el="tool"][value="print"]').setAttribute('aria-disabled', 'true')); await page.getByRole('menuitem', { name: 'Print' }).click(); expect(await page.evaluate(() => (window as any).hits)).toBe(0);
});
test('a row with no menu, and one that was hidden at first, have their stop', async ({ page }) => {
  await open(page, box('<div data-part="toolbar" aria-label="Tools" hidden><button data-el="tool">One</button><button data-el="tool">Two</button></div>'));
  await page.evaluate(() => { (window as any).one('[data-part="toolbar"]').hidden = false; }); await drawnAfter(page, 30); await page.locator('#before').focus(); await press(page, 'Tab', 'One'); await press(page, 'ArrowRight', 'Two'); await press(page, 'Tab', 'After');
});
test('longer words, a wider letter and a tool that comes later are seen; the page is not pushed out', async ({ page }) => {
  await open(page, box(undefined, 400), { css: '[data-part="toolbar"] { gap: 6px }' });
  expect((await parts(page)).row).toEqual(ALL);
  await page.evaluate(() => { (window as any).one('[data-el="tool"][value="new"]').firstChild.data = 'A new row in the plan'; }); await drawnAfter(page, 30); expect((await parts(page)).out).toEqual([]); expect((await parts(page)).row).toContain('More');
  await page.evaluate(() => { (window as any).one('[data-el="tool"][value="new"]').firstChild.data = 'New'; }); await drawnAfter(page, 30); expect((await parts(page)).row).toEqual(ALL);
  await page.evaluate(() => { (window as any).one('#w').style.fontSize = '30px'; document.head.insertAdjacentHTML('beforeend', '<style>button { font-size: inherit }</style>'); }); await drawnAfter(page, 60); expect((await parts(page)).row).toContain('More'); expect((await parts(page)).out).toEqual([]);
  await page.evaluate(() => { document.body.style.display = 'grid'; (window as any).one('#w').style.width = 'auto'; }); await page.setViewportSize({ width: 300, height: 400 }); await drawnAfter(page, 60); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(300);
});
test('data-controlled: the app draws what is where, and the library writes nothing; the keys and the item that clicks its tool stay', async ({ page }) => {
  await open(page, box(bare('toolbar').replace('data-el="toolbar"', 'data-el="toolbar" data-controlled'), 150));
  const bar = page.locator('[data-part="toolbar"]'); for (const name of ['role', 'data-row']) expect(await bar.getAttribute(name)).toBe(null); expect(await page.locator('[data-el="tool"][tabindex]').count()).toBe(0);
  await page.getByRole('button', { name: 'New' }).focus(); await press(page, 'ArrowRight', 'Grid'); expect(await page.locator('[data-el="tool"][tabindex]').count()).toBe(0);
});
test('with no script each tool is there, in as many rows as they need', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage(); await open(page, box(undefined, 150), { script: false });
  for (const name of ['New', 'Grid', 'Undo', 'Print']) await expect(page.getByRole('button', { name })).toBeInViewport(); await expect(page.getByRole('button', { name: 'More' })).toHaveCount(0);
  expect(await page.locator('[data-el="tool"]').evaluateAll(all => all.every(e => e.getBoundingClientRect().right <= 151)), 'none stands out of its box').toBe(true); await page.context().close();
});
test('axe finds nothing, with the menu closed and open', async ({ page }) => {
  await open(page, `<main><h1>Page</h1>${box(undefined, 230)}</main>`);
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await page.getByRole('button', { name: 'More' }).click(); expect(await faults()).toEqual([]);
});
