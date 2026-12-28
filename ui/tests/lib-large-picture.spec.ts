// A large picture on the bare markup: open, nearer, turned and the next one, by key, by mouse and by finger; what is heard, a file that does not come, and where the focus is.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const HTML = `<button type="button" id="before">Before</button>${bare('large-picture').replace('data-el="large-picture"', 'data-el="large-picture" id="part"')}<button type="button" id="after">After</button>`;
const items = (page: Page) => page.locator('[data-el="enlarge"]'), view = (page: Page) => page.getByRole('dialog'), size = (page: Page) => page.locator('[data-el="size"]').textContent(), heard = (page: Page) => page.locator('[data-el="told"]').textContent(), name = (page: Page) => page.locator('[data-el="heading"]').textContent();
/** What has the focus: its element, and the number of the small picture. */
const at = (page: Page) => page.evaluate(() => { const root = (window as any).root, e = root.activeElement, n = [...root.querySelectorAll('[data-el="enlarge"]')].indexOf(e); return e && e !== document.body ? `${e.dataset.el ?? e.id}${n < 0 ? '' : ` ${n + 1}`}` : ''; });
/** Where the picture is: its box on the screen, and the stage. */
const boxes = (page: Page) => page.evaluate(() => { const r = (n: string) => { const b = (window as any).one(`[data-el="${n}"]`).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, midX: b.x + b.width / 2, midY: b.y + b.height / 2 }; }; return { picture: r('picture'), stage: r('stage') }; });
const there = (page: Page) => expect(page.locator('#part')).toHaveAttribute('data-is', 'done');
const show = async (page: Page, n = 0) => { await items(page).nth(n).focus(); await page.keyboard.press('Enter'); await there(page); };
const keys = async (page: Page, ...list: string[]) => { for (const key of list) await page.keyboard.press(key); };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test(`all by key, ${shadow ? 'in a shadow root' : 'in the document'}: open, nearer, over it, turned, whole again, the next one, and back to that one`, async ({ page }) => {
  await open(page, HTML, { shadow }); await show(page); await expect(view(page)).toBeVisible(); await expect(view(page)).toHaveAccessibleName('The tent on a field, closed'); expect(await size(page)).toBe('100 %');
  await keys(page, '+'); expect(await size(page)).toBe('150 %'); expect(await heard(page)).toBe('150 per cent'); await keys(page, '=', '+'); expect(await size(page)).toBe('300 %'); const was = await boxes(page); await keys(page, 'ArrowRight', 'ArrowDown'); const now = await boxes(page); expect(now.picture.x).toBeLessThan(was.picture.x - 50); expect(now.picture.y).toBeLessThan(was.picture.y - 50); expect(await name(page), 'the arrows move it, and bring no other').toBe('The tent on a field, closed');
  await keys(page, '-'); expect(await size(page)).toBe('200 %'); await keys(page, '0'); expect(await size(page)).toBe('100 %'); await keys(page, 'r'); expect(await heard(page)).toBe('Turned by 90 degrees'); const side = await boxes(page); expect(side.picture.h).toBeGreaterThan(side.picture.w); expect(side.picture.h).toBeLessThanOrEqual(side.stage.h + 1); await keys(page, 'Shift+R'); expect(await heard(page)).toBe('Turned by 0 degrees'); await keys(page, 'Shift+R'); expect(await heard(page)).toBe('Turned by 270 degrees');
  await keys(page, 'ArrowRight'); expect(await name(page)).toBe('The tent with its door open'); expect(await heard(page)).toBe('The tent with its door open, 2 of 4'); await there(page); const next = await boxes(page); expect(next.picture.w, 'it begins not turned').toBeGreaterThan(next.picture.h); await keys(page, 'End'); expect(await name(page)).toBe('The tent at night, with a light in it'); await keys(page, 'ArrowRight'); expect(await page.locator('[data-el="at"]').textContent()).toBe('4 of 4'); await keys(page, 'PageUp'); expect(await name(page)).toBe('The tent in its bag'); await keys(page, 'Home', 'PageDown');
  await keys(page, 'Escape'); await expect(view(page)).toBeHidden(); await expect.poll(() => at(page), 'the one that was seen last').toBe('enlarge 2');
  const heardByApp = await told(page); expect(heardByApp[0].open).toBe(true); expect(heardByApp[0].value).toMatch(/^data:image/); await expect.poll(async () => [...heardByApp, ...await told(page)].filter(t => !t.open).length).toBeLessThanOrEqual(1);
});
test('the arrows up and down do nothing to a whole picture, and the first one has none before it', async ({ page }) => {
  await open(page, HTML); await show(page); await told(page); await keys(page, 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'PageUp'); expect(await name(page)).toBe('The tent on a field, closed'); expect(await told(page)).toEqual([]); await keys(page, '-'); expect(await size(page)).toBe('100 %');
});
test('Tab stays in it, and the buttons do what the keys do; one at its end is off and keeps the focus', async ({ page }) => {
  await open(page, HTML); await show(page); expect(await at(page)).toBe('close'); const stops = []; for (let i = 0; i < 7; i++) { await keys(page, 'Tab'); stops.push(await at(page)); } expect(stops).toEqual(['before', 'after', 'less', 'more', 'turn', 'close', 'before']);
  const button = (n: string) => page.getByRole('button', { name: n, exact: true }); await expect(button('Smaller')).toHaveAttribute('aria-disabled', 'true'); await button('Larger').focus(); await keys(page, 'Enter', 'Space'); expect(await size(page)).toBe('200 %'); for (let i = 0; i < 6; i++) await keys(page, 'Space'); expect(await size(page)).toBe('800 %'); await expect(button('Larger')).toHaveAttribute('aria-disabled', 'true'); expect(await at(page)).toBe('more');
  await button('Smaller').click(); expect(await size(page)).toBe('600 %'); await button('Turn to the right').click(); expect(await heard(page)).toBe('Turned by 90 degrees'); await button('The next one').click(); expect(await name(page)).toBe('The tent with its door open'); await button('The one before').click(); expect(await name(page)).toBe('The tent on a field, closed'); await expect(button('The one before')).toHaveAttribute('aria-disabled', 'true');
});
test('it goes no further than its own edge, and the map says which piece one sees', async ({ page }) => {
  await open(page, HTML); await show(page); await expect(page.locator('[data-el="map"]')).toBeHidden(); await keys(page, '+', '+', '+', '+'); await expect(page.locator('[data-el="map"]')).toBeVisible(); for (let i = 0; i < 30; i++) await keys(page, 'ArrowRight', 'ArrowDown'); const { picture, stage } = await boxes(page); expect(picture.x + picture.w).toBeCloseTo(stage.x + stage.w, 0); expect(picture.y + picture.h).toBeCloseTo(stage.y + stage.h, 0);
  const [map, seen] = await page.evaluate(() => ['map', 'seen'].map(n => { const b = (window as any).one(`[data-el="${n}"]`).getBoundingClientRect(); return [b.right, b.bottom, b.width, b.height]; })); expect(Math.abs(map[0] - seen[0])).toBeLessThan(2); expect(Math.abs(map[1] - seen[1])).toBeLessThan(2); expect(seen[2] / map[2]).toBeCloseTo(stage.w / picture.w, 1); expect(seen[3] / map[3]).toBeCloseTo(stage.h / picture.h, 1);
});
test('what is in the middle stays there when it is turned', async ({ page }) => {
  await open(page, HTML); await show(page); await keys(page, '+', '+', '+', 'ArrowRight'); const a = await boxes(page), x = a.stage.midX - a.picture.midX; await keys(page, 'r'); const b = await boxes(page); expect(b.stage.midY - b.picture.midY, 'what was at the right is under it now').toBeCloseTo(Math.min(x, (b.picture.h - b.stage.h) / 2), 0); await keys(page, 'Shift+R'); const c = await boxes(page); expect(c.stage.midX - c.picture.midX).toBeCloseTo(Math.min(x, (b.picture.h - b.stage.h) / 2), 0);
});
test('by mouse: the wheel comes nearer at the mouse, a drag moves it, two presses come nearer and go back; the page does not scroll', async ({ page }) => {
  await open(page, HTML, { css: 'body { height: 3000px }' }); await items(page).first().click(); await there(page); const { stage } = await boxes(page), px = stage.midX + 100, py = stage.midY + 60; const share = async () => { const { picture: p } = await boxes(page); return [(px - p.x) / p.w, (py - p.y) / p.h]; };
  await page.mouse.move(px, py); const was = await share(); await page.mouse.wheel(0, -240); await expect.poll(() => size(page)).not.toBe('100 %'); await page.mouse.wheel(0, -480); await expect.poll(async () => parseInt((await size(page))!)).toBeGreaterThan(150); expect(await page.evaluate(() => (window as any).one('[data-el="stage"]').dispatchEvent(new WheelEvent('wheel', { deltaY: 0, ctrlKey: true, bubbles: true, cancelable: true }))), 'and the browser does not come nearer to the page').toBe(false);
  await keys(page, '0'); await page.mouse.dblclick(px, py); expect(await size(page)).toBe('250 %'); const now = await share(); expect(now[0]).toBeCloseTo(was[0], 1); const from = await boxes(page); await page.mouse.down(); await page.mouse.move(px - 60, py - 20, { steps: 4 }); await page.mouse.up(); const to = await boxes(page); expect(to.picture.x - from.picture.x).toBeCloseTo(-60, 0); expect(to.picture.y - from.picture.y).toBeCloseTo(-20, 0);
  await page.waitForTimeout(400); await page.mouse.dblclick(px, py); expect(await size(page)).toBe('100 %'); expect(await at(page), 'the keys still work after a press beside the buttons').toBe('close'); await keys(page, '+'); expect(await size(page)).toBe('150 %');
});
/** Fingers as the browser sends them: [finger, type, x, y]. */
const fingers = (page: Page, list: [number, string, number, number][]) => page.evaluate(l => { const stage = (window as any).one('[data-el="stage"]'), r = stage.getBoundingClientRect(); for (const [pointerId, type, x, y] of l) stage.dispatchEvent(new PointerEvent(type, { pointerId, pointerType: 'touch', isPrimary: pointerId === 7, clientX: r.x + r.width / 2 + x, clientY: r.y + r.height / 2 + y, bubbles: true, composed: true, cancelable: true })); }, list);
test('by finger: two fingers come nearer and go over it, one wipes to the next one, and a wipe up does nothing', async ({ page }) => {
  await open(page, HTML); await show(page); await fingers(page, [[7, 'pointerdown', -50, 0], [8, 'pointerdown', 50, 0], [7, 'pointermove', -100, 0], [8, 'pointermove', 100, 0], [7, 'pointerup', -100, 0], [8, 'pointerup', 100, 0]]); expect(await size(page)).toBe('200 %'); await fingers(page, [[7, 'pointerdown', 90, 0], [7, 'pointermove', 0, 0], [7, 'pointerup', 0, 0]]); expect(await name(page), 'it is moved, and no other comes').toBe('The tent on a field, closed');
  await keys(page, '0'); await fingers(page, [[7, 'pointerdown', 0, 90], [7, 'pointermove', -20, -40], [7, 'pointerup', -20, -40]]); expect(await name(page)).toBe('The tent on a field, closed'); await fingers(page, [[7, 'pointerdown', 90, 0], [7, 'pointermove', 0, 5], [7, 'pointerup', 0, 5]]); expect(await name(page)).toBe('The tent with its door open'); await fingers(page, [[7, 'pointerdown', 0, 0], [7, 'pointermove', 90, 5], [7, 'pointerup', 90, 5]]); expect(await name(page)).toBe('The tent on a field, closed');
});
test('from right to left the arrows and the wipe turn round', async ({ page }) => {
  await open(page, HTML, { dir: 'rtl' }); await show(page); await keys(page, 'ArrowLeft'); expect(await name(page)).toBe('The tent with its door open'); await fingers(page, [[7, 'pointerdown', 0, 0], [7, 'pointermove', 90, 5], [7, 'pointerup', 90, 5]]); expect(await name(page)).toBe('The tent in its bag'); await keys(page, 'ArrowRight'); expect(await name(page)).toBe('The tent with its door open');
});
test('a file that does not come: the small one stands in its place, and it says so; the next one is right again', async ({ page }) => {
  await open(page, HTML.replace(/(data-el="enlarge" href=")[^"]+/, '$1http://desk.test/none.png')); await items(page).first().click(); await expect(page.locator('#part')).toHaveAttribute('data-is', 'failed'); await expect(page.locator('[data-el="failed"]')).toBeVisible(); await expect(page.locator('[data-el="picture"]')).toHaveAttribute('src', /^data:image/); await expect(page.locator('[data-el="picture"]')).toBeVisible();
  await keys(page, 'ArrowRight'); await there(page); await expect(page.locator('[data-el="failed"]')).toBeHidden();
});
test('neither file comes: no broken picture is there, and the words are', async ({ page }) => {
  await open(page, HTML.replace(/(data-el="enlarge" href=")[^"]+("><img src=")[^"]+/, '$1http://desk.test/none.png$2http://desk.test/less.png')); await items(page).first().click(); await expect(page.locator('[data-el="failed"]')).toBeVisible(); await expect(page.locator('[data-el="picture"]')).toBeHidden(); await keys(page, 'ArrowRight'); await expect(page.locator('[data-el="picture"]')).toBeVisible();
});
test('a file that takes time: the old one is not seen under the new words, and it is said after a moment', async ({ page }) => {
  await open(page, HTML.replace(/(<li><a data-el="enlarge"[\s\S]*?<li><a data-el="enlarge" href=")[^"]+/, '$1http://desk.test/slow.svg')); let come = () => {}; await page.route('**/slow.svg', async r => { await new Promise<void>(done => { come = done; }); await r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="60"/>' }); });
  await show(page); await keys(page, 'ArrowRight'); await expect(page.locator('[data-el="picture"]')).toBeHidden(); await expect(page.locator('[data-el="start"]')).toBeVisible(); come(); await there(page); await expect(page.locator('[data-el="picture"]')).toBeVisible(); await expect(page.locator('[data-el="start"]')).toBeHidden(); const { picture } = await boxes(page); expect(picture.w, 'no larger than its file').toBe(80);
});
test('a key that is held opens it and does not close it again', async ({ page }) => {
  await open(page, HTML); await items(page).first().focus(); for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await expect(view(page)).toBeVisible();
});
test('with Ctrl the browser opens the file, and with no script the link leads to it', async ({ page }) => {
  await open(page, HTML); expect(await page.evaluate(() => { const a = (window as any).one('[data-el="enlarge"]'); let kept = true; document.addEventListener('click', e => { kept = e.defaultPrevented; e.preventDefault(); }, { once: true }); a.dispatchEvent(new MouseEvent('click', { ctrlKey: true, bubbles: true, cancelable: true })); return kept; })).toBe(false); await expect(view(page)).toBeHidden(); expect(await told(page)).toEqual([]);
});
test('one picture alone: no buttons for others; a name of the app stands in the head', async ({ page }) => {
  await open(page, HTML.replace(/<\/li>\n<li>[\s\S]*?<\/ul>/, '</li></ul>').replace('data-el="enlarge"', 'data-el="enlarge" data-name="The tent"')); await show(page); for (const n of ['before', 'after', 'at']) await expect(page.locator(`[data-el="${n}"]`)).toBeHidden(); expect(await name(page)).toBe('The tent'); await expect(page.locator('[data-el="picture"]')).toHaveAttribute('alt', 'The tent on a field, closed');
});
test('the app says no: it does not open; show() opens it with no event, and with data-controlled that is the only way', async ({ page }) => {
  await open(page, HTML); await page.evaluate(() => { (window as any).no = () => true; }); await items(page).first().click(); await expect(view(page)).toBeHidden(); await told(page); const by = () => page.evaluate(() => { const w = window as any; w.lib['large-picture'].show(w.one('#part'), w.root.querySelectorAll('[data-el="enlarge"]')[2]); }); await by(); expect(await name(page)).toBe('The tent in its bag'); expect(await told(page)).toEqual([]);
  await page.unrouteAll(); await open(page, HTML.replace('id="part"', 'id="part" data-controlled')); await items(page).first().click(); await expect(view(page)).toBeHidden(); expect((await told(page)).length).toBe(1); await by(); await keys(page, '+'); expect(await size(page)).toBe('150 %');
});
test('an app that draws the small ones again while it is open: the place is kept, and the focus goes back to the new one', async ({ page }) => {
  await open(page, HTML); await show(page, 1); await page.evaluate(() => { const list = (window as any).one('[data-el="pictures"]'); list.innerHTML = list.innerHTML; }); await expect(page.getByRole('button', { name: 'The one before' })).toHaveAttribute('aria-disabled', 'false'); await keys(page, 'ArrowRight'); expect(await name(page)).toBe('The tent in its bag'); await page.evaluate(() => { const list = (window as any).one('[data-el="pictures"]'); list.innerHTML = list.innerHTML; }); await keys(page, 'Escape'); await expect.poll(() => at(page)).toBe('enlarge 3');
});
test('an app that draws all of it again when it hears of the opening: the new one opens', async ({ page }) => {
  await open(page, HTML, { app: `root.addEventListener('partchange', e => { if (e.detail.open && !window.did) { window.did = true; const part = root.getElementById('part'); part.outerHTML = part.outerHTML; } });` }); await items(page).nth(1).click(); await expect(view(page)).toBeVisible(); expect(await name(page)).toBe('The tent with its door open');
});
test('nearer and still smaller than its place: the arrows bring the next one', async ({ page }) => {
  await open(page, HTML.replace(/(data-el="enlarge" href=")[^"]+/, `$1data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='60'/%3E`)); await show(page); await keys(page, '+'); expect(await size(page)).toBe('150 %'); await keys(page, 'ArrowRight'); expect(await name(page)).toBe('The tent with its door open');
});
test('with data-controlled what is on its way and what did not come are said too; and Shift and R turn to the left with Caps Lock', async ({ page }) => {
  await open(page, HTML.replace('id="part"', 'id="part" data-controlled').replace(/(data-el="enlarge" href=")[^"]+/, '$1http://desk.test/none.png')); await page.evaluate(() => { const w = window as any; w.lib['large-picture'].show(w.one('#part'), w.one('[data-el="enlarge"]')); }); await expect(page.locator('[data-el="failed"]')).toBeVisible(); await expect(page.locator('[data-el="start"]')).toBeHidden();
  expect(await page.evaluate(async () => { const w = window as any, start = w.one('[data-el="start"]'), seen: boolean[] = []; new MutationObserver(() => seen.push(start.hidden)).observe(start, { attributes: true }); w.lib['large-picture'].show(w.one('#part'), w.root.querySelectorAll('[data-el="enlarge"]')[1]); await new Promise(done => setTimeout(done, 600)); return seen; }), 'a quick file is not told as one that is on its way').toEqual([]);
  await page.evaluate(() => (window as any).root.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', shiftKey: true, bubbles: true, cancelable: true }))); expect(await heard(page)).toBe('Turned by 270 degrees');
});
test('axe finds nothing: closed, open, near and failed', async ({ page }) => {
  await open(page, HTML); const look = async () => expect((await new AxeBuilder({ page }).include('#part').analyze()).violations.map(v => `${v.id}: ${v.nodes[0].html.slice(0, 120)}`)).toEqual([]);
  await look(); await show(page); await look(); await keys(page, '+', '+'); await look(); await page.evaluate(() => { (window as any).one('#part').dataset.is = 'failed'; }); await look();
});
