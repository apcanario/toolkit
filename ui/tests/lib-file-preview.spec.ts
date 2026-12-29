// A file preview on the bare markup: with a picture, on its way, with none, broken; the tile that opens; a file of the app in it; what is heard.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open } from './desk-page';

const GREEN = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="600"><path fill="green" d="M0 0h300v600H0z"/></svg>');
const TILE = (picture = '', name = '<span data-el="name">may.pdf</span>', more = '') => `<div data-part="file-preview" data-el="file-preview" id="part" ${more}><div data-el="text">${name}<span data-el="size">2 MB</span></div><div data-el="view"><span data-el="kind" aria-hidden="true"></span><img data-el="picture" id="img" alt="" ${picture}><span data-el="none" hidden>No picture</span><span data-el="broken" hidden>Cannot be shown</span></div></div>`;
const part = (page: Page) => page.locator('#part'), CSS = '#host { width: 240px }';
const is = async (page: Page, state: string, words = '') => { await expect(part(page)).toHaveAttribute('data-is', state); await expect(part(page).locator('[data-el="none"]')).toBeVisible({ visible: words === 'No picture' }); await expect(part(page).locator('[data-el="broken"]')).toBeVisible({ visible: words === 'Cannot be shown' }); await expect(part(page).locator('[data-el="kind"]')).toBeVisible({ visible: state !== 'picture' }); await expect(page.locator('#img')).toHaveCSS('visibility', state === 'picture' ? 'visible' : 'hidden'); };
const call = (page: Page, code: string) => page.evaluate(code => new Function('w', `const el = w.one('#part'), { show, lift } = w.lib['file-preview']; ${code}`)(window), code);

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

test('a picture is seen alone; with none the end of the name and a word; a broken one says that it cannot be shown', async ({ page }) => {
  for (const [picture, state, words] of [[`src="${GREEN}"`, 'picture', ''], ['', 'none', 'No picture'], ['src="data:image/png,none"', 'broken', 'Cannot be shown']] as const) {
    await open(page, TILE(picture), { css: CSS }); await is(page, state, words); await expect(part(page).locator('[data-el="kind"]')).toHaveText('PDF'); await page.unrouteAll();
  }
});
test('on its way the end of the name stands there and no word; then the picture comes, or it does not', async ({ page }) => {
  for (const good of [true, false]) {
    await open(page, TILE(), { css: CSS }); let go = () => {}; const wait = new Promise<void>(done => { go = done; });
    await page.route('**/late.svg', async r => { await wait; await (good ? r.fulfill({ contentType: 'image/svg+xml', body: decodeURIComponent(GREEN.slice(19)) }) : r.fulfill({ status: 404 })); });
    await page.locator('#img').evaluate((e: HTMLImageElement) => { e.src = 'late.svg'; }); await is(page, 'waits'); go(); await is(page, good ? 'picture' : 'broken', good ? '' : 'Cannot be shown'); await page.unrouteAll();
  }
});
test('a picture stands whole in the middle, with its own form and the same air; a small one keeps its size; tiles are of one height', async ({ page }) => {
  await open(page, TILE(`src="${GREEN}" width="300" height="600"`), { css: `${CSS} [data-el="view"] { --preview-air: 10px }` }); await is(page, 'picture'); const b = async (s: string) => (await page.locator(s).boundingBox())!, view = await b('[data-el="view"]'), img = await b('#img');
  expect(view.width).toBe(240); expect(view.height).toBeCloseTo(200, 0); expect(img.height).toBeCloseTo(view.height - 20, 0); expect(img.width / img.height).toBeCloseTo(.5, 2); expect(img.y - view.y).toBeCloseTo(10, 0); expect(img.x - view.x).toBeCloseTo((240 - img.width) / 2, 0);
  await page.locator('#img').evaluate((e: HTMLImageElement, src) => { e.src = src; }, GREEN.replace('width%3D%22300%22', 'width%3D%2230%22').replace('height%3D%22600%22', 'height%3D%2260%22 viewBox="0 0 300 600"')); await expect.poll(async () => (await b('#img')).width).toBe(30); expect((await b('[data-el="view"]')).height).toBeCloseTo(200, 0);
});
test('a name that is a link: a press anywhere on the tile opens it, on the picture too, and so does Enter', async ({ page }) => {
  for (const [x, y] of [[120, 100], [230, 5], [8, 215], [120, 0]]) { // the last one by key
    await open(page, TILE(`src="${GREEN}"`, '<a data-el="name" href="#open">may.pdf</a>'), { css: CSS }); await is(page, 'picture'); if (y) await page.mouse.click(x, y); else { await page.keyboard.press('Tab'); await expect(page.getByRole('link', { name: 'may.pdf', exact: true })).toBeFocused(); await page.keyboard.press('Enter'); }
    await expect.poll(() => new URL(page.url()).hash, `${x}, ${y}`).toBe('#open'); await page.unrouteAll();
  }
});
test('a file of the app: its name, its size and its picture; a first page that the app has drawn; none; a wrong one; and empty again', async ({ page }) => {
  await open(page, TILE(), { css: CSS, app: `window.made = []; for (const n of ['createObjectURL', 'revokeObjectURL']) { const was = URL[n]; URL[n] = x => { const y = was.call(URL, x); made.push(n === 'createObjectURL' ? y : '-' + x); return y; }; } window.svg = new Blob([decodeURIComponent('${GREEN.slice(19)}')], { type: 'image/svg+xml' });` });
  const kept = () => page.evaluate(() => { const w = window as any, open = new Set(); for (const m of w.made) if (m[0] === '-') open.delete(m.slice(1)); else open.add(m); return open.size; }), words = () => part(page).locator('[data-el="name"], [data-el="size"], [data-el="kind"]').allTextContents();
  await call(page, `show(el, new File([w.svg], 'boat.svg', { type: 'image/svg+xml' }))`); await is(page, 'picture'); expect((await words())[0]).toBe('boat.svg'); expect(await kept()).toBe(1);
  await call(page, `show(el, new File([new Uint8Array(2400000)], 'offer.final.pdf', { type: 'application/pdf' }))`); await is(page, 'none', 'No picture'); expect(await words()).toEqual(['offer.final.pdf', '2.4 MB', 'PDF']); expect(await kept(), 'the browser keeps no picture of before').toBe(0);
  await call(page, `show(el, new File(['x'], 'offer.pdf', { type: 'application/pdf' }), w.svg)`); await is(page, 'picture'); await call(page, `show(el, new File(['x'], 'offer.pdf', { type: 'application/pdf' }), ${JSON.stringify(GREEN)})`); await is(page, 'picture'); expect(await kept()).toBe(0);
  await call(page, `show(el, new File(['x'], 'scan.png', { type: 'image/png' }))`); await is(page, 'broken', 'Cannot be shown'); await call(page, `el.dataset.broken = ''; show(el, null)`); await expect(part(page)).toHaveAttribute('data-is', 'none'); expect(await words()).toEqual(['', '', '']); expect(await kept()).toBe(0);
  await call(page, `show(el, new File([w.svg], 'boat.svg', { type: 'image/svg+xml' })); el.remove()`); await expect.poll(kept, 'the tile is gone').toBe(0);
});
test('a tile that is taken out and put back has its picture again', async ({ page }) => {
  await open(page, TILE(), { css: CSS }); await call(page, `show(el, new File([decodeURIComponent('${GREEN.slice(19)}')], 'boat.svg', { type: 'image/svg+xml' })); w.tile = el`); await is(page, 'picture'); const src = () => page.locator('#img').getAttribute('src'), was = await src();
  await call(page, `w.home = el.parentNode; el.remove()`); await page.waitForTimeout(30); await page.evaluate(() => { const w = window as any; w.home.append(w.tile); }); await expect.poll(src).not.toBe(was); await is(page, 'picture'); await call(page, `const back = lift(el); show(el, new File(['x'], 'a.zip')); back()`); await is(page, 'picture');
});
test('lift() puts the file of before there again, one of the page too', async ({ page }) => {
  await open(page, TILE(`src="${GREEN}"`), { css: CSS }); await call(page, `w.back = lift(el); show(el, new File(['x'], 'a.zip'))`); await is(page, 'none', 'No picture'); await call(page, 'w.back()'); await is(page, 'picture'); await expect(part(page).locator('[data-el="name"]')).toHaveText('may.pdf'); await expect(part(page).locator('[data-el="size"]')).toHaveText('2 MB');
  await call(page, `show(el, new File(['x'], 'b.pdf'), new Blob([decodeURIComponent('${GREEN.slice(19)}')], { type: 'image/svg+xml' })); w.back = lift(el); show(el, null); w.back()`); await is(page, 'picture'); await expect(part(page).locator('[data-el="name"]')).toHaveText('b.pdf');
});
test('the app says that the file is broken, or gives other letters; a name with no end has none', async ({ page }) => {
  await open(page, TILE(`src="${GREEN}"`, undefined, 'data-broken'), { css: CSS }); await is(page, 'broken', 'Cannot be shown'); await call(page, `el.removeAttribute('data-broken'); el.dataset.letters = 'MAP'; w.sync(el)`); await is(page, 'picture'); const kind = part(page).locator('[data-el="kind"]'); await expect(kind).toHaveText('MAP');
  await call(page, `delete el.dataset.letters; el.querySelector('[data-el="name"]').textContent = 'Makefile'`); await expect(kind).toHaveText(''); for (const [name, end] of [['a.tar.gz', 'GZ'], ['.profile', ''], ['report. May', ''], ['x.jpeg ', 'JPEG'], ['x.numbers', '']]) { await call(page, `el.querySelector('[data-el="name"]').textContent = ${JSON.stringify(name)}`); await expect(kind, name).toHaveText(end); }
});
test('data-controlled: the app draws the state', async ({ page }) => {
  await open(page, TILE('', undefined, 'data-controlled'), { css: CSS }); await page.locator('#img').evaluate((e: HTMLImageElement, src) => { e.src = src; return e.decode(); }, GREEN); await page.waitForTimeout(30); await expect(part(page)).not.toHaveAttribute('data-is'); await expect(part(page).locator('[data-el="kind"]')).toHaveText('');
});
test('from right to left the name stands at the right and a size is read in its own way; a long name is whole', async ({ page }) => {
  await open(page, TILE('', `<span data-el="name">${'offer'.repeat(20)}.pdf</span>`), { css: CSS, dir: 'rtl' }); const b = async (s: string) => (await page.locator(s).boundingBox())!; expect((await b('[data-el="name"]')).width).toBeLessThanOrEqual(240.5); expect((await b('[data-el="name"]')).height).toBeGreaterThan(30); const size = await b('[data-el="size"]'), all = await b('#part'); expect(size.x + size.width).toBeCloseTo(all.x + all.width, 0); expect(size.width).toBeLessThan(120);
  expect(await page.locator('[data-el="size"]').evaluate(e => { const at = (from: number, to: number) => { const r = document.createRange(); r.setStart(e.firstChild!, from); r.setEnd(e.firstChild!, to); return r.getBoundingClientRect().x; }; return at(0, 1) < at(2, 4); })).toBe(true);
});
test('axe finds nothing in all four; the name is heard before the word for its picture; in a shadow root too', async ({ page }) => {
  await open(page, `<main><h1>Files</h1><div style="display:grid;gap:16px;width:240px">${bare('file-preview')}</div></main>`); expect(await page.locator('[data-part="file-preview"]').evaluateAll(all => all.map(e => (e as HTMLElement).dataset.is))).toEqual(['picture', 'picture', 'none', 'broken']); expect((await new AxeBuilder({ page }).analyze()).violations.map(v => v.id)).toEqual([]);
  const heard = await page.locator('main').ariaSnapshot(); expect(heard.indexOf('scan.tif')).toBeLessThan(heard.indexOf('Cannot be shown')); expect(heard).not.toMatch(/\bTIF\b/); await page.unrouteAll(); await open(page, TILE('src="data:image/png,none"'), { css: CSS, shadow: true }); await is(page, 'broken', 'Cannot be shown');
});
