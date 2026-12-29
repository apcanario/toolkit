// The timeline thread of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, then all looks on the page of docs/plans/i7/.
// FAULT=<n> plants one fault of docs/plans/i7/faults.mjs in the files that the page gets: then a test here must be red.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { FAULTS } from '../../docs/plans/i7/faults.mjs';
import { LOOKS } from './looks';
import { drawnAfter } from './drawn';
import { steady } from './steady';

const UI = new URL('../', import.meta.url), fault = FAULTS[Number(process.env.FAULT) - 1];
const plant = (text: string, path: string) => {
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
const read = (path: string) => plant(readFileSync(new URL(path, UI), 'utf8'), path), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const DATA = `const DATA = { groups: [{ id: 'g', name: 'Work', role: 1 }, { id: 'h', name: 'Home', role: 2 }], items: [
  { id: 'a', date: '2019-05-12', name: 'Oak planted', group: 'g', weight: 1 }, { id: 'b', date: '2019-05-03', name: 'Rose sown', group: 'h', weight: 9 }, { id: 'c', date: '2019-11', name: 'Pond dug', group: 'g' }, { id: 'd', date: '2019', name: 'Gate made', group: 'h' },
  { id: 'e', date: '~2015', name: 'First bed', group: 'g' }, { id: 'f', date: '2018-02-01', name: 'Shed built', group: 'h' }, { id: 'i', date: '2018-02-01', name: 'Path laid', group: 'h', weight: 0.5 }] };`;
async function open(page: Page, { shadow = false, attrs = '', data = DATA, more = '', still = true, high = '' } = {}) {
  if (still) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('http://thread.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const styles = `<style>${read('lib/instruments/thread.css')} body { margin: 0 } .box { width: 360px; ${high} font: 14px/18px sans-serif }</style>`, html = `<div class="box">${read('lib/instruments/thread.html').replace(' data-gaps', ` ${attrs}`)}</div>`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>thread</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import * as thread from './lib/instruments/thread.js'; import { mount } from './lib/core.js'; ${data}
      const host = document.getElementById('host'), root = host.shadowRoot ?? document, part = root.querySelector('[data-part]'); Object.assign(window, { thread, root, part, DATA, told: [] });
      root.addEventListener('partchange', e => { const { item, ...rest } = e.detail; told.push({ ...rest, ...item && { name: item.name }, was: thread.opened(part).join() }); });
      mount(root); thread.fill(part, { ...DATA${more} }); window.ready = true;</script></html>` });
  });
  await page.goto('http://thread.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
const w = (page: Page, f: string) => page.evaluate(f) as Promise<any>, told = (page: Page) => w(page, 'told'), pause = (page: Page, ms: number) => ms < 50 ? page.waitForTimeout(ms) : drawnAfter(page, ms);
const rows = (page: Page) => page.evaluate(() => [...(window as any).part.querySelectorAll('[data-el="years"] > li')].map((r: any) => r.dataset.year ?? r.textContent.trim()));
const year = (page: Page, y: number) => page.locator(`[data-year="${y}"] [data-open]`), focused = (page: Page) => page.evaluate(() => { const at = (window as any).root.activeElement; return at?.dataset?.item ?? at?.closest?.('[data-year]')?.dataset.year ?? at?.dataset?.el ?? null; });
const days = (page: Page) => page.evaluate(() => [...(window as any).part.querySelectorAll('[data-item]')].map((b: any) => b.getAttribute('aria-label')));
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a year is a button that says what is in it; a tap opens it in its place with its months and days, a second one closes it; many can be open', async ({ page }) => {
    await open(page, { shadow });
    expect(await rows(page)).toEqual(['2019', '2018', '2015']);
    expect(await page.locator('[data-open]').evaluateAll(all => all.map(b => b.getAttribute('aria-label')))).toEqual(['2019, 4 things: Rose sown and 3 more', '2018, 2 things: Shed built and 1 more', '2015, 1 thing: First bed']);
    expect(await days(page), 'nothing of a closed year is in the page').toEqual([]);
    await year(page, 2019).click();
    expect(await told(page)).toEqual([{ phase: 'open', year: 2019, on: true, by: 'hand', was: '' }]);
    await expect(year(page, 2019)).toHaveAttribute('aria-expanded', 'true');
    expect(await days(page)).toEqual(['some time in 2019, Gate made, Home', 'May 3, 2019, Rose sown, Home', 'May 12, 2019, Oak planted, Work', 'November 2019, Pond dug, Work']);
    expect(await page.locator('[data-month]').allTextContents()).toEqual(['some time in 2019', 'May', 'November']);
    await year(page, 2015).click();
    expect((await days(page)).at(-1), 'a date that is not sure says it').toBe('about 2015, First bed, Work');
    expect(await w(page, 'thread.opened(part)')).toEqual([2015, 2019]);
    await year(page, 2019).click();
    await expect(year(page, 2019)).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(() => days(page)).toEqual(['about 2015, First bed, Work']);
  });
  test('the arrows: from year to year, right opens and goes in, from day to day, left goes back and closes', async ({ page }) => {
    await open(page, { shadow });
    await page.keyboard.press('Tab'); expect(await focused(page)).toBe('turn');
    await page.keyboard.press('Tab'); expect(await focused(page)).toBe('2019');
    for (const [key, at] of [['ArrowDown', '2018'], ['ArrowDown', '2015'], ['ArrowDown', '2015'], ['Home', '2019'], ['End', '2015'], ['ArrowUp', '2018'], ['ArrowRight', '2018'], ['ArrowRight', 'f'], ['ArrowDown', 'i'], ['ArrowUp', 'f'], ['ArrowUp', '2018'], ['ArrowRight', 'f'], ['End', 'i'], ['ArrowDown', '2015'], ['ArrowUp', '2018'], ['Tab', 'i'], ['Escape', '2018'], ['ArrowLeft', '2018']]) { await page.keyboard.press(key); expect(await focused(page), key).toBe(at); }
    expect((await told(page)).map((t: any) => `${t.phase} ${t.year} ${t.on} ${t.by}`)).toEqual(['open 2018 true key', 'open 2018 false key']);
    await page.keyboard.press('Enter');
    await expect(year(page, 2018)).toHaveAttribute('aria-expanded', 'true');
    expect(await page.locator('[tabindex="0"]').count(), 'one stop for the years, one for the open days').toBe(2);
  });
  test('a day is chosen, one at a time; the app can choose too, and then its year is open; the app can refuse all', async ({ page }) => {
    await open(page, { shadow });
    await year(page, 2018).click();
    await page.locator('[data-item="i"]').click();
    expect((await told(page)).at(-1)).toEqual({ phase: 'choose', id: 'i', by: 'hand', name: 'Path laid', was: '2018' });
    const chosen = () => page.locator('[aria-current="true"]').evaluateAll(all => all.map(b => (b as HTMLElement).dataset.item));
    expect(await chosen()).toEqual(['i']);
    await w(page, "thread.select(part, 'e')");
    expect(await chosen()).toEqual(['e']);
    expect((await told(page)).length, 'the app sends no event').toBe(2);
    await w(page, "root.addEventListener('partchange', e => e.preventDefault())");
    await page.locator('[data-item="f"]').click(); await year(page, 2018).click(); await page.locator('[data-el="turn"]').click();
    expect(await chosen()).toEqual(['e']);
    await expect(year(page, 2018)).toHaveAttribute('aria-expanded', 'true');
    expect((await rows(page))[0]).toBe('2019');
  });
  test('the order turns round, and what is open and chosen stays', async ({ page }) => {
    await open(page, { shadow });
    await w(page, "thread.select(part, 'a')");
    await page.getByRole('button', { name: 'Oldest first' }).click();
    expect(await rows(page)).toEqual(['2015', '2018', '2019']);
    await expect(page.getByRole('button', { name: 'Oldest first' })).toHaveAttribute('aria-pressed', 'true');
    await expect(year(page, 2019)).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('[data-item="a"]')).toHaveAttribute('aria-current', 'true');
    expect((await told(page)).at(-1)).toEqual({ phase: 'order', order: 'start', by: 'hand', was: '2019' });
  });
});

test('years with nothing are seen by a setting, as high as they are long, and they are no button', async ({ page }) => {
  await open(page, { attrs: 'data-gaps', data: DATA.replace('~2015', '~2014').replace("{ id: 'f'", "{ id: 'z', date: '2012', name: 'Old', group: 'g' }, { id: 'f'") });
  expect(await rows(page)).toEqual(['2019', '2018', '2015 to 2017: nothing', '2014', '2013: nothing', '2012']);
  const high = await page.locator('[data-gap]').evaluateAll(all => all.map(g => (g as HTMLElement).offsetHeight));
  expect(high[0]).toBeGreaterThan(high[1]);
  expect(await page.locator('[data-gap] button').count()).toBe(0);
});
test('a full year has a larger disc, a longer stem and more small points, 16 at the most, only while it is in view; the targets have 44 px or more', async ({ page }) => {
  await open(page, { data: `const DATA = { groups: [{ id: 'g', name: 'G', role: 1 }], items: Array.from({ length: 30 }, (_, y) => Array.from({ length: y === 0 ? 60 : y === 1 ? 5 : 1 }, (_, i) => ({ id: y + '-' + i, date: String(2030 - y), name: 'T' + i, group: 'g' }))).flat() };`, high: 'height: 500px;' });
  const of = (y: number) => page.locator(`[data-year="${y}"]`).evaluate((r: any) => { const d = r.querySelector('[data-disc]'), s = r.querySelector('[data-stem]'); return { disc: d.offsetWidth, stem: s.offsetWidth, high: r.offsetHeight, moons: d.childElementCount }; });
  const full = await of(2030), some = await of(2029), one = await of(2028);
  expect([full.disc, some.disc, one.disc]).toEqual([58, 22, 12]); // 3 + 3.4 times the root, two times
  expect(full.stem).toBeGreaterThan(some.stem); expect(some.stem).toBeGreaterThan(one.stem);
  expect([full.moons, some.moons, one.moons]).toEqual([16, 4, 0]);
  expect(full.high).toBeGreaterThanOrEqual(96);
  await year(page, 2005).evaluate((b: any) => b.scrollIntoView());
  await expect.poll(async () => (await of(2030)).moons).toBe(0);
  await w(page, 'thread.open(part, 2030)');
  expect(await page.locator('button').evaluateAll(all => Math.min(...all.map(b => Math.min((b as HTMLElement).offsetWidth, (b as HTMLElement).offsetHeight))))).toBeGreaterThanOrEqual(44);
});
test('a hundred years and 5,000 things: only what is open is in the page, and it is there fast', async ({ page }) => {
  const start = () => open(page, { data: `const DATA = { groups: [{ id: 'g', name: 'G', role: 1 }], items: Array.from({ length: 5000 }, (_, i) => ({ id: i, date: (1927 + i % 100) + '-' + String(1 + i % 12).padStart(2, '0') + '-' + String(1 + i % 28).padStart(2, '0'), name: 'Thing ' + i, group: 'g', weight: i % 7 })) };`, high: 'height: 600px;' });
  await start();
  const nodes = () => w(page, "part.querySelectorAll('*').length");
  expect(await page.locator('[data-year]').count()).toBe(100);
  const closed = await nodes(); expect(closed).toBeLessThan(1400);
  expect(await days(page)).toHaveLength(0);
  const { slow, said } = await steady(page, 400, start, () => w(page, "(() => { const t = performance.now(); thread.fill(part, DATA); part.offsetHeight; return [performance.now() - t]; })()"));
  expect(slow, said).toEqual([]);
  await w(page, 'thread.open(part, 2026)');
  expect(await days(page)).toHaveLength(50);
  await w(page, 'thread.open(part, 2026, false)');
  await expect.poll(() => days(page)).toHaveLength(0);
  await expect.poll(nodes).toBeLessThan(closed + 20);
});
test('each row says if it is in view, a silence too: one that is stands fixed as it was, and the browser itself decides about the others', async ({ page }) => {
  await open(page, { attrs: 'data-gaps', data: `const DATA = { groups: [{ id: 'g', name: 'G', role: 1 }], items: Array.from({ length: 30 }, (_, i) => ({ id: i, date: String(2030 - 2 * i), name: 'T' + i, group: 'g' })) };`, high: 'height: 400px;' });
  /** What the row says, beside what is so, and how the browser holds it. */
  const all = () => page.evaluate(() => { const box = (window as any).part.querySelector('[data-el="years"]'), b = box.getBoundingClientRect(); return [...box.children].map((r: any) => { const q = r.getBoundingClientRect(), s = getComputedStyle(r); return { says: r.dataset.view, is: q.top < b.bottom && q.bottom > b.top ? 'in' : 'out', holds: s.contentVisibility, contain: s.contain, gap: 'gap' in r.dataset }; }); });
  const right = async () => { const now = await all(); return now.every(r => r.says === r.is && r.holds === (r.is === 'in' ? 'visible' : 'auto')) && now.some(r => r.is === 'in' && r.gap) && now.some(r => r.is === 'out'); };
  await expect.poll(right).toBe(true);
  expect((await all()).find(r => r.is === 'in')!.contain, 'cut at its edge, as `auto` does it').toBe('content'); // the short word for layout, style and paint
  await w(page, "part.querySelector('[data-el=\"years\"]').scrollTop = 1500");
  await expect.poll(async () => await right() && (await all())[0].says).toBe('out');
});
test('a year that is not drawn yet is held as high as it is when it is drawn, a full one and a small one: the list is as long at its end as at its beginning', async ({ page }) => {
  await open(page, { data: `const DATA = { groups: [{ id: 'g', name: 'G', role: 1 }], items: Array.from({ length: 60 }, (_, y) => Array.from({ length: [1, 160, 5, 110, 2][y % 5] }, (_, i) => ({ id: y + '-' + i, date: String(2060 - y), name: 'T' + i, group: 'g' }))).flat() };`, high: 'height: 400px;' });
  const [held, drawn, long, after] = await page.evaluate(async () => {
    const box = (window as any).part.querySelector('[data-el="years"]'), rows = [...box.children] as HTMLElement[], high = () => rows.map(r => r.getBoundingClientRect().height), frames = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    await frames();
    const held = high(), long = box.scrollHeight;
    for (const r of rows) r.style.contentVisibility = 'visible';
    const drawn = high();
    for (const r of rows) r.style.contentVisibility = '';
    for (let top = 0; top < long; top += 300) { box.scrollTop = top; await frames(); }
    return [held, drawn, long, box.scrollHeight];
  });
  expect(new Set(drawn).size, 'years of more than one height').toBeGreaterThan(2);
  expect(held).toEqual(drawn);
  expect(after).toBe(long);
});
test('with motion: the year unfolds in 1.2 s, its days come in one after the other, 28 ms apart, and a year comes in when one scrolls to it', async ({ page }) => {
  await open(page, { still: false, high: 'height: 240px;' });
  const seen = (y: number) => page.locator(`[data-year="${y}"]`).evaluate(r => r.hasAttribute('data-seen'));
  await expect.poll(() => seen(2019)).toBe(true);
  expect(await seen(2015), 'below the edge').toBe(false);
  await year(page, 2019).click();
  const high = () => page.locator('[data-year="2019"] [data-fold]').evaluate((f: any) => f.offsetHeight), delays = await page.locator('[data-item]').evaluateAll(all => all.map(b => getComputedStyle(b).animationDelay));
  expect(delays).toEqual(['0s', '0.028s', '0.056s', '0.084s']);
  await page.waitForTimeout(150); const early = await high(); /* on the way: no longer */ await pause(page, 1400);
  expect(early).toBeLessThan(await high() * 0.8);
  await year(page, 2015).evaluate((b: any) => b.scrollIntoView());
  await expect.poll(() => seen(2015)).toBe(true);
});
test('less motion: nothing goes round and nothing unfolds', async ({ page }) => {
  await open(page);
  await year(page, 2019).click();
  expect(await w(page, 'document.getAnimations().length')).toBe(0);
  expect(await page.locator('[data-moon]').count(), 'the points are there').toBeGreaterThan(0);
});
test('the words are of the app, and the months of its language', async ({ page }) => {
  await open(page, { more: `, words: { lang: 'pt', things: { one: '{n} coisa', other: '{n} coisas' }, more: { one: 'e mais {n}', other: 'e mais {n}' }, about: 'cerca de {year}', some: 'algures em {year}' }, order: 'start'` });
  expect(await rows(page)).toEqual(['2015', '2018', '2019']);
  expect(await page.locator('[data-open]').last().getAttribute('aria-label')).toBe('2019, 4 coisas: Rose sown e mais 3');
  await year(page, 2019).click();
  expect(await page.locator('[data-month]').allTextContents()).toEqual(['algures em 2019', 'maio', 'novembro']);
  expect((await days(page))[1]).toBe('3 de maio de 2019, Rose sown, Home');
});
test('other data: what is open stays open when the year is still there; a wrong date is said', async ({ page }) => {
  await open(page);
  await w(page, "thread.select(part, 'a')");
  await w(page, "thread.fill(part, { ...DATA, items: DATA.items.filter(i => i.id !== 'b') })");
  expect(await days(page)).toHaveLength(3);
  await expect(page.locator('[data-item="a"]')).toHaveAttribute('aria-current', 'true');
  expect(await w(page, "(() => { try { thread.fill(part, { items: [{ id: 1, date: 'May', name: 'x' }] }); } catch (e) { return e.message; } })()")).toContain('May is no date');
});
test('the examples of the guide work when they are copied: the data stands in the markup', async ({ page }) => {
  for (const [file, count] of Object.entries({ 'thread.diary.html': 5, 'thread.bad-day.html': 1 })) {
    await page.unrouteAll();
    await page.route('http://example.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1); return path === 'page.html' ? r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><title>x</title>${read(`lib/instruments/${file}`)}</html>` }) : r.fulfill({ contentType: TYPES[path.split('.').pop()!], body: read(path) }); });
    await page.goto('http://example.test/page.html');
    await expect(page.locator('[data-open]'), file).toHaveCount(count);
  }
});
test.describe('in a box with a height, in a page that scrolls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });
  test('at the first and at the last year a swipe that goes on scrolls the page; between them it scrolls the years, and no swipe opens one', async ({ page }) => {
    const many = "const DATA = { groups: [{ id: 'g', name: 'Work' }], items: Array.from({ length: 20 }, (_, i) => ({ id: 'n' + i, date: String(1990 + i), name: 'Thing ' + i, group: 'g' })) };";
    await open(page, { data: many, high: 'height: 400px; margin: 500px 0 1500px;' });
    // nothing on the way from the years to the page keeps a swipe for itself
    expect(await page.evaluate(() => { const box = (window as any).part.querySelector('[data-el="years"]'), s = getComputedStyle(box), held = []; for (let el = box.querySelector('[data-open]'); el; el = el.parentElement) if (!['auto', 'manipulation'].includes(getComputedStyle(el).touchAction)) held.push(el.outerHTML.slice(0, 60)); return [s.overscrollBehaviorY, s.overflowY, held]; })).toEqual(['auto', 'auto', []]);
    test.skip(page.context().browser()!.browserType().name() !== 'chromium', 'WebKit has no door for a stroke');
    const cdp = await page.context().newCDPSession(page), send = (type: string, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: y === undefined ? [] : [{ x: 200, y }] });
    const at = () => page.evaluate(() => { const box = (window as any).part.querySelector('[data-el="years"]'); return { page: scrollY, years: box.scrollTop, last: box.scrollHeight - box.clientHeight }; });
    /** One swipe from a year of the thread, that begins with the page and the years at a place. */
    const swipe = async (years: number, by: number) => {
      await page.evaluate(y => { scrollTo(0, 350); (window as any).part.querySelector('[data-el="years"]').scrollTop = y; }, years);
      await pause(page, 250); // the rows that come into view get their heights
      if (years > 1e5) await w(page, `part.querySelector('[data-el="years"]').scrollTop = 1e6`);
      const from = await at(), y = by < 0 ? 480 : 280;
      await send('touchStart', y);
      for (let i = 1; i <= 8; i++) { await send('touchMove', y + by * i / 8); await pause(page, 16); }
      await pause(page, 120); await send('touchEnd'); await pause(page, 150);
      const to = await at();
      return { page: Math.sign(Math.round((to.page - from.page) / 20)), years: Math.sign(Math.round((to.years - from.years) / 20)) };
    };
    expect(await swipe(0, 150), 'the first year, back to the top of the page').toEqual({ page: -1, years: 0 });
    expect(await swipe(0, -150), 'the first year, on through the years').toEqual({ page: 0, years: 1 });
    expect(await swipe(600, 150), 'between').toEqual({ page: 0, years: -1 });
    expect(await swipe(1e6, -150), 'the last year, on down the page').toEqual({ page: 1, years: 0 });
    expect(await swipe(1e6, 150), 'the last year, back through the years').toEqual({ page: 0, years: -1 });
    expect(await told(page)).toEqual([]);
  });
});
test('data-controlled: a tap only says it', async ({ page }) => {
  await open(page, { attrs: 'data-controlled' });
  await year(page, 2019).click();
  expect(await told(page)).toHaveLength(1);
  await expect(year(page, 2019)).toHaveAttribute('aria-expanded', 'false');
});

// ---- all looks, on the page ----
const PAGE = new URL('../../docs/plans/i7/world.html', import.meta.url).href, host = (page: Page, look: string) => page.locator(`.host[data-look="${look}"][data-kind="thread"]`);
test.describe('all looks', () => {
  test('one layout to 3 px: line, discs and words at the same place in each look, closed and open; an open disc is another drawing, in grey too', async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(PAGE);
    const places = () => page.evaluate(() => [...document.querySelectorAll('.host[data-kind="thread"]')].map((h: any) => { const box = h.getBoundingClientRect(), part = h.shadowRoot.querySelector('[data-part]'), s = getComputedStyle(part), edge = Math.max(parseFloat(s.borderLeftWidth), parseFloat(s.borderTopWidth)); return { look: h.dataset.look, edge, at: [...part.querySelectorAll('[data-year]')].slice(0, 3).flatMap((r: any) => [r.querySelector('[data-disc]'), r.querySelector('[data-words]')].flatMap((e, i) => { const b = e.getBoundingClientRect(); return i ? [b.x - box.x] : [b.x - box.x, b.y - box.y, b.width]; })).map(Math.round) }; }));
    const same = (all: any[]) => { for (const p of all) expect(Math.max(...p.at.map((v: number, i: number) => Math.abs(v - all[0].at[i]))), p.look).toBeLessThanOrEqual(3 + 2 * p.edge); };
    const first = await places(); expect(first.map(p => p.look)).toEqual(LOOKS); same(first);
    for (const look of LOOKS) {
      const h = host(page, look), disc = h.locator('[data-disc]').nth(1), grey = async () => { const r = (await disc.boundingBox())!, shot = (await page.screenshot({ clip: { x: r.x, y: r.y, width: r.width, height: r.height }, scale: 'css' })).toString('base64'); return page.evaluate(async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; c.drawImage(i, 0, 0); const d = c.getImageData(0, 0, i.width, i.height).data; return Array.from({ length: d.length / 4 }, (_, j) => d[4 * j] * 0.3 + d[4 * j + 1] * 0.6 + d[4 * j + 2] * 0.1); }, shot); };
      await h.scrollIntoViewIfNeeded(); await pause(page, 80);
      const was = await grey(); await h.locator('[data-open]').nth(1).click(); await page.mouse.move(1, 1); await pause(page, 80); const now = await grey();
      expect.soft(was.filter((v, i) => Math.abs(v - now[i]) > 24).length / was.length, `${look}: open is seen`).toBeGreaterThan(0.08);
    }
    // what stands under the open year is as far down as the letters of the look are high: the two rows over it and the year itself are compared
    same((await places()).map(p => ({ ...p, at: p.at.slice(0, 8) })));
  });
  for (const mode of ['light', 'dark'] as const) test(`${mode}: each word has 4.5:1, one of 24 px 3:1, also in the chosen day; the mark of the focus is seen`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: mode });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(PAGE);
    await pause(page, 1000); // esc changes its colours in one step after 0.7 s
    for (const look of LOOKS) {
      const h = host(page, look);
      await h.scrollIntoViewIfNeeded(); await h.locator('[data-open]').nth(1).click(); await h.locator('[data-item]').nth(1).click(); await page.mouse.move(1, 1);
      await h.evaluate((el: any) => { el.shadowRoot.activeElement?.blur(); el.shadowRoot.querySelector('[data-el="years"]').scrollTop = 0; }); await pause(page, 100);
      const list = await h.evaluate((el: any) => { const r0 = el.getBoundingClientRect(); return [...el.shadowRoot.querySelectorAll('[data-el="title"], [data-el="turn"], [data-words] > *, [data-month], [data-day], [data-name]')].flatMap((e: any) => { const range = document.createRange(), s = getComputedStyle(e); range.selectNodeContents(e); const r = range.getBoundingClientRect(); return !e.textContent || r.bottom > r0.bottom - 4 || r.width < 2 ? [] : [{ name: e.textContent, size: parseFloat(s.fontSize), bold: +s.fontWeight >= 700, color: s.color, x: r.x - r0.x, y: r.y - r0.y, w: r.width, h: r.height }]; }); });
      expect(list.length, look).toBeGreaterThan(10);
      await h.evaluate((el: any) => { const s = new CSSStyleSheet(); s.replaceSync(':is([data-el="title"], [data-el="turn"], [data-words] > *, [data-month], [data-day], [data-name]) { color: transparent !important; transition: none !important }'); el.shadowRoot.adoptedStyleSheets = [s]; });
      const shot = (await h.screenshot({ scale: 'css' })).toString('base64');
      await h.evaluate((el: any) => { el.shadowRoot.adoptedStyleSheets = []; });
      const found = await page.evaluate(async ([shot, list]) => {
        const i = new Image(); i.src = `data:image/png;base64,${shot}`; await i.decode();
        const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0);
        const light = (...rgb: number[]) => rgb.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
        return list.map(({ name, size, bold, color, x, y, w, h }) => { const dot = new OffscreenCanvas(1, 1).getContext('2d')!; dot.fillStyle = color; dot.fillRect(0, 0, 1, 1); const k = dot.getImageData(0, 0, 1, 1).data, a = k[3] / 255, d = c.getImageData(Math.max(0, Math.floor(x)), Math.floor(y + 2), Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h - 4))).data, all: number[] = []; for (let j = 0; j < d.length; j += 4) { const back = light(d[j], d[j + 1], d[j + 2]), word = light(...[0, 1, 2].map(n => k[n] * a + d[j + n] * (1 - a))); all.push((Math.max(back, word) + 0.05) / (Math.min(back, word) + 0.05)); } return { name, need: size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5, contrast: all.sort((a, b) => a - b)[all.length >> 1] }; });
      }, [shot, list] as const);
      expect.soft(found.filter(f => f.contrast < f.need).map(f => `${look} ${f.name}: ${f.contrast.toFixed(2)}`)).toEqual([]);
      const button = h.locator('[data-open]').first(), r = (await button.boundingBox())!, clip = { x: r.x, y: r.y, width: r.width, height: r.height }, plain = (await page.screenshot({ clip, scale: 'css' })).toString('base64');
      await button.focus(); await page.keyboard.press('Shift'); await page.keyboard.press('Home'); await pause(page, 60);
      const area = await page.evaluate(async ([a, b]) => { const get = async (s: string) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }; const light = (d: Uint8ClampedArray, j: number) => [0, 1, 2].map(n => d[j + n] / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, k) => s + v * [0.2126, 0.7152, 0.0722][k], 0); const [p, q] = [await get(a), await get(b)]; let n = 0; for (let j = 0; j < p.length; j += 4) { const [x, y] = [light(p, j), light(q, j)]; if ((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 3) n++; } return n; }, [plain, (await page.screenshot({ clip, scale: 'css' })).toString('base64')]);
      expect.soft(area, `${look}: the focus`).toBeGreaterThanOrEqual(64);
    }
  });
});
