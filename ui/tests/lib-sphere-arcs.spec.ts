// What step I8 adds to the data sphere: links with a word as arcs over the ball, the state of a point as its form, sizes by a log scale, a point under the mouse, and a place that another part gives the ball.
import { expect, test, type Page } from '@playwright/test';
import { clean, errorsOf, focused, openBare, pause, read, run, tap, watchNames } from './lib-bare';

const BARE = read('lib/instruments/sphere.html');
/** "a" has two arcs, the stronger one to c, and a link with no word; between c and d is one that is quiet when a is chosen. The four states, and amounts from 10 to 10,000. */
const DATA = `const DATA = { points: [['a', 'Ash', 'one', 'full', 10], ['b', 'Birch', 'one', 'ring', 100], ['c', 'Clover', 'two', 'dashed', 1000], ['d', 'Daisy', 'two', 'hole', 10000], ['e', 'Elder', 'one', 'other', 0]].map(([id, name, group, state, size]) => ({ id, name, group, state, size, named: true })), links: [['a', 'c', 9, 'feeds'], ['a', 'b', 4, 'shades'], ['a', 'd', 6], ['c', 'd', 2, 'helps'], ['b', 'e', 1, 'guards']], groups: [{ id: 'one', name: 'Trees' }, { id: 'two', name: 'Flowers' }] };`;
/** Sixty points and two hundred arcs. */
const MANY = `const DATA = { points: Array.from({ length: 60 }, (_, i) => ({ id: i, name: 'Plant ' + i, group: 'g' + i % 5, named: true, size: 1 + i * i, state: ['full', 'ring', 'dashed', 'hole'][i % 4] })), links: Array.from({ length: 200 }, (_, i) => [i % 60, (i * 7 + 11 + (i / 60 | 0)) % 60, 1 + i % 9, ['feeds', 'shades', 'helps', 'keeps the frost off'][i % 4]]), groups: [] };`;
async function open(page: Page, { data = DATA, attrs = 'data-arcs', width = 360, height = 480, shadow = false, still = false, more = '' } = {}) {
  await openBare(page, { shadow, still, html: `<div class="box">${BARE.replace('data-part="sphere"', `data-part="sphere" ${attrs}`)}</div>`, styles: ['sphere.css'], css: `.box { width: ${width}px; height: ${height}px } [data-el="names"] > * { font: 13px/16px sans-serif } [data-el="names"] > [data-chosen] { font: 700 19px/25px sans-serif } [data-el="names"] > [data-word] { padding: 0 4px; font: 12px/16px sans-serif }`, script: `import * as sphere from './lib/instruments/sphere.js';
    ${data} const part = root.querySelector('[data-part]'); Object.assign(window, { sphere, part, DATA, frames: 0 });
    root.addEventListener('partchange', e => { const { point, ...rest } = e.detail; told.push({ ...rest, same: inTask() }); });
    mount(root); sphere.fill(part, { ...DATA${more} }); sphere.wear(part, { frame(p, b) { frames++; window.ball = b; } });` });
  await page.waitForFunction(() => (window as any).ball);
}
const at = (page: Page, id: string | number) => page.evaluate(id => { const { part, ball, DATA } = window as any, i = DATA.points.findIndex((p: any) => p.id === id), r = part.querySelector('[data-el="stage"]').getBoundingClientRect(); return { x: r.x + r.width / 2 + ball.x[i], y: r.y + r.height / 2 + ball.y[i], z: ball.z[i] }; }, id);
const front = async (page: Page, id: string | number) => { await page.evaluate(id => (window as any).sphere.focus((window as any).part, id), id); await expect.poll(async () => (await at(page, id)).z, { timeout: 6000 }).toBeGreaterThan(0.99); };
const strong = (page: Page) => run(page, 'ball.links.map(l => `${DATA.points[l.of].id}-${DATA.points[l.i].id}${l.line ? " " + l.word : ""}`)');
/** How many quiet arcs there are: each begins one or more pieces in front and behind; the places of their ends say which they are. */
const quiet = (page: Page) => run(page, `(() => { const seen = new Set(); for (const id of DATA.links.keys()) { const [a, b] = DATA.links[id].map(x => DATA.points.findIndex(p => p.id === x)); let hit = false; for (const front of [true, false]) ball.quiet({ moveTo(x, y) { for (const i of [a, b]) this.near ||= Math.hypot(x - ball.x[i], y - ball.y[i]) < 0.6 && (this.ends ??= new Set()).add(i) && false; }, lineTo(x, y) { for (const i of [a, b]) if (Math.hypot(x - ball.x[i], y - ball.y[i]) < 0.6) (this.ends ??= new Set()).add(i); }, get done() { return this.ends?.size; } }, front); } let pieces = 0; for (const front of [true, false]) ball.quiet({ moveTo() {}, lineTo() { pieces++; } }, front); return pieces; })()`);
const plates = (page: Page) => page.evaluate(() => [...(window as any).part.querySelectorAll('[data-word]')].map((n: any) => n.textContent));
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = errorsOf(page); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('at rest all links with a word are quiet; a chosen point makes its own strong, with their words; a link with no word is a bow as before', async ({ page }) => {
    await open(page, { shadow, still: true });
    expect(await strong(page)).toEqual([]);
    expect(await plates(page)).toEqual([]);
    const all = await quiet(page);
    // four arcs of 16 pieces; one that goes over the edge is cut in two there, and has two pieces for that one
    expect(all).toBeGreaterThanOrEqual(64); expect(all).toBeLessThanOrEqual(72);
    expect(await run(page, 'ball.hush')).toBe(1);
    await front(page, 'a');
    const p = await at(page, 'a'); await page.mouse.click(p.x, p.y);
    await expect.poll(() => strong(page)).toEqual(['a-c feeds', 'a-d', 'a-b shades']);
    expect(await run(page, 'told')).toEqual([{ phase: 'choose', id: 'a', by: 'hand', same: true }]);
    const left = await quiet(page);
    expect(left, 'two are left quiet').toBeGreaterThanOrEqual(32); expect(left).toBeLessThanOrEqual(36);
    expect(await run(page, 'ball.hush'), 'and they step back').toBeLessThan(0.5);
  });
  test('the mouse over a point makes its arcs strong, with no event; away from it they are quiet again', async ({ page }) => {
    await open(page, { shadow, still: true });
    await front(page, 'a');
    const p = await at(page, 'a'); await page.mouse.move(p.x + 6, p.y);
    await expect.poll(() => strong(page)).toEqual(['a-c feeds', 'a-b shades']);
    expect(await run(page, "part.hasAttribute('data-over')")).toBe(true);
    await page.mouse.move(p.x, 700);
    await expect.poll(() => strong(page)).toEqual([]);
    expect(await run(page, "part.hasAttribute('data-over')")).toBe(false);
    expect(await run(page, 'told')).toEqual([]);
    // the mouse on the chosen point: its arcs are there one time
    await run(page, "sphere.select(part, 'a')"); await front(page, 'a'); const q = await at(page, 'a'); await page.mouse.move(q.x + 6, q.y);
    await expect.poll(() => run(page, "part.hasAttribute('data-over')")).toBe(true); await pause(page, 60);
    expect(await strong(page)).toEqual(['a-c feeds', 'a-d', 'a-b shades']);
    await page.mouse.move(q.x, 700); await run(page, 'sphere.select(part, null)');
    // the arrows point too
    await run(page, `part.querySelector('[data-el="list"]').focus()`); await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown');
    await expect.poll(async () => (await strong(page)).length).toBeGreaterThan(0);
  });
});

test('an arc lies on the great circle between its ends, in 16 pieces, and is highest in its middle: 1 + 0.14 * min(1, angle)', async ({ page }) => {
  await open(page, { still: true });
  await run(page, "sphere.select(part, 'a')");
  await expect.poll(() => strong(page)).toHaveLength(3);
  const seen = await page.evaluate(() => { const { ball, DATA } = window as any; return ball.links.filter((l: any) => l.line).map((l: any) => { const p = [...Array(17).keys()].map(k => [...l.line.subarray(3 * k, 3 * k + 3)] as number[]), long = (v: number[]) => Math.hypot(...v), a = [...ball.placeOf(l.of)], b = [...ball.placeOf(l.i)], dot = (u: number[], v: number[]) => u.reduce((n, x, k) => n + x * v[k], 0), cross = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], angle = Math.acos(dot(a, b)); return { count: l.line.length, start: long(p[0].map((v, k) => v - a[k])), end: long(p[16].map((v, k) => v - b[k])), top: long(p[8]) - (1 + 0.14 * Math.min(1, angle)), quarter: long(p[4]) - (1 + 0.14 * Math.SQRT1_2 * Math.min(1, angle)), flat: Math.max(...p.map(v => Math.abs(dot(v, cross)) / long(cross))), even: Math.max(...p.slice(1).map((v, k) => Math.abs(Math.acos(Math.min(1, dot(v, p[k]) / long(v) / long(p[k]))) - angle / 16))) }; }); });
  expect(seen).toHaveLength(2);
  for (const s of seen) { expect(s.count).toBe(51); for (const k of ['start', 'end', 'top', 'quarter', 'flat', 'even'] as const) expect(Math.abs(s[k]), k).toBeLessThan(0.002); }
});
test('an arc grows out of the chosen point in 1.1 s, all of them at the same time; its word comes when it is past its middle', async ({ page }) => {
  await open(page, { attrs: 'data-arcs data-turn="off"' });
  await run(page, "sphere.focus(part, 'a')"); await pause(page, 3500); // it is at the front already: a word that came too early would have its place
  await run(page, `(() => { window.log = []; const from = performance.now(); sphere.select(part, 'a'); const look = () => { log.push({ t: performance.now() - from, grown: ball.links.filter(l => l.line).map(l => l.grown), words: part.querySelectorAll('[data-word]').length }); if (log.at(-1).t < 1700) requestAnimationFrame(look); }; requestAnimationFrame(look); })()`);
  await pause(page, 1900);
  const log = await run(page, 'log') as { t: number; grown: number[]; words: number }[], done = log.find(l => l.grown.length === 2 && l.grown.every(g => g === 1))!;
  expect(done, 'they have grown out').toBeTruthy(); expect(done.t).toBeGreaterThan(950); expect(done.t).toBeLessThan(1350);
  for (const { grown } of log) if (grown.length === 2) expect(grown[0]).toBe(grown[1]);
  expect(log.every((l, i) => !i || (l.grown[0] ?? 0) >= (log[i - 1].grown[0] ?? 0)), 'it never goes back').toBe(true);
  expect(log.some(l => l.grown[0] > 0 && l.grown[0] < 0.4)).toBe(true);
  expect(log.filter(l => (l.grown[0] ?? 0) < 0.5).every(l => l.words === 0), 'no word before the middle').toBe(true);
  // the drawn piece ends where the arc has come to
  expect(await run(page, `(() => { const l = { ...ball.links.find(l => l.line), grown: 0.5 }; let far = 0, n = 0; for (const front of [true, false]) ball.bow({ moveTo() {}, lineTo() { n++; } }, l, front); return n; })()`)).toBeLessThanOrEqual(10);
});
test('with less motion an arc and its word are there at once, and then no frame is drawn', async ({ page }) => {
  await open(page, { still: true, width: 640, height: 560 }); // a word that has no room is left out, and how wide it is belongs to the machine: a large ball, seen from the side of the point
  await front(page, 'a');
  await run(page, "sphere.select(part, 'a')");
  await expect.poll(() => run(page, 'ball.links.map(l => l.grown)')).toEqual([1, 1, 1]);
  await expect.poll(async () => (await plates(page)).length, { timeout: 1000 }).toBeGreaterThan(0);
  await pause(page, 200);
  const before = await run(page, 'frames'); await pause(page, 300);
  expect(await run(page, 'frames')).toBe(before);
});
test('with no data-arcs nothing of it is there: no arc, no word, and the mouse points at nothing', async ({ page }) => {
  await open(page, { still: true, attrs: '' });
  expect(await quiet(page)).toBe(0);
  await front(page, 'a');
  const p = await at(page, 'a'); await page.mouse.move(p.x, p.y); await pause(page, 100);
  expect(await strong(page)).toEqual([]);
  await page.mouse.click(p.x, p.y);
  await expect.poll(() => strong(page)).toEqual(['a-c', 'a-d', 'a-b']);
  expect(await plates(page)).toEqual([]);
});
test('an arc that goes over the edge has the name of its far end there; no strong arc goes to nowhere', async ({ page }) => {
  await open(page, { still: true, data: MANY });
  let behind = 0;
  for (const id of [3, 17, 30, 44]) {
    await run(page, `sphere.select(part, ${id})`); await pause(page, 120);
    const seen = await page.evaluate(() => { const { part, ball, DATA } = window as any, s = part.querySelector('[data-el="stage"]').getBoundingClientRect(), far = ball.links.filter((l: any) => l.line && ball.z[l.i] < 0), names = [...part.querySelectorAll('[data-el="names"] > [data-id]')].map((n: any) => ({ i: +n.dataset.id, r: n.getBoundingClientRect() })); return { count: far.length, named: names.filter(n => far.some((l: any) => l.i === n.i)).map(n => Math.hypot(n.r.x + n.r.width / 2 - s.x - s.width / 2, n.r.y + n.r.height / 2 - s.y - s.height / 2) / ball.R), all: DATA.points.length }; });
    behind += +(seen.count > 0);
    if (seen.count) expect(seen.named.length, `${id}: at least one of ${seen.count} has room`).toBeGreaterThan(0);
    for (const at of seen.named) expect(at, 'at the edge, where the arc goes away').toBeGreaterThan(0.6);
  }
  expect(behind).toBeGreaterThan(1);
});
test('a group that is away takes its arcs with it', async ({ page }) => {
  await open(page, { still: true });
  await run(page, "sphere.groups(part, ['one'])");
  await expect.poll(() => quiet(page), 'a-b and b-e are left').toBeLessThanOrEqual(36);
  await run(page, "sphere.select(part, 'a')");
  await expect.poll(() => strong(page)).toEqual(['a-b shades']);
});

for (const width of [360, 768, 1440]) test(`60 points and 200 arcs at ${width} px: names and words never lie over each other and stay in the stage, while it flies, turns and a mouse goes over it`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await open(page, { width, height: 600, data: MANY });
  await watchNames(page);
  await pause(page, 3500);
  for (const id of [7, 24, 51]) { await page.evaluate(id => (window as any).sphere.select((window as any).part, id), id); await pause(page, 1500); }
  await run(page, 'sphere.select(part, null)');
  const r = (await page.locator('[data-el="grip"]').boundingBox())!;
  await page.mouse.move(r.x + r.width * 0.2, r.y + r.height / 2); await page.mouse.move(r.x + r.width * 0.8, r.y + r.height * 0.6, { steps: 24 }); await pause(page, 1200);
  await clean(page, 2);
});

test('a state is a form, not a colour: the whole, a ring, a dashed ring, the whole with a hole, for each sign of a group', async ({ page }) => {
  await open(page, { still: true });
  expect(await run(page, '[...ball.state]'), 'a word that it does not know is the whole').toEqual([0, 1, 2, 3, 0]);
  const seen = await page.evaluate(() => { const { ball } = window as any; return [0, 1, 2, 3, 4, 5].map(kind => [0, 1, 2, 3].map(state => {
    const g = new OffscreenCanvas(100, 100).getContext('2d', { willReadFrequently: true })!; g.beginPath(); ball.form(g, 0, 50, 50, 30, kind, state); g.fill();
    const d = g.getImageData(0, 0, 100, 100).data, on = (x: number, y: number) => d[(Math.round(y) * 100 + Math.round(x)) * 4 + 3] > 128;
    // round the middle: how far out the form goes in each direction, and how much of its edge is there
    let edge = 0, gaps = 0, was: boolean | null = null; for (let k = 0; k < 120; k++) { const a = k / 120 * Math.PI * 2; let hit = false; for (let r = 60; r > 14; r--) if (on(50 + Math.cos(a) * r, 50 + Math.sin(a) * r)) { hit = true; break; } if (hit) edge++; if (was && !hit) gaps++; was = hit; }
    return { middle: on(50, 50), edge: edge / 120, gaps, ink: d.filter((v, i) => i % 4 === 3 && v > 128).length };
  })); });
  for (const [kind, [full, ring, dashed, hole]] of seen.entries()) {
    expect([full.middle, ring.middle, dashed.middle, hole.middle], `kind ${kind}`).toEqual([true, false, false, false]);
    expect([full.edge, ring.edge, hole.edge], `kind ${kind}: the edge is whole`).toEqual([1, 1, 1]);
    expect(dashed.edge, `kind ${kind}: and here it is not`).toBeLessThan(0.86); expect(dashed.gaps).toBeGreaterThanOrEqual(3);
    expect(hole.ink).toBeGreaterThan(ring.ink * 1.2); expect(full.ink).toBeGreaterThan(hole.ink * 1.1); expect(ring.ink).toBeGreaterThan(dashed.ink * 1.1);
  }
  // it needs room: a small amount with a state is no dot
  await run(page, "sphere.fill(part, { ...DATA, scale: 'log' })"); // a frame can be late: until it comes the ball is the one of before
  await expect.poll(() => run(page, '+(ball.r[1] / (ball.z[1] < 0 ? 0.6 : 0.78 + 0.42 * ball.z[1])).toFixed(1)')).toBe(4);
});
test('what a state says is in the list and in the line, in the words of the app', async ({ page }) => {
  await open(page, { still: true, more: ", words: { states: { full: 'grown', ring: 'planned', dashed: 'gone' } }" });
  const options = await run(page, `[...part.querySelectorAll('[role="option"]')].map(o => o.textContent).sort()`);
  expect(options).toEqual(['Ash, Trees, 3 links, grown', 'Birch, Trees, 2 links, planned', 'Clover, Flowers, 2 links, gone', 'Daisy, Flowers, 2 links', 'Elder, Trees, 1 link, grown']);
  await run(page, "sphere.select(part, 'b')");
  expect(await run(page, `part.querySelector('[data-el="note"]').textContent`)).toBe('Trees, 2 links, planned');
});
test("scale: 'log': ten times as much is always the same step; with no scale a size is what it was", async ({ page }) => {
  const sizes = `Array.from({ length: 5 }, (_, i) => ball.r[i] / (ball.z[i] < 0 ? 0.6 : 0.78 + 0.42 * ball.z[i]))`, plain = DATA.replace(/'(ring|dashed|hole|other)'/g, "'full'");
  await open(page, { still: true, data: plain, more: ", scale: 'log'" });
  const [a, b, c, d, e] = await run(page, sizes);
  expect(b - a).toBeCloseTo(1.5, 3); expect(c - b).toBeCloseTo(1.5, 3); expect(d - c).toBeCloseTo(1.5, 3); expect([a, d, e].map(v => +v.toFixed(2)), 'nothing is the smallest').toEqual([1.5, 6, 1.5]);
  await page.unrouteAll(); await open(page, { still: true, data: plain });
  expect((await run(page, sizes)).slice(0, 2).map((v: number) => +v.toFixed(2)), 'as in step I7').toEqual([2.41, 5.15]);
});
test('one amount for all points is no fault: they have the middle size', async ({ page }) => {
  await open(page, { still: true, more: ", scale: 'log'", data: "const DATA = { points: [1, 2, 3].map(id => ({ id, name: 'P' + id, group: 'g', named: true, size: 7 })), links: [], groups: [] };" });
  expect((await run(page, '[...ball.r].map((r, i) => r / (ball.z[i] < 0 ? 0.6 : 0.78 + 0.42 * ball.z[i]))')).map((v: number) => +v.toFixed(2))).toEqual([3.75, 3.75, 3.75]);
});

test('a finger that chooses: the app can give the focus to something else, and the mouse events after the finger do not take it back', async ({ page }) => {
  await open(page, { still: true });
  await front(page, 'a');
  await run(page, "root.addEventListener('partchange', () => { window.held = part.contains(document.activeElement); document.getElementById('after').focus({ preventScroll: true }); })");
  await tap(page, await at(page, 'a'));
  expect(await run(page, 'told.map(t => t.phase)')).toEqual(['choose']);
  expect(await run(page, 'held'), 'the ball had the keys when the event came: that is where the focus goes back to').toBe(true);
  expect(await focused(page)).toBe('after');
});

test('place(): the ball goes where another part says, with its points, and has no names from there on; null: it is back', async ({ page }) => {
  await open(page, { still: true });
  await expect.poll(() => run(page, `part.querySelectorAll('[data-el="names"] > *').length`)).toBeGreaterThan(1);
  const seen = () => run(page, `(() => { const c = part.querySelector('canvas'), m = ball.g.getTransform(), k = Math.min(devicePixelRatio, 2); return { R: ball.R * m.a / k, x: m.e / k - c.clientWidth / 2, y: m.f / k - c.clientHeight / 2, names: part.querySelectorAll('[data-el="names"] > *').length, small: ball.small, shown: part.style.getPropertyValue('--sphere-in') }; })()`);
  const home = await seen();
  expect([home.x, home.y, home.small]).toEqual([0, 0, 0]);
  await run(page, "sphere.place(part, { q: 1, x: 120, y: 90, r: 26 })");
  await expect.poll(async () => { const s = await seen(); return [Math.round(s.R), Math.round(s.x), Math.round(s.y), s.names, s.small, +s.shown]; }).toEqual([26, 120, 90, 0, 1, 0]);
  expect(await quiet(page), 'a ball in a corner has no quiet arcs').toBe(0);
  await run(page, "sphere.place(part, { q: 0.2, x: 10, y: 0, r: 26 })");
  await expect.poll(async () => +(await seen()).shown).toBe(0.5);
  await run(page, 'sphere.place(part, null)');
  await expect.poll(async () => { const s = await seen(); return [Math.round(s.R), s.x, s.names > 1, +s.shown]; }).toEqual([Math.round(home.R), 0, true, 1]);
});

// ---- what the review of step I8 broke ----
test('fill() while the choice is heard: the new data has it, and the way back too', async ({ page }) => {
  await open(page, { still: true });
  await run(page, `part.addEventListener('partchange', () => sphere.fill(part, { ...DATA, points: [{ id: 'z', name: 'New', group: 'one', named: true }, ...DATA.points] }))`);
  await page.locator('[data-el="list"]').focus();
  await page.keyboard.press('c'); await page.keyboard.press('Enter');
  expect(await run(page, "[sphere.chosen(part), part.dataset.chosen, part.querySelector('[data-el=\"title\"]').textContent]")).toEqual(['c', 'c', 'Clover']);
  await expect.poll(() => run(page, 'ball.links.length')).toBe(2);
  await page.keyboard.press('Escape');
  expect(await run(page, "[sphere.chosen(part), part.dataset.chosen ?? null]")).toEqual([null, null]);
});
test('fill() in the middle of a flight: the flight goes on, and arcs that have grown out do not grow again', async ({ page }) => {
  await open(page, { attrs: 'data-arcs data-turn="off"' });
  await run(page, "sphere.focus(part, 'a')"); await pause(page, 1500);
  const behind = await run(page, 'DATA.points[[...ball.z.keys()].sort((a, b) => ball.z[a] - ball.z[b])[0]].id');
  await run(page, `sphere.select(part, '${behind}')`); await pause(page, 300); await run(page, 'sphere.fill(part, DATA)');
  await expect.poll(async () => (await at(page, behind)).z, { timeout: 4000 }).toBeGreaterThan(0.99);
  await pause(page, 1300);
  const least = await page.evaluate(() => new Promise(done => { const { sphere, part, DATA } = window as any; sphere.fill(part, DATA); let low = 1, n = 0; const look = () => { const b = (window as any).ball; low = Math.min(low, ...b.links.map((l: any) => l.grown)); ++n < 10 ? requestAnimationFrame(look) : done(low); }; requestAnimationFrame(look); }));
  expect(least).toBe(1);
});
test('two links between the same two points are one, with both words; the arrows go past it', async ({ page }) => {
  await open(page, { still: true, more: ", links: [['a', 'b', 8, 'shades'], ['b', 'a', 9, 'feeds'], ['a', 'c', 5, 'feeds'], ['a', 'd', 2, 'helps'], ['d', 'a', 1]]" });
  await run(page, "sphere.select(part, 'a')");
  await expect.poll(() => strong(page)).toEqual(['a-b feeds, shades', 'a-c feeds', 'a-d helps']);
  const options = page.locator('[role="option"]'); await expect(options).toHaveCount(4);
  await page.locator('[data-el="list"]').focus(); const been = [];
  for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowDown'); been.push(await run(page, "DATA.points[part.querySelector('#' + part.querySelector('[data-el=\"list\"]').getAttribute('aria-activedescendant')).dataset.id].id")); }
  expect(been).toEqual(['b', 'c', 'd']);
});
test('the arrows take the arcs from a mouse that rests; the seventh group has the first colour again', async ({ page }) => {
  await open(page, { attrs: 'data-arcs data-turn="off"', still: true });
  await front(page, 'b'); const { x, y } = await at(page, 'b');
  await page.mouse.move(x, y); await expect.poll(() => strong(page)).toEqual(['b-a shades', 'b-e guards']);
  await page.locator('[data-el="list"]').focus(); await page.keyboard.press('c');
  await expect.poll(async () => (await strong(page)).map((s: string) => s[0])).toEqual(['c', 'c']);
  await run(page, "sphere.fill(part, { points: Array.from({ length: 8 }, (_, i) => ({ id: i, name: 'P' + i, group: i, named: true })) })");
  expect(await run(page, "[...part.querySelectorAll('[data-group]')].map(b => +b.dataset.role)")).toEqual([1, 2, 3, 4, 5, 6, 1, 2]);
  await expect.poll(() => run(page, 'ball.groups.length === 8 && ball.role(6)')).toBe(1);
});
