// The boxes that open beside a button: the place (hang.js), popover, tooltip and menu, on the bare markup, in the document and in a shadow root.
// The keys and the roles are those of www.w3.org/WAI/ARIA/apg/patterns/ (menubar, menu-button, tooltip), and WCAG 1.4.13 for the words on hover.
// FAULT=<n> plants one fault of docs/plans/ar-18/faults.mjs in the files that the page gets: then a test here must be red.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/ar-18/faults.mjs';
import { drawn, drawnAfter } from './drawn';

type Fault = { file: string; from: string; to: string; name: string };
const LIB = new URL('../lib/', import.meta.url), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' }, fault = (FAULTS as Fault[])[Number(process.env.FAULT) - 1];
const read = (path: string) => {
  const text = readFileSync(new URL(path, LIB), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
const bare = (name: string) => read(`parts/${name}.html`), PARTS = ['popover', 'tooltip', 'menu', 'sheet', 'drawer', 'button'];
const LOOK = '[popover] { border: 1px solid; padding: 4px; background: #fff } button { min-width: 60px; min-height: 28px } [data-part="menu"]:popover-open { display: grid; width: 160px }';

/** A page with this markup and the parts. window.told: what the app hears; window.no: what it refuses. */
async function open(page: Page, html: string, { shadow = false, css = '', dir = '' } = {}) {
  const styles = `<style>${['lib.css', 'hang.css', 'drawer.css'].map(read).join('\n')} body { margin: 0; font: 14px/1.2 sans-serif } ${LOOK} ${css}</style>`;
  const body = `<!doctype html><html lang="en"${dir && ` dir="${dir}"`}><meta charset="utf-8"><title>hang</title>${styles}<div id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</div><script type="module">
    import { mount, sync } from './core.js'; import { hang } from './hang.js'; ${PARTS.map((f, i) => `import * as m${i} from './${f}.js';`).join(' ')}
    const host = document.getElementById('host'), root = host.shadowRoot ?? document;
    Object.assign(window, { root, one: s => root.querySelector(s), told: [], no: null, hang, sync, lib: { popover: m0, tooltip: m1, menu: m2 } });
    root.addEventListener('partchange', e => { const { item, ...rest } = e.detail; told.push({ of: e.target.id, ...rest }); if (window.no?.(e.detail)) e.preventDefault(); });
    window.stop = mount(root); window.ready = true;</script></html>`;
  await page.route('http://hang.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path === 'page.html') return r.fulfill({ contentType: 'text/html', body });
    return existsSync(new URL(path, LIB)) ? r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) }) : r.fulfill({ status: 404 });
  });
  await page.goto('http://hang.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
const told = (page: Page) => page.evaluate(() => (window as any).told.splice(0) as any[]);
/** The words, or the id, of what has the focus. */
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.textContent.trim() || e.id : ''; });
const isOpen = (page: Page, id: string) => page.evaluate(id => (window as any).root.getElementById(id).matches(':popover-open'), id);
const boxes = (page: Page, box: string, button: string) => page.evaluate(([a, b]) => [a, b].map(s => { const r = (window as any).one(s).getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, wide: r.width, high: r.height }; }), [box, button]);
const inside = async (page: Page, box: string) => { const [r] = await boxes(page, box, box), { width, height } = page.viewportSize()!; expect(r.left >= 0 && r.top >= 0 && r.right <= width && r.bottom <= height && r.high > 0, `${JSON.stringify(r)} is in ${width} by ${height}`).toBe(true); return r; };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack))); });
test.afterEach(() => { expect(errors).toEqual([]); });

const PIN = (style: string, side = '') => `<button type="button" id="b" popovertarget="p" style="position: absolute; ${style}">Open</button><div data-part="popover" id="p" popover ${side && `data-side="${side}"`} aria-label="Box" style="width: 200px; height: 120px">Words <button type="button">In</button></div><button type="button" id="far" style="position: absolute; left: 300px; top: 300px">Far</button>`;

test.describe('the place', () => {
  test.use({ viewport: { width: 700, height: 500 } });
  for (const [name, style, side, hangs] of [
    ['in the middle: under', 'left: 300px; top: 200px', '', 'under'], ['at the foot: over', 'left: 300px; bottom: 0', '', 'over'], ['at the right edge', 'right: 0; top: 200px', '', 'under'], ['at the left edge', 'left: 0; top: 0', '', 'under'], ['in the corner at the foot', 'right: 0; bottom: 0', '', 'over'],
    ['over, when it says so', 'left: 300px; top: 200px', 'over', 'over'], ['over, and no room there', 'left: 300px; top: 0', 'over', 'under'], ['beside', 'left: 300px; top: 200px', 'beside', 'right'], ['beside at the right edge: the other side', 'right: 0; top: 200px', 'beside', 'left'], ['beside at the foot', 'left: 300px; bottom: 0', 'beside', 'right'],
  ]) test(name, async ({ page }) => {
    await open(page, PIN(style, side));
    await page.click('#b'); await drawn(page);
    const box = await inside(page, '#p'), [, b] = await boxes(page, '#p', '#b');
    await expect(page.locator('#p')).toHaveAttribute('data-hangs', hangs);
    const gap = { under: box.top - b.bottom, over: b.top - box.bottom, right: box.left - b.right, left: b.left - box.right }[hangs]!;
    expect(gap, 'it hangs on its button and does not cover it').toBeGreaterThanOrEqual(0); expect(gap).toBeLessThan(8);
    expect([box.wide, box.high], 'its own size').toEqual([200, 120]);
  });
  test('from right to left it begins at the right end of its button, and beside is the left', async ({ page }) => {
    await open(page, PIN('left: 300px; top: 200px'), { dir: 'rtl' });
    await page.click('#b'); await drawn(page);
    let [box, b] = await boxes(page, '#p', '#b'); expect(Math.abs(box.right - b.right)).toBeLessThan(1.1);
    await page.evaluate(() => { const p = (window as any).one('#p'); p.hidePopover(); p.dataset.side = 'beside'; });
    await page.click('#b'); await drawn(page); await expect(page.locator('#p')).toHaveAttribute('data-hangs', 'left');
  });
  test('higher than its room: it takes the side with more of it, and scrolls to its end', async ({ page }) => {
    await open(page, PIN('left: 300px; top: 150px').replace('height: 120px', '').replace('Words', `<p style="height: 900px">Words</p>`));
    await page.click('#b'); await drawn(page); await inside(page, '#p');
    await expect(page.locator('#p')).toHaveAttribute('data-hangs', 'under');
    expect(await page.evaluate(() => { const p = (window as any).one('#p'); p.scrollTop = 1e4; return p.scrollHeight > p.clientHeight && p.scrollTop > 300; })).toBe(true);
    // its own scroll moves nothing, and a new size of the window keeps the place in it
    const before = await page.evaluate(() => (window as any).one('#p').scrollTop);
    await page.setViewportSize({ width: 700, height: 460 }); await drawnAfter(page, 60); await inside(page, '#p');
    expect(await page.evaluate(() => (window as any).one('#p').scrollTop)).toBeGreaterThanOrEqual(before);
  });
  for (const shadow of [false, true]) test(`in a box that scrolls${shadow ? ', in a shadow root' : ''}: it goes along, is not cut, and closes when its button is out of view`, async ({ page }) => {
    await open(page, `<div id="s" style="position: absolute; left: 50px; top: 50px; width: 300px; height: 150px; overflow: auto"><div style="height: 700px; padding-top: 100px"><button type="button" id="b" popovertarget="p">Open</button><div data-part="popover" id="p" popover aria-label="Box" style="width: 200px; height: 120px">Words</div></div></div>`, { shadow });
    await page.click('#b'); await drawn(page);
    let [box, b] = await boxes(page, '#p', '#b'); expect(box.bottom, 'it reaches out of the box').toBeGreaterThan(210); expect(Math.round(box.top - b.bottom)).toBe(4);
    await page.evaluate(() => { (window as any).one('#s').scrollTop = 40; }); await drawn(page);
    [box, b] = await boxes(page, '#p', '#b'); expect(Math.round(box.top - b.bottom), 'it went along').toBe(4); expect(await isOpen(page, 'p')).toBe(true);
    await page.evaluate(() => { (window as any).one('#s').scrollTop = 400; }); await drawn(page);
    expect(await isOpen(page, 'p'), 'nobody sees its button any more').toBe(false);
  });
  test('in a page that scrolls, its button in a shadow root: it goes along', async ({ page }) => {
    await open(page, PIN('left: 300px; top: 200px'), { shadow: true, css: '#host { position: relative; height: 2000px }' });
    await page.click('#b'); await drawn(page); await page.evaluate(() => scrollTo(0, 80)); await drawn(page);
    const [box, b] = await boxes(page, '#p', '#b'); expect(Math.round(b.top)).toBe(120); expect(Math.round(box.top - b.bottom)).toBe(4);
  });
  test('it goes along when it gets other content, and when its button grows', async ({ page }) => {
    await open(page, PIN('left: 300px; bottom: 100px').replace('height: 120px', ''), { css: '#p p { height: 100px }' });
    await page.click('#b'); await drawn(page);
    await page.evaluate(() => { (window as any).one('#p').append(document.createElement('p'), document.createElement('p'), document.createElement('p')); }); await drawnAfter(page, 50);
    await inside(page, '#p'); await expect(page.locator('#p')).toHaveAttribute('data-hangs', 'over');
    await page.evaluate(() => { (window as any).one('#b').style.height = '80px'; }); await drawnAfter(page, 50);
    const [box, b] = await boxes(page, '#p', '#b'); expect(Math.round(b.top - box.bottom)).toBe(4);
    await page.evaluate(() => (window as any).one('#b').remove()); await drawnAfter(page, 50); expect(await isOpen(page, 'p'), 'its button is gone').toBe(false);
  });
  test('at a point, as a menu at the mouse needs it: the same code, in each corner', async ({ page }) => {
    await open(page, `${bare('menu')}`);
    for (const [x, y] of [[5, 5], [695, 5], [5, 495], [695, 495], [350, 250]]) {
      await page.evaluate(([x, y]) => (window as any).lib.menu.openMenu((window as any).one('#actions'), { getBoundingClientRect: () => new DOMRect(x, y, 0, 0) }), [x, y]);
      const box = await inside(page, '#actions'); expect(Math.min(Math.abs(box.top - y), Math.abs(box.bottom - y)), `at ${x}, ${y}`).toBeLessThan(10); expect(await at(page)).toBe('Rename');
      await page.keyboard.press('Escape'); expect(await isOpen(page, 'actions')).toBe(false);
    }
  });
});

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test.use({ viewport: { width: 700, height: 500 } });

  test('popover: the button opens it and says so, it has a name, the page stays in use; Escape, a click outside and its own button close it, and the focus goes back', async ({ page }) => {
    await open(page, `<button type="button" id="before">Before</button>${bare('popover')}<button type="button" id="after" onclick="this.dataset.hit = 1">After</button><input id="field" aria-label="Field">`, { shadow });
    const button = page.locator('[data-el="opener"]'), box = page.locator('#invoice');
    await expect(button).toHaveAttribute('aria-expanded', 'false'); await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    await button.focus(); await page.keyboard.press('Enter'); await drawn(page);
    await expect(page.getByRole('dialog', { name: 'Invoice 118' })).toBeVisible(); await expect(button).toHaveAttribute('aria-expanded', 'true'); expect(await at(page), 'the focus stays').toBe('Invoice 118');
    expect(await told(page)).toEqual([{ of: 'invoice', open: true }]);
    await page.keyboard.press('Tab'); expect(await at(page), 'into the box').toBe('Done');
    await page.keyboard.press('Escape'); await drawn(page); await expect(box).not.toBeVisible(); expect(await at(page)).toBe('Invoice 118'); await expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(await told(page)).toEqual([{ of: 'invoice', open: false }]);
    // its own button, and the one in it
    await button.click(); await expect(box).toBeVisible(); await button.click(); await expect(box).not.toBeVisible();
    await button.click(); await page.locator('[data-el="close"]').click(); await expect(box).not.toBeVisible(); await drawn(page); expect(await at(page)).toBe('Invoice 118');
    // a click outside on nothing: the focus goes back. On something that takes it: it stays there, and that thing hears its click
    await button.click(); await page.locator('[data-el="close"]').focus(); await page.mouse.click(600, 450); await drawnAfter(page, 30); await expect(box).not.toBeVisible(); expect(await at(page)).toBe('Invoice 118');
    await button.click(); await page.locator('#field').click(); await drawnAfter(page, 30); await expect(box).not.toBeVisible(); expect(await page.evaluate(() => (window as any).root.activeElement.id)).toBe('field');
    // out of it by key: it closes, and does not lie over what has the focus
    await button.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await drawnAfter(page, 30); expect(await at(page)).toBe('After'); await expect(box).not.toBeVisible();
    await page.keyboard.press('Enter'); expect(await page.locator('#after').getAttribute('data-hit')).toBe('1');
  });
  test('popover: the app says no; with data-controlled the library writes no role and no aria-expanded; markup that comes later works', async ({ page }) => {
    await open(page, `${bare('popover')}<button type="button" popovertarget="own" id="b2">Own</button><div data-part="popover" id="own" popover data-controlled>Own words</div><div id="late"></div>`, { shadow });
    await page.evaluate(() => { (window as any).no = (d: any) => d.open; }); await page.locator('[data-el="opener"]').click(); await drawn(page); expect(await isOpen(page, 'invoice')).toBe(false); await expect(page.locator('[data-el="opener"]')).toHaveAttribute('aria-expanded', 'false');
    await page.evaluate(() => { (window as any).no = null; }); await page.locator('#b2').click(); await drawn(page); expect(await isOpen(page, 'own')).toBe(true); await inside(page, '#own');
    for (const name of ['role', 'aria-labelledby']) expect(await page.locator('#own').getAttribute(name)).toBe(null); expect(await page.locator('#b2').getAttribute('aria-expanded')).toBe(null);
    await page.keyboard.press('Escape');
    await page.evaluate(() => { (window as any).one('#late').innerHTML = '<button type="button" id="b3" popovertarget="new">New</button><div data-part="popover" id="new" popover aria-label="New">Words</div>'; });
    await expect(page.locator('#b3')).toHaveAttribute('aria-expanded', 'false'); await page.locator('#b3').click(); await drawn(page); await inside(page, '#new');
  });

  test('tooltip: after a rest of the mouse, at once with the focus; it stays under the mouse, goes with Escape, a press or the focus, and never has the focus', async ({ page }) => {
    await open(page, `<button type="button">First</button><div style="padding: 60px">${bare('tooltip')}</div>`, { shadow });
    const [icon, send] = [page.locator('[data-el="opener"]').first(), page.locator('[data-el="opener"]').last()], tip = page.locator('#put-away'), when = page.locator('#when');
    await expect(page.getByRole('button', { name: 'Put away' }), 'its name, also while nobody sees the words').toBeVisible(); await expect(send).toHaveAccessibleDescription('It goes out at six in the evening');
    await icon.hover(); await page.waitForTimeout(150); expect(await isOpen(page, 'put-away'), 'a mouse that only goes by').toBe(false); await expect(tip).toBeVisible(); await expect(tip).toHaveAttribute('role', 'tooltip');
    // over to the words, and rest on them
    const [r] = await boxes(page, '#put-away', '#put-away'); await page.mouse.move(r.left + 10, r.top + 6, { steps: 4 }); await page.waitForTimeout(500); await expect(tip, 'the mouse is on the words').toBeVisible();
    await page.mouse.move(600, 450); await expect(tip).not.toBeVisible();
    // Escape, with the mouse still on it
    await icon.hover(); await expect(tip).toBeVisible(); await page.keyboard.press('Escape'); await expect(tip).not.toBeVisible(); await page.waitForTimeout(700); await expect(tip, 'and it stays away').not.toBeVisible();
    await page.mouse.move(600, 450);
    // the keyboard
    await page.waitForTimeout(500); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await expect(tip).toBeVisible({ timeout: 300 }); await page.keyboard.press('Tab'); await expect(tip).not.toBeVisible(); await expect(when).toBeVisible(); expect(await at(page)).toBe('Publish');
    await page.keyboard.press('Escape'); await expect(when).not.toBeVisible(); expect(await at(page), 'the focus stays').toBe('Publish');
    await page.keyboard.press('Shift+Tab'); await expect(tip).toBeVisible(); await page.keyboard.press('Shift+Tab'); expect(await at(page)).toBe('First'); await expect(tip, 'the focus is on what has no words').not.toBeVisible(); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await expect(when).toBeVisible(); await page.keyboard.press('Enter'); await expect(when, 'a press').not.toBeVisible();
  });
  test('tooltip: a press takes it away until the mouse comes again; the next control answers at once; a finger gets none; the app can say no', async ({ page }) => {
    await open(page, `<div style="padding: 60px">${bare('tooltip')}</div>`, { shadow });
    const [icon, send] = [page.locator('[data-el="opener"]').first(), page.locator('[data-el="opener"]').last()], tip = page.locator('#put-away'), when = page.locator('#when');
    await icon.hover(); await expect(tip).toBeVisible(); await page.mouse.down(); await expect(tip, 'with the press, and not after it').not.toBeVisible({ timeout: 1000 }); await page.mouse.up(); await page.waitForTimeout(700); await expect(tip).not.toBeVisible();
    await page.mouse.move(600, 450); await icon.hover(); await expect(tip).toBeVisible(); await send.hover(); await expect(when).toBeVisible({ timeout: 400 }); await expect(tip, 'one at a time').not.toBeVisible();
    await page.mouse.move(600, 450); await expect(when).not.toBeVisible(); await page.waitForTimeout(500);
    await icon.dispatchEvent('pointerover', { pointerType: 'touch', bubbles: true }); await page.waitForTimeout(700); await expect(tip, 'a finger').not.toBeVisible();
    await page.evaluate(() => { (window as any).no = (d: any) => d.open; }); await send.hover(); await page.waitForTimeout(700); await expect(when).not.toBeVisible();
  });

  test('menu: opens from the button with the focus on an item, the arrows go round, a letter finds one, Escape gives the focus back; roles and names', async ({ page }) => {
    await open(page, `${bare('menu')}<button type="button" id="after">After</button>`, { shadow });
    const button = page.locator('[data-el="opener"]'), menu = page.locator('#actions');
    await expect(button).toHaveAttribute('aria-haspopup', 'menu'); await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.focus();
    for (const [key, item] of [['Enter', 'Rename'], ['Space', 'Rename'], ['ArrowDown', 'Rename'], ['ArrowUp', 'Show the grid']]) {
      await page.keyboard.press(key); await expect(menu, key).toBeVisible(); expect(await at(page), key).toBe(item); await expect(button).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape'); await expect(menu).not.toBeVisible(); expect(await at(page)).toBe('Actions'); await expect(button).toHaveAttribute('aria-expanded', 'false');
    }
    await page.keyboard.press('Enter'); await expect(page.getByRole('menu', { name: 'Actions' })).toBeVisible();
    expect(await menu.locator('> [data-el]').evaluateAll(all => all.filter(e => e.localName !== 'div').map(e => [e.getAttribute('role') ?? e.localName, e.getAttribute('tabindex')]))).toEqual([['menuitem', '-1'], ['menuitem', '-1'], ['menuitem', '-1'], ['hr', null], ['menuitemcheckbox', '-1']]);
    const go = async (key: string, item: string) => { await page.keyboard.press(key); expect(await at(page), key).toBe(item); };
    await go('ArrowDown', 'Move'); await go('ArrowDown', 'Send to'); await go('ArrowDown', 'Show the grid'); await go('ArrowDown', 'Rename'); await go('ArrowUp', 'Show the grid'); await go('Home', 'Rename'); await go('End', 'Show the grid');
    await go('s', 'Send to'); await go('S', 'Show the grid'); await go('s', 'Send to'); await go('x', 'Send to'); await go('m', 'Move'); await go('ArrowRight', 'Move'); await go('ArrowLeft', 'Move');
    // an item that is off is found and does nothing
    await told(page); await page.keyboard.press('Enter'); await page.keyboard.press('Space'); await page.locator('#actions > [value="move"]').click({ force: true }); await expect(menu).toBeVisible(); expect(await told(page)).toEqual([]);
    // Tab goes on from the button
    await page.keyboard.press('Tab'); await drawn(page); await expect(menu).not.toBeVisible(); expect(await at(page)).toBe('After');
  });
  test('menu: an item is told to the app after the menu is closed, a tick turns, and the app can keep it', async ({ page }) => {
    await open(page, bare('menu'), { shadow });
    const button = page.locator('[data-el="opener"]'), tick = page.locator('[value="grid"]');
    await page.evaluate(() => (window as any).root.addEventListener('partchange', (e: any) => { if (e.detail.value) (window as any).then = [(window as any).one('#actions').matches(':popover-open'), (window as any).root.activeElement.textContent]; }));
    await button.focus(); await page.keyboard.press('Enter'); await told(page); await page.keyboard.press('Enter');
    expect(await told(page)).toEqual([{ of: 'actions', open: false }, { of: 'actions', value: 'rename', on: true }]); expect(await page.evaluate(() => (window as any).then), 'closed, and the button has the focus').toEqual([false, 'Actions']);
    await button.click(); await told(page); await tick.click(); await expect(tick).toHaveAttribute('aria-checked', 'false'); expect((await told(page)).at(-1)).toEqual({ of: 'actions', value: 'grid', on: false }); expect(await at(page)).toBe('Actions');
    await page.evaluate(() => { (window as any).no = (d: any) => d.value; }); await button.click(); await tick.click(); await expect(tick).toHaveAttribute('aria-checked', 'false');
    // a click outside, and the button again
    await button.click(); await expect(page.locator('#actions')).toBeVisible(); await button.click(); await expect(page.locator('#actions')).not.toBeVisible();
    await button.click(); await page.mouse.click(600, 450); await drawnAfter(page, 30); await expect(page.locator('#actions')).not.toBeVisible(); expect(await at(page)).toBe('Actions');
  });
  test('menu: one level below, by key and by mouse, and no more', async ({ page }) => {
    await open(page, bare('menu').replace('<button type="button" data-el="item" value="mail">Email</button>', '<button type="button" data-el="item" popovertarget="third">Email</button><div data-part="menu" id="third" popover><button type="button" data-el="item">Deep</button></div>'), { shadow });
    const button = page.locator('[data-el="opener"]'), menu = page.locator('#actions'), below = page.locator('#send-to'), item = page.locator('[popovertarget="send-to"]');
    await button.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('s'); await expect(item).toHaveAttribute('aria-haspopup', 'menu');
    for (const [key, back] of [['ArrowRight', 'ArrowLeft'], ['Enter', 'Escape'], ['Space', 'ArrowLeft']]) {
      await page.keyboard.press(key); await expect(below).toBeVisible(); expect(await at(page), key).toBe('Printer'); await expect(item).toHaveAttribute('aria-expanded', 'true'); await inside(page, '#send-to'); await expect(below).toHaveAttribute('data-hangs', 'right');
      await page.keyboard.press(back); await expect(below).not.toBeVisible(); await expect(menu, 'one Escape, one level').toBeVisible(); expect(await at(page), back).toBe('Send to'); await expect(item).toHaveAttribute('aria-expanded', 'false');
    }
    await expect(page.locator('#send-to')).toHaveAttribute('aria-labelledby', (await item.getAttribute('id'))!);
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await drawn(page); expect(await isOpen(page, 'third'), 'no third one').toBe(false); expect(await at(page)).toBe('Email');
    await page.keyboard.press('ArrowUp'); await told(page); await page.keyboard.press('Enter'); expect((await told(page)).at(-1)).toEqual({ of: 'send-to', value: 'print', on: true }); await expect(menu).not.toBeVisible(); expect(await at(page)).toBe('Actions');
    // the mouse: a rest opens it, the way to it can go over another item, another item closes it
    await button.click(); await item.hover(); await page.mouse.move(...await (async () => { const r = (await item.boundingBox())!; return [r.x + 30, r.y + 10] as [number, number]; })()); await expect(below).toBeVisible(); expect(await at(page), 'the focus is on the item under the mouse').toBe('Send to');
    const r = (await item.boundingBox())!, last = (await page.locator('[value="grid"]').boundingBox())!, to = (await page.locator('[value="print"]').boundingBox())!;
    await page.mouse.move(r.x + r.width - 20, last.y + 4, { steps: 2 }); await page.mouse.move(to.x + 20, to.y + 8, { steps: 3 }); await page.waitForTimeout(400); await expect(below, 'the way to it').toBeVisible(); expect(await at(page)).toBe('Printer');
    await page.locator('[value="rename"]').hover(); await expect(below).not.toBeVisible(); await expect(menu).toBeVisible(); expect(await at(page)).toBe('Rename');
    await item.click(); await expect(below).toBeVisible(); await page.waitForTimeout(300); await expect(below, 'a click on what the rest has opened').toBeVisible(); await page.mouse.click(600, 450); await expect(menu).not.toBeVisible(); await expect(below).not.toBeVisible();
  });
  test('over an open dialog and in an open drawer: one Escape closes one thing, the one on top', async ({ page }) => {
    await open(page, `<button type="button" data-opens="d" id="o">Dialog</button><dialog data-part="sheet" id="d"><h2 data-el="heading">Dialog</h2><div data-el="body">${bare('menu')}<div style="padding: 20px">${bare('tooltip')}</div></div><button type="button" data-el="close">Close</button></dialog>
      <button type="button" data-drawer="w" id="dw">Drawer</button><aside data-part="drawer" data-el="drawer" id="w" aria-label="Pages"><button type="button" data-el="close">Close</button><button type="button" popovertarget="q" id="bq">More</button><div data-part="popover" id="q" popover aria-label="More">Words</div></aside>`, { shadow });
    await page.locator('#o').click(); await page.locator('#d [popovertarget="actions"]').click(); await inside(page, '#actions');
    expect(await page.evaluate(() => { const r = (window as any).one('[value="rename"]').getBoundingClientRect(); return (window as any).root.elementFromPoint(r.x + 5, r.y + 5).value; }), 'it lies over the dialog').toBe('rename');
    await page.keyboard.press('s'); await page.keyboard.press('ArrowRight'); await expect(page.locator('#send-to')).toBeVisible();
    await page.keyboard.press('Escape'); await expect(page.locator('#send-to')).not.toBeVisible(); await expect(page.locator('#actions')).toBeVisible();
    await page.keyboard.press('Escape'); await expect(page.locator('#actions')).not.toBeVisible(); await expect(page.locator('#d')).toBeVisible(); expect(await at(page)).toBe('Actions');
    await page.keyboard.press('Tab'); await expect(page.locator('#put-away')).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('#put-away')).not.toBeVisible(); await expect(page.locator('#d')).toBeVisible();
    await page.keyboard.press('Escape'); await expect(page.locator('#d')).not.toBeVisible();
    await page.locator('#dw').click(); await page.locator('#bq').click(); await expect(page.locator('#q')).toBeVisible(); await page.keyboard.press('Escape'); await drawn(page); await expect(page.locator('#q')).not.toBeVisible(); await expect(page.locator('#w')).toHaveAttribute('data-open', '');
    await page.keyboard.press('Escape'); expect(await page.locator('#w').getAttribute('data-open')).toBe(null);
  });
});

// what the review of AR-18.1 found: each of these was red before its repair
test.describe('the review', () => {
  test.use({ viewport: { width: 700, height: 500 } });
  const TIP = '<button type="button" id="b" popovertarget="BOX" aria-labelledby="t">x</button><div data-part="tooltip" id="t" popover="manual">More actions</div>';
  test('a long level below under a menu with little room: all of it is in the window, and its last item too', async ({ page }) => {
    await open(page, `<div style="padding-top: 300px">${bare('menu').replace('value="mail">Email</button>', `value="mail">Email</button>${Array.from({ length: 12 }, (_, i) => `<button type="button" data-el="item">More ${i}</button>`).join('')}`)}</div>`);
    await page.locator('[data-el="opener"]').click(); await page.keyboard.press('s'); await page.keyboard.press('ArrowRight'); await inside(page, '#send-to');
    await page.keyboard.press('End'); expect(await at(page)).toBe('More 11'); expect(await page.evaluate(() => (window as any).root.activeElement.getBoundingClientRect().bottom)).toBeLessThan(500);
  });
  for (const [box, html] of [['m', '<div data-part="menu" id="m" popover><button type="button" data-el="item">One</button></div>'], ['p', '<div data-part="popover" id="p" popover aria-label="Box"><button type="button">One</button></div>']]) test(`a tooltip on the button of a ${box === 'm' ? 'menu' : 'popover'}: no error when the focus comes back, and each word that comes also goes`, async ({ page }) => {
    await open(page, TIP.replace('BOX', box) + html);
    await page.keyboard.press('Tab'); await expect(page.locator('#t')).toBeVisible(); await page.keyboard.press('Enter'); await drawn(page); await expect(page.locator(`#${box}`)).toBeVisible(); await expect(page.locator('#t')).not.toBeVisible();
    if (box === 'p') await page.keyboard.press('Tab');
    await page.keyboard.press('Escape'); await drawnAfter(page, 50); await expect(page.locator(`#${box}`)).not.toBeVisible(); await expect(page.locator('#t'), 'the focus is on the button again').toBeVisible();
    await page.keyboard.press('Escape'); await drawnAfter(page, 50); const all = (await told(page)).filter(e => e.of === 't').map(e => e.open); expect(all).toEqual([true, false, true, false]);
  });
  test('the words of a control that goes away while the mouse rests on it: no error', async ({ page }) => {
    await open(page, TIP.replace('BOX', 'x')); await page.locator('#b').hover(); await page.evaluate(() => (window as any).one('#t').remove()); await page.waitForTimeout(700);
  });
  for (const [what, html] of [['a menu', '<div data-part="menu" id="m" popover><button type="button" data-el="item">One</button></div>'], ['a second box', '<div data-part="popover" id="m" popover aria-label="Second"><button type="button">One</button></div>']]) test(`${what} from a button in a box, that does not stand in that box: both are open, one Escape closes one`, async ({ page }) => {
    await open(page, `<button type="button" id="b" popovertarget="p">Open</button><div data-part="popover" id="p" popover aria-label="Box"><button type="button" id="in" popovertarget="m">More</button></div>${html}`);
    await page.locator('#b').click(); await page.locator('#in').click(); await drawnAfter(page, 50); expect([await isOpen(page, 'p'), await isOpen(page, 'm')]).toEqual([true, true]);
    if (what === 'a second box') { await page.keyboard.press('Tab'); await drawnAfter(page, 50); }
    expect(await at(page)).toBe('One'); expect([await isOpen(page, 'p'), await isOpen(page, 'm')]).toEqual([true, true]);
    await page.keyboard.press('Escape'); await drawnAfter(page, 50); expect([await isOpen(page, 'p'), await isOpen(page, 'm')]).toEqual([true, false]); expect(await at(page)).toBe('More');
  });
  test('the page moves the button with no scroll: the box goes along', async ({ page }) => {
    await open(page, `<div id="top"></div>${PIN('').replace('position: absolute; ', '')}`); await page.locator('#b').click(); await drawn(page);
    await page.evaluate(() => { (window as any).one('#top').style.height = '100px'; }); await drawnAfter(page, 50); const [box, b] = await boxes(page, '#p', '#b'); expect(Math.round(b.top)).toBe(100); expect(Math.round(box.top - b.bottom)).toBe(4);
  });
  test('a menu whose button has its name from a tooltip has that name', async ({ page }) => {
    await open(page, `${TIP.replace('BOX', 'm')}<div data-part="menu" id="m" popover><button type="button" data-el="item">One</button></div>`); await page.locator('#b').click(); await expect(page.getByRole('menu', { name: 'More actions' })).toBeVisible();
  });
  test('a button that stands out of a box which does not hold it is in view', async ({ page }) => {
    await open(page, `<div style="position: relative"><div style="width: 50px; height: 20px; overflow: hidden">${PIN('left: 200px; top: 100px')}</div></div>`); await page.locator('#b').click(); await drawnAfter(page, 150); expect(await isOpen(page, 'p')).toBe(true); await inside(page, '#p');
  });
  test('the app takes the open box away: its button says so. It draws the button again: the box stays, at the new one', async ({ page }) => {
    await open(page, PIN('left: 300px; top: 200px')); await page.locator('#b').click(); await drawn(page);
    await page.evaluate(() => { const b = (window as any).one('#b'), n = b.cloneNode(true); n.style.left = '100px'; n.removeAttribute('aria-expanded'); b.replaceWith(n); }); await drawnAfter(page, 50);
    expect(await isOpen(page, 'p')).toBe(true); const [box, b] = await boxes(page, '#p', '#b'); expect(Math.round(box.left)).toBe(Math.round(b.left)); await expect(page.locator('#b')).toHaveAttribute('aria-expanded', 'true');
    await page.evaluate(() => (window as any).one('#p').remove()); await drawnAfter(page, 50); await expect(page.locator('#b')).toHaveAttribute('aria-expanded', 'false');
  });
  test('a list that scrolls in the box stays where it is when the page scrolls, and when the window gets another size', async ({ page }) => {
    await open(page, `<div style="height: 1500px">${PIN('left: 300px; top: 150px').replace('width: 200px; height: 120px', 'width: 200px').replace('Words', '<h2>List</h2><div id="list" style="overflow: auto; flex: 0 1 auto; min-height: 0"><p style="height: 1400px">Words</p></div>')}</div>`, { css: '#p:popover-open { display: flex; flex-direction: column }' });
    await page.locator('#b').click(); await drawn(page); const top = () => page.evaluate(() => (window as any).one('#list').scrollTop);
    await page.evaluate(() => { (window as any).one('#list').scrollTop = 300; }); await page.evaluate(() => scrollTo(0, 40)); await drawnAfter(page, 60); expect(await top()).toBe(300); await inside(page, '#p');
    await page.setViewportSize({ width: 700, height: 460 }); await drawnAfter(page, 60); expect(await top()).toBe(300); await inside(page, '#p');
  });
  for (const hand of ['mouse', 'finger']) test(`a text field that a ${hand} takes shows no tooltip; one that the keyboard comes to does`, async ({ browser }) => {
    const page = await (await browser.newContext({ hasTouch: hand === 'finger', viewport: { width: 700, height: 500 } })).newPage();
    await open(page, '<button type="button">First</button><input id="f" aria-label="Rate" aria-describedby="t"><div data-part="tooltip" id="t" popover="manual">Of today</div>');
    if (hand === 'finger') await page.locator('#f').tap(); else { await page.locator('#f').hover(); await page.mouse.down(); await page.mouse.up(); }
    await page.waitForTimeout(700); expect(await page.evaluate(() => document.activeElement!.id)).toBe('f'); expect(await isOpen(page, 't')).toBe(false);
    await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await expect(page.locator('#t')).toBeVisible();
    await page.context().close();
  });
  test('a key that is held opens the menu and chooses nothing', async ({ page }) => {
    await open(page, bare('menu')); await page.locator('[data-el="opener"]').focus(); for (let i = 0; i < 5; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter');
    await expect(page.locator('#actions')).toBeVisible(); expect((await told(page)).filter(e => e.value)).toEqual([]);
  });
});

test('menu, from right to left: the level below opens at the left, and the arrows turn', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 500 }); await open(page, bare('menu'), { dir: 'rtl' });
  await page.locator('[data-el="opener"]').click(); await page.keyboard.press('s'); await page.keyboard.press('ArrowRight'); await expect(page.locator('#send-to')).not.toBeVisible();
  await page.keyboard.press('ArrowLeft'); await expect(page.locator('#send-to')).toBeVisible(); await expect(page.locator('#send-to')).toHaveAttribute('data-hangs', 'left'); await inside(page, '#send-to');
  await page.keyboard.press('ArrowRight'); await expect(page.locator('#send-to')).not.toBeVisible(); expect(await at(page)).toBe('Send to');
});
test('menu on a phone: no room beside it, so the level below is over or under its item, in the window', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 }); await open(page, bare('menu'));
  await page.locator('[data-el="opener"]').click(); await page.locator('[popovertarget="send-to"]').click(); await inside(page, '#send-to'); await expect(page.locator('#send-to')).toHaveAttribute('data-hangs', 'under');
});
test('with no script the browser opens the box and the menu, and the names are there', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.setContent(`<!doctype html><title>x</title>${bare('popover')}${bare('tooltip')}`);
  await page.locator('[popovertarget="invoice"]').first().click(); await expect(page.locator('#invoice')).toBeVisible(); await expect(page.getByRole('button', { name: 'Put away' })).toHaveCount(1);
  await page.context().close();
});
for (const kind of ['menu', 'popover']) test(`a ${kind} that the app opens with showPopover(): it stays when its one button is drawn again, also with another value, and an older button is forgotten`, async ({ page }) => {
  await open(page, `<div id="bar"><button type="button" id="b" value="1" popovertarget="x">Open</button></div><div data-part="${kind}" id="x" popover aria-label="Box"><button type="button" data-el="item">One</button></div>`);
  const draw = (value: string) => page.evaluate(value => { (window as any).one('#bar').innerHTML = `<button type="button" value="${value}" popovertarget="x">Open</button>`; }, value), shows = () => page.evaluate(() => (window as any).one('#x').showPopover());
  await shows(); await drawn(page); await draw('1'); await drawnAfter(page, 60); expect(await isOpen(page, 'x')).toBe(true);
  await draw('2'); await drawnAfter(page, 60); expect(await isOpen(page, 'x')).toBe(true); await page.keyboard.press('Escape');
  await page.click('#bar button'); await drawn(page); await page.keyboard.press('Escape'); await draw('3'); await shows(); await drawnAfter(page, 60); expect(await isOpen(page, 'x'), 'the button of the last time is gone').toBe(true);
});
test('axe finds nothing, with each box open', async ({ page }) => {
  await open(page, `<main><h1>Page</h1><h2>Boxes</h2>${bare('popover')}${bare('tooltip')}${bare('menu')}</main>`);
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  await page.locator('[popovertarget="invoice"]').first().click(); expect(await faults()).toEqual([]);
  await page.locator('[popovertarget="actions"]').click(); await page.keyboard.press('s'); await page.keyboard.press('ArrowRight'); expect(await faults()).toEqual([]);
});
test('stop() of mount() takes all listeners away', async ({ page }) => {
  await open(page, bare('menu')); await page.evaluate(() => (window as any).stop());
  await page.locator('[data-el="opener"]').click(); expect(await at(page), 'the browser opens it alone').toBe('Actions');
});
test('the demo page (docs/plans/ar-18/desk.html): the search field on a line of its own has the edges of the line, and beside the buttons it ends at the edge', async ({ page }) => {
  const lines = new Set<string>();
  for (const size of ['finger', 'dense']) for (const wide of [360, 390, 430, 480, 520, 600, 601, 1280]) {
    await page.setViewportSize({ width: wide, height: 700 });
    await page.goto(new URL(`../../docs/plans/ar-18/desk.html?size=${size}`, import.meta.url).href);
    const { left, right, own } = await page.evaluate(() => {
      const root = document.getElementById('host')!.shadowRoot!, box = (s: string) => root.querySelector(s)!.getBoundingClientRect(), line = box('.tools'), field = box('.find');
      return { left: field.left - line.left, right: line.right - field.right, own: field.top >= box('#tip').bottom };
    });
    lines.add(own ? 'own' : 'beside');
    expect(Math.abs(right), `right, ${size}, ${wide} px`).toBeLessThan(.5);
    if (own) expect(Math.abs(left), `left, ${size}, ${wide} px`).toBeLessThan(.5);
  }
  expect([...lines].sort(), 'both cases were seen').toEqual(['beside', 'own']);
});
