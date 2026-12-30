// Signature on the bare markup: drawn by mouse and by finger, typed with no drawing, cleared; the picture that the app gets; and that the library keeps and sends nothing.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { tap } from './lib-bare';
import { fingers } from './finger';
import { readFileSync } from 'node:fs';
import { bare, open, told } from './desk-page';

const PART = bare('signature').replace('data-el="signature"', 'data-el="signature" id="sign"'), CSS = 'body { margin: 0 } #host { width: 360px } [data-el="paper"] { background: #eee } [data-el="line"] { stroke-width: 4 } [data-el="words"] { font: italic 400 92px serif } [data-el="ways"] label { height: 44px }';
const way = (page: Page, name: string) => page.getByRole('radio', { name }), name = (page: Page) => page.getByRole('textbox', { name: 'Your name' }), clear = (page: Page) => page.getByRole('button', { name: 'Clear' });
const is = (page: Page) => page.evaluate(() => (window as any).lib.signature.signatureOf((window as any).one('#sign'))), heard = (page: Page) => page.locator('[data-el="told"]').textContent();
/** A stroke, from and to a whole px, for WebKit gives the hand in those. Gives back where that is in the drawing, 600 by 300. */
const draw = async (page: Page, from = [.2, .5], to = [.7, .4]) => { const b = (await page.locator('[data-el="paper"]').boundingBox())!, at = ([x, y]: number[]) => [Math.round(b.x + b.width * x), Math.round(b.y + b.height * y)] as const; await page.mouse.move(...at(from)); await page.mouse.down(); await page.mouse.move(...at(to), { steps: 12 }); await page.mouse.up(); return [from, to].flatMap(p => { const [x, y] = at(p); return [(x - b.x) * 600 / b.width, (y - b.y) * 300 / b.height]; }); };
/** The picture: its size, its type, and the colours of its corner and of its ink; where the ink ends, as shares. */
const picture = (page: Page, options = {}) => page.evaluate(async options => {
  const blob = await (window as any).lib.signature.picture((window as any).one('#sign'), options); if (!blob) return null;
  const image = await createImageBitmap(blob), c = new OffscreenCanvas(image.width, image.height), g = c.getContext('2d')!; g.drawImage(image, 0, 0); const { data } = g.getImageData(0, 0, c.width, c.height), corner = [...data.slice(0, 4)], n: number[] = []; let ink = [0, 0, 0, 0];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] === 255 && (corner[3] === 0 || data[i] !== corner[0])) { n.push(i / 4); if (n.length === 200) ink = [...data.slice(i, i + 4)]; }
  const x = n.map(i => i % c.width); return { type: blob.type, wide: c.width, high: c.height, corner, ink, many: n.length, left: Math.min(...x), right: c.width - Math.max(...x), top: Math.floor(n[0] / c.width) };
}, options);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

test('drawn: each stroke stays, the app hears the end of each, and it is said one time', async ({ page }) => {
  await open(page, PART, { css: CSS }); expect(await is(page)).toEqual({ is: 'empty', words: '', path: '' }); await expect(clear(page)).toHaveAttribute('aria-disabled', 'true'); const [x0, y0, x1, y1] = await draw(page), one = await is(page); expect(one.is).toBe('drawn'); const n = one.path.match(/[\d.]+/g).map(Number); expect(n[0]).toBeCloseTo(x0, 0); expect(n[1]).toBeCloseTo(y0, 0); expect(n.at(-2)).toBeCloseTo(x1, 0); expect(n.at(-1)).toBeCloseTo(y1, 0); expect(one.path).toMatch(/^M[^M]*Q[^M]*L[^M]*$/);
  expect(await told(page)).toEqual([{ of: 'sign', is: 'drawn', words: '' }]); expect(await heard(page)).toBe('A signature is drawn'); await expect(page.locator('[data-el="paper"]')).toHaveAccessibleName('A signature is drawn'); await draw(page, [.3, .3], [.3, .3]); const two = await is(page); expect(two.path.startsWith(one.path)).toBe(true); expect(two.path.match(/M/g)).toHaveLength(2); expect(await told(page)).toHaveLength(1); await page.setViewportSize({ width: 300, height: 500 }); expect((await is(page)).path, 'another width changes nothing').toBe(two.path);
});
test('typed, with the keyboard alone and no drawing: the words stand on the paper, and long ones get smaller', async ({ page }) => {
  await open(page, PART, { css: CSS }); await page.keyboard.press('Tab'); await expect(way(page, 'Draw')).toBeFocused(); await page.keyboard.press('ArrowRight'); await expect(way(page, 'Type')).toBeChecked(); await page.keyboard.press('Tab'); await expect(name(page)).toBeFocused(); await page.keyboard.type(' Pedro  C '); expect(await is(page)).toEqual({ is: 'typed', words: 'Pedro C', path: '' }); const words = page.locator('[data-el="words"]'); await expect(words).toHaveText('Pedro C'); await expect(page.getByRole('img', { name: 'Signature: Pedro C' })).toBeVisible();
  const wide = () => words.evaluate((e: any) => [parseFloat(getComputedStyle(e).fontSize), e.getComputedTextLength()]); expect((await wide())[0]).toBe(92); await name(page).fill('Pedro of the Long House at the End of the Road by the River'); const [size, long] = await wide(); expect(size).toBeLessThan(60); expect(long).toBeLessThanOrEqual(505); expect(long).toBeGreaterThan(420); await page.keyboard.press('Tab'); await expect(clear(page)).toBeFocused(); await page.keyboard.press('Enter'); expect((await is(page)).is).toBe('empty'); await expect(name(page)).toHaveValue(''); expect(await heard(page)).toBe('No signature yet');
});
test('to change the way loses neither, clear takes the one that is seen, and nothing moves', async ({ page }) => {
  await open(page, PART, { css: CSS }); const boxes = () => page.evaluate(() => ['[data-el="paper"]', '[data-el="clear"]', '#sign'].map(s => { const r = (window as any).one(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })), at = await boxes(); await draw(page); const { path } = await is(page); await way(page, 'Type').click(); expect(await boxes()).toEqual(at); expect((await is(page)).is).toBe('empty'); await expect(page.locator('[data-el="line"]')).toBeHidden(); await expect(page.locator('[data-el="hint"]')).toBeHidden(); await name(page).fill('Pedro'); await draw(page); expect((await is(page)).path, 'the paper takes no stroke now').toBe(path);
  await clear(page).click(); await way(page, 'Draw').click(); expect(await is(page)).toEqual({ is: 'drawn', words: '', path }); await expect(name(page)).toBeHidden(); await clear(page).click(); expect((await is(page)).is).toBe('empty'); await expect(clear(page)).toBeFocused();
});
test('the picture of a drawing: cut to its ink, black on nothing, also on a dark page; and with a ground, a size and a type', async ({ page }) => {
  await open(page, PART, { css: `${CSS} #sign { color: #fff }` }); expect(await picture(page)).toBeNull(); await draw(page); const p = (await picture(page))!; expect(p).toMatchObject({ type: 'image/png', corner: [0, 0, 0, 0], ink: [0, 0, 0, 255] }); expect(p.wide).toBeGreaterThan(620); expect(p.wide).toBeLessThan(680); expect(p.high).toBeLessThan(140); for (const side of [p.left, p.right, p.top]) { expect(side).toBeGreaterThan(20); expect(side).toBeLessThan(30); }
  const q = (await picture(page, { wide: 600, ground: '#ffffff', ink: '#0000ff', type: 'image/jpeg' }))!; expect(q.type).toBe('image/jpeg'); expect(q.wide).toBeCloseTo(p.wide / 2, -1); expect(q.corner).toEqual([255, 255, 255, 255]);
});
test('the picture of typed words has all of them', async ({ page }) => {
  await open(page, PART, { css: CSS }); await way(page, 'Type').click(); await name(page).fill('Jaguar'); const p = (await picture(page))!; expect(p.many).toBeGreaterThan(3000); for (const side of [p.left, p.right, p.top]) { expect(side).toBeGreaterThan(18); expect(side).toBeLessThan(34); } await name(page).fill('J'); expect((await picture(page))!.wide).toBeLessThan(p.wide / 2);
});
test('by finger: it draws and the page stays; when one types, a finger on the paper scrolls; one that the browser takes away leaves nothing', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 500 } }), page = await context.newPage(); page.on('pageerror', e => errors.push(String(e))); await open(page, PART, { css: `${CSS} #host { padding-bottom: 3000px }` }); const touch = await fingers(page), b = (await page.locator('[data-el="paper"]').boundingBox())!;
  const stroke = async (last: string) => { await touch('touchStart', [b.x + 100, b.y + 150]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [b.x + 100 + i * 5, b.y + 150 - i * 14]); await page.waitForTimeout(12); } await touch(last); await page.waitForTimeout(50); };
  await stroke('touchEnd'); const { path } = await is(page); expect(path).toMatch(/Q/); expect(await page.evaluate(() => scrollY)).toBe(0); await stroke('touchCancel'); expect((await is(page)).path).toBe(path); const type = (await way(page, 'Type').boundingBox())!; await tap(page, { x: type.x + type.width / 2, y: type.y + type.height / 2 }); await expect(way(page, 'Type')).toBeChecked(); await stroke('touchEnd'); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(40); expect((await is(page)).path).toBe(path); await context.close();
});
test('put() brings one back with no event, a reset empties it, and one that is off takes nothing', async ({ page }) => {
  await open(page, `<form id="form">${PART}</form>`, { css: CSS }); await draw(page); const was = await is(page); await told(page); const put = (what?: object) => page.evaluate(what => (window as any).lib.signature.put((window as any).one('#sign'), what), what); await put({ is: 'empty' }); expect((await is(page)).is).toBe('empty'); await put(was); expect(await is(page)).toEqual(was); await put({ is: 'typed', words: 'Pedro' }); await expect(way(page, 'Type')).toBeChecked(); expect((await is(page)).is).toBe('typed'); await put(was); expect(await told(page)).toEqual([]);
  await page.evaluate(() => (window as any).one('#form').reset()); await expect.poll(async () => (await is(page)).path).toBe(''); await draw(page); await page.evaluate(() => { (window as any).one('#sign').disabled = true; }); await expect(clear(page)).toHaveAttribute('aria-disabled', 'true'); const { path } = await is(page); await draw(page); expect((await is(page)).path).toBe(path);
});
test('two in one page have a choice each, a path that is none is empty, and clear in the middle of a stroke takes the stroke too', async ({ page }) => {
  await open(page, `<form>${PART}${PART.replace('id="sign"', 'id="other"')}</form>`, { css: CSS }); const type = page.locator('[value="type"]'), draws = page.locator('[value="draw"]'); await expect(draws.first()).toBeChecked(); await expect(draws.last()).toBeChecked(); await type.first().check(); await type.last().check(); await expect(type.first()).toBeChecked(); await draws.first().check();
  for (const path of [null, 'x', 'M', 'M5', 7]) { await page.evaluate(path => (window as any).lib.signature.put((window as any).one('#sign'), { path }), path); expect((await is(page)).is).toBe('empty'); } await page.evaluate(() => (window as any).lib.signature.put((window as any).one('#sign'), null)); expect(await picture(page)).toBeNull();
  const b = (await page.locator('[data-el="paper"]').first().boundingBox())!; await page.mouse.move(b.x + 50, b.y + 50); await page.mouse.down(); await page.mouse.move(b.x + 90, b.y + 60, { steps: 4 }); await page.evaluate(() => { const e = (window as any).one('#sign [data-el="clear"]'); e.setAttribute('aria-disabled', 'false'); e.click(); }); await page.mouse.move(b.x + 120, b.y + 60, { steps: 4 }); await page.mouse.up(); expect((await is(page)).path).toBe('');
});
test('one that comes later leaves the first its choice', async ({ page }) => {
  await open(page, PART, { css: CSS }); await way(page, 'Type').click(); await name(page).fill('Pedro'); await page.evaluate(html => { document.getElementById('host')!.insertAdjacentHTML('beforeend', html); }, PART.replace('id="sign"', 'id="other"')); await expect(page.locator('#other [value="draw"]')).toBeChecked(); expect((await is(page)).is).toBe('typed'); expect(await picture(page)).not.toBeNull();
});
test('in a shadow root and from right to left', async ({ page }) => {
  await open(page, PART, { css: CSS, shadow: true, dir: 'rtl' }); await draw(page); const { path } = await is(page), n = path.match(/[\d.]+/g).map(Number); expect(n[0]).toBeCloseTo(120, 0); expect(n.at(-2)).toBeCloseTo(420, 0); expect((await picture(page))!.wide).toBeGreaterThan(600);
});
test('the library keeps nothing and sends nothing: no store, no request, no value in a form', async ({ page }) => {
  const code = readFileSync(new URL('../lib/signature.js', import.meta.url), 'utf8'); for (const word of ['localStorage', 'sessionStorage', 'indexedDB', 'cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'new Image']) expect(code, word).not.toContain(word);
  await open(page, `<form id="form">${PART}</form>`, { css: CSS }); const asked: string[] = []; page.on('request', r => { asked.push(r.url()); }); await draw(page); await picture(page); expect(asked).toEqual([]); expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, [...new FormData((window as any).one('#form'))].length])).toEqual([0, 0, 0]);
});
test('axe finds nothing: empty, drawn and typed', async ({ page }) => {
  await open(page, `<main><h1>Report</h1>${PART}</main>`, { css: CSS }); const clean = async () => expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]); await clean(); await draw(page); await clean(); await way(page, 'Type').click(); await name(page).fill('Pedro C'); await clean();
});
