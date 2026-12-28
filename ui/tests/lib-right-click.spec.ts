// Right click on the bare markup: the menu of a thing at the mouse, by key and by a finger that holds; it is the menu of the button in the thing. And in a work table.
// Read: www.w3.org/WAI/ARIA/apg/patterns/menubar/ (Shift+F10), /practices/keyboard-interface/, and www.w3.org/TR/pointerevents3/ (contextmenu).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const CSS = '[data-el="thing"] { display: flex; height: 60px; width: 400px }';
const name = (page: Page, words: string) => page.getByText(words, { exact: true });
const menu = (page: Page) => page.locator('[data-part="menu"]').first();
const act = (page: Page, words: string) => page.getByRole('button', { name: `Actions for ${words}`, exact: true });
/** What has the focus: its name, or its words. */
const has = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.getAttribute('aria-label') ?? (e.textContent.trim() || e.id); });
/** Does the browser show its own menu? Asked after the library. */
const asks = (page: Page) => page.evaluate(() => { (window as any).own = []; document.addEventListener('contextmenu', e => (window as any).own.push(!e.defaultPrevented)); });
const own = (page: Page) => page.evaluate(() => (window as any).own.splice(0));
/** A finger that is put down at a point; the end gives it back. */
async function finger(page: Page, x: number, y: number) {
  const cdp = await page.context().newCDPSession(page), send = (type: string, points: object[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points } as any);
  await send('touchStart', [{ x, y }]);
  return { move: (x: number, y: number) => send('touchMove', [{ x, y }]), two: (a: number, b: number) => send('touchStart', [{ x, y, id: 0 }, { x: a, y: b, id: 1 }]), up: () => send('touchEnd', []) };
}
/** The menu begins at the point: under it, and to its right. */
const atPoint = async (page: Page, x: number, y: number) => { await expect(menu(page)).toBeVisible(); await drawn(page); const b = (await menu(page).boundingBox())!; expect(Math.abs(b.x - x), 'beside the point').toBeLessThanOrEqual(1); expect(b.y - y, 'under the point').toBeGreaterThanOrEqual(0); expect(b.y - y).toBeLessThan(8); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 900, height: 600 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a right click opens the menu of that thing at the mouse, and it is the one that its button opens', async ({ page }) => {
    await open(page, bare('right-click'), { shadow, css: CSS }); await asks(page);
    const b = (await name(page, 'Plan of the garden').boundingBox())!, x = Math.round(b.x + 30), y = Math.round(b.y + 6);
    await page.mouse.click(x, y, { button: 'right' }); await atPoint(page, x, y);
    expect(await own(page), 'not that of the browser').toEqual([false]);
    await expect(page.getByRole('menu', { name: 'Actions for Plan of the garden' })).toBeVisible(); expect(await has(page)).toBe('Open');
    await expect(act(page, 'Plan of the garden')).toHaveAttribute('aria-expanded', 'true'); expect(await page.locator('[aria-expanded="true"]').count(), 'one thing says that its menu is open').toBe(1);
    const right = await page.getByRole('menuitem').allTextContents();
    await page.getByRole('menuitem', { name: 'Make a copy' }).click(); await expect(menu(page)).toBeHidden(); expect(await has(page)).toBe('Actions for Plan of the garden');
    expect((await told(page)).filter(e => e.of === 'right-click').map(({ act, ...rest }) => rest)).toEqual([{ of: 'right-click', thing: 'plan', open: true }, { of: 'right-click', thing: 'plan', value: 'copy', on: true }]);
    await act(page, 'Rent for March').click(); await expect(page.getByRole('menu', { name: 'Actions for Rent for March' })).toBeVisible(); expect(await page.getByRole('menuitem').allTextContents(), 'the same menu').toEqual(right);
    const [button, box] = [(await act(page, 'Rent for March').boundingBox())!, (await menu(page).boundingBox())!]; expect(box.y - button.y - button.height, 'at the button').toBeLessThan(8);
    await page.keyboard.press('Enter'); expect((await told(page)).filter(e => e.of === 'right-click' && !e.open).map(e => [e.thing, e.value]), 'the app hears the thing after a press on the button too').toEqual([['rent', 'open']]);
  });
  test('by key: Shift and F10, or the key for a menu, on what has the focus in a thing; the focus goes back to there', async ({ page }) => {
    await open(page, bare('right-click').replace('<span data-el="name">Rent', '<input type="checkbox" aria-label="Pick the rent"><span data-el="name">Rent'), { shadow, css: CSS }); await asks(page);
    for (const key of ['Shift+F10', 'ContextMenu']) for (const what of ['Actions for Plan of the garden', 'Pick the rent']) {
      const at = page.getByLabel(what, { exact: true }); await at.focus(); await page.keyboard.press(key);
      await expect(page.getByRole('menu', { name: what.includes('Plan') ? 'Actions for Plan of the garden' : 'Actions for Rent for March' })).toBeVisible(); await drawn(page); expect(await has(page), key).toBe('Open');
      const [b, m] = [(await at.boundingBox())!, (await menu(page).boundingBox())!]; expect(Math.abs(m.x - b.x), 'at what has the focus').toBeLessThanOrEqual(1); expect(m.y - b.y - b.height).toBeLessThan(8);
      await page.keyboard.press('ArrowDown'); expect(await has(page)).toBe('Make a copy');
      await page.keyboard.press('Escape'); await expect(menu(page)).toBeHidden(); expect(await has(page), 'back to where it was').toBe(what);
    }
    expect(await own(page)).not.toContain(true);
  });
});
test('a button that is held down: the end of the press does not close the menu, and the next press outside does', async ({ page }) => {
  await open(page, bare('right-click'), { css: CSS }); const b = (await name(page, 'Letter to the bank').boundingBox())!;
  await page.mouse.move(b.x + 20, b.y + 5); await page.mouse.down({ button: 'right' }); await expect(menu(page)).toBeVisible(); await page.mouse.up({ button: 'right' }); await drawnAfter(page, 100); await expect(menu(page)).toBeVisible();
  await page.mouse.click(700, 500); await expect(menu(page)).toBeHidden();
});
test('with a mouse the first item has the focus and not its mark; with the key it has both', async ({ page }) => {
  await open(page, bare('right-click'), { css: CSS }); const marked = () => page.getByRole('menuitem', { name: 'Open' }).evaluate(e => [(window as any).root.activeElement === e, e.matches(':focus-visible')]);
  await name(page, 'Plan of the garden').click({ button: 'right' }); expect(await marked()).toEqual([true, false]); await page.keyboard.press('Escape');
  await page.keyboard.press('Shift+F10'); expect(await marked()).toEqual([true, true]);
});
test('a second right click takes the menu to the other thing, and one on the menu itself shows none of the browser', async ({ page }) => {
  await open(page, bare('right-click'), { css: CSS }); await asks(page);
  await name(page, 'Letter to the bank').click({ button: 'right' }); await expect(page.getByRole('menu', { name: 'Actions for Letter to the bank' })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Make a copy' }).click({ button: 'right' }); await expect(menu(page)).toBeVisible();
  await page.mouse.click(300, 160, { button: 'right' }); await expect(page.getByRole('menu', { name: 'Actions for Rent for March' })).toBeVisible(); await atPoint(page, 300, 160);
  await page.mouse.click(310, 40, { button: 'right' }); await expect(page.getByRole('menu', { name: 'Actions for Letter to the bank' })).toBeVisible(); await atPoint(page, 310, 40);
  expect(await own(page)).toEqual([false, false, false, false]); expect((await told(page)).filter(e => 'value' in e)).toEqual([]);
});
test('the browser keeps its own menu: on a link, in a field, on words that are marked, with Shift, beside the things, and where the button is off', async ({ page }) => {
  await open(page, `${bare('right-click').replace('Letter to the bank</span>', '<a href="#a" id="link">Letter</a></span><input id="in" value="Words"><textarea id="area"></textarea>').replace('value="rent"', 'value="rent" disabled')}<p id="out">Outside</p>`, { css: CSS }); await asks(page);
  for (const at of ['#link', '#in', '#area', '#out']) { await page.locator(at).click({ button: 'right' }); expect(await own(page), at).toEqual([true]); }
  await name(page, 'Rent for March').click({ button: 'right' }); expect(await own(page), 'the button is off').toEqual([true]);
  await name(page, 'Plan of the garden').click({ button: 'right', modifiers: ['Shift'] }); expect(await own(page), 'with Shift').toEqual([true]);
  await page.evaluate(() => { const at = [...document.querySelectorAll('[data-el="name"]')].find(e => e.textContent!.startsWith('Plan'))!; getSelection()!.selectAllChildren(at); });
  await name(page, 'Plan of the garden').click({ button: 'right' }); expect(await own(page), 'words that are marked').toEqual([true]);
  await page.locator('#in').focus(); await page.keyboard.press('Shift+F10'); await expect(menu(page)).toBeHidden();
});
test('the app says no before it opens, and an item can be off for one thing', async ({ page }) => {
  await open(page, bare('right-click'), { css: CSS, app: `root.addEventListener('partchange', e => { const { thing, open } = e.detail; if (!open || !thing) return; if (thing === 'rent') e.preventDefault(); root.querySelector('[value="bin"]').setAttribute('aria-disabled', thing === 'plan'); });` });
  await name(page, 'Rent for March').click({ button: 'right' }); await drawn(page); await expect(menu(page)).toBeHidden();
  await name(page, 'Plan of the garden').click({ button: 'right' }); await expect(page.getByRole('menuitem', { name: 'Put in the bin' })).toHaveAttribute('aria-disabled', 'true'); await page.keyboard.press('Escape');
  await name(page, 'Letter to the bank').click({ button: 'right' }); await expect(page.getByRole('menuitem', { name: 'Put in the bin' })).toHaveAttribute('aria-disabled', 'false');
});
test('it goes along with its thing when the box scrolls, and closes when the thing is out of view', async ({ page }) => {
  await open(page, `<div id="box" style="height: 150px; margin-top: 220px; overflow: auto">${bare('right-click')}<div style="height: 900px"></div></div>`, { css: CSS });
  const b = (await name(page, 'Rent for March').boundingBox())!; await page.mouse.click(b.x + 20, b.y + 6, { button: 'right' }); await atPoint(page, b.x + 20, b.y + 6);
  await page.evaluate(() => { document.getElementById('box')!.scrollTop = 40; }); await drawn(page); await atPoint(page, b.x + 20, b.y + 6 - 40);
  await page.evaluate(() => { document.getElementById('box')!.scrollTop = 200; }); await drawn(page); await expect(menu(page)).toBeHidden();
});
test('in the corner of the window all of the menu is in view, and from right to left it opens to the left', async ({ page }) => {
  await open(page, `<div style="position: fixed; right: 0; bottom: 0">${bare('right-click')}</div>`, { css: CSS }); await page.mouse.click(896, 575, { button: 'right' }); await expect(menu(page)).toBeVisible(); await drawn(page);
  let b = (await menu(page).boundingBox())!; expect([b.x >= 0, b.y >= 0, b.x + b.width <= 900, b.y + b.height <= 600]).toEqual([true, true, true, true]);
  await open(page, bare('right-click'), { css: CSS, dir: 'rtl' }); await page.mouse.click(700, 30, { button: 'right' }); await expect(menu(page)).toBeVisible(); await drawn(page); b = (await menu(page).boundingBox())!; expect(Math.abs(b.x + b.width - 700)).toBeLessThanOrEqual(1);
});
for (const way of ['the button', 'the key', 'the mouse', 'the key on a checkbox']) test(`the app draws the lines again while the menu is open, from ${way}: it stays with its thing, or closes when that is gone`, async ({ page }) => {
  const ROWS = `list => { const ul = one('[data-el="things"]'), html = ul.innerHTML0 ??= ul.innerHTML; const t = document.createElement('ul'); t.innerHTML = html; for (const li of [...t.children]) if (!list.includes(li.querySelector('[data-el="opener"]').value)) li.remove(); ul.replaceChildren(...t.children); }`;
  await open(page, bare('right-click').replace('<span data-el="name">Rent', '<input type="checkbox" aria-label="Pick the rent"><span data-el="name">Rent'), { css: CSS }); await page.evaluate(`window.html = one('[data-el="things"]').innerHTML; window.rows = ${ROWS.replace('ul.innerHTML0 ??= ul.innerHTML', 'window.html')}`);
  const rows = async (...list: string[]) => { await page.evaluate(list => (window as any).rows(list), list); await drawn(page); }, says = () => page.locator('[data-el="opener"]').evaluateAll(all => all.filter(e => e.ariaExpanded === 'true').map(e => (e as HTMLButtonElement).value));
  const opens = async () => { if (way === 'the button') await act(page, 'Rent for March').click(); else if (way === 'the mouse') await name(page, 'Rent for March').click({ button: 'right' }); else { await (way === 'the key' ? act(page, 'Rent for March') : page.getByLabel('Pick the rent')).focus(); await page.keyboard.press('Shift+F10'); } await expect(menu(page)).toBeVisible(); await drawn(page); };
  await opens(); expect(await says()).toEqual(['rent']);
  await page.evaluate(() => { const first = (window as any).one('[data-el="thing"]'), more = first.cloneNode(true); more.querySelector('button').value = 'new'; first.parentElement.append(more); }); await drawn(page); expect(await says(), 'a line that comes says nothing').toEqual(['rent']);
  await rows('letter', 'plan', 'rent'); await expect(menu(page)).toBeVisible(); expect(await says(), 'one says that it is open').toEqual(['rent']);
  await told(page); await page.getByRole('menuitem', { name: 'Put in the bin' }).click(); expect((await told(page)).filter(e => e.of === 'right-click').map(e => [e.thing, e.value]), 'the thing that it was opened for').toEqual([['rent', 'bin']]);
  await opens(); await rows('letter'); await expect(menu(page), 'its thing is gone').toBeHidden(); expect(await says()).toEqual([]);
});
test('a menu that hangs at the end of its button begins at the mouse all the same', async ({ page }) => {
  await open(page, bare('right-click').replace('data-part="menu"', 'data-part="menu" data-from="end"'), { css: CSS }); await page.mouse.click(300, 40, { button: 'right' }); await atPoint(page, 300, 40);
});
test('a thing with two menus: the app hears the button that was used', async ({ page }) => {
  await open(page, bare('right-click').replace('</li>', '<button type="button" id="tag" value="letter" popovertarget="tags">Tag</button></li>') + '<div data-part="menu" id="tags" popover><button type="button" data-el="item">Red</button></div>', { css: CSS, app: 'window.acts = []; root.addEventListener("partchange", e => { if (e.detail.thing && e.detail.value) acts.push([e.detail.act.ariaLabel ?? e.detail.act.id, e.detail.value]); });' });
  await page.locator('#tag').click(); await page.getByRole('menuitem', { name: 'Red' }).click(); await name(page, 'Letter to the bank').click({ button: 'right' }); await page.getByRole('menuitem', { name: 'Open' }).click();
  expect(await page.evaluate(() => (window as any).acts)).toEqual([['tag', 'Red'], ['Actions for Letter to the bank', 'open']]);
});
test.describe('with a finger', () => {
  test.use({ hasTouch: true, isMobile: true });
  test.skip(({ browserName }) => browserName !== 'chromium', 'the finger of this test is that of Chromium');
  test('held for half a second it opens the menu at the finger; the end of the hold presses nothing and closes nothing', async ({ page }) => {
    await open(page, bare('right-click').replace('<span data-el="name">Plan of the garden</span>', '<button type="button" id="name">Plan of the garden</button>'), { css: CSS, app: 'window.pressed = 0; root.addEventListener("click", e => { if (e.target.id === "name") pressed++; });' });
    const b = (await page.locator('#name').boundingBox())!, x = Math.round(b.x + 20), y = Math.round(b.y + 10);
    let hand = await finger(page, x, y); await page.waitForTimeout(200); await expect(menu(page)).toBeHidden(); await expect(menu(page)).toBeVisible({ timeout: 2000 }); await atPoint(page, x, y);
    await hand.up(); await drawnAfter(page, 150); await expect(menu(page)).toBeVisible(); expect(await page.evaluate(() => (window as any).pressed)).toBe(0);
    await page.getByRole('menuitem', { name: 'Open' }).tap(); await expect(menu(page)).toBeHidden(); expect((await told(page)).filter(e => e.of === 'right-click' && !e.open).map(e => [e.thing, e.value])).toEqual([['plan', 'open']]);
    await page.locator('#name').tap(); expect(await page.evaluate(() => (window as any).pressed), 'a tap is a tap').toBe(1); await drawnAfter(page, 700); await expect(menu(page)).toBeHidden();
    // here nothing scrolls, so the browser does not end the press itself
    await page.addStyleTag({ content: '* { touch-action: none }' });
    hand = await finger(page, x, y); await hand.move(x, y + 30); await drawnAfter(page, 700); await expect(menu(page), 'a finger that moves scrolls').toBeHidden(); await hand.up();
    hand = await finger(page, x, y); await hand.two(x + 60, y + 60); await drawnAfter(page, 700); await expect(menu(page), 'two fingers are no hold').toBeHidden(); await hand.up();
  });
});
test('in a work table: the menu of the row at the mouse and by key, and the table says which row', async ({ page }) => {
  await open(page, `<div data-part="right-click">${bare('work-table').replaceAll('<tr><th scope="row"', '<tr data-el="thing"><th scope="row"')}</div>`, { css: 'td, th { padding: 6px 10px; background: Canvas }' });
  await page.getByText('North Garage').click({ button: 'right', position: { x: 10, y: 5 } }); await expect(page.getByRole('menu', { name: 'Actions for invoice 1039' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Actions for invoice 1039' })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('menuitem', { name: 'Send a reminder' }).click(); expect(await has(page)).toBe('Actions for invoice 1039');
  expect((await told(page)).filter(e => 'row' in e || 'thing' in e).map(({ act, ...rest }) => rest)).toEqual([{ of: 'work-table', row: '1039', value: 'remind', on: true }]);
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('Shift+F10'); await expect(page.getByRole('menu', { name: 'Actions for invoice 1036' })).toBeVisible(); await page.keyboard.press('Escape'); expect(await has(page)).toBe('Actions for invoice 1036');
});
test('axe finds nothing: at rest, and with the menu open at the mouse', async ({ page }) => {
  await open(page, `<main><h1>Files</h1>${bare('right-click')}</main>`, { css: CSS }); const axe = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => v.id);
  expect(await axe()).toEqual([]); await name(page, 'Plan of the garden').click({ button: 'right' }); await expect(menu(page)).toBeVisible(); expect(await axe()).toEqual([]);
});
