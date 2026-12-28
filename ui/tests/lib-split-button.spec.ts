// The split button on the bare markup: two buttons with two stops of the Tab key, and a menu that hangs on both.
// Read: www.w3.org/WAI/ARIA/apg/patterns/menu-button/, and the combo button of Carbon.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawn, drawnAfter } from './drawn';

const HTML = `<button type="button" id="before">Before</button>${bare('split-button')}<button type="button" id="after">After</button>`, CSS = '[data-el="main"] { width: 220px }';
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e === document.body ? '' : e?.getAttribute('aria-label') || e?.id || e?.textContent.trim(); });
const place = async (page: Page, s: string) => { const r = (await page.locator(s).boundingBox())!; return { left: r.x, top: r.y, right: r.x + r.width, bottom: r.y + r.height, wide: r.width }; };
const press = async (page: Page, key: string, want: string) => { await page.keyboard.press(key); expect(await at(page), key).toBe(want); };
const MAIN = '[data-el="main"]', MORE = '[data-el="more"]', PAIR = '[data-part="split-button"]', set = (page: Page, s: string, name: string, value: string | null) => page.evaluate(([s, n, v]) => { const e = (window as any).one(s); if (v === null) e.removeAttribute(n); else e.setAttribute(n, v); }, [s, name, value] as const);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 700, height: 500 } });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('by key: two stops; Enter on the main one does it and opens nothing; the arrow opens the menu, a way is chosen, Escape and Tab close it', async ({ page }) => {
    await open(page, HTML, { shadow, css: CSS, app: `window.sent = 0; one('${MAIN}').addEventListener('click', () => sent++);` }); const menu = page.locator('#ways'), more = page.locator(MORE);
    await expect(more).toHaveAttribute('aria-haspopup', 'menu'); await expect(more).toHaveAttribute('aria-expanded', 'false');
    await page.locator('#before').focus(); await press(page, 'Tab', 'Send'); for (const key of ['Enter', 'Space', 'ArrowDown']) await page.keyboard.press(key); expect(await page.evaluate(() => (window as any).sent)).toBe(2); await expect(menu).toBeHidden();
    await press(page, 'Tab', 'Other ways to send'); await press(page, 'Tab', 'after'); await press(page, 'Shift+Tab', 'Other ways to send'); expect(await told(page)).toEqual([]);
    for (const [key, first] of [['Enter', 'Send tomorrow'], ['Space', 'Send tomorrow'], ['ArrowDown', 'Send tomorrow'], ['ArrowUp', 'Keep as a draft']]) { await press(page, key, first); await expect(page.getByRole('menu', { name: 'Other ways to send' })).toBeVisible(); await expect(more).toHaveAttribute('aria-expanded', 'true'); await press(page, 'Escape', 'Other ways to send'); await expect(menu).toBeHidden(); }
    await told(page); await page.keyboard.press('Enter'); await press(page, 'ArrowDown', 'Send with a copy to me'); await press(page, 'Enter', 'Other ways to send'); await expect(menu).toBeHidden(); expect(await told(page)).toEqual([{ of: 'ways', open: true }, { of: 'ways', open: false }, { of: 'ways', value: 'copy', on: true }]);
    expect(await page.locator(MAIN).textContent(), 'the main one stays').toBe('Send'); expect(await page.evaluate(() => (window as any).sent)).toBe(2);
    await page.keyboard.press('Enter'); await press(page, 'Tab', 'after'); await expect(menu).toBeHidden();
  });
});
test('the menu hangs on both buttons: it begins with the main one and is as wide as both, at the foot and from right to left too', async ({ page }) => {
  for (const [dir, style, hangs] of [['', 'left: 300px; top: 200px', 'under'], ['rtl', 'left: 300px; top: 200px', 'under'], ['', 'left: 300px; bottom: 0', 'over'], ['', 'right: 0; top: 0', 'under']]) {
    await open(page, bare('split-button').replace('<div data-part="split-button"', `<div style="position: absolute; ${style}" data-part="split-button"`), { css: `${CSS} [data-part="menu"][data-part]:popover-open { width: auto }`, dir }); await page.click(MORE); await drawn(page);
    const pair = await place(page, PAIR), menu = await place(page, '#ways'), says = `${dir} ${style}`; await expect(page.locator('#ways')).toHaveAttribute('data-hangs', hangs); expect(Math.round(hangs === 'under' ? menu.top - pair.bottom : pair.top - menu.bottom), says).toBe(4); expect(Math.round(menu.wide), says).toBe(Math.round(pair.wide));
    expect(Math.abs(menu.left - pair.left), says).toBeLessThan(style.startsWith('right') ? 9 : 1.1); expect(menu.right, says).toBeLessThanOrEqual(692.5);
  }
});
test('a level below hangs on its item and not on the pair; the menu goes along when the main button grows', async ({ page }) => {
  await open(page, bare('split-button').replace('<button type="button" data-el="item" value="draft">Keep as a draft</button>', '<button type="button" data-el="item" popovertarget="to" id="to-item">Send to</button><div data-part="menu" id="to" popover><button type="button" data-el="item" value="books">The bookkeeper</button></div>').replace('<div data-part="split-button"', '<div style="position: absolute; left: 100px; top: 100px" data-part="split-button"'), { css: CSS });
  await page.click(MORE); await page.click('#to-item'); await drawn(page); const item = await place(page, '#to-item'), below = await place(page, '#to'); await expect(page.locator('#to')).toHaveAttribute('data-hangs', 'right'); expect(Math.round(below.left - item.right)).toBe(4); expect(Math.abs(below.top - item.top)).toBeLessThan(1.1); expect(below.wide, 'its own width').toBeLessThan(200);
  await page.keyboard.press('Escape'); await page.evaluate(() => { const p = (window as any).one('[data-part="split-button"]'); Object.assign(p.style, { left: 'auto', right: '100px' }); }); await drawnAfter(page, 40); await page.evaluate(() => { (window as any).one('[data-el="main"]').style.width = '300px'; }); await drawnAfter(page, 40);
  const pair = await place(page, PAIR), menu = await place(page, '#ways'); expect(Math.abs(menu.left - pair.left), 'the arrow did not move, and the pair began earlier').toBeLessThan(1.1); expect(Math.round(menu.wide)).toBe(Math.round(pair.wide));
});
test('another box at the arrow, as a tooltip, hangs on the arrow alone', async ({ page }) => {
  await open(page, bare('split-button').replace('aria-label="Other ways to send"', 'aria-labelledby="tip"').replace('<hr data-el="line">', '').replace(/<\/div>\s*$/, '<div data-part="tooltip" id="tip" popover="manual">Other ways</div></div>'), { css: CSS }); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await expect(page.locator('#tip')).toBeVisible(); await drawn(page); const tip = await place(page, '#tip'), arrow = await place(page, MORE); expect(Math.abs(tip.left - arrow.left)).toBeLessThan(1.1);
});
test('while the main action is busy the arrow is off and an open menu closes; then it is on again, but not one that the app turned off', async ({ page }) => {
  await open(page, HTML, { css: CSS }); const more = page.locator(MORE), menu = page.locator('#ways'); await page.click(MORE); await expect(menu).toBeVisible(); await set(page, MAIN, 'aria-busy', 'true'); await expect(menu).toBeHidden(); await expect(more).toHaveAttribute('aria-disabled', 'true'); expect(await at(page), 'the focus is not lost').toBe('Other ways to send');
  await more.click({ force: true }); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); await drawn(page); await expect(menu).toBeHidden(); await set(page, MAIN, 'aria-busy', 'false'); await expect(more).not.toHaveAttribute('aria-disabled'); await more.click(); await expect(menu).toBeVisible(); await page.keyboard.press('Escape');
  // the app draws the part again from what stands there while it is busy
  await set(page, MAIN, 'aria-busy', 'true'); await expect(more).toHaveAttribute('aria-disabled', 'true'); await page.evaluate(s => { const p = (window as any).one(s); p.outerHTML = p.outerHTML; }, PAIR); await drawn(page); await set(page, MAIN, 'aria-busy', null); await expect(more).not.toHaveAttribute('aria-disabled');
  await set(page, MORE, 'aria-disabled', 'true'); await set(page, MAIN, 'aria-busy', 'true'); await drawn(page); await set(page, MAIN, 'aria-busy', null); await drawn(page); await expect(more).toHaveAttribute('aria-disabled', 'true');
});
test('data-controlled: the library writes nothing on the arrow', async ({ page }) => {
  await open(page, HTML.replace('data-part="split-button"', 'data-part="split-button" data-controlled'), { css: CSS }); await set(page, MAIN, 'aria-busy', 'true'); await drawn(page); await expect(page.locator(MORE)).not.toHaveAttribute('aria-disabled');
});
test('it is never wider than its place, and with a width from the page the main button grows', async ({ page }) => {
  await open(page, `<div id="room" style="width: 180px">${bare('split-button').replace('>Send<', '>Send the invoice to all of the customers<')}</div>`, { css: '[data-el="main"] { white-space: normal } [data-el="more"] { min-width: 0; width: 44px }' }); const wide = async () => [PAIR, MAIN, MORE].map(async s => place(page, s)); let [pair, main, more] = await Promise.all(await wide()); expect(pair.wide).toBeLessThanOrEqual(180); expect(Math.round(more.right)).toBeLessThanOrEqual(Math.round(pair.right)); expect([main.top, main.bottom]).toEqual([more.top, more.bottom]);
  await page.evaluate(() => { (window as any).one('#room').style.width = '600px'; (window as any).one('[data-part="split-button"]').style.width = '100%'; }); [pair, main, more] = await Promise.all(await wide()); expect(Math.round(pair.wide)).toBe(600); expect(Math.round(main.wide)).toBe(556); expect(Math.round(more.wide)).toBe(44);
});
test('axe finds nothing: closed, open, and busy', async ({ page }) => {
  await open(page, `<h1>Page</h1>${bare('split-button')}`, { css: CSS }); const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  expect(await faults()).toEqual([]); await page.click(MORE); expect(await faults()).toEqual([]); await set(page, MAIN, 'aria-busy', 'true'); expect(await faults()).toEqual([]);
});
