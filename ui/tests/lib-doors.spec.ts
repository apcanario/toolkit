// Doors on the bare markup: one is open and the others keep their names in view, beside each other or under each other; the slide; the keys, what is heard, and an app that draws it.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bare, open, told } from './desk-page';

const NAMES = ['Mix', 'Rest', 'Shape', 'Bake', 'Sell'], SLIDE = '[data-part="doors"] > [data-el="door"] { transition: flex-grow .4s linear, grid-template-rows .4s linear }', CSS = 'body { font: 16px/1.2 sans-serif } button { min-height: 44px; border: 0; padding: 0 8px; font: inherit } [data-el="body"] { padding: 8px } p { margin: 0 }';
const HTML = (n: number, more = '') => `<div data-part="doors" data-el="doors" id="part" ${more}>${NAMES.slice(0, n).map((name, i) => `<section data-el="door"><h3 data-el="head"><button type="button" data-el="name" aria-expanded="${!i}">${name}</button></h3><div data-el="body"><p>${name}: what one does there, in some words. <a href="#${name}">More of ${name}</a></p></div></section>`).join('')}</div>`;
const at = (w: number, more = '') => ({ css: `${CSS} #host { width: ${w}px } ${more}` }), name = (page: Page, n: string) => page.getByRole('button', { name: n, exact: true });
/** Of each door: its box, that of its name, and if what is in it is seen. */
const doors = (page: Page) => page.evaluate(() => [...(window as any).one('#part').querySelectorAll('[data-el="door"]')].map((d: any) => { const r = (e: Element) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, right: b.right, bottom: b.bottom }; }, b = d.querySelector('[data-el="name"]'), body = d.querySelector('[data-el="body"]'); return { door: r(d), name: r(b), body: r(body), open: b.getAttribute('aria-expanded') === 'true', seen: body.checkVisibility({ visibilityProperty: true }) && !body.inert, up: getComputedStyle(b).writingMode }; }));
const opened = async (page: Page) => (await doors(page)).map((d, i) => d.open ? i : -1).filter(i => i >= 0);
const focused = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.textContent.trim());

let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

test('2, 3 and 5 doors at 390, 700 and 320 px: one is open, each name is in view and whole, and nothing is wider than its place', async ({ page }) => {
  for (const [n, w, under] of [[2, 358, false], [3, 358, false], [5, 358, true], [5, 700, false], [3, 288, true], [2, 288, false]] as const) {
    await open(page, HTML(n), at(w)); const say = `${n} doors in ${w} px`;
    await expect(page.locator('#part'), say).toHaveCount(1); expect(await page.locator('#part').evaluate(e => e.hasAttribute('data-under')), say).toBe(under);
    for (const i of [0, n - 1]) {
      await name(page, NAMES[i]).click({ force: true }); const all = await doors(page), wide = all.reduce((a, d) => a + d.door.w, 0);
      expect(all.map(d => d.open), say).toEqual(all.map((_, k) => k === i)); expect(all.map(d => d.seen), say).toEqual(all.map((_, k) => k === i));
      for (const [k, d] of all.entries()) {
        expect(Math.min(d.name.w, d.name.h), `${say}: the target of ${NAMES[k]}`).toBeGreaterThanOrEqual(43.9);
        expect(d.name.x, say).toBeGreaterThanOrEqual(d.door.x - .5); expect(d.name.right, say).toBeLessThanOrEqual(d.door.right + .5); expect(d.name.bottom, say).toBeLessThanOrEqual(d.door.bottom + .5);
        expect(d.up, say).toBe(!under && k !== i ? 'vertical-rl' : 'horizontal-tb');
        if (!under && k !== i) { expect(d.door.w, say).toBeCloseTo(44, 0); expect(d.name.h, `${say}: all of the strip can be pressed`).toBeCloseTo(d.door.h, 0); }
      }
      if (!under) expect(wide, say).toBeCloseTo(w, 0);
      expect(all[i].body.right, say).toBeLessThanOrEqual(all[i].door.right + .5);
    }
    await page.unrouteAll();
  }
});
test('it slides, and no word breaks anew on the way; all doors are as high as before and after', async ({ page }) => {
  await open(page, HTML(3), at(600, SLIDE)); const was = await doors(page);
  await page.evaluate(() => { const w = window as any, el = w.one('#part'); w.seen = []; w.root.querySelectorAll('[data-el="name"]')[2].click(); const to = performance.now() + 550, look = () => { const d = [...el.querySelectorAll('[data-el="door"]')]; w.seen.push([el.offsetHeight, d[2].querySelector('[data-el="body"]').offsetWidth, d[2].offsetWidth, d.reduce((a: number, e: any) => a + e.getBoundingClientRect().width, 0)]); if (performance.now() < to) requestAnimationFrame(look); else w.done = true; }; requestAnimationFrame(look); });
  await page.waitForFunction(() => (window as any).done); const seen: number[][] = await page.evaluate(() => (window as any).seen);
  expect(new Set(seen.map(s => s[0])), 'its height').toEqual(new Set([Math.round(was[0].door.h)])); expect(new Set(seen.map(s => s[1])).size, 'the width of what is in it').toBe(1);
  expect(seen.some(([, , w]) => w > 60 && w < 480), 'on its way').toBe(true); for (const s of seen) expect(s[3]).toBeCloseTo(600, 0); expect(await opened(page)).toEqual([2]);
});
test('all by key: Tab goes to each name, the arrows go round and open nothing, Enter and Space open', async ({ page }) => {
  await open(page, `<button id="before">Before</button>${HTML(3)}<button id="after">After</button>`, at(700)); await page.locator('#before').focus();
  for (const want of ['Mix', 'More of Mix', 'Rest', 'Shape', 'After']) { await page.keyboard.press('Tab'); expect(await focused(page)).toBe(want); }
  await name(page, 'Mix').focus(); for (const [key, want] of [['ArrowRight', 'Rest'], ['ArrowRight', 'Shape'], ['ArrowRight', 'Mix'], ['ArrowLeft', 'Shape'], ['Home', 'Mix'], ['End', 'Shape'], ['ArrowDown', 'Shape']] as const) { await page.keyboard.press(key); expect(await focused(page), key).toBe(want); }
  expect(await opened(page)).toEqual([0]); expect(await told(page)).toEqual([]);
  await page.keyboard.press('Enter'); expect(await opened(page)).toEqual([2]); expect(await focused(page)).toBe('Shape'); expect(await told(page)).toEqual([{ of: 'part', value: 'Shape' }]);
  await page.keyboard.press('Enter'); await page.keyboard.press('Space'); expect(await opened(page), 'one is always open').toEqual([2]); expect(await told(page)).toEqual([]);
  await page.keyboard.press('Home'); await page.keyboard.press('Space'); expect(await opened(page)).toEqual([0]);
  await page.locator('a').first().focus(); await page.keyboard.press('ArrowRight'); expect(await focused(page), 'in a door the arrows are of what is there').toBe('More of Mix');
});
test('under each other: the arrows go up and down, and those to the side do nothing', async ({ page }) => {
  await open(page, HTML(5), at(358)); await name(page, 'Mix').focus(); for (const [key, want] of [['ArrowDown', 'Rest'], ['ArrowUp', 'Mix'], ['ArrowUp', 'Sell'], ['ArrowRight', 'Sell']] as const) { await page.keyboard.press(key); expect(await focused(page), key).toBe(want); }
});
test('from right to left the arrows turn round, and the strips stand at the other side', async ({ page }) => {
  await open(page, HTML(3), { ...at(700), dir: 'rtl' }); await name(page, 'Mix').focus(); await page.keyboard.press('ArrowLeft'); expect(await focused(page)).toBe('Rest');
  const all = await doors(page); expect(all[0].door.x).toBeGreaterThan(all[1].door.x); expect(all[1].door.x).toBeGreaterThan(all[2].door.x); expect(all[0].body.x).toBeGreaterThanOrEqual(all[0].door.x - .5);
});
test('under each other the name that was pressed stays in the window, though the one over it closes', async ({ page }) => {
  await open(page, HTML(5).replace('Mix: what one does there', `Mix:<span style="display:block;height:900px"></span>`), at(358, `${SLIDE} body { padding-bottom: 2000px } * { overflow-anchor: none }`)); await name(page, 'Sell').scrollIntoViewIfNeeded(); await page.evaluate(() => scrollTo(0, 500));
  await name(page, 'Sell').click(); await expect.poll(async () => (await name(page, 'Sell').boundingBox())!.y).toBeLessThan(400); await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished))); await page.waitForTimeout(50); await expect.poll(async () => (await name(page, 'Sell').boundingBox())!.y).toBeGreaterThanOrEqual(-1);
});
test('a theme that moves only what is in a door: the name that was pressed stays in the window too', async ({ page }) => {
  await open(page, HTML(5).replace('Mix: what one does there', `Mix:<span style="display:block;height:900px"></span>`), at(358, `[data-part="doors"] > [data-el="door"] > [data-el="body"] { padding-block: 300px; transition: padding .4s linear } body { padding-bottom: 3000px } * { overflow-anchor: none }`)); await page.evaluate(() => scrollTo(0, 1500));
  await name(page, 'Sell').click(); await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished))); await page.waitForTimeout(50); await expect.poll(async () => (await name(page, 'Sell').boundingBox())!.y).toBeGreaterThanOrEqual(-1);
});
test('a person who goes on in the meantime is not pulled back', async ({ page }) => {
  await open(page, HTML(5).replace('Mix: what one does there', `Mix:<span style="display:block;height:900px"></span>`), at(358, `${SLIDE} body { padding-bottom: 3000px } * { overflow-anchor: none }`)); await page.evaluate(() => scrollTo(0, 500));
  await name(page, 'Sell').click(); await page.mouse.move(100, 300); await page.mouse.wheel(0, 900); await expect.poll(() => page.evaluate(() => scrollY)).toBe(1400); await page.waitForTimeout(700); expect(await page.evaluate(() => scrollY)).toBe(1400);
});
test('a slide that is broken off by another press leaves no gap in the row', async ({ page }) => {
  await open(page, HTML(3), at(600, SLIDE)); await page.evaluate(() => { const w = window as any, el = w.one('#part'), names = el.querySelectorAll('[data-el="name"]'); w.gaps = []; names[1].click(); setTimeout(() => { names[2].click(); const to = performance.now() + 550, look = () => { w.gaps.push(Math.abs(el.getBoundingClientRect().right - el.lastElementChild.getBoundingClientRect().right)); if (performance.now() < to) requestAnimationFrame(look); else w.done = true; }; requestAnimationFrame(look); }, 120); });
  await page.waitForFunction(() => (window as any).done); const gaps: number[] = await page.evaluate(() => (window as any).gaps); expect(gaps.length).toBeGreaterThan(5); expect(Math.max(...gaps)).toBeLessThan(2); expect(await opened(page)).toEqual([2]);
});
test('a long word in the name of the open door is whole', async ({ page }) => {
  for (const w of [288, 200]) { await open(page, HTML(2).replace('>Mix<', '>Donaudampfschifffahrtsgesellschaft<'), at(w, 'button { font-size: 24px }')); const [d] = await doors(page); expect(await page.evaluate(() => { const range = document.createRange(); range.selectNodeContents((window as any).root.querySelector('[data-el="name"]')); return range.getBoundingClientRect().right; }), `${w} px`).toBeLessThanOrEqual(d.door.right + .5); await page.unrouteAll(); }
});
test('the rules of a page for its headings and buttons do not make a strip narrow', async ({ page }) => {
  await open(page, HTML(3), at(700, 'h3 { margin: 20px; padding: 10px } button { margin: 8px; height: 40px; max-width: 120px }')); for (const d of (await doors(page)).slice(1)) { expect(d.name.w).toBeCloseTo(44, 0); expect(d.name.h).toBeCloseTo(d.door.h, 0); } expect((await doors(page))[0].name.w).toBeCloseTo(700 - 88, 0);
});
test('the app says no; it opens one in code; a focus in the one that closes goes to its name', async ({ page }) => {
  await open(page, HTML(3), at(700)); await page.evaluate(() => { (window as any).no = () => true; }); await name(page, 'Rest').click(); expect(await opened(page)).toEqual([0]); expect(await told(page)).toHaveLength(1);
  await page.evaluate(() => { (window as any).no = null; }); await page.locator('a').first().focus(); await page.evaluate(() => { const w = window as any; w.lib.doors.show(w.one('#part'), w.one('#part').children[1]); }); expect(await opened(page)).toEqual([1]); expect(await focused(page)).toBe('Mix'); expect(await told(page)).toEqual([]);
});
test('a door that comes, that goes and that is hidden; none is open in the markup, or two', async ({ page }) => {
  await open(page, HTML(3), at(358)); await page.evaluate(() => { const part = (window as any).one('#part'); for (const n of [3, 4]) { const one = part.children[2].cloneNode(true); one.querySelector('button').textContent = `New ${n}`; for (const e of one.querySelectorAll('[id]')) e.removeAttribute('id'); one.querySelector('button').removeAttribute('aria-controls'); part.append(one); } });
  await expect(page.locator('#part')).toHaveAttribute('data-under', ''); await name(page, 'New 4').click(); expect(await opened(page)).toEqual([4]);
  await page.evaluate(() => { for (const n of [4, 3]) (window as any).one('#part').children[n].hidden = true; }); await expect(page.locator('#part')).not.toHaveAttribute('data-under'); await expect(name(page, 'Mix')).toHaveAttribute('aria-expanded', 'true');
  await page.unrouteAll(); await open(page, HTML(3).replaceAll('aria-expanded="true"', 'aria-expanded="false"'), at(700)); expect(await opened(page)).toEqual([0]);
  await page.unrouteAll(); await open(page, HTML(3).replaceAll('aria-expanded="false"', 'aria-expanded="true"'), at(700)); expect(await opened(page)).toEqual([0]);
});
test('the window changes: beside each other, under each other and back, and the same one is open', async ({ page }) => {
  await open(page, HTML(5), { css: CSS }); await page.setViewportSize({ width: 800, height: 700 }); await expect(page.locator('#part')).not.toHaveAttribute('data-under'); await name(page, 'Shape').click();
  await page.setViewportSize({ width: 360, height: 700 }); await expect(page.locator('#part')).toHaveAttribute('data-under', ''); expect(await opened(page)).toEqual([2]); await page.setViewportSize({ width: 800, height: 700 }); await expect(page.locator('#part')).not.toHaveAttribute('data-under');
  await page.locator('#part').evaluate(e => { e.dataset.least = '700'; (window as any).sync(e); }); await expect(page.locator('#part')).toHaveAttribute('data-under', '');
});
test('an app that draws all of it again when it hears it keeps the focus; with data-controlled the app opens', async ({ page }) => {
  await open(page, HTML(3), { ...at(700), app: `root.addEventListener('partchange', e => { const el = one('#part'), now = el.cloneNode(true); now.querySelectorAll('[data-el="name"]').forEach(b => b.setAttribute('aria-expanded', b.textContent === e.detail.value)); el.replaceWith(now); });` });
  await name(page, 'Rest').focus(); await page.keyboard.press('Enter'); await expect.poll(() => opened(page)).toEqual([1]); expect(await focused(page)).toBe('Rest'); await page.unrouteAll();
  await open(page, HTML(5, 'data-controlled'), at(358)); await expect(page.locator('#part')).toHaveAttribute('data-under', ''); await name(page, 'Rest').click(); expect(await opened(page)).toEqual([0]); expect(await told(page)).toEqual([{ of: 'part', value: 'Rest' }]);
});
test('one in another, and in a shadow root', async ({ page }) => {
  await open(page, HTML(2).replace('<p>Mix', `${HTML(2).replace('id="part"', 'id="in"').replaceAll('Mix', 'Flour').replaceAll('Rest', 'Water')}<p>Mix`), { ...at(900), shadow: true }); await name(page, 'Water').click(); await expect(name(page, 'Mix')).toHaveAttribute('aria-expanded', 'true'); await expect(name(page, 'Water')).toHaveAttribute('aria-expanded', 'true'); await expect(name(page, 'Flour')).toHaveAttribute('aria-expanded', 'false');
  await page.evaluate(() => (window as any).sync((window as any).one('#part'))); await expect(name(page, 'Mix')).toHaveAttribute('aria-expanded', 'true'); await expect(name(page, 'Water')).toHaveAttribute('aria-expanded', 'true'); await name(page, 'Rest').click(); await expect(name(page, 'Mix')).toHaveAttribute('aria-expanded', 'false'); await expect(page.locator('#in [aria-expanded="true"]')).toHaveText('Water');
});
test('a touch on it scrolls the page', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 700 } }), page = await context.newPage(); await open(page, HTML(3), at(358, 'body { height: 3000px }')); const cdp = await context.newCDPSession(page), { x, y } = (await name(page, 'Rest').boundingBox())!;
  const touch = (type: any, ...points: number[]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.length ? [{ x: x + 20, y: points[0] }] : [] });
  await touch('touchStart', y + 60); for (let i = 1; i <= 8; i++) await touch('touchMove', y + 60 - i * 12); await touch('touchEnd'); await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(40); expect(await opened(page)).toEqual([0]); await context.close();
});
test('with no script all is there to read; axe finds nothing: beside each other, and under each other', async ({ page, browser }) => {
  for (const w of [700, 358]) { await open(page, `<main><h1>Day</h1><h2>Steps</h2>${HTML(5)}</main>`, at(w)); expect((await new AxeBuilder({ page }).analyze()).violations, `${w} px`).toEqual([]); await expect(page.getByRole('region')).toHaveCount(1); await page.unrouteAll(); }
  const context = await browser.newContext({ javaScriptEnabled: false }), still = await context.newPage(); await open(still, bare('doors'), { css: CSS, script: false }); const places = await still.evaluate(() => [...document.querySelectorAll('[data-el="name"], p')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), r.width]; })); expect(places).toHaveLength(6); places.forEach(([top, bottom, wide], i) => { expect(bottom - top).toBeGreaterThan(15); expect(wide).toBeGreaterThan(100); if (i) expect(top, 'under the one before').toBeGreaterThanOrEqual(places[i - 1][1]); }); await context.close();
});
