// The swap: two data spheres in one place (ui/lib/instruments/sphere-swap.js), on the bare markup, in the document and in a shadow root.
import { expect, test, type Page } from '@playwright/test';
import { clean, errorsOf, focused, middleOf, openBare, pause, read, run, tap, watchNames } from './lib-bare';
import { drawnAfter } from './drawn';

const BARE = read('lib/instruments/sphere-swap.html');
const WORLD = `const world = (key, n) => ({ points: Array.from({ length: n }, (_, i) => ({ id: key + i, name: key + ' ' + i, group: 'g' + i % 3, named: true })), links: Array.from({ length: n * 2 }, (_, i) => [key + i % n, key + (i * 5 + 3) % n, 1 + i % 4, ['feeds', 'shades'][i % 2]]) });`;
async function open(page: Page, { width = 360, height = 480, shadow = false, still = false, attrs = '', turn = 'data-turn="off"', many = 24 } = {}) {
  await openBare(page, { shadow, still, html: `<div class="box">${BARE.replace('data-part="sphere-swap"', `data-part="sphere-swap" ${attrs}`).replaceAll('data-part="sphere"', `data-part="sphere" ${turn}`)}</div>`, styles: ['sphere.css', 'sphere-swap.css'], css: `.box { width: ${width}px; height: ${height}px } [data-el="names"] > * { font: 13px/16px sans-serif } [data-el="to"] { font: 13px/20px sans-serif }`, script: `import * as swap from './lib/instruments/sphere-swap.js';
    import * as sphere from './lib/instruments/sphere.js';
    ${WORLD} const part = root.querySelector('[data-part="sphere-swap"]'), two = [...root.querySelectorAll('[data-part="sphere"]')], balls = [null, null]; Object.assign(window, { swap, sphere, world, part, two, balls, frames: [0, 0] });
    root.addEventListener('partchange', e => { told.push({ of: e.target.dataset.part, ...e.detail, point: undefined, same: inTask(), was: part.dataset.at ?? null }); });
    mount(root); two.forEach((ball, i) => { sphere.fill(ball, world(['Garden', 'Kitchen'][i], ${many})); sphere.wear(ball, { frame(p, b) { frames[i]++; balls[i] = b; } }); });
    /** Where both balls are drawn now, from the middle of the stage. */
    window.now = () => balls.map((b, i) => { const c = two[i].querySelector('canvas'), m = b.g.getTransform(), k = b.k; return { R: b.R * m.a / k, x: m.e / k - c.clientWidth / 2, y: m.f / k - c.clientHeight / 2, shown: +(two[i].style.getPropertyValue('--sphere-in') || 1), names: two[i].querySelectorAll('[data-el="names"] > *').length, inert: two[i].inert, over: two[i].hasAttribute('data-front') }; });
    /** In each frame until it stands: where both are. */
    window.log = ms => new Promise(done => { const all = [], from = performance.now(); const look = () => { const t = performance.now() - from; all.push({ t, two: now() }); if (t < ms) requestAnimationFrame(look); else done(all); }; requestAnimationFrame(look); });` });
  await expect.poll(() => run(page, "balls.every(Boolean) && part.hasAttribute('data-laid')"), 'both are drawn, in their places').toBe(true);
  await drawnAfter(page, 60);
}
type Ball = { R: number; x: number; y: number; shown: number; names: number; inert: boolean; over: boolean };
const now = (page: Page) => run(page, 'now()') as Promise<Ball[]>;
const button = (page: Page) => page.locator('[data-el="swap"]');
const R = Math.min(360 * 0.4, 410 * 0.43, 330);
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = errorsOf(page); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('one is large, the other one is a small ball in a corner, a picture on a button that says where it goes; a tap changes them in 1.8 s', async ({ page }) => {
    await open(page, { shadow });
    let [a, b] = await now(page);
    expect([a.R, b.R].map(Math.round)).toEqual([Math.round(R), 26]);
    expect([a.x, a.y, a.inert, b.inert]).toEqual([0, 0, false, true]);
    expect(b.x).toBeGreaterThan(100); expect(b.y).toBeGreaterThan(100);
    await expect(page.getByRole('button', { name: 'Go to Kitchen' })).toHaveCount(1);
    const at = await middleOf(page, '[data-el="swap"]');
    const log = page.evaluate(() => (window as any).log(3400)) as Promise<{ t: number; two: Ball[] }[]>;
    await pause(page, 60); await tap(page, at);
    const all = await log, start = all.findIndex(l => l.two[0].R < R - 0.05), end = all.findIndex(l => Math.abs(l.two[1].R - R) < 0.05);
    const told = await run(page, 'told');
    expect(told).toEqual([{ of: 'sphere-swap', phase: 'swap', to: 'kitchen', by: 'hand', same: true, was: null }]);
    expect(end, 'it comes to its end').toBeGreaterThan(0);
    // the first pixels of the curve are slow: they are not seen as a start
    expect(all[end].t - all[start].t).toBeGreaterThan(1350); expect(all[end].t - all[start].t).toBeLessThan(2000);
    [a, b] = await now(page);
    expect([a.R, b.R].map(Math.round)).toEqual([26, Math.round(R)]);
    expect([Math.round(b.x), Math.round(b.y), a.inert, b.inert]).toEqual([0, 0, true, false]);
    await expect(page.getByRole('button', { name: 'Go to Garden' })).toHaveCount(1);
    expect(await run(page, `part.dataset.at + ' ' + part.querySelector('[data-el="said"]').textContent`)).toBe('kitchen Kitchen');
  });
  test('keys: Tab goes from the ball to its groups and the button, never into the small ball; Enter swaps, and the focus stays on the button', async ({ page }) => {
    await open(page, { shadow, still: true });
    await page.locator('#before').focus();
    const stops: (string | null)[] = [];
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); stops.push(await focused(page)); }
    expect(stops).toEqual(['list', 'swap', 'after']);
    await button(page).focus(); await page.keyboard.press('Enter');
    expect((await run(page, 'told'))[0]).toMatchObject({ phase: 'swap', to: 'kitchen', by: 'key' });
    expect(await focused(page)).toBe('swap');
    await expect.poll(async () => Math.round((await now(page))[1].R)).toBe(Math.round(R));
  });
});

test('sizes and places go by one curve; the names of the one that goes are gone early, those of the one that comes are there from 60 % of the way', async ({ page }) => {
  await open(page);
  await pause(page, 3400);
  expect((await now(page))[0].names).toBeGreaterThan(2);
  const log = page.evaluate(() => (window as any).log(2200)) as Promise<{ t: number; two: Ball[] }[]>;
  await run(page, "swap.to(part, 'kitchen')");
  const all = await log;
  // how much is shown is written one frame before the ball is drawn there: it fits the ball of this frame or of the next one
  const fits = (i: number, of: 0 | 1, want: (R: number) => number) => Math.min(...all.slice(i, i + 2).map(l => Math.abs(all[i].two[of].shown - want(l.two[of].R))));
  for (const [i, { two: [a, b] }] of all.entries()) {
    const way = (R - a.R) / (R - 26), back = (b.R - 26) / (R - 26);
    expect(Math.abs(way - back), 'one curve for both').toBeLessThan(0.03);
    expect(fits(i, 0, r => Math.max(0, 1 - (R - r) / (R - 26) / 0.4))).toBeLessThan(0.08);
    expect(fits(i, 1, r => Math.max(0, ((r - 26) / (R - 26) - 0.6) / 0.4))).toBeLessThan(0.08);
    if (back < 0.55) expect(b.names).toBe(0);
    if (way > 0.45) expect(a.names).toBe(0);
    if (way > 0.03 && back < 0.97) expect([a.inert, b.inert], 'nothing in them is touched on the way').toEqual([true, true]);
  }
  expect(all.filter(l => l.two[0].R < R - 5 && l.two[0].R > 31).length, 'one sees it go').toBeGreaterThan(12);
  expect((await now(page))[1].names).toBeGreaterThan(2);
});
for (const [width, height, r] of [[360, 480, 26], [360, 700, 26], [768, 520, 46], [1200, 600, 46]]) test(`${width} by ${height} px: the small ball has ${r} px, its target 44 px or more; on the whole way both are in the stage, and beside each other in the middle`, async ({ page }) => {
  await page.setViewportSize({ width: Math.max(width, 400), height: 800 });
  await open(page, { width, height });
  const [first, second] = await now(page), target = (await button(page).boundingBox())!, word = (await page.locator('[data-el="to"]').boundingBox())!;
  expect(Math.round(second.R)).toBe(r);
  expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(Math.max(44, 2 * r));
  const mid = await middleOf(page, '[data-el="stage"]');
  expect(Math.hypot(target.x + target.width / 2 - mid.x - second.x, target.y + target.height / 2 - mid.y - second.y), 'the target is over the ball').toBeLessThan(1);
  const box = (await page.locator('.box').boundingBox())!;
  expect(word.x + word.width, 'its name is in the part').toBeLessThanOrEqual(box.x + box.width); expect(word.y + word.height).toBeLessThanOrEqual(box.y + box.height);
  const all = await page.evaluate(() => { const w = window as any, log = w.log(2100); w.swap.to(w.part, 'kitchen'); return log; }) as { two: Ball[] }[], stage = (await page.locator('[data-el="stage"]').first().boundingBox())!;
  for (const { two } of all) for (const b of two) { expect(Math.abs(b.x) + b.R).toBeLessThanOrEqual(stage.width / 2 + 1); expect(Math.abs(b.y) + b.R).toBeLessThanOrEqual(stage.height / 2 + 1); }
  // the one that is in front changes only where they do not touch
  const change = all.findIndex((l, i) => i > 0 && l.two[0].over !== all[i - 1].two[0].over);
  expect(change).toBeGreaterThan(0);
  // of the two pictures beside the change the one that is nearer to the middle of the way: with few frames in a second the other one can be far from it
  const [{ two: [a, b] }] = [all[change - 1], all[change]].sort((l, m) => Math.abs(l.two[0].R - l.two[1].R) - Math.abs(m.two[0].R - m.two[1].R)); expect(Math.hypot(a.x - b.x, a.y - b.y), 'they stand beside each other').toBeGreaterThan((a.R + b.R) * 0.9);
  expect(Math.round(first.R)).toBeGreaterThan(2 * r);
});
test('turned back at any moment, many times: no ball jumps, and the end is the right one', async ({ page }) => {
  await open(page);
  const log = page.evaluate(() => (window as any).log(6500)) as Promise<{ t: number; two: Ball[] }[]>;
  for (const wait of [40, 300, 700, 90, 1000, 450, 650, 1200]) { await pause(page, wait); await button(page).evaluate((b: HTMLElement) => b.click()); }
  const all = await log;
  // the steepest place of the curve: 3 times the way in 1.8 s
  let most = 0;
  for (let i = 1; i < all.length; i++) for (const k of [0, 1]) {
    const dt = Math.max(16.7, all[i].t - all[i - 1].t) + 17, a = all[i - 1].two[k], b = all[i].two[k];
    most = Math.max(most, Math.abs(b.R - a.R) / (3 * (R - 26) * dt / 1800));
    expect(Math.abs(b.R - a.R), `a jump of the size at ${all[i].t}`).toBeLessThan(3 * (R - 26) * dt / 1800 * 1.3 + 1);
    expect(Math.hypot(b.x - a.x, b.y - a.y), `a jump of the place at ${all[i].t}`).toBeLessThan(520 * 3 * dt / 1800 + 2);
  }
  expect(most, 'it did go').toBeGreaterThan(0.3);
  const told = await run(page, 'told');
  expect(told.map((t: any) => t.to)).toEqual(Array.from({ length: 8 }, (_, i) => i % 2 ? 'garden' : 'kitchen'));
  await expect.poll(async () => (await now(page)).map(b => Math.round(b.R)), { timeout: 4000 }).toEqual([Math.round(R), 26]);
});
test('each keeps its turn, its nearness and its choice, also as a small ball', async ({ page }) => {
  await open(page, { still: true });
  await run(page, "sphere.select(two[0], 'Garden3'); sphere.select(two[1], 'Kitchen7')");
  await run(page, `(() => { const list = two[0].querySelector('[data-el="list"]'); list.focus(); for (const key of ['+', '+']) list.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); })()`);
  await pause(page, 200);
  const turns = () => run(page, 'balls.map(b => [...b.m].map(v => +v.toFixed(4)).join())'), before = await turns();
  expect((await now(page))[0].R).toBeGreaterThan(R * 1.4);
  const near = (await now(page))[0].R;
  await run(page, "swap.to(part, 'kitchen')"); await pause(page, 200);
  expect((await now(page)).map(b => Math.round(b.R)), 'a ball that was brought near is as small as any').toEqual([26, expect.any(Number)]);
  expect(await run(page, 'two.map(t => t.dataset.chosen)')).toEqual(['Garden3', 'Kitchen7']);
  await run(page, "swap.to(part, 'garden')"); await pause(page, 200);
  expect(await turns()).toEqual(before);
  expect((await now(page))[0].R).toBeCloseTo(near, 0);
  expect(await run(page, 'two.map(t => sphere.chosen(t))')).toEqual(['Garden3', 'Kitchen7']);
});
test('less motion: at once, and then nothing moves', async ({ page }) => {
  await open(page, { still: true });
  await button(page).click();
  await expect.poll(async () => (await now(page)).map(b => Math.round(b.R)), { timeout: 300 }).toEqual([26, Math.round(R)]);
  await pause(page, 200);
  const before = await run(page, 'frames.join()'); await pause(page, 300);
  expect(await run(page, 'frames.join()')).toBe(before);
});
test('the app can refuse it, or do it itself with no event; a name that is not there is an error', async ({ page }) => {
  await open(page, { still: true });
  await run(page, "root.addEventListener('partchange', e => e.preventDefault(), { once: true })");
  await button(page).click();
  expect([await run(page, 'swap.large(part)'), (await run(page, 'told')).length]).toEqual(['garden', 1]);
  await run(page, "swap.to(part, 'kitchen')");
  expect([await run(page, 'swap.large(part)'), (await run(page, 'told')).length]).toEqual(['kitchen', 1]);
  expect(await run(page, "(() => { try { swap.to(part, 'cellar'); } catch (e) { return e.message; } })()")).toBe('sphere-swap: no sphere cellar');
  await page.unrouteAll(); await open(page, { still: true, attrs: 'data-controlled data-at="kitchen"' });
  expect(await run(page, 'swap.large(part)'), 'data-at says which one is large at the start').toBe('kitchen');
  await button(page).click();
  expect(await run(page, 'swap.large(part)'), 'data-controlled: the app does it').toBe('kitchen');
  expect((await run(page, 'told')).map((t: any) => t.to)).toEqual(['garden']);
});
test('the focus does not stay in the ball that gets small: the button has it', async ({ page }) => {
  await open(page, { still: true });
  await run(page, `two[0].querySelector('[data-el="list"]').focus()`);
  await run(page, "swap.to(part, 'kitchen')");
  expect(await focused(page)).toBe('swap');
  expect(await run(page, 'scrollY')).toBe(0);
});
test('a small ball that turns by itself is drawn some times in a second, and not in each frame; what is out of view is not drawn', async ({ page }) => {
  await open(page, { turn: '' });
  await pause(page, 3600);
  const before = await run(page, '[...frames]'); await pause(page, 1500);
  const [a, b] = (await run(page, '[...frames]')).map((n: number, i: number) => n - before[i]);
  expect(b).toBeGreaterThan(5); expect(b).toBeLessThan(24); expect(a).toBeGreaterThan(b);
  await run(page, 'scrollTo(0, 1500)'); await pause(page, 200);
  const away = await run(page, 'frames.join()'); await pause(page, 400);
  expect(await run(page, 'frames.join()')).toBe(away);
});
for (const width of [360, 768, 1440]) test(`no name of the large ball goes under the small one or its name, at ${width} px, before and after the way`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await open(page, { width, height: 560, turn: '', many: 60 });
  await run(page, `window.keep = () => part.hasAttribute('data-moving') ? [] : [part.querySelector('[data-el="swap"]').getBoundingClientRect(), part.querySelector('[data-el="to"]').getBoundingClientRect()]`);
  await run(page, 'window.first = two[0]'); await watchNames(page, 'first');
  await pause(page, 4000);
  await run(page, "sphere.select(two[0], 'Garden11')"); await pause(page, 1400);
  await clean(page);
  await run(page, 'window.second = two[1]'); await run(page, "swap.to(part, 'kitchen')"); await pause(page, 1900); await watchNames(page, 'second'); await pause(page, 1500);
  await clean(page, 0);
});
test('no name of the large ball goes under the small one, whichever point is at the front', async ({ page }) => {
  await open(page, { still: true, many: 40 });
  const over = await page.evaluate(async () => {
    const { sphere, two, part } = window as any, bad: string[] = []; let names = 0;
    for (let i = 0; i < 40; i++) {
      sphere.focus(two[0], 'Garden' + i); await new Promise(d => requestAnimationFrame(() => requestAnimationFrame(d)));
      const s = part.querySelector('[data-el="swap"]').getBoundingClientRect();
      for (const n of two[0].querySelectorAll('[data-el="names"] > *')) { const r = n.getBoundingClientRect(); names++; if (r.right > s.left && r.bottom > s.top) bad.push(n.textContent); }
    }
    return { bad, names };
  });
  expect(over.names).toBeGreaterThan(150); expect(over.bad).toEqual([]);
});
test('another size of the part: both balls are where they belong, at once', async ({ page }) => {
  await open(page, { still: true });
  await run(page, `(() => { const box = root.querySelector('.box'); box.style.width = '700px'; box.style.height = '400px'; })()`);
  await expect.poll(async () => (await now(page)).map(b => Math.round(b.R))).toEqual([Math.round(330 * 0.43), 46]);
  const target = await middleOf(page, '[data-el="swap"]'), stage = await middleOf(page, '[data-el="stage"]'), b = (await now(page))[1];
  expect(Math.hypot(target.x - stage.x - b.x, target.y - stage.y - b.y)).toBeLessThan(1);
});

// ---- what the review of step I8 broke ----
test('taken out of the page in the middle of the way, and put back: the way goes on to its end; also when to() is called while it is out', async ({ page }) => {
  await open(page);
  const out = (ms: number, more = '') => page.evaluate(`(async () => { const box = part.parentElement; part.remove(); ${more} await new Promise(r => setTimeout(r, ${ms})); box.append(part); })()`);
  await run(page, "swap.to(part, 'kitchen')"); await pause(page, 850); await out(100); await pause(page, 1900);
  // a late frame makes the way longer: the ball goes on by what was drawn
  await expect.poll(async () => (await now(page)).map(b => [Math.round(b.R), b.inert])).toEqual([[26, true], [Math.round(R), false]]);
  await out(60, "swap.to(part, 'garden');"); await pause(page, 2200);
  await expect.poll(async () => (await now(page)).map(b => [Math.round(b.R), b.inert])).toEqual([[Math.round(R), false], [26, true]]);
  await expect.poll(() => run(page, "part.hasAttribute('data-moving')")).toBe(false);
});
test('another size in the middle of the way: it goes on to the new places', async ({ page }) => {
  await open(page);
  await run(page, "swap.to(part, 'kitchen')"); await pause(page, 700);
  await run(page, "Object.assign(root.querySelector('.box').style, { width: '700px', height: '400px' })"); await pause(page, 1700);
  await expect.poll(async () => (await now(page)).map(b => Math.round(b.R))).toEqual([46, Math.round(330 * 0.43)]);
});
test('the small ball stays in front of the large one when the large one gets new data, or has the mouse on a point', async ({ page }) => {
  await open(page, { attrs: 'data-at="kitchen"', turn: 'data-turn="off" data-arcs' });
  await run(page, "sphere.fill(two[0], world('Garden', 30))");
  const layers = () => run(page, "two.map(b => +getComputedStyle(b).zIndex)");
  expect(await layers()).toEqual([1, 0]);
  const stage = await middleOf(page, '[data-value="kitchen"] [data-el="stage"]'), spot = await run(page, '(() => { const b = balls[1]; let i = 0; for (let j = 0; j < b.n; j++) if (b.z[j] > b.z[i]) i = j; return [b.x[i], b.y[i]]; })()');
  await page.mouse.move(stage.x + spot[0], stage.y + spot[1]); await expect.poll(() => run(page, "two[1].hasAttribute('data-over')")).toBe(true);
  expect(await layers()).toEqual([1, 0]);
});
test('the first change is said when the markup has the name of the other one; a button that is off does nothing; large() before mount() is no fault', async ({ page }) => {
  await open(page, { attrs: 'data-at="kitchen"', still: true });
  const said = page.locator('[data-el="said"]');
  await expect(said).toHaveText('Kitchen'); await button(page).click(); await expect(said).toHaveText('Garden');
  await button(page).evaluate(b => b.setAttribute('aria-disabled', 'true')); await button(page).click({ force: true });
  expect(await run(page, 'swap.large(part)')).toBe('garden');
  await openBare(page, { html: `<div class="box">${BARE}</div>`, styles: ['sphere.css', 'sphere-swap.css'], css: '.box { width: 360px; height: 480px }', script: `import * as swap from './lib/instruments/sphere-swap.js';
    import * as sphere from './lib/instruments/sphere.js';
    ${WORLD} const part = root.querySelector('[data-part="sphere-swap"]'), two = [...root.querySelectorAll('[data-part="sphere"]')]; window.balls = [];
    two.forEach((ball, i) => { sphere.fill(ball, world(['Garden', 'Kitchen'][i], 9)); sphere.wear(ball, { frame(p, b) { balls[i] = b; } }); });
    swap.large(part); setTimeout(() => mount(root), 150);` });
  await expect.poll(() => run(page, 'balls.map(b => { const m = b.g.getTransform(); return Math.round(b.R * m.a / b.k); })')).toEqual([Math.round(R), 26]);
});
// ---- the cost of a change of look ----
test('a change of look: the large ball is drawn in the next frame, the small one in the one after it, and neither asks the browser for its size in its frame', async ({ page }) => {
  await open(page);
  const seen = await page.evaluate(async () => {
    const { sphere, two } = window as any, out: string[] = [], next = () => new Promise(d => requestAnimationFrame(d)), stages = two.map((b: any) => b.querySelector('[data-el="stage"]'));
    for (const [i, stage] of stages.entries()) Object.defineProperty(stage, 'clientWidth', { configurable: true, get() { out.push(`asked ${i}`); return Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth')!.get!.call(this); } });
    two.forEach((b: any, i: number) => sphere.wear(b, { frame() { out.push(`drawn ${i}`); } }));
    for (let k = 1; k < 4; k++) { await next(); await 0; out.push(`frame ${k}`); }
    return out;
  });
  expect(seen.filter(s => s.startsWith('asked'))).toEqual([]);
  expect(seen.indexOf('drawn 0'), 'the large one first').toBeLessThan(seen.indexOf('frame 1')); expect(seen.indexOf('drawn 1'), 'then the small one').toBeGreaterThan(seen.indexOf('frame 1')); expect(seen.indexOf('drawn 1')).toBeLessThan(seen.indexOf('frame 2'));
});
