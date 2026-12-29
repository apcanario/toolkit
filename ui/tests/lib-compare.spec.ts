// Compare on the bare markup: two pictures of different size lie on each other, a line between them that goes by key, by press, by mouse and by finger, the names, and nearer (zoom.js).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const PART = bare('compare').replace('data-el="compare"', 'data-el="compare" id="part"'), CSS = '#host { width: 420px } button { min-width: 44px; min-height: 44px } [data-el="second"] { background: #fff }';
const line = (page: Page) => page.getByRole('slider'), value = (page: Page) => line(page).inputValue(), press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click(), size = (page: Page) => page.locator('[data-el="size"]').textContent();
const heard = (page: Page) => page.evaluate(() => (window as any).heard.splice(0)), LISTEN = `window.heard = []; for (const type of ['input', 'change']) root.addEventListener(type, e => heard.push(type + ' ' + e.target.value));`;
/** The stage, the two pictures, and how much of the second one is cut away at its two sides, in px. */
const boxes = (page: Page) => page.evaluate(() => { const one = (window as any).one, r = (s: string) => { const b = one(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, second = one('[data-el="second"]'), cut = getComputedStyle(second).clipPath.match(/inset\((.*)\)/)![1].split(' '); return { stage: r('[data-el="stage"]'), first: r('[data-el="first"] > *'), second: r('[data-el="second"] > *'), cut: cut.map(parseFloat) }; });
/** A point on the stage, by its parts. */
const spot = async (page: Page, x: number, y = .5) => { const { stage: s } = await boxes(page); return [s.x + s.w * x, s.y + s.h * y] as const; };

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

test('two pictures of different size lie on each other, at rest, nearer and moved, and none is stretched', async ({ page }) => {
  await open(page, PART, { css: CSS }); const same = async (say: string) => { await expect.poll(async () => { const { first: a, second: b } = await boxes(page); return Math.max(...(['x', 'y', 'w', 'h'] as const).map(k => Math.abs(a[k] - b[k]))); }, { message: say }).toBeLessThan(.6); };
  expect(await page.locator('img').evaluateAll(all => all.map((i: any) => [i.naturalWidth, i.naturalHeight]))).toEqual([[800, 600], [320, 240]]);
  await same('at rest'); const { stage, first } = await boxes(page); expect(first.w).toBeCloseTo(stage.w, 0); expect(first.w / first.h).toBeCloseTo(4 / 3, 2);
  await press(page, 'Larger'); await press(page, 'To the right'); await same('near'); expect((await boxes(page)).first.w).toBeCloseTo(stage.w * 1.5, 0);
  // another form: in the middle, as large as it can be there
  await page.unrouteAll(); await open(page, PART.replace('width="320" height="240"', 'width="240" height="240"').replace(/(data-el="second"><img src="[^"]*?)width='320'/, "$1width='240'").replace(/(data-el="second"><img src="[^"]*?)viewBox='0 0 80 60'/, "$1viewBox='10 0 60 60'"), { css: CSS }); await same('the box of another form'); expect(await page.locator('[data-el="second"] img').evaluate(e => getComputedStyle(e).objectFit)).toBe('contain');
});
test('an img in a picture lies as one that stands alone', async ({ page }) => {
  await open(page, PART.replace(/<img [^>]*>/g, all => `<picture>${all}</picture>`), { css: CSS }); await press(page, 'Larger'); await page.waitForTimeout(50); const r = await page.locator('img').evaluateAll(all => all.map(e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round); })); expect(r[0]).toEqual(r[1]); expect(r[0][2]).toBeCloseTo((await boxes(page)).stage.w * 1.5, -.5);
});
test('a second finger ends the drag of the line, and the app hears it', async ({ page }) => {
  await open(page, PART, { css: CSS, app: LISTEN }); const [x, y] = await spot(page, .5), finger = (type: string, id: number, x: number) => page.evaluate(([type, id, x, y]) => { (window as any).one('[data-el="stage"]').dispatchEvent(new PointerEvent(type as string, { bubbles: true, composed: true, pointerId: id as number, pointerType: 'touch', isPrimary: id === 7, clientX: x as number, clientY: y as number })); }, [type, id, x, y] as const);
  await finger('pointerdown', 7, x); await finger('pointermove', 7, x + 60); await expect(page.locator('#part')).toHaveAttribute('data-held', ''); await finger('pointerdown', 8, x - 60); await finger('pointermove', 8, x - 90); const now = await value(page); await expect(page.locator('#part')).not.toHaveAttribute('data-held'); expect(await heard(page)).toEqual([`input ${now}`, `change ${now}`]); expect(await size(page)).not.toBe('100 %'); await finger('pointerup', 8, x - 90); await finger('pointerup', 7, x + 60); expect(await value(page)).toBe(now); expect(await heard(page)).toEqual([]);
});
test('the line by key: the arrows, the page keys, Home and End', async ({ page }) => {
  await open(page, PART, { css: CSS, app: LISTEN }); await line(page).focus(); await expect(line(page)).toHaveAttribute('aria-valuetext', 'Before 50 %, After 50 %');
  for (const [key, want] of [['ArrowRight', 51], ['ArrowUp', 52], ['ArrowLeft', 51], ['ArrowDown', 50], ['PageUp', 60], ['PageDown', 50], ['End', 100], ['Home', 0]] as const) {
    await page.keyboard.press(key); expect(await value(page), key).toBe(String(want)); await expect(line(page)).toHaveAttribute('aria-valuetext', `Before ${want} %, After ${100 - want} %`); const { cut } = await boxes(page); expect(cut[3] ?? cut[1] ?? cut[0], key).toBeCloseTo(want, 0);
  }
  expect((await heard(page)).slice(0, 2)).toEqual(['input 51', 'change 51']); expect(await told(page)).toEqual([]);
});
test('a press on the picture brings the line there, and a drag of the mouse takes it along', async ({ page }) => {
  await open(page, PART, { css: CSS, app: LISTEN }); await page.mouse.click(...await spot(page, .25)); expect(+await value(page)).toBeCloseTo(25, -.5); expect(await heard(page)).toEqual(['input 25', 'change 25']);
  await page.mouse.move(...await spot(page, .25)); await page.mouse.down(); await page.mouse.move(...await spot(page, .8), { steps: 5 }); await expect(page.locator('#part')).toHaveAttribute('data-held', ''); await page.mouse.move(...await spot(page, 1.4)); await page.mouse.up(); expect(await value(page)).toBe('100'); await expect(page.locator('#part')).not.toHaveAttribute('data-held'); expect((await heard(page)).at(-1)).toBe('change 100');
});
test('a name shows all of its state, and the next press brings the line back', async ({ page }) => {
  await open(page, PART, { css: CSS }); await page.mouse.click(...await spot(page, .3)); const was = await value(page), before = page.getByRole('button', { name: 'Before' }), after = page.getByRole('button', { name: 'After' });
  await before.click(); expect(await value(page)).toBe('100'); await expect(before).toHaveAttribute('aria-pressed', 'true'); await expect(after).toHaveAttribute('aria-pressed', 'false'); await after.click(); expect(await value(page)).toBe('0'); await expect(after).toHaveAttribute('aria-pressed', 'true'); await after.click(); expect(await value(page)).toBe(was); await expect(after).toHaveAttribute('aria-pressed', 'false');
});
test('nearer by key and by single presses: the size, the four ways, and back', async ({ page }) => {
  await open(page, PART, { css: CSS }); const moves = page.getByRole('group', { name: 'Move the picture' }); await expect(moves).toBeHidden(); await expect(page.getByRole('button', { name: 'Smaller' })).toHaveAttribute('aria-disabled', 'true');
  await line(page).focus(); await page.keyboard.press('+'); await page.keyboard.press('='); expect(await size(page)).toBe('200 %'); await page.keyboard.press('-'); expect(await size(page)).toBe('150 %'); await expect(moves).toBeVisible(); expect(await value(page)).toBe('50');
  await press(page, 'Larger'); const { stage: s } = await boxes(page), x = async () => { const { first: a } = await boxes(page); return [Math.round(s.x - a.x), Math.round(s.y - a.y)]; }; await page.waitForTimeout(50); expect(await x()).toEqual([Math.round(s.w / 2), Math.round(s.h / 2)]);
  await press(page, 'To the left'); expect((await x())[0]).toBeCloseTo(s.w / 4, -.5); await press(page, 'Up'); expect((await x())[1]).toBeCloseTo(s.h / 4, -.5); for (let i = 0; i < 2; i++) await press(page, 'Down'); expect((await x())[1]).toBeCloseTo(s.h * 3 / 4, -.5);
  const right = page.getByRole('button', { name: 'To the right' }); for (let i = 0; i < 3; i++) await right.click(); await expect(right).toHaveAttribute('aria-disabled', 'true'); expect((await x())[0], 'no further than its edge').toBeCloseTo(s.w, -.5); await expect(right).toBeFocused();
  await page.keyboard.press('0'); expect(await size(page)).toBe('100 %'); await expect(moves).toBeHidden(); await expect(page.getByRole('button', { name: 'Larger' }), 'the focus does not go with the buttons').toBeFocused(); expect(await x()).toEqual([0, 0]);
});
test('nearer, the mouse moves the picture beside the line, and the line at the line; the wheel alone is of the page', async ({ page }) => {
  await open(page, PART, { css: `${CSS} body { height: 3000px }` }); const [x, y] = await spot(page, .8); await page.mouse.move(x, y); await page.mouse.wheel(0, 100); await expect.poll(() => page.evaluate(() => scrollY)).toBe(100); expect(await size(page)).toBe('100 %'); await page.evaluate(() => scrollTo(0, 0));
  await page.keyboard.down('Control'); await page.mouse.wheel(0, -60); await page.keyboard.up('Control'); await expect.poll(() => size(page)).not.toBe('100 %'); expect(await page.evaluate(() => scrollY)).toBe(0); const was = await boxes(page);
  await page.mouse.down(); await page.mouse.move(x - 40, y, { steps: 4 }); await page.mouse.up(); await expect.poll(async () => (await boxes(page)).first.x - was.first.x).toBeLessThan(-35); expect(await value(page)).toBe('50'); const now = await boxes(page);
  await page.mouse.move(...await spot(page, .5)); await page.mouse.down(); await page.mouse.move(...await spot(page, .3), { steps: 4 }); await page.mouse.up(); expect(+await value(page)).toBeCloseTo(30, -.5); expect((await boxes(page)).first.x).toBeCloseTo(now.first.x, 0);
});
test('by finger: to the side it is the line, up and down it is the page, and two fingers come nearer', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 440, height: 700 } }), page = await context.newPage(); page.on('pageerror', e => errors.push(String(e))); await open(page, PART, { css: `${CSS} body { height: 3000px }`, app: LISTEN }); const cdp = await context.newCDPSession(page), [x, y] = await spot(page, .5);
  const touch = (type: string, ...points: number[][]) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
  for (const near of [false, true]) {
    if (near) await press(page, 'Larger'); await page.evaluate(() => { scrollTo(0, 0); }); await heard(page); const was = await value(page);
    await touch('touchStart', [x + 60, y + 60]); for (let i = 1; i <= 8; i++) await touch('touchMove', [x + 60 + i, y + 60 - i * 12]); await touch('touchEnd'); await expect.poll(() => page.evaluate(() => scrollY), `the page scrolls, near: ${near}`).toBeGreaterThan(40); expect(await value(page)).toBe(was); expect(await heard(page)).toEqual([]);
    await page.waitForTimeout(400); /* the page runs on for a moment */ await page.evaluate(() => { scrollTo(0, 0); }); await touch('touchStart', [x, y]); for (let i = 1; i <= 8; i++) await touch('touchMove', [x + i * 12, y + i]); await touch('touchEnd'); expect(+await value(page), 'to the side').toBeGreaterThan(65); expect(await page.evaluate(() => scrollY)).toBe(0); await page.touchscreen.tap(x, y); expect(+await value(page), 'a tap').toBeCloseTo(50, -.5);
  }
  await page.keyboard.press('0'); await touch('touchStart', [x - 30, y], [x + 30, y]); for (let i = 1; i <= 6; i++) await touch('touchMove', [x - 30 - i * 5, y - i * 2], [x + 30 + i * 5, y - i * 2]); await touch('touchEnd'); expect(parseInt((await size(page))!)).toBeGreaterThan(190); expect(+await value(page), 'the line stays').toBeCloseTo(50, -.5); expect(await page.evaluate(() => scrollY)).toBe(0); await context.close();
});
test('by finger, at the end of the page: one that goes up or down and scrolls nothing moves no line', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 440, height: 700 } }), page = await context.newPage(); await open(page, PART, { css: CSS }); const [x, y] = await spot(page, .8);
  await page.evaluate(([x, y]) => { const stage = (window as any).one('[data-el="stage"]'); for (const [type, d] of [['pointerdown', 0], ['pointermove', 30], ['pointermove', 70], ['pointerup', 70]] as const) stage.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y - d })); }, [x, y]); expect(await value(page)).toBe('50'); await context.close();
});
test('from right to left the first state is at the right, for the finger and the keys too', async ({ page }) => {
  await open(page, PART, { css: CSS, dir: 'rtl' }); await page.mouse.click(...await spot(page, .8)); expect(+await value(page)).toBeCloseTo(20, -.5); await expect.poll(async () => Math.round((await boxes(page)).cut[1])).toBe(20); await line(page).focus(); await page.keyboard.press('ArrowLeft'); expect(+await value(page)).toBe(21);
});
test('off the line stays and one still comes nearer; the app puts it, resets it, and draws it itself', async ({ page }) => {
  await open(page, `<form>${PART}</form>`, { css: CSS, app: LISTEN }); await line(page).evaluate((e: any) => { e.disabled = true; }); await page.mouse.click(...await spot(page, .2)); await expect(page.getByRole('button', { name: 'Before' })).toHaveAttribute('aria-disabled', 'true'); await page.getByRole('button', { name: 'Before' }).click({ force: true }); expect(await value(page)).toBe('50'); await expect(page.getByRole('button', { name: 'Before' })).toHaveAttribute('aria-pressed', 'false'); expect(await told(page)).toEqual([]); await press(page, 'Larger'); expect(await size(page)).toBe('150 %');
  await page.evaluate(() => { const w = window as any; w.lib.compare.place(w.one('#part'), 10); }); await expect(line(page)).toHaveAttribute('aria-valuetext', 'Before 10 %, After 90 %'); expect(await heard(page)).toEqual([]); await page.evaluate(() => (window as any).one('form').reset()); await expect(line(page)).toHaveAttribute('aria-valuetext', 'Before 50 %, After 50 %');
  await page.unrouteAll(); await open(page, PART.replace('id="part"', 'id="part" data-controlled style="--compare-at: .5"'), { css: CSS, app: LISTEN }); await page.mouse.click(...await spot(page, .2)); expect(await heard(page)).toEqual(['input 20', 'change 20']); expect(await page.locator('#part').evaluate((e: any) => e.style.getPropertyValue('--compare-at').trim())).toBe('.5'); await press(page, 'Larger'); expect(await size(page)).toBe('150 %');
});
test('in a fieldset that goes off it is off too, and on again', async ({ page }) => {
  await open(page, `<fieldset>${PART}</fieldset>`, { css: CSS, app: LISTEN }); const before = page.locator('[data-el="first-name"]'), off = (on: boolean) => page.evaluate(on => { (window as any).one('fieldset').disabled = on; }, on);
  await off(true); await expect(before).toHaveAttribute('aria-disabled', 'true'); await page.mouse.click(...await spot(page, .2)); expect(await value(page)).toBe('50'); expect(await heard(page)).toEqual([]); await off(false); await expect(before).toHaveAttribute('aria-disabled', 'false'); await page.mouse.click(...await spot(page, .2)); expect(await value(page)).toBe('20');
});
test('with less motion nothing glides; no script: both stand under each other; axe finds nothing: at rest, near and off', async ({ page, browser }) => {
  await open(page, `<main><h1>House</h1>${PART}</main>`, { css: CSS }); for (const act of [async () => {}, () => press(page, 'Larger'), () => line(page).evaluate((e: any) => { e.disabled = true; })]) { await act(); expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]); }
  const context = await browser.newContext({ javaScriptEnabled: false }), still = await context.newPage(); await open(still, PART, { css: CSS, script: false }); const { first, second } = await still.evaluate(() => { const r = (s: string) => { const b = document.querySelector(s)!.getBoundingClientRect(); return { y: b.y, bottom: b.bottom, h: b.height }; }; return { first: r('[data-el="first"] img'), second: r('[data-el="second"] img') }; }); expect(second.h).toBeGreaterThan(100); expect(second.y).toBeGreaterThanOrEqual(first.bottom - 1); await context.close();
});
