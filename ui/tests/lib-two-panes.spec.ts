// Two panes on the bare markup: the bar goes by key and by drag, stops at the least sizes, closes the first pane and brings it back.
// The keys are those of www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';
import { drawnAfter } from './drawn';

const PANES = '<div data-part="two-panes" data-el="two-panes" id="panes"><div data-el="first" id="first" role="region" aria-label="Papers" data-least="200"><button type="button" id="in">In</button></div><div data-el="bar" id="bar" aria-valuenow="30" data-text="{value} percent" data-shut="Closed"></div><div data-el="second" id="second" role="region" aria-label="The paper" data-least="300"><button type="button" id="out">Out</button></div></div>';
const CSS = '#bar { width: 40px } #panes { height: 300px }', DOWN = PANES.replace('id="panes"', 'id="panes" data-way="down"').replace('data-least="200"', 'data-least="50"').replace('data-least="300"', 'data-least="60"'), DOWN_CSS = '#bar { height: 40px } #panes { height: 500px }';
const now = (page: Page) => page.evaluate(() => { const bar = (window as any).one('#bar'); return +bar.getAttribute('aria-valuenow'); });
/** The sizes that one sees: first, bar, second. */
const sizes = (page: Page, side: 'width' | 'height' = 'width') => page.evaluate(side => ['first', 'bar', 'second'].map(id => Math.round((window as any).one(`#${id}`).getBoundingClientRect()[side])), side);
const wide = async (page: Page, width: number, height = 600) => { await page.setViewportSize({ width, height }); await drawnAfter(page, 50); };
const at = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.id ?? '');
const keys = async (page: Page, ...all: [string, number][]) => { for (const [i, [key, want]] of all.entries()) { await page.keyboard.press(key); expect(await now(page), `${i + 1}: ${key}`).toBe(want); } };
const middle = async (page: Page) => { const r = (await page.locator('#bar').boundingBox())!; return [r.x + r.width / 2, r.y + r.height / 2]; };
const drag = async (page: Page, by: number[], up = true) => { const [x, y] = await middle(page); await page.mouse.move(x, y); await page.mouse.down(); for (const dx of by) await page.mouse.move(x + dx, y, { steps: 4 }); if (up) await page.mouse.up(); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });
test.use({ viewport: { width: 1000, height: 600 } });

for (const shadow of [false, true]) test(`${shadow ? 'in a shadow root' : 'in the document'}: by key: the arrows move the bar, Home and End to the least sizes and no further, Enter closes and brings back`, async ({ page }) => {
  await open(page, PANES, { shadow, css: CSS }); expect(await sizes(page)).toEqual([300, 40, 660]); await page.keyboard.press('Tab'); expect(await at(page)).toBe('in'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('bar');
  await keys(page, ['ArrowRight', 32], ['ArrowRight', 34], ['ArrowLeft', 32], ['ArrowUp', 32], ['ArrowDown', 32]); expect(await sizes(page)).toEqual([320, 40, 640]);
  await keys(page, ['Home', 20], ['ArrowLeft', 20]); expect(await sizes(page)).toEqual([200, 40, 760]); await keys(page, ['End', 66], ['ArrowRight', 66]); expect(await sizes(page)).toEqual([660, 40, 300]);
  await keys(page, ['ArrowLeft', 64], ['Enter', 0]); expect(await sizes(page)).toEqual([0, 40, 960]); await expect(page.locator('#first')).toBeHidden(); await keys(page, ['ArrowLeft', 0], ['Enter', 64]); expect(await sizes(page)).toEqual([640, 40, 320]);
  await keys(page, ['Enter', 0], ['ArrowRight', 20]); await expect(page.locator('#first')).toBeVisible(); expect(await at(page)).toBe('bar'); await page.keyboard.press('Tab'); expect(await at(page)).toBe('out');
  const heard = await told(page); expect(heard.slice(0, 2)).toEqual([32, 34].map(value => ({ of: 'panes', value, open: true, by: 'key', ends: true }))); expect(heard.filter(e => !e.open)).toEqual([64, 64].map(value => ({ of: 'panes', value, open: false, by: 'key', ends: true }))); expect(heard.length, 'at the ends nothing changes, and nobody is told').toBe(10);
});
test('from right to left the bar goes to the side of the arrow, and so does a drag', async ({ page }) => {
  await open(page, PANES, { dir: 'rtl', css: CSS }); expect((await page.locator('#first').boundingBox())!.x).toBe(700); await page.locator('#bar').focus(); await keys(page, ['ArrowLeft', 32], ['ArrowRight', 30]); await drag(page, [-100]); expect(await now(page)).toBe(40);
});
test('one under the other: the arrows up and down move it, those to the side do nothing', async ({ page }) => {
  await open(page, DOWN, { css: DOWN_CSS }); expect(await sizes(page, 'height')).toEqual([150, 40, 310]); await expect(page.locator('#bar')).toHaveAttribute('aria-orientation', 'horizontal'); await page.locator('#bar').focus();
  await keys(page, ['ArrowDown', 32], ['ArrowUp', 30], ['ArrowRight', 30], ['ArrowLeft', 30], ['Home', 10], ['End', 80], ['Enter', 0]); expect(await sizes(page, 'height')).toEqual([0, 40, 460]); await keys(page, ['Enter', 80]);
  const [x, y] = await middle(page); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 90, y - 100, { steps: 4 }); await page.mouse.up(); expect(await now(page)).toBe(60);
});
test('a drag moves it with the mouse, never past a least size, and the app hears when it is over', async ({ page }) => {
  await open(page, PANES, { css: CSS }); await drag(page, [100], false); expect(await sizes(page)).toEqual([400, 40, 560]); await expect(page.locator('#bar')).toHaveAttribute('data-held', ''); await page.mouse.up(); await expect(page.locator('#bar')).not.toHaveAttribute('data-held');
  const heard = await told(page); expect(heard.at(-1)).toEqual({ of: 'panes', value: 40, open: true, by: 'drag', ends: true }); expect(heard.filter(e => e.ends).length).toBe(1); expect(heard.length).toBeGreaterThan(2);
  await drag(page, [900]); expect(await sizes(page)).toEqual([660, 40, 300]); await drag(page, [-530]); expect(await sizes(page), 'over half of its least size').toEqual([200, 40, 760]); expect(await page.evaluate(() => String(getSelection())), 'no words are marked').toBe('');
});
test('a drag to under half of its least size closes it; the same drag opens it again; Enter brings the size from before the drag', async ({ page }) => {
  await open(page, PANES, { css: CSS }); await drag(page, [-250], false); await expect(page.locator('#first')).toBeHidden(); const [, y] = await middle(page); await page.mouse.move(420, y, { steps: 4 }); expect(await sizes(page)).toEqual([400, 40, 560]); await page.mouse.move(40, y, { steps: 4 }); await page.mouse.up();
  await expect(page.locator('#first')).toBeHidden(); expect((await told(page)).at(-1)).toEqual({ of: 'panes', value: 30, open: false, by: 'drag', ends: true }); await page.locator('#bar').focus(); await keys(page, ['Enter', 30]);
  await keys(page, ['Enter', 0]); await drag(page, [250]); expect(await sizes(page)).toEqual([250, 40, 710]);
});
test('a press with no move closes it and brings it back; a hand that trembles is a press; data-stays never closes', async ({ page }) => {
  await open(page, PANES, { css: CSS }); await page.locator('#bar').click(); await expect(page.locator('#first')).toBeHidden(); expect(await at(page)).toBe('bar'); await drag(page, [2]); expect(await sizes(page)).toEqual([300, 40, 660]); expect((await told(page)).map(e => [e.by, e.open])).toEqual([['press', false], ['press', true]]);
  await open(page, PANES.replace('id="panes"', 'id="panes" data-stays'), { css: CSS }); await page.locator('#bar').click(); await keys(page, ['Enter', 30]); await drag(page, [-280]); expect(await sizes(page)).toEqual([200, 40, 760]);
});
test('a finger moves it, and what the browser takes away was no move', async ({ page }) => {
  await open(page, PANES, { css: CSS }); const send = (type: string, x: number) => page.evaluate(([type, x]) => (window as any).one('#bar').dispatchEvent(new PointerEvent(type as string, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x as number, clientY: 100, bubbles: true, cancelable: true })), [type, x] as const);
  await send('pointerdown', 320); await send('pointermove', 420); expect(await now(page)).toBe(40); await send('pointercancel', 420); expect(await now(page)).toBe(30);
  await page.locator('#bar').focus(); await keys(page, ['Enter', 0]); await send('pointerdown', 20); await send('pointermove', 420); expect(await now(page)).toBe(40); await send('pointercancel', 420); await expect(page.locator('#first')).toBeHidden(); await keys(page, ['Enter', 30]);
  await expect(page.locator('#bar')).toHaveCSS('touch-action', 'none');
});
test('the window gets smaller: the least sizes hold, with no room the two stand under each other; larger, and the place is there again', async ({ page }) => {
  await open(page, PANES, { css: CSS }); await page.locator('#bar').focus(); await keys(page, ['End', 66], ['ArrowLeft', 64]); await wide(page, 600); expect(await sizes(page)).toEqual([260, 40, 300]); expect(await now(page)).toBe(43.3); await expect(page.locator('#bar')).toHaveAttribute('aria-valuemin', '33.3');
  await wide(page, 540); expect(await sizes(page)).toEqual([200, 40, 300]); await expect(page.locator('#bar')).toBeVisible(); await wide(page, 539); await expect(page.locator('#bar')).toBeHidden(); expect(await sizes(page), 'the bar keeps its width, and nobody sees it').toEqual([539, 40, 539]); const [a, b] = [(await page.locator('#first').boundingBox())!, (await page.locator('#second').boundingBox())!]; expect(b.y).toBeGreaterThanOrEqual(a.y + a.height); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(539);
  await wide(page, 1000); expect(await sizes(page)).toEqual([640, 40, 320]); await page.locator('#bar').focus(); await keys(page, ['Enter', 0]); await wide(page, 390); await expect(page.locator('#first'), 'with no bar there is no way back to it').toBeVisible(); await wide(page, 1000); await expect(page.locator('#first')).toBeHidden(); await page.locator('#bar').focus(); await keys(page, ['Enter', 64]);
});
test('a focus in the pane that closes goes to the bar; what is closed is no stop', async ({ page }) => {
  await open(page, PANES, { css: CSS }); await page.locator('#in').focus(); await page.evaluate(() => (window as any).lib['two-panes'].fold((window as any).one('#panes'))); expect(await at(page)).toBe('bar'); await page.locator('#out').focus(); await page.keyboard.press('Shift+Tab'); expect(await at(page)).toBe('bar'); await page.keyboard.press('Shift+Tab'); expect(await at(page)).not.toBe('in'); expect(await told(page), 'the app did it itself').toEqual([]);
});
test('a screen reader hears whose size it is, how large, and that it is closed', async ({ page }) => {
  await open(page, PANES, { css: CSS }); const bar = page.getByRole('separator', { name: 'Papers' }); await expect(bar).toHaveAttribute('aria-valuetext', '30 percent'); await expect(bar).toHaveAttribute('aria-controls', 'first'); await expect(bar).toHaveAttribute('aria-orientation', 'vertical'); await expect(bar).toHaveAttribute('aria-valuemin', '20'); await expect(bar).toHaveAttribute('aria-valuemax', '66');
  await bar.focus(); await keys(page, ['Enter', 0]); await expect(bar).toHaveAttribute('aria-valuetext', 'Closed'); await expect(bar).toHaveAttribute('aria-valuemin', '0');
  await open(page, PANES.replace('id="bar"', 'id="bar" aria-label="How wide"'), { css: CSS }); await expect(page.getByRole('separator', { name: 'How wide' })).toBeVisible();
});
test('the app moves it: place(), fold(), and a number that it wrote itself', async ({ page }) => {
  await open(page, PANES, { css: CSS }); const call = (f: string) => page.evaluate(`(() => { const el = one('#panes'), { place, fold } = lib['two-panes']; ${f} })()`);
  await call('place(el, 50)'); expect(await sizes(page)).toEqual([500, 40, 460]); await call('fold(el)'); await expect(page.locator('#first')).toBeHidden(); await call('fold(el, false)'); expect(await now(page)).toBe(50); await call('fold(el); place(el, 5)'); expect(await now(page)).toBe(20);
  await call('one("#bar").setAttribute("aria-valuenow", 44); sync(el)'); expect(await sizes(page)).toEqual([440, 40, 520]); expect(await told(page)).toEqual([]);
  await open(page, PANES.replace('id="panes"', 'id="panes" data-folded'), { css: CSS }); await expect(page.locator('#first')).toBeHidden(); await page.locator('#bar').focus(); await keys(page, ['Enter', 30]);
});
test('off: no stop and no move; the app says no; data-controlled: the library writes nothing', async ({ page }) => {
  await open(page, PANES.replace('id="bar"', 'id="bar" aria-disabled="true"'), { css: CSS }); await page.locator('#in').focus(); await page.keyboard.press('Tab'); expect(await at(page)).toBe('out'); await drag(page, [100]); await page.locator('#bar').click({ force: true }); expect(await now(page)).toBe(30); await page.locator('#in').focus(); await page.evaluate(() => (window as any).lib['two-panes'].fold((window as any).one('#panes'))); expect(await at(page), 'a focus in a pane that the app closes').toBe('bar');
  await open(page, PANES, { css: CSS }); await page.evaluate(() => { (window as any).no = () => true; }); await drag(page, [100]); await page.locator('#bar').click(); await keys(page, ['ArrowRight', 30], ['Enter', 30]); expect(await sizes(page)).toEqual([300, 40, 660]);
  await open(page, PANES.replace('id="panes"', 'id="panes" data-controlled').replace('id="bar"', 'id="bar" tabindex="0" role="separator"'), { css: CSS }); const was = await page.locator('#panes').evaluate(e => e.outerHTML); await page.locator('#bar').focus(); await keys(page, ['ArrowRight', 30], ['Enter', 30]); expect(await page.locator('#panes').evaluate(e => e.outerHTML)).toBe(was); expect((await told(page)).map(e => e.open)).toEqual([true, false]);
});
test('under each other, a change in a pane does not throw the page back to the top', async ({ page }) => {
  await open(page, PANES.replace('<button type="button" id="in">In</button>', '<div style="height: 1500px"><button type="button" id="in" style="margin-top: 700px">In</button></div>'), { css: '#bar { width: 40px } #panes:not([data-under]) { height: 300px }' }); await wide(page, 390); await page.evaluate(() => scrollTo(0, 500));
  await page.evaluate(() => { (window as any).one('#in').setAttribute('aria-busy', 'true'); (window as any).sync((window as any).one('#panes')); }); await drawnAfter(page, 50); expect(await page.evaluate(() => scrollY)).toBe(500); await wide(page, 1000); expect(await sizes(page)).toEqual([300, 40, 660]);
});
for (const [how, css] of [['a padding', 'width: 24px; padding: 0 10px'], ['a least width', 'width: 24px; min-width: 44px'], ['a border', 'width: 38px; border: 3px solid']] as const) test(`a bar that is wide by ${how}: at each width of the window it is beside or under, and stays so`, async ({ page }) => {
  await open(page, PANES, { css: `#bar { ${css} } #panes { height: 300px }` }); await page.evaluate(() => { (window as any).turns = 0; new MutationObserver(r => { (window as any).turns += r.length; }).observe((window as any).one('#panes'), { attributes: true, attributeFilter: ['data-under'] }); });
  for (const [px, under] of [[545, false], [543, true], [530, true], [526, true], [544, false]] as const) { await wide(page, px); await page.evaluate(() => { (window as any).turns = 0; }); await drawnAfter(page, 150); expect([px, await page.locator('#panes').evaluate(e => e.hasAttribute('data-under')), await page.evaluate(() => (window as any).turns)]).toEqual([px, under, 0]); }
});
test('data-controlled: what the app hears is counted from what stands there, also in a drag, and nothing is written', async ({ page }) => {
  await open(page, PANES.replace('id="panes"', 'id="panes" data-controlled').replace('aria-valuenow="30"', 'aria-valuenow="50" tabindex="0" role="separator"'), { css: CSS }); const html = () => page.locator('#panes').evaluate(e => e.outerHTML), was = await html();
  await page.locator('#bar').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowRight'); expect((await told(page)).map(e => [e.value, e.open])).toEqual([[50, false], [52, true]]); const r = (await page.locator('#bar').boundingBox())!; await page.mouse.move(r.x + 20, 100); await page.mouse.down(); await page.mouse.move(r.x + 120, 100, { steps: 3 }); expect(await html()).toBe(was); await page.mouse.up(); expect(await html()).toBe(was); expect((await told(page)).at(-1)).toMatchObject({ by: 'drag', ends: true });
  await page.evaluate(() => { const [el, bar] = ['#panes', '#bar'].map(s => (window as any).one(s)); el.setAttribute('data-folded', ''); bar.setAttribute('aria-valuenow', '0'); }); await page.keyboard.press('Enter'); expect((await told(page)).at(-1)).toMatchObject({ value: 50, open: true });
});
test('an app that draws the part again in its listener keeps the focus at the bar, and a drag goes on', async ({ page }) => {
  await open(page, PANES, { css: CSS, app: `const was = one('#panes').outerHTML; root.addEventListener('partchange', e => { const { value, open } = e.detail; one('#panes').outerHTML = was.replace('aria-valuenow="30"', 'aria-valuenow="' + value + '"').replace('id="panes"', open ? 'id="panes"' : 'id="panes" data-folded'); });` });
  await page.locator('#bar').focus(); await keys(page, ['ArrowRight', 32], ['ArrowRight', 34], ['Enter', 0], ['Enter', 34]); expect(await at(page)).toBe('bar'); await told(page); await drag(page, [60, 100]); expect(await now(page)).toBe(44); expect((await told(page)).filter(e => e.ends)).toEqual([{ of: 'panes', value: 44, open: true, by: 'drag', ends: true }]); await expect(page.locator('#bar')).not.toHaveAttribute('data-held');
});
test('one under the other with too little height: it scrolls, and nothing lies over what comes after it', async ({ page }) => {
  await open(page, `${DOWN}<p id="next">Next</p>`, { css: '#bar { height: 40px } #panes { height: 100px }' }); expect(await sizes(page, 'height')).toEqual([50, 40, 60]); const [a, b] = [(await page.locator('#panes').boundingBox())!, (await page.locator('#next').boundingBox())!]; expect(a.height).toBe(100); expect(b.y).toBeGreaterThanOrEqual(100); expect(await page.locator('#panes').evaluate(e => [e.scrollHeight, getComputedStyle(e).overflowY])).toEqual([150, 'auto']);
});
test('two panes in a pane: each bar moves its own', async ({ page }) => {
  const inner = PANES.replace(/id="/g, 'id="i-').replace('data-least="200"', 'data-least="40"').replace('data-least="300"', 'data-least="40"'); await open(page, PANES.replace('<button type="button" id="in">In</button>', inner), { css: `${CSS} #i-bar { width: 20px }` });
  const both = () => page.evaluate(() => ['#bar', '#i-bar'].map(s => +(window as any).one(s).getAttribute('aria-valuenow'))); expect(await both()).toEqual([30, 30]); await page.locator('#i-bar').focus(); await page.keyboard.press('ArrowRight'); expect(await both()).toEqual([30, 32]); await page.locator('#bar').focus(); await page.keyboard.press('ArrowRight'); expect(await both()).toEqual([32, 32]);
});
test('a key with Control, Alt or Shift is of the browser, and a key that is held closes one time', async ({ page }) => {
  await open(page, PANES, { css: CSS }); await page.locator('#bar').focus(); await keys(page, ['Shift+ArrowRight', 30], ['Control+End', 30]); await page.evaluate(() => { for (const repeat of [false, true]) (window as any).one('#bar').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, cancelable: true })); }); expect(await now(page)).toBe(0);
});
test('with no script both panes are there, and no bar; at 390 px under each other', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1000, height: 600 } })).newPage(); await open(page, PANES.replace('id="first"', 'id="first" hidden'), { script: false, css: CSS }); await expect(page.locator('#first')).toBeVisible(); await expect(page.locator('#second')).toBeVisible(); await expect(page.locator('#bar')).toBeHidden();
  const top = async (s: string) => (await page.locator(s).boundingBox())!.y; expect(await top('#second')).toBe(await top('#first')); await page.setViewportSize({ width: 390, height: 600 }); expect(await top('#second')).toBeGreaterThan(await top('#first')); await page.context().close();
});
test('axe finds nothing: beside each other, closed, and under each other', async ({ page }) => {
  const faults = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join()}`);
  for (const html of [PANES, bare('two-panes')]) { await wide(page, 1000); await open(page, html, { css: '[data-el="bar"] { width: 40px }' }); expect(await faults()).toEqual([]); await page.locator('[data-el="bar"]').click(); expect(await faults()).toEqual([]); await wide(page, 200); await expect(page.locator('[data-el="bar"]')).toBeHidden(); expect(await faults()).toEqual([]); }
});
