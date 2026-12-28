// A list that a person puts in order, on the bare markup: by drag, by press, by key; what is said at each move; an app that says no, late or at once, or draws the list again.
// Read: www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html, www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn } from './drawn';

const CSS = '[data-el="row"] { height: 50px; border-bottom: 1px solid } [data-el="handle"], [data-el="up"], [data-el="down"] { width: 44px; min-width: 44px; height: 44px }';
const WORDS = 'data-taken="{name} in your hand, {at} of {total}" data-text="{at} of {total}" data-put="{name} is at {at} of {total}, was at {from}" data-back="{name} is back at {at}"';
const row = (n: string, more = '') => `<li data-el="row" data-value="${n}"${more}><button type="button" data-el="handle" aria-label="Move ${n}"></button><span data-el="name">${n.toUpperCase()}</span><span data-el="end">1 h</span><button type="button" data-el="up" aria-label="${n}: up"></button><button type="button" data-el="down" aria-label="${n}: down"></button></li>`;
const list = (names = 'abcd', more = '') => `<button type="button" id="before">Before</button><div data-part="move-by-hand" data-el="move-by-hand" id="list"${more}><ol data-el="list" role="list" aria-label="Work">${[...names].map(n => row(n)).join('\n')}</ol><p data-el="told" ${WORDS}></p></div><button type="button" id="after">After</button>`;
const order = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="row"]')].map((e: any) => e.dataset.value).join(''));
const held = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-held]')].map((e: any) => e.dataset.value).join(''));
const said = (page: Page) => page.locator('[data-el="told"]').textContent();
const focus = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return !e || e === document.body ? '' : e.getAttribute('aria-label') ?? e.id; });
const run = async (page: Page, f: string) => { await page.evaluate(`{ const { one, root, sync } = window; ${f} }`); await drawn(page); };
const handle = (page: Page, n: string) => page.getByRole('button', { name: `Move ${n}`, exact: true });
const go = (page: Page, n: string, way: string) => page.getByRole('button', { name: `${n}: ${way}`, exact: true });
const middle = async (page: Page, n: string) => { const b = (await handle(page, n).boundingBox())!; return [b.x + b.width / 2, b.y + b.height / 2]; };
const drag = async (page: Page, n: string, by: number[], up = true) => { const [x, y] = await middle(page, n); await page.mouse.move(x, y); await page.mouse.down(); for (const dy of by) await page.mouse.move(x, y + dy, { steps: 6 }); if (up) await page.mouse.up(); };
const start = (page: Page, html = list(), more = {}) => open(page, html, { css: CSS, ...more });
const event = (value: string, from: number, to: number, now: string) => ({ of: 'list', value, from, to, order: [...now] });

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('by key: a handle takes it, the arrows move it, Enter puts it down, and each move is said', async ({ page }) => {
    await start(page, list(), { shadow }); await page.locator('#before').focus(); await page.keyboard.press('Tab'); expect(await focus(page)).toBe('Move a');
    await page.keyboard.press('ArrowDown'); expect(await order(page)).toBe('abcd'); expect(await said(page)).toBe(''); await page.keyboard.press('Enter'); expect(await held(page)).toBe('a'); expect(await said(page)).toBe('A in your hand, 1 of 4'); await expect(handle(page, 'a')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowDown'); expect(await order(page)).toBe('bacd'); expect(await said(page)).toBe('2 of 4'); await page.keyboard.press('ArrowDown'); expect(await said(page)).toBe('3 of 4'); await page.keyboard.press('ArrowUp'); expect(await said(page)).toBe('2 of 4'); await page.keyboard.press('End'); expect(await order(page)).toBe('bcda'); expect(await said(page)).toBe('4 of 4');
    await page.keyboard.press('ArrowDown'); expect(await order(page)).toBe('bcda'); await page.keyboard.press('Home'); expect(await order(page)).toBe('abcd'); expect(await said(page)).toBe('1 of 4'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowDown'); expect(await told(page)).toEqual([]);
    await page.keyboard.press('Space'); expect(await held(page)).toBe(''); expect(await said(page)).toBe('A is at 2 of 4, was at 1'); expect(await told(page)).toEqual([event('a', 0, 1, 'bacd')]); expect(await focus(page)).toBe('Move a'); await expect(handle(page, 'a')).toHaveAttribute('aria-pressed', 'false');
  });
  test('by drag: the row goes with the hand, the others step aside, and the app hears it one time', async ({ page }) => {
    await start(page, list(), { shadow }); const top = () => page.locator('[data-value="a"]').evaluate(e => e.getBoundingClientRect().top), was = await top();
    await drag(page, 'a', [3], false); expect(await held(page)).toBe(''); await page.mouse.up(); expect(await held(page)).toBe('a'); await page.keyboard.press('Escape');
    await drag(page, 'a', [20], false); expect(await held(page)).toBe('a'); expect(await order(page)).toBe('abcd'); expect(await top() - was).toBe(20); const [x, y] = await middle(page, 'a'); await page.mouse.move(x, y + 10); expect(await order(page)).toBe('bacd'); expect(await top() - was).toBe(30); expect(await said(page)).toBe('2 of 4');
    await page.mouse.move(x, y + 700); expect(await order(page)).toBe('bcda'); expect(await top() - was).toBeCloseTo(3 * 51, 0); expect(await told(page)).toEqual([]); await page.mouse.up(); await drawn(page);
    expect(await told(page)).toEqual([event('a', 0, 3, 'bcda')]); expect(await held(page)).toBe(''); expect(await said(page)).toBe('A is at 4 of 4, was at 1'); expect(await focus(page)).toBe('Move a'); expect(await page.locator('[data-value="a"]').getAttribute('style')).toBeFalsy();
    await drag(page, 'a', [-60]); expect(await order(page)).toBe('bcad'); await drag(page, 'a', [-900]); expect(await order(page)).toBe('abcd'); expect((await told(page)).map(e => e.to)).toEqual([2, 0]);
  });
  test('by press: one on the handle, and two buttons in the row do what the drag does', async ({ page }) => {
    await start(page, list(), { shadow }); await expect(go(page, 'c', 'up')).toHaveCount(0); await handle(page, 'c').click(); await go(page, 'c', 'up').click(); expect(await order(page)).toBe('acbd'); expect(await said(page)).toBe('2 of 4'); await go(page, 'c', 'up').click(); await expect(go(page, 'c', 'up')).toHaveAttribute('aria-disabled', 'true'); await go(page, 'c', 'up').click({ force: true }); expect(await order(page)).toBe('cabd'); expect(await held(page)).toBe('c');
    await handle(page, 'c').click(); expect(await told(page)).toEqual([event('c', 2, 0, 'cabd')]); await expect(go(page, 'c', 'down')).toHaveCount(0); await handle(page, 'd').click(); await expect(go(page, 'd', 'down')).toHaveAttribute('aria-disabled', 'true'); await go(page, 'd', 'up').click(); await page.keyboard.press('ArrowUp'); expect(await order(page)).toBe('cdab'); await page.keyboard.press('Escape'); expect(await order(page)).toBe('cabd'); expect(await focus(page)).toBe('Move d');
  });
});
test('Escape puts it back, by key and in a drag, and the app hears nothing', async ({ page }) => {
  await start(page); await handle(page, 'c').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Home'); await page.keyboard.press('Escape'); expect(await order(page)).toBe('abcd'); expect(await said(page)).toBe('C is back at 3'); expect(await focus(page)).toBe('Move c');
  await drag(page, 'b', [120], false); expect(await order(page)).toBe('acdb'); await page.keyboard.press('ArrowUp'); expect(await order(page)).toBe('acdb'); await page.keyboard.press('Escape'); expect(await order(page)).toBe('abcd'); const [x, y] = await middle(page, 'b'); await page.mouse.move(x, y + 100); expect(await order(page)).toBe('abcd'); await page.mouse.move(x, y); await page.mouse.up(); await drawn(page); expect(await held(page)).toBe('');
  await handle(page, 'b').click(); expect(await held(page)).toBe('b'); await handle(page, 'b').click(); expect(await said(page)).toBe('B is back at 2'); expect(await told(page)).toEqual([]);
});
test('Alt with an arrow moves one place at once, a key that is held takes it one time, and other keys do nothing', async ({ page }) => {
  await start(page); await handle(page, 'b').focus(); await page.keyboard.press('Alt+ArrowDown'); expect(await order(page)).toBe('acbd'); expect(await held(page)).toBe(''); expect(await said(page)).toBe('B is at 3 of 4, was at 2'); await page.keyboard.press('Alt+ArrowUp'); await page.keyboard.press('Alt+ArrowUp'); await page.keyboard.press('Alt+ArrowUp'); expect(await order(page)).toBe('bacd'); expect((await told(page)).map(e => [e.from, e.to])).toEqual([[1, 2], [2, 1], [1, 0]]); expect(await focus(page)).toBe('Move b');
  for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect(await held(page)).toBe('b'); for (const k of ['Control+ArrowDown', 'Shift+ArrowDown', 'Alt+End', 'x']) await page.keyboard.press(k); expect(await order(page)).toBe('bacd');
});
test('who goes on puts it down where it is; another row in the hand too', async ({ page }) => {
  await start(page); await handle(page, 'a').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Tab'); expect(await focus(page)).toBe('a: up'); expect(await held(page)).toBe('a'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await expect.poll(() => held(page)).toBe(''); expect(await focus(page)).toBe('Move c'); expect(await told(page)).toEqual([event('a', 0, 1, 'bacd')]);
  await handle(page, 'a').click(); await page.keyboard.press('ArrowUp'); await handle(page, 'd').click(); expect(await held(page)).toBe('d'); expect(await told(page)).toEqual([event('a', 1, 0, 'abcd')]); await page.locator('#after').click(); await expect.poll(() => held(page)).toBe(''); expect(await focus(page)).toBe('after'); expect(await told(page)).toEqual([]);
});
test('the app says no, at once or late, and the row goes back and that is said', async ({ page }) => {
  await start(page); await run(page, 'window.no = () => true;'); await drag(page, 'a', [60]); expect(await order(page)).toBe('abcd'); expect(await said(page)).toBe('A is back at 1'); await run(page, 'window.no = null; window.say = []; root.addEventListener("partchange", e => { e.detail.until = new Promise((yes, no) => say.push(yes, no)); });');
  await handle(page, 'a').focus(); await page.keyboard.press('Alt+ArrowDown'); expect(await order(page)).toBe('bacd'); await run(page, 'say[1](new Error("no net"));'); expect(await order(page)).toBe('abcd'); expect(await said(page)).toBe('A is back at 1'); expect(await focus(page)).toBe('Move a');
  await page.keyboard.press('Alt+ArrowDown'); await run(page, 'say[2](false);'); expect(await order(page)).toBe('abcd'); await page.keyboard.press('Alt+ArrowDown'); await run(page, 'say[4](true);'); expect(await order(page)).toBe('bacd');
  // the bad end comes while another row is in the hand: that one goes back first, so the order is whole
  await page.keyboard.press('Alt+ArrowDown'); expect(await order(page)).toBe('bcad'); await handle(page, 'd').click(); await page.keyboard.press('Home'); await run(page, 'say[6](false);'); expect(await order(page)).toBe('bacd'); expect(await held(page)).toBe('');
});
test('an app that draws the list again: the focus stays with the row, and one that is in the hand is let go', async ({ page }) => {
  const again = "one('ol').innerHTML = one('ol').innerHTML;"; await start(page); await run(page, `window.once = () => { ${again} }; root.addEventListener('partchange', () => window.once?.());`); await handle(page, 'a').focus(); await page.keyboard.press('Alt+ArrowDown'); await drawn(page); expect(await focus(page)).toBe('Move a'); expect(await said(page)).toBe('A is at 2 of 4, was at 1'); await run(page, 'window.once = null;');
  await told(page); await page.keyboard.press('Enter'); await page.keyboard.press('End'); await run(page, "one('ol').innerHTML = one('ol').innerHTML.replaceAll(' data-held=\"\"', '');"); expect(await focus(page)).toBe('Move a'); expect(await held(page)).toBe(''); await page.keyboard.press('ArrowUp'); expect(await order(page)).toBe('bcda'); await expect(handle(page, 'a')).toHaveAttribute('aria-pressed', 'false'); await handle(page, 'b').click(); await page.keyboard.press('Escape'); expect(await told(page)).toEqual([]); await handle(page, 'a').focus();
  await run(page, "one('[data-value=a]').remove();"); expect(await focus(page)).toBe('Move d'); await page.locator('#after').focus(); await run(page, again); expect(await focus(page)).toBe('after'); await page.locator('#after').blur(); await run(page, again); expect(await focus(page)).toBe('');
  // all of the part, in its answer
  await run(page, "window.once = () => { const now = one('#list').outerHTML; one('#list').replaceWith(document.createRange().createContextualFragment(now)); };"); await handle(page, 'c').focus(); await page.keyboard.press('Alt+ArrowUp'); await drawn(page); expect(await focus(page)).toBe('Move c'); expect(await said(page)).toBe('C is at 1 of 3, was at 2');
});
test('where the app draws the order: it finds its own, and draws the new one in its answer or not at all', async ({ page }) => {
  await start(page, list('abcd', ' data-controlled')); await run(page, "window.seen = []; window.late = 0; root.addEventListener('partchange', e => { const list = one('ol'), draw = () => { for (const v of e.detail.order) list.append(one(`[data-value=${v}]`)); }; seen.push([...list.children].map(r => r.dataset.value).join('')); if (late) return; draw(); });");
  await handle(page, 'a').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); expect(await order(page)).toBe('bacd'); await expect(handle(page, 'a')).toHaveAttribute('aria-pressed', 'true'); await page.keyboard.press('Enter'); await drawn(page); await expect(handle(page, 'a')).toHaveAttribute('aria-pressed', 'false'); expect(await page.evaluate(() => (window as any).seen)).toEqual(['abcd']); expect(await order(page)).toBe('bacd'); expect(await focus(page)).toBe('Move a'); expect(await said(page)).toBe('A is at 2 of 4, was at 1');
  await run(page, 'window.late = 1;'); await page.keyboard.press('Alt+ArrowDown'); await page.waitForTimeout(50); expect(await order(page)).toBe('bacd'); expect(await said(page)).toBe('A is back at 2'); expect(await focus(page)).toBe('Move a');
});
test('where the app draws the order: the new one comes later, or all of the part is drawn again, or the rows while one is in the hand', async ({ page }) => {
  const fresh = "window.fresh = order => { const byName = v => list.querySelector(`[data-value=${v}]`).outerHTML; const list = one('ol'); list.innerHTML = order.map(byName).join('').replaceAll(' data-held=\"\"', ''); };";
  await start(page, list('abcd', ' data-controlled')); await run(page, `${fresh} root.addEventListener('partchange', e => { e.detail.until = new Promise(done => setTimeout(() => { fresh(e.detail.order); done(); }, 200)); });`);
  await handle(page, 'b').focus(); await page.keyboard.press('Alt+ArrowDown'); await page.waitForTimeout(60); expect(await said(page)).toBe(''); await expect.poll(() => order(page)).toBe('acbd'); await drawn(page); expect(await said(page)).toBe('B is at 3 of 4, was at 2'); expect(await focus(page)).toBe('Move b'); await told(page);
  await page.keyboard.press('Enter'); await page.keyboard.press('ArrowUp'); await run(page, "fresh(['a', 'b', 'c', 'd']);"); await page.waitForTimeout(50); expect(await held(page)).toBe(''); expect(await focus(page)).toBe('Move b'); await handle(page, 'c').click(); await page.keyboard.press('Escape'); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowUp'); await run(page, "fresh(['a', 'b', 'c', 'd']); one('[data-value=d] [data-el=handle]').click();"); expect(await held(page)).toBe('d'); await page.keyboard.press('Escape'); expect(await told(page)).toEqual([]);
  await start(page, list('abcd', ' data-controlled')); await run(page, `${fresh} root.addEventListener('partchange', e => { const part = one('#list'); part.replaceWith(part.cloneNode(true)); fresh(e.detail.order); });`);
  await handle(page, 'b').focus(); await page.keyboard.press('Alt+ArrowDown'); await page.waitForTimeout(50); expect(await order(page)).toBe('acbd'); expect(await said(page)).toBe('B is at 3 of 4, was at 2'); expect(await focus(page)).toBe('Move b');
});
test('a mouse that goes out sideways and lets go there takes nothing when it is back', async ({ page }) => {
  await start(page, list(), { shadow: true, css: `${CSS} #host { width: 300px }` }); await page.addStyleTag({ content: '#host { width: 300px }' }); const [x, y] = await middle(page, 'b'); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(600, y); await page.mouse.up(); await page.mouse.move(x, y + 1); await page.mouse.move(x, y + 60, { steps: 4 }); expect(await held(page)).toBe(''); expect(await order(page)).toBe('abcd');
});
test('a row that is off, and one with no handle: it stays, and others go past it', async ({ page }) => {
  await start(page, list().replace('aria-label="Move b"', 'aria-label="Move b" aria-disabled="true"').replace('<button type="button" data-el="handle" aria-label="Move c"></button>', '')); await handle(page, 'b').click({ force: true }); await handle(page, 'b').focus(); await page.keyboard.press('Alt+ArrowDown'); await drag(page, 'b', [120]); expect(await order(page)).toBe('abcd'); expect(await held(page)).toBe('');
  await handle(page, 'd').focus(); await page.keyboard.press('Alt+ArrowUp'); await page.keyboard.press('Alt+ArrowUp'); expect(await order(page)).toBe('adbc'); await run(page, "one('[data-value=d]').hidden = true;"); await handle(page, 'a').focus(); await page.keyboard.press('Alt+ArrowDown'); expect((await told(page)).at(-1)).toEqual(event('a', 0, 1, 'bac'));
});
test('rows of different heights: no row jumps back and forth', async ({ page }) => {
  await start(page, list(), { css: `${CSS} [data-value="b"] { height: 160px }` }); const [x, y] = await middle(page, 'a'); await page.mouse.move(x, y); await page.mouse.down(); let was = 'abcd', changes = 0; for (let dy = 0; dy <= 140; dy += 2) { await page.mouse.move(x, y + dy); const now = await order(page); if (now !== was) changes++; was = now; } expect(was).toBe('bacd'); expect(changes).toBe(1); await page.mouse.up();
});
test('a long list: near the edge the page goes on, by drag; by key the row stays in view', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 300 }); const names = 'abcdefghijklmnopqrst'; await start(page, list(names)); const [x, y] = await middle(page, 'a'); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, 290, { steps: 5 });
  await expect.poll(() => order(page), { timeout: 8000 }).toBe('bcdefghijklmnopqrsta'); const at = await page.evaluate(() => scrollY); expect(at).toBeGreaterThan(400); await page.mouse.up(); await page.waitForTimeout(80); expect(await page.evaluate(() => scrollY)).toBe(at);
  await page.keyboard.press('Enter'); await page.keyboard.press('Home'); expect(await order(page)).toBe(names); await expect(handle(page, 'a')).toBeInViewport({ ratio: 1 }); await page.keyboard.press('End'); await expect(handle(page, 'a')).toBeInViewport({ ratio: 1 }); await page.keyboard.press('Escape');
  await open(page, `<div id="box" style="height: 200px; overflow: auto">${list(names)}</div>`, { css: CSS }); const [u, v] = await middle(page, 'a'); await page.mouse.move(u, v); await page.mouse.down(); await page.mouse.move(u, 190, { steps: 5 }); await expect.poll(() => order(page), { timeout: 8000 }).toBe('bcdefghijklmnopqrsta'); expect(await page.evaluate(() => scrollY)).toBe(0); await page.mouse.up();
});
test('a finger: on the handle it drags, beside it the page scrolls', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium has a finger to drive here');
  const context = await browser.newContext({ viewport: { width: 390, height: 300 }, hasTouch: true }), page = await context.newPage(), cdp = await context.newCDPSession(page); await start(page, list('abcdefghijkl'));
  const stroke = async (x: number, y: number, by: number) => { const at = (type: string, dy = 0) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: type === 'touchEnd' ? [] : [{ x, y: y + dy }] }); await at('touchStart'); for (let i = 1; i <= 20; i++) await at('touchMove', by * i / 20); // the first ones are as small as those of a real finger
    await at('touchEnd'); await drawn(page); };
  await expect(handle(page, 'b')).toHaveCSS('touch-action', 'none'); const [x, y] = await middle(page, 'b'); await stroke(x, y, 60); expect(await order(page)).toBe('acbdefghijkl'); expect(await page.evaluate(() => scrollY)).toBe(0); expect((await told(page)).length).toBe(1); await stroke(x + 200, 250, -120); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50); expect(await told(page)).toEqual([]); await context.close();
});
test('a finger that the browser takes away: as if nobody had moved it', async ({ page }) => {
  await start(page); await drag(page, 'a', [120], false); expect(await order(page)).not.toBe('abcd'); await page.evaluate(() => (window as any).one('[data-value="a"] [data-el="handle"]').dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 }))); expect(await order(page)).toBe('abcd'); expect(await told(page)).toEqual([]); await page.mouse.up();
});
test('nothing but the rows moves, and no name is cut', async ({ page }) => {
  await start(page, list().replace('>B<', '>B and a name that goes on for more than one line of this narrow list<'), { css: `${CSS} [data-el="row"] { height: auto } #list { width: 300px }` }); const size = () => page.locator('[data-el="row"]').evaluateAll(all => all.map(e => [(e as HTMLElement).dataset.value, e.getBoundingClientRect().height]).sort()), was = await size(), lefts = () => page.locator('[data-el="name"]').evaluateAll(all => [...new Set(all.map(e => e.getBoundingClientRect().left))].length);
  await handle(page, 'b').click(); expect(await size()).toEqual(was); expect(await lefts()).toBe(1); expect(await page.locator('[data-value="b"] [data-el="end"]').isVisible()).toBe(false); expect(await page.locator('[data-value="a"] [data-el="end"]').isVisible()).toBe(true); expect(await page.locator('[data-value="b"] [data-el="name"]').evaluate(e => e.scrollWidth <= e.clientWidth && e.getBoundingClientRect().height > 20)).toBe(true); await expect(page.locator('[data-el="told"]')).toHaveCSS('clip-path', 'inset(50%)');
});
test('axe finds nothing: at rest, with a row in the hand, and after it', async ({ page }) => {
  await start(page, `<main><h1>Work</h1>${bare('move-by-hand')}</main>`); const faults = async () => (await new AxeBuilder({ page }).analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html}`); expect(await faults()).toEqual([]); await expect(page.getByRole('list', { name: 'Work of today' })).toBeVisible(); await expect(page.getByRole('status')).toHaveCount(1); await page.getByRole('button', { name: 'Move Heat the oven' }).click(); expect(await faults()).toEqual([]); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); expect(await said(page)).toBe('Heat the oven is at place 1 of 4 now, it was at 2'); expect(await faults()).toEqual([]);
});
