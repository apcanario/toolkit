// The data sphere of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, then all looks on the page of docs/plans/i7/.
// FAULT=<n> plants one fault of docs/plans/i7/faults.mjs in the files that the page gets: then a test here must be red.
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { FAULTS } from '../../docs/plans/i7/faults.mjs';
import { LOOKS } from './looks';
import { drawnAfter } from './drawn';
import { based } from './based';

const UI = new URL('../', import.meta.url), fault = FAULTS[Number(process.env.FAULT) - 1];
const plant = (text: string, path: string) => {
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
const read = (path: string) => plant(readFileSync(new URL(path, UI), 'utf8'), path), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const BARE = read('lib/instruments/sphere.html');

/** Two groups with five named points and sixty small ones. "a" is linked to b, c and d, the strongest first; "z" stands alone. */
const DATA = `const named = [['a', 'Ash', 'one'], ['b', 'Birch', 'one'], ['c', 'Clover', 'two'], ['d', 'Daisy', 'two'], ['z', 'Zinnia', 'two']].map(([id, name, group]) => ({ id, name, group, named: true }));
  const DATA = { points: [...named, ...Array.from({ length: 60 }, (_, i) => ({ id: 's' + i, name: 'Small ' + i, group: i % 2 ? 'one' : 'two' }))], links: [['a', 'c', 9, 'beside'], ['b', 'a', 4], ['a', 'd', 2], ['b', 'c', 1], ['b', 's1', 1], ['c', 's2', 1], ['a', 'nobody', 5]], groups: [{ id: 'one', name: 'Trees', role: 1 }, { id: 'two', name: 'Flowers', role: 2 }] };`;
async function open(page: Page, { shadow = false, attrs = '', width = 360, height = 480, data = DATA, words = '', still = false } = {}) {
  if (still) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('http://sphere.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const styles = `<style>${read('lib/instruments/sphere.css')} body { margin: 0; min-height: 300vh } .box { width: ${width}px; height: ${height}px } [data-el="names"] > * { font: 13px/16px sans-serif } [data-el="names"] > [data-chosen] { font: 700 19px/25px sans-serif }</style>`, html = `<div class="box">${BARE.replace('data-part="sphere"', `data-part="sphere" ${attrs}`)}</div>`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>sphere</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import * as sphere from './lib/instruments/sphere.js'; import { mount } from './lib/core.js'; ${data}
      const host = document.getElementById('host'), root = host.shadowRoot ?? document, part = root.querySelector('[data-part]'); Object.assign(window, { sphere, root, part, DATA, told: [], frames: 0, ball: null });
      let task = null; for (const type of ['pointerup', 'keydown', 'click']) addEventListener(type, e => { task = e; const c = new MessageChannel(); c.port1.onmessage = () => { if (task === e) task = null; }; c.port2.postMessage(0); }, true);
      root.addEventListener('partchange', e => { const { point, ...rest } = e.detail; told.push({ ...rest, name: point?.name, same: !!task, was: part.dataset.chosen ?? null }); });
      mount(root); sphere.fill(part, { ...DATA${words} }); sphere.wear(part, { frame(p, b) { frames++; window.ball = b; } }); window.ready = true;</script></html>` });
  });
  await page.goto('http://sphere.test/page.html');
  await page.waitForFunction(() => (window as any).ready && (window as any).ball);
}
type Point = { x: number; y: number };
const w = (page: Page, f: string) => page.evaluate(f) as Promise<any>;
const told = (page: Page) => w(page, 'told'), pause = (page: Page, ms: number) => ms < 50 ? page.waitForTimeout(ms) : drawnAfter(page, ms);
/** Where a point is on the screen, and how far in front. */
const at = (page: Page, id: string) => page.evaluate(id => { const { part, ball, DATA } = window as any, i = DATA.points.findIndex((p: any) => p.id === id), r = part.querySelector('[data-el="stage"]').getBoundingClientRect(); return { x: r.x + r.width / 2 + ball.x[i], y: r.y + r.height / 2 + ball.y[i], z: ball.z[i], r: ball.r[i], alpha: ball.alpha[i] }; }, id);
const front = async (page: Page, id: string) => { await page.evaluate(id => (window as any).sphere.focus((window as any).part, id), id); await expect.poll(async () => (await at(page, id)).z, { timeout: 6000 }).toBeGreaterThan(0.99); };
const options = (page: Page) => page.evaluate(() => [...(window as any).part.querySelectorAll('[role="option"]')].map((o: any) => o.textContent));
const active = (page: Page) => page.evaluate(() => { const { root, part } = window as any; return root.getElementById(part.querySelector('[data-el="list"]').getAttribute('aria-activedescendant'))?.textContent ?? null; });
const words = (page: Page) => page.evaluate(() => { const { part } = window as any; return [part.querySelector('[data-el="title"]').textContent, part.querySelector('[data-el="note"]').textContent, part.dataset.chosen ?? null]; });
const middle = (page: Page) => page.evaluate(() => { const r = (window as any).part.querySelector('[data-el="grip"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, wide: r.width }; });
/** A free place in the round: no point in front is near it. */
const free = (page: Page): Promise<Point> => page.evaluate(() => { const { part, ball } = window as any, r = part.querySelector('[data-el="stage"]').getBoundingClientRect(), R = ball.R * 0.95; let best = { x: 0, y: 0, d: 0 }; for (let a = 0; a < 60; a++) for (const k of [0, 0.3, 0.6, 0.9, 1]) { const x = Math.cos(a) * R * k, y = Math.sin(a) * R * k; let d = Infinity; for (let i = 0; i < ball.n; i++) if (ball.z[i] > -0.2) d = Math.min(d, Math.hypot(ball.x[i] - x, ball.y[i] - y)); if (d > best.d) best = { x, y, d }; } return { x: r.x + r.width / 2 + best.x, y: r.y + r.height / 2 + best.y }; });
/** Fingers. In Chromium real ones, through the browser's own input; WebKit has no such door, and gets the events that a finger makes. */
async function hand(page: Page) {
  const on = new Map<number, Point>();
  if (page.context().browser()!.browserType().name() !== 'chromium') {
    const send = (type: string, id: number, p: Point) => page.evaluate(([type, id, p]) => {
      const w = window as any, deep = (root: any): any => { const el = root.elementFromPoint(p.x, p.y); return el?.shadowRoot && el.shadowRoot !== root ? deep(el.shadowRoot) : el; }, target = type === 'pointerdown' ? deep(document) : w.held[id];
      (w.held ??= {})[id] = target;
      target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: id + 10, pointerType: 'touch', isPrimary: id === 1, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: p.x, clientY: p.y }));
    }, [type, id, p] as const);
    return { down: (id: number, p: Point) => { on.set(id, p); return send('pointerdown', id, p); }, move: (id: number, p: Point) => { on.set(id, p); return send('pointermove', id, p); }, up: (id: number) => send('pointerup', id, on.get(id)!) };
  }
  const cdp = await page.context().newCDPSession(page), send = (type: string, points: [number, Point][]) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: points.map(([id, p]) => ({ id, x: p.x, y: p.y })) });
  return { down: (id: number, p: Point) => { on.set(id, p); return send('touchStart', [...on]); }, move: (id: number, p: Point) => { on.set(id, p); return send('touchMove', [...on]); }, up: (id: number) => { const p = on.get(id)!; on.delete(id); return send('touchEnd', on.size ? [[id, p]] : []); } };
}
/** The longitude of the ball at its front: how far it has turned round. */
const turned = (page: Page) => w(page, 'Math.atan2(ball.m[2], ball.m[8])');
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a tap on a point: the event comes before the choice, in the task of the hand; the point comes to the front, its links are drawn, and a tap on a free place gives all back', async ({ page }) => {
    await open(page, { shadow, still: true });
    await front(page, 'a');
    const p = await at(page, 'a');
    await page.mouse.click(p.x + 5, p.y - 4);
    expect(await told(page)).toEqual([{ phase: 'choose', id: 'a', by: 'hand', name: 'Ash', same: true, was: null }]);
    expect(await words(page)).toEqual(['Ash', 'Trees, 3 links', 'a']);
    await expect.poll(() => w(page, 'ball.links.map(l => DATA.points[l.i].id + l.grown)')).toEqual(['c1', 'b1', 'd1']);
    expect((await at(page, 'z')).alpha, 'what it does not know is dim').toBeLessThan(0.2);
    expect((await at(page, 'c')).alpha).toBeGreaterThanOrEqual(0.2);
    const q = await free(page);
    await page.mouse.click(q.x, q.y);
    expect((await told(page)).slice(1)).toEqual([{ phase: 'back', id: null, by: 'hand', name: 'Ash', same: true, was: 'a' }]);
    expect(await words(page)).toEqual(['Garden', 'Tap a plant', null]);
  });
  test('a finger turns the ball as far as it goes; let go in a move it runs on and slows down; held still before that, it stands', async ({ page }) => {
    await open(page, { shadow, attrs: 'data-turn="off"' });
    await pause(page, 3600);
    const m = await middle(page), h = await hand(page), from = await turned(page);
    await h.down(1, m);
    for (let i = 1; i <= 10; i++) { await h.move(1, { x: m.x + 8 * i, y: m.y }); await pause(page, 16); }
    await pause(page, 120);
    const dragged = await turned(page);
    expect(Math.abs(dragged - from) / (80 * 0.0052), 'the way of the finger').toBeCloseTo(1, 1);
    await h.up(1); await pause(page, 300);
    expect(Math.abs(await turned(page) - dragged), 'it was held still').toBeLessThan(0.004);
    await h.down(1, m);
    for (let i = 1; i <= 6; i++) { await h.move(1, { x: m.x - 9 * i, y: m.y }); await pause(page, 16); }
    await h.up(1);
    const let0 = await turned(page); await pause(page, 250);
    const let1 = await turned(page); await pause(page, 1500);
    const let2 = await turned(page); await pause(page, 500);
    expect(let0 - let1, 'it runs on').toBeGreaterThan(0.05);
    expect(let1 - let2).toBeLessThan((let0 - let1) * 2.5);
    expect(Math.abs(await turned(page) - let2), 'and stands').toBeLessThan(0.01);
    expect(await told(page), 'a drag chooses nothing').toEqual([]);
  });
  test('two fingers bring it near and far, from 0.6 to 3.4, and choose nothing', async ({ page }) => {
    await open(page, { shadow, still: true });
    const m = await middle(page), h = await hand(page), zoom = () => w(page, 'ball.zoom');
    await h.down(1, { x: m.x - 30, y: m.y }); await h.down(2, { x: m.x + 30, y: m.y });
    for (let i = 1; i <= 5; i++) { await h.move(1, { x: m.x - 30 - 6 * i, y: m.y }); await h.move(2, { x: m.x + 30 + 6 * i, y: m.y }); }
    await expect.poll(zoom).toBeCloseTo(2, 1);
    await h.move(1, { x: m.x - 125, y: m.y }); await h.move(2, { x: m.x + 125, y: m.y });
    await expect.poll(zoom, 'no nearer than this').toBe(3.4);
    for (let i = 1; i <= 8; i++) { await h.move(1, { x: m.x - 60 + 7 * i, y: m.y }); await h.move(2, { x: m.x + 60 - 7 * i, y: m.y }); }
    await expect.poll(zoom).toBe(0.6);
    await h.up(1); await h.up(2); await pause(page, 100);
    expect(await told(page)).toEqual([]);
    expect(await w(page, "part.hasAttribute('data-down')")).toBe(false);
  });
  test('the arrows go through the named points, the largest first, and the ball brings each to the front; Enter chooses, then the arrows go through its links; Escape goes back', async ({ page }) => {
    await open(page, { shadow, still: true });
    await page.keyboard.press('Tab');
    expect(await options(page)).toEqual(['Ash, Trees, 3 links', 'Birch, Trees, 3 links', 'Clover, Flowers, 3 links', 'Daisy, Flowers, 1 link', 'Zinnia, Flowers, 0 links']);
    expect(await active(page)).toBe('Ash, Trees, 3 links');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
    expect(await active(page)).toBe('Clover, Flowers, 3 links');
    await expect.poll(async () => (await at(page, 'c')).z).toBeGreaterThan(0.99);
    // the mark is round it
    const mark = await page.evaluate(() => { const m = (window as any).part.querySelector('[data-el="mark"]'), r = m.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, wide: r.width, seen: getComputedStyle(m).visibility }; }), c = await at(page, 'c');
    expect(Math.hypot(mark.x - c.x, mark.y - c.y)).toBeLessThan(1);
    expect([mark.wide, mark.seen]).toEqual([44, 'visible']);
    await page.keyboard.press('End'); expect(await active(page)).toBe('Zinnia, Flowers, 0 links');
    await page.keyboard.press('Home'); await page.keyboard.press('b'); expect(await active(page), 'a letter').toBe('Birch, Trees, 3 links');
    await page.keyboard.press('Home'); await page.keyboard.press('Enter');
    expect(await told(page)).toEqual([{ phase: 'choose', id: 'a', by: 'key', name: 'Ash', same: true, was: null }]);
    expect(await options(page), 'its links, the strongest first, with their word').toEqual(['Ash, Trees, 3 links', 'Clover, Flowers, beside', 'Birch, Trees, 3 links', 'Daisy, Flowers, 1 link']);
    expect(await w(page, `part.querySelector('[data-el="list"]').getAttribute('aria-label')`)).toBe('Linked to Ash');
    await page.keyboard.press('ArrowDown'); expect(await active(page)).toBe('Clover, Flowers, beside');
    await page.keyboard.press('Enter'); expect((await words(page))[2], 'from link to link').toBe('c');
    await page.keyboard.press('Escape');
    expect((await words(page))[2]).toBe(null);
    expect((await told(page)).map((t: any) => t.phase)).toEqual(['choose', 'choose', 'back']);
    expect(await active(page), 'and one is still there').toBe('Clover, Flowers, 3 links');
    expect(await options(page)).toHaveLength(5);
  });
  test('the app can refuse a choice, a way back and a group', async ({ page }) => {
    await open(page, { shadow, still: true });
    await w(page, "root.addEventListener('partchange', e => e.preventDefault())");
    await front(page, 'a');
    const p = await at(page, 'a');
    await page.mouse.click(p.x, p.y);
    expect((await words(page))[2]).toBe(null);
    await page.getByRole('button', { name: 'Trees' }).click();
    await expect(page.getByRole('button', { name: 'Trees' })).toHaveAttribute('aria-pressed', 'true');
    await w(page, "sphere.select(part, 'a')");
    const q = await free(page); await page.mouse.click(q.x, q.y);
    expect((await words(page))[2], 'the app itself needs no yes').toBe('a');
    expect((await told(page)).map((t: any) => t.phase)).toEqual(['choose', 'group', 'back']);
  });
  test('the option of a screen reader is a choice too, and the chosen one goes back', async ({ page }) => {
    await open(page, { shadow, still: true });
    const click = (n: number) => page.evaluate(n => (window as any).part.querySelectorAll('[role="option"]')[n].click(), n);
    await click(1); expect(await words(page)).toEqual(['Birch', 'Trees, 3 links', 'b']);
    await click(0); expect((await words(page))[2]).toBe(null);
    expect((await told(page)).map((t: any) => t.by)).toEqual(['click', 'click']);
  });
});

test('the wheel comes near only when the ball has the focus; before that the page scrolls past', async ({ page }) => {
  await open(page, { still: true });
  const m = await middle(page);
  await page.mouse.move(m.x, m.y);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => w(page, 'scrollY')).toBeGreaterThan(100);
  expect(await w(page, 'ball.zoom')).toBe(1);
  await w(page, 'scrollTo(0, 0)');
  await page.mouse.click(m.x + 150, m.y - 150); // a free place gives it the keys
  await page.mouse.wheel(0, -400);
  await expect.poll(() => w(page, 'ball.zoom')).toBeCloseTo(Math.exp(0.48), 1);
  expect(await w(page, 'scrollY')).toBe(0);
});
test('a finger beside the round scrolls the page, on it not; the round is 44 px or more, and so is a group', async ({ page }) => {
  await open(page);
  const seen = await page.evaluate(() => { const { part } = window as any, grip = part.querySelector('[data-el="grip"]'), r = grip.getBoundingClientRect(), touch = (x: number, y: number) => { for (let el = document.elementFromPoint(x, y); el; el = el.parentElement) if (getComputedStyle(el).touchAction === 'none') return 'none'; return 'free'; }; return { mid: touch(r.x + r.width / 2, r.y + 8), corner: touch(r.x + 4, r.y + 4), wide: r.width, groups: [...part.querySelectorAll('[data-group]')].map((b: any) => Math.min(b.offsetWidth, b.offsetHeight)) }; });
  expect([seen.mid, seen.corner]).toEqual(['none', 'free']);
  expect(Math.min(seen.wide, ...seen.groups)).toBeGreaterThanOrEqual(44);
});
test('a point is hit within 22 px on each side, also a very small one, and only in front', async ({ page }) => {
  // one point alone, so that no other is nearer
  await open(page, { still: true, data: "const DATA = { points: [{ id: 'a', name: 'Ash', group: 'one' }], links: [], groups: [] };" });
  await front(page, 'a');
  // whole pixels: WebKit cuts what is after the point, and 21 px to the left would be 22
  const p = await at(page, 'a'), hit = async (dx: number, dy: number) => { await w(page, 'sphere.select(part, null)'); await page.mouse.click(Math.round(p.x) + dx, Math.round(p.y) + dy); return (await words(page))[2]; };
  expect(p.r).toBeLessThan(1.5);
  for (const [dx, dy] of [[21, 0], [-21, 0], [0, 21], [0, -21]]) expect(await hit(dx, dy), `${dx} ${dy}`).toBe('a');
  expect(await hit(30, 0)).toBe(null);
  // turn it to the back: the same place chooses nothing
  await w(page, 'sphere.select(part, null)');
  const m = await middle(page), h = await hand(page);
  for (let k = 0; k < 4; k++) { await h.down(1, { x: m.x - 75, y: m.y }); for (let i = 1; i <= 5; i++) await h.move(1, { x: m.x - 75 + 30 * i, y: m.y }); await h.up(1); }
  await expect.poll(async () => (await at(page, 'a')).z).toBeLessThan(-0.5);
  const q = await at(page, 'a'); await page.mouse.click(q.x, q.y);
  expect((await words(page))[2]).toBe(null);
});
test('the same data gives the same ball each time, and one point more moves no other', async ({ page }) => {
  await open(page, { still: true });
  const places = () => page.evaluate(() => { const { ball, DATA } = window as any; return DATA.points.map((_: any, i: number) => [...ball.placeOf(i)].map((v: number) => v.toFixed(4)).join()); });
  const first = await places();
  expect(new Set(first).size).toBe(first.length);
  await page.reload(); await page.waitForFunction(() => (window as any).ball);
  expect(await places()).toEqual(first);
  await page.evaluate(() => { const { sphere, part, DATA } = window as any; DATA.links.pop(); DATA.points.push({ id: 'new', name: 'New', group: 'one' }); sphere.fill(part, DATA); });
  await expect.poll(() => w(page, 'ball.n')).toBe(66);
  const next = (await places()).map((p: string) => p.split(',').map(Number)), far = first.map((p: string, i: number) => Math.hypot(...p.split(',').map((v, k) => +v - next[i][k])));
  expect(Math.max(...far), 'a group with one more spreads by a hair').toBeLessThan(0.05);
  // each group lies round its own middle
  const spread = await page.evaluate(() => { const { ball } = window as any, mid = [[0, 0, 0], [0, 0, 0]], count = [0, 0]; for (let i = 0; i < ball.n; i++) { const p = ball.placeOf(i), g = ball.group[i]; count[g]++; for (let k = 0; k < 3; k++) mid[g][k] += p[k]; } return mid.map((m, g) => Math.hypot(...m) / count[g]); });
  expect(Math.min(...spread)).toBeGreaterThan(0.6);
});
test('other data: what is chosen stays when it is still there, and goes when it is not', async ({ page }) => {
  await open(page, { still: true });
  await w(page, "sphere.select(part, 'a')");
  await w(page, "sphere.fill(part, { ...DATA, points: DATA.points.filter(p => p.id !== 'd') })");
  expect(await words(page)).toEqual(['Ash', 'Trees, 2 links', 'a']);
  expect(await options(page)).toHaveLength(3);
  await w(page, "sphere.fill(part, { ...DATA, points: DATA.points.filter(p => p.id !== 'a') })");
  expect(await words(page)).toEqual(['Garden', 'Tap a plant', null]);
  expect(await options(page)).toHaveLength(4);
});
test('a group that is put away: its points take no tap, are not in the list and have no name; the app can do it too, and a chosen point of it goes back', async ({ page }) => {
  await open(page, { still: true });
  await front(page, 'a');
  await page.getByRole('button', { name: 'Trees' }).click();
  expect(await told(page)).toEqual([{ phase: 'group', group: 'one', on: false, by: 'hand', same: true, was: null }]);
  expect(await options(page)).toEqual(['Clover, Flowers, 3 links', 'Daisy, Flowers, 1 link', 'Zinnia, Flowers, 0 links']);
  await expect.poll(async () => (await at(page, 'a')).alpha).toBeLessThan(0.08);
  const p = await at(page, 'a'); await page.mouse.click(p.x, p.y);
  expect((await words(page))[2]).not.toBe('a');
  expect(await page.evaluate(() => [...(window as any).part.querySelectorAll('[data-el="names"] > *')].map((n: any) => n.textContent))).not.toContain('Ash');
  await w(page, "sphere.groups(part, null)");
  await expect(page.getByRole('button', { name: 'Trees' })).toHaveAttribute('aria-pressed', 'true');
  await w(page, "sphere.select(part, 'a')");
  await w(page, "sphere.groups(part, ['two'])");
  expect((await words(page))[2]).toBe(null);
  await w(page, "sphere.select(part, 'a')");
  expect((await words(page))[2], 'the app chooses one of a group that is away: the group comes back').toBe('a');
  await expect(page.getByRole('button', { name: 'Trees' })).toHaveAttribute('aria-pressed', 'true');
});
test('the flight takes 2.2 s and ends at the front; with a finger it stops; the links grow one after the other', async ({ page }) => {
  await open(page, { attrs: 'data-turn="off"' });
  await pause(page, 3600);
  await w(page, "sphere.select(part, 'z')"); await pause(page, 2600);
  await w(page, "sphere.select(part, 'a')");
  const half = await (async () => { await pause(page, 700); return at(page, 'a'); })();
  expect(half.z, 'on its way').toBeLessThan(0.99);
  const grown = await w(page, 'ball.links.map(l => l.grown)');
  expect(grown[0]).toBeGreaterThan(grown[2]);
  expect(grown[0]).toBeLessThan(1);
  await expect.poll(async () => (await at(page, 'a')).z, { timeout: 5000 }).toBeGreaterThan(0.995);
  const p = await at(page, 'a'), m = await middle(page);
  expect(Math.abs(p.x - m.x)).toBeLessThan(3);
  expect(await w(page, 'ball.rings.length')).toBe(2);
  await w(page, "sphere.select(part, 'z')"); await pause(page, 500);
  await page.mouse.move(m.x, m.y); await page.mouse.down(); await pause(page, 60);
  const held = await turned(page); await pause(page, 400);
  expect(Math.abs(await turned(page) - held)).toBeLessThan(0.002);
  await page.mouse.up();
});
test('it turns by itself, slower with one chosen; a tap on a free place stops it and lets it go; the arrows stop it', async ({ page }) => {
  await open(page);
  await pause(page, 3700);
  const speed = async () => { const a = await turned(page), s = await w(page, 'performance.now()'); await pause(page, 900); return (await turned(page) - a) / (await w(page, 'performance.now()') - s) * 1000; };
  expect(await speed()).toBeCloseTo(0.05, 1.8);
  const m = await middle(page), corner = { x: m.x - m.wide / 2 + 2, y: m.y - m.wide / 2 + 2 };
  await page.mouse.click(corner.x, corner.y);
  expect(Math.abs(await speed()), 'stopped').toBeLessThan(0.001);
  const frames = await w(page, 'frames'); await pause(page, 300);
  expect(await w(page, 'frames'), 'and it sleeps').toBe(frames);
  await page.mouse.click(corner.x, corner.y);
  expect(await speed()).toBeGreaterThan(0.03);
  await page.keyboard.press('Shift'); await page.keyboard.press('ArrowDown'); await pause(page, 1000);
  expect(Math.abs(await speed()), 'under the arrows').toBeLessThan(0.001);
});
test('a choice before the first frame, with the ball out of view, is at the front when one comes to it', async ({ page }) => {
  await open(page, { still: true, attrs: 'data-late' });
  await w(page, "(() => { const box = part.parentElement, late = part.cloneNode(true); late.removeAttribute('data-late'); late.style.marginTop = '1500px'; for (const n of ['names', 'list', 'groups']) late.querySelector(`[data-el=\"${n}\"]`).replaceChildren(); box.append(late); sphere.fill(late, DATA); sphere.wear(late, { frame(p, b) { window.other = b; } }); sphere.select(late, 'z'); window.late = late; })()");
  await w(page, 'late.scrollIntoView()');
  await expect.poll(() => w(page, 'window.other ? other.z[4] : 0')).toBeGreaterThan(0.99);
});
test('less motion: no turn, no flight, no first show, and the same information; then no frame at all', async ({ page }) => {
  await open(page, { still: true });
  expect(await w(page, 'ball.born')).toBe(1);
  await w(page, "sphere.select(part, 'a')"); await pause(page, 120);
  expect((await at(page, 'a')).z).toBeGreaterThan(0.99);
  expect(await w(page, '[ball.links.length, ball.rings.length, ball.dim]')).toEqual([3, 1, 1]);
  const frames = await w(page, 'frames'); await pause(page, 400);
  expect(await w(page, 'frames')).toBe(frames);
});
test('out of view it sleeps, and it goes on when it comes back', async ({ page }) => {
  await open(page);
  await pause(page, 300);
  await w(page, 'scrollTo(0, 1500)'); await pause(page, 200);
  const frames = await w(page, 'frames'); await pause(page, 400);
  expect(await w(page, 'frames')).toBe(frames);
  await w(page, 'scrollTo(0, 0)');
  await expect.poll(() => w(page, 'frames')).toBeGreaterThan(frames + 3);
});
test('with less motion the still picture is drawn out of view too, and then no frame more: nobody scrolls to an empty ball', async ({ page }) => {
  await open(page, { still: true });
  await w(page, 'scrollTo(0, 1500)'); await pause(page, 1500);
  const frames = await w(page, 'frames');
  await w(page, "sphere.select(part, 'a')");
  await expect.poll(() => w(page, 'ball.chosen')).toBe(await w(page, "DATA.points.findIndex(p => p.id === 'a')"));
  await pause(page, 300);
  const drawn = await w(page, 'frames');
  expect(drawn).toBeGreaterThan(frames);
  await pause(page, 400);
  expect(await w(page, 'frames')).toBe(drawn);
});
test('the first show: the points come out of the middle, each at its moment, in 3.4 s', async ({ page }) => {
  await open(page);
  await pause(page, 500);
  const far = () => w(page, '[...ball.x].map((x, i) => Math.hypot(x, ball.y[i], ball.z[i] * ball.R) / ball.R)');
  const early = await far();
  expect(Math.min(...early)).toBeLessThan(0.99);
  await pause(page, 3400);
  expect(await w(page, 'ball.born')).toBe(1);
});
test('the words are of the app: another language, with its own plural', async ({ page }) => {
  await open(page, { still: true, words: `, words: { lang: 'pt', links: { one: '{n} ligação', other: '{n} ligações' }, linked: 'Ligado a {name}', groups: 'Grupos', point: '{name}: {group}, {links}' }` });
  expect((await options(page)).slice(2, 5)).toEqual(['Clover: Flowers, 3 ligações', 'Daisy: Flowers, 1 ligação', 'Zinnia: Flowers, 0 ligação']);
  await w(page, "sphere.select(part, 'a')");
  expect(await words(page)).toEqual(['Ash', 'Trees, 3 ligações', 'a']);
  await expect(page.getByRole('listbox', { name: 'Ligado a Ash' })).toHaveCount(1);
});
test('the examples of the guide work when they are copied: the data stands in the markup', async ({ page }) => {
  for (const [file, count] of Object.entries({ 'sphere.garden.html': 36, 'sphere.bad-shops.html': 3 })) {
    await page.unrouteAll();
    await page.route('http://example.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1); return path === 'page.html' ? r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><title>x</title>${read(`lib/instruments/${file}`)}</html>` }) : r.fulfill({ contentType: TYPES[path.split('.').pop()!], body: read(path) }); });
    await page.goto('http://example.test/page.html');
    await expect(page.locator('[role="option"]'), file).toHaveCount(count);
  }
});
test('data-controlled: a tap and a key only say it, and the app chooses', async ({ page }) => {
  await open(page, { still: true, attrs: 'data-controlled' });
  await front(page, 'a');
  const p = await at(page, 'a'); await page.mouse.click(p.x, p.y);
  expect((await told(page)).map((t: any) => t.phase)).toEqual(['choose']);
  expect((await words(page))[2]).toBe(null);
  await w(page, "sphere.select(part, 'a')");
  expect((await words(page))[2]).toBe('a');
});

// ---- the names ----
const GARDEN = `${readFileSync(new URL('gallery/board_data.js', UI), 'utf8').replace(/^export /gm, '')}; const DATA = garden();`;
for (const width of [360, 768, 1440]) test(`names never lie over each other and stay in the stage, at ${width} px, while it turns, flies and stands`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await open(page, { width, height: 640, data: GARDEN });
  // in the page itself, in each frame, after the names are placed
  await page.evaluate(() => { const { part } = window as any, box = part.querySelector('[data-el="names"]'), out: any = (window as any).seen = { frames: 0, most: 0, over: [], out: [] }; const look = () => { const s = part.querySelector('[data-el="stage"]').getBoundingClientRect(), all = [...box.children].map((n: any) => ({ name: n.textContent, r: n.getBoundingClientRect() })); out.frames++; out.most = Math.max(out.most, all.length); for (const [i, { name, r }] of all.entries()) { if (r.left < s.left || r.right > s.right || r.top < s.top || r.bottom > s.bottom) out.out.push(name); for (const o of all.slice(i + 1)) if (r.left < o.r.right && o.r.left < r.right && r.top < o.r.bottom && o.r.top < r.bottom) out.over.push(`${name} / ${o.name}`); } requestAnimationFrame(look); }; requestAnimationFrame(look); });
  await pause(page, 3900);
  for (const id of ['apple', 'forget-me-not', 'sage-2']) { await page.evaluate(id => (window as any).sphere.select((window as any).part, id), id); await pause(page, 1500); }
  await w(page, 'sphere.select(part, null)');
  const m = await middle(page); await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 90, m.y + 60, { steps: 12 }); await page.mouse.up(); await pause(page, 700);
  const seen = await w(page, 'seen');
  expect([...new Set(seen.over)], 'over each other').toEqual([]);
  expect([...new Set(seen.out)], 'out of the stage').toEqual([]);
  expect(seen.frames).toBeGreaterThan(60);
  expect(seen.most).toBeGreaterThanOrEqual(6); expect(seen.most).toBeLessThanOrEqual(12);
});

/** Watches the names in each frame, after they are placed: which one covers a mark, reads as that of another mark, or stands at another place beside its point than one frame before. The marks are the points with a name, and
 *  while one is chosen the ends of its links; `mark` is how large the largest look draws one. */
const watchNames = (page: Page) => page.evaluate(() => {
  const { part, DATA } = window as any, box = part.querySelector('[data-el="names"]'), stage = part.querySelector('[data-el="stage"]'), out: any = (window as any).seen = { frames: 0, names: 0, covers: [], other: [], jumps: [] }, index = new Map(DATA.points.map((p: any, i: number) => [p.name, i])), last = new Map();
  let was = -2;
  const look = () => {
    requestAnimationFrame(look);
    const { ball } = window as any; if (ball.born < 1 || (part.dataset.chosen ?? '') !== (ball.chosen < 0 ? '' : String(DATA.points[ball.chosen].id))) return; // a choice that is not drawn yet
    const s = stage.getBoundingClientRect(), now = new Map(), midX = s.width / 2 + ball.cx, midY = s.height / 2 + ball.cy;
    out.frames++;
    for (const n of box.children) {
      if (!n.dataset.id) continue;
      const own: any = index.get(n.textContent), r = n.getBoundingClientRect(), far = (i: number) => { const X = s.x + midX + ball.x[i], Y = s.y + midY + ball.y[i]; return Math.hypot(Math.max(r.left - X, 0, X - r.right), Math.max(r.top - Y, 0, Y - r.bottom)); }, mark = (i: number) => ball.r[i] * 1.6 + 2;
      out.names++; now.set(own, [r.left - s.x - midX - ball.x[own], r.top - s.y - midY - ball.y[own]]);
      for (let i = 0; i < ball.n; i++) if (i !== own && ball.z[i] > 0 && (ball.named[i] || ball.near[i]) && ball.alpha[i] > 0.05 && (own !== ball.chosen || ball.near[i])) { const d = far(i); // what is chosen may cover a mark that the choice made dim
        if (d < mark(i) - 1) out.covers.push(`${n.textContent} on ${DATA.points[i].name}`); else if (own !== ball.chosen && (ball.chosen < 0 || ball.near[i]) && d < far(own)) out.other.push(`${n.textContent} at ${DATA.points[i].name}`); }
    }
    // the letters of what is chosen are larger: with the choice its name has another place
    if (was === ball.chosen) for (const [i, [x, y]] of now) if (last.has(i)) { const [X, Y] = last.get(i), by = Math.hypot(x - X, y - Y); if (by > 4) out.jumps.push(`${DATA.points[i].name} ${by.toFixed(0)} px`); }
    was = ball.chosen; last.clear(); for (const [i, at] of now) last.set(i, at);
  };
  requestAnimationFrame(look);
});
const good = async (page: Page, least: number, what: string) => {
  await expect.poll(() => w(page, 'seen.frames'), what).toBeGreaterThan(20);
  const seen = await w(page, 'seen');
  expect({ covers: [...new Set(seen.covers)], other: [...new Set(seen.other)], jumps: seen.jumps }, what).toEqual({ covers: [], other: [], jumps: [] });
  expect(seen.frames, what).toBeGreaterThan(20); expect(seen.names / seen.frames, `${what}: names in a frame`).toBeGreaterThan(least);
  await page.evaluate(() => Object.assign((window as any).seen, { frames: 0, names: 0, covers: [], other: [], jumps: [] }));
};
for (const [what, still] of [['', false], [', with less motion', true]] as const) test(`a name covers no mark, stands nearer to its own than to another one, and never jumps: turning, in a hand, chosen, and back${what}`, async ({ page }) => {
  await open(page, { width: 390, height: 460, data: GARDEN, still });
  // a ground under the names, as the looks have it: one without it has less room (the test after this one)
  await page.addStyleTag({ content: '[data-el="names"] > * { background: #fff }' }); await w(page, 'sphere.wear(part, { frame(p, b) { window.ball = b; } })');
  await expect.poll(() => w(page, `part.querySelectorAll('[data-el="names"] > *').length`), { message: 'the names come', timeout: 15_000 }).toBeGreaterThanOrEqual(6);
  await watchNames(page); await pause(page, still ? 500 : 5000);
  await good(page, 6, 'at rest');
  const m = await middle(page), h = await hand(page);
  for (const [dx, dy] of [[90, 20], [-60, 70], [-90, -60]]) { await h.down(1, m); for (let i = 1; i <= 30; i++) { await h.move(1, { x: m.x + dx * i / 30, y: m.y + dy * i / 30 }); await pause(page, 16); } await h.up(1); await pause(page, 300); }
  await good(page, 1, 'in a hand');
  await expect.poll(() => w(page, `part.querySelectorAll('[data-el="names"] > *').length`), 'they come back').toBeGreaterThanOrEqual(6);
  for (const id of ['rose', 'garlic', 'forget-me-not']) { await page.evaluate(id => (window as any).sphere.select((window as any).part, id), id); await pause(page, still ? 300 : 3000); await expect(page.locator('[data-el="names"] > [data-chosen]')).toHaveCount(1); }
  await good(page, 2, 'chosen');
  await w(page, 'sphere.select(part, null)'); await pause(page, 900);
  await good(page, 3, 'back');
});

test('a name with no ground under it stands on no line: not on the ring of the ball and not on a link; on a ground of its own it may', async ({ page }) => {
  await open(page, { width: 390, height: 460, data: GARDEN, still: true });
  // the lines are those that the ball draws: they are written down in the place of a drawing. One dot in the middle of the line of a name's box is asked in each px of it
  const under = (id: string | null) => page.evaluate(async id => {
    const { part, sphere, DATA } = window as any, chosen = id === null ? -1 : DATA.points.findIndex((p: any) => p.id === id); sphere.select(part, id);
    for (let k = 0, still = 0; k < 200 && still < 4; k++) { await new Promise(r => requestAnimationFrame(() => setTimeout(r, 20))); still = (window as any).ball.chosen === chosen && part.querySelector('[data-el="names"] > [data-id]') ? still + 1 : 0; }
    const { ball } = window as any;
    const s = part.querySelector('[data-el="stage"]').getBoundingClientRect(), X = s.x + s.width / 2 + ball.cx, Y = s.y + s.height / 2 + ball.cy, dots: number[][] = []; let at = [0, 0];
    const g = { moveTo(x: number, y: number) { at = [x, y]; }, lineTo(x: number, y: number) { const n = Math.ceil(Math.hypot(x - at[0], y - at[1])); for (let k = 0; k <= n; k++) dots.push([at[0] + (x - at[0]) * k / n, at[1] + (y - at[1]) * k / n]); at = [x, y]; } };
    for (const l of ball.links) ball.bow(g, l, true);
    for (let k = 0; k < 1200; k++) dots.push([Math.cos(k / 1200 * 2 * Math.PI) * ball.R, Math.sin(k / 1200 * 2 * Math.PI) * ball.R]);
    const names = [...part.querySelectorAll('[data-el="names"] > [data-id]:not([data-chosen])')].map((n: any) => ({ text: n.textContent, r: n.getBoundingClientRect() }));
    return { names: names.length, bad: names.filter(({ r }) => dots.some(([x, y]) => X + x > r.left + 1 && X + x < r.right - 1 && Y + y > r.top + 1 && Y + y < r.bottom - 1)).map(n => n.text) };
  }, id);
  let names = 0;
  for (const id of [null, 'beet', 'plum', 'holly', 'rose', 'garlic']) { const seen = await under(id); expect(seen.bad, `${id}`).toEqual([]); names += seen.names; }
  expect(names, 'and names are there').toBeGreaterThan(14);
  await page.addStyleTag({ content: '[data-el="names"] > * { background: #fff }' }); await w(page, 'sphere.wear(part, { frame(p, b) { window.ball = b; } })'); await pause(page, 200);
  let more = 0; for (const id of [null, 'beet', 'plum', 'holly', 'rose', 'garlic']) more += (await under(id)).names;
  expect(more, 'with a ground there is more room').toBeGreaterThan(names);
});
test('the name of what is chosen goes one time at the most while its point flies to the front, and stands close to it then', async ({ page }) => {
  await open(page, { width: 358, height: 360, data: GARDEN }); await pause(page, 3500);
  await page.evaluate(() => { const { part } = window as any, box = part.querySelector('[data-el="names"]'); (window as any).seen = []; let was = false; const look = () => { requestAnimationFrame(look); const is = !!box.querySelector('[data-chosen]'); if (was && !is && part.dataset.chosen) (window as any).seen.push(part.dataset.chosen); was = is; }; requestAnimationFrame(look); });
  // a way back takes the name away too: that is no blink
  for (const id of ['hollyhock', 'apple', 'celeriac', 'carrot', 'marjoram', 'radish']) {
    await page.evaluate(id => (window as any).sphere.select((window as any).part, id), id); await pause(page, 2600);
    const far = await page.evaluate(id => { const { part, ball, DATA } = window as any, n = part.querySelector('[data-el="names"] > [data-chosen]'), r = n?.getBoundingClientRect(), s = part.querySelector('[data-el="stage"]').getBoundingClientRect(), i = DATA.points.findIndex((p: any) => p.id === id), X = s.x + s.width / 2 + ball.cx + ball.x[i], Y = s.y + s.height / 2 + ball.cy + ball.y[i]; return n?.textContent.toLowerCase() === id ? Math.hypot(Math.max(r.left - X, 0, X - r.right), Math.max(r.top - Y, 0, Y - r.bottom)) - ball.r[i] : 999; }, id);
    expect(far, `${id}: px from its point`).toBeLessThan(30);
    await w(page, 'sphere.select(part, null)'); await pause(page, 400);
  }
  const gone = await w(page, 'seen') as string[];
  // without the rule that it comes when its point is nearly there, one choice in three has it come and go
  expect(gone.length, gone.join()).toBeLessThanOrEqual(1);
});

// ---- all looks, on the page ----
const PAGE = new URL('../../docs/plans/i7/world.html', import.meta.url).href;
const host = (page: Page, look: string) => page.locator(`.host[data-look="${look}"][data-kind="sphere"]`);
test.describe('all looks', () => {
  test('one layout: the title, the stage, the round and the groups are at the same place in each look, light and dark, and no look moves them when one is chosen', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [360, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(PAGE);
      const places = () => page.evaluate(() => [...document.querySelectorAll('.host[data-kind="sphere"]')].map((h: any) => { const box = h.getBoundingClientRect(), part = h.shadowRoot.querySelector('[data-part]'), of = (n: string) => { const r = part.querySelector(`[data-el="${n}"]`).getBoundingClientRect(); return [r.x - box.x, r.y - box.y, r.width, r.height].map(Math.round); }; const own = getComputedStyle(part), edge = Math.max(parseFloat(own.borderLeftWidth), parseFloat(own.borderTopWidth)); return { look: h.dataset.look, edge, title: of('title').slice(0, 2), stage: of('stage'), groups: of('groups')[3], high: Math.min(...[...part.querySelectorAll('[data-group]')].map((b: any) => b.offsetHeight)), fits: part.querySelector('[data-el="groups"]').scrollWidth <= part.querySelector('[data-el="groups"]').clientWidth + 1 }; }));
      for (const h of await page.locator('.host[data-kind="sphere"]').all()) await h.scrollIntoViewIfNeeded();
      const first = await places();
      expect(first.map(p => p.look)).toEqual(LOOKS);
      for (const p of first) {
        expect(p.high, p.look).toBeGreaterThanOrEqual(44);
        if (width === 360) expect(p.fits, `${p.look}: five groups on a phone`).toBe(true);
        expect(Math.max(...p.stage.map((v, i) => Math.abs(v - first[0].stage[i])), ...p.title.map((v, i) => Math.abs(v - first[0].title[i]))), p.look).toBeLessThanOrEqual(6 + 2 * p.edge);
      }
      await page.evaluate(() => { for (const h of document.querySelectorAll('.host[data-kind="sphere"]')) { const part = (h as any).shadowRoot.querySelector('[data-part]'); part.querySelector('[role="option"]').click(); } });
      await pause(page, 100);
      expect(await places()).toEqual(first);
    }
  });
  // the letters and the plate of a look decide how large a name is, so the places are asked in each look, with the ball beside it
  for (const mode of ['light', 'dark'] as const) test(`${mode}: in each look at 390 px a name covers no mark and no other name, at rest and with one chosen`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 500 }); test.slow();
    await page.route('http://look.test/**', r => { const path = new URL(r.request().url()).pathname.slice(1); return path === 'page.html' ? r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>look</title><body style="margin:0">' }) : r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) }); });
    await page.goto('http://look.test/page.html');
    for (const look of LOOKS) {
      const dir = existsSync(new URL(`fronts/${look}/`, UI)) ? `fronts/${look}` : `concepts/${look}`;
      const base = based(dir, 'sphere'), seen = await page.evaluate(async ([dir, mode, html, base]) => {
        const css = async (f: string) => (await fetch(`/${f}`)).text(), host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet();
        sheet.replaceSync((await Promise.all(['lib/lib.css', 'lib/instruments/sphere.css', `${dir}/design/tokens.css`, `${dir}/components.css`, ...base === null ? [`${dir}/instruments/sphere.css`] : []].map(css))).concat(base ?? '').join('\n').replace(/@font-face\s*\{[^}]*\}/g, ''));
        root.adoptedStyleSheets = [sheet]; host.dataset.mode = mode; host.style.cssText = 'width:390px;height:460px'; root.innerHTML = `<div style="height:100%">${base === null ? html.replace('data-el="sphere"', 'data-el="sphere" data-part="sphere" aria-label="Garden"') : html}</div>`; document.body.replaceChildren(host);
        const load = (f: string) => import(f), [sphere, { look = null, plain = null }, { mount }, { garden }] = await Promise.all(['/lib/instruments/sphere.js', base === null ? `/${dir}/instruments/sphere.js` : '/lib/draw/sphere-ink.js', '/lib/core.js', '/gallery/board_data.js'].map(load));
        const part: any = root.querySelector('[data-part]'), data = garden(), stop = mount(root), found: any[] = []; let ball: any;
        sphere.fill(part, data); const draws = look ?? plain; sphere.wear(part, { ...draws, frame(p: any, b: any, ...more: any[]) { ball = b; return draws.frame(p, b, ...more); } });
        for (const id of [null, 'rose', 'garlic']) {
          sphere.select(part, id);
          // until the names are there and stand: the first picture of a cold browser comes late. When none come, the count below says so
          const tags = () => [...part.querySelectorAll('[data-el="names"] > [data-id]')].map((n: any) => n.dataset.id + n.style.transform).join(); let was = '', same = 0;
          for (const from = performance.now(); same < 5 && performance.now() - from < 5000;) { await new Promise(r => requestAnimationFrame(() => setTimeout(r, 25))); const now = tags(); same = now && now === was && (ball?.chosen ?? -1) === (id === null ? -1 : data.points.findIndex((p: any) => p.id === id)) ? same + 1 : 0; was = now; }
          const s = part.querySelector('[data-el="stage"]').getBoundingClientRect(), bad: string[] = [], all = [...part.querySelectorAll('[data-el="names"] > [data-id]')].map((n: any) => ({ text: n.textContent, i: data.points.findIndex((p: any) => p.name === n.textContent), r: n.getBoundingClientRect() }));
          for (const [k, { text, i, r }] of all.entries()) {
            for (const o of all.slice(k + 1)) if (r.left < o.r.right && o.r.left < r.right && r.top < o.r.bottom && o.r.top < r.bottom) bad.push(`${text} and ${o.text}`);
            for (let j = 0; j < ball.n; j++) { if (j === i || ball.z[j] <= 0 || !ball.named[j] && !ball.near[j]) continue; if (i === ball.chosen && !ball.near[j]) continue; /* what is chosen may cover a mark that the choice made dim, when it has no other room */ const X = s.x + s.width / 2 + ball.x[j], Y = s.y + s.height / 2 + ball.y[j]; if (Math.hypot(Math.max(r.left - X, 0, X - r.right), Math.max(r.top - Y, 0, Y - r.bottom)) < ball.r[j] * 1.6 + 1) bad.push(`${text} on ${data.points[j].name}`); }
          }
          found.push({ bad, names: all.length, chosen: id === null || all.some(a => a.i === ball.chosen) });
        }
        stop(); return found;
      }, [dir, mode, base?.html ?? read(`${dir}/instruments/sphere.html`), base?.css ?? null] as const);
      for (const [n, one] of seen.entries()) { expect(one.bad, `${look} ${n}`).toEqual([]); expect(one.chosen, `${look} ${n}: the name of what is chosen`).toBe(true); expect(one.names, `${look} ${n}: names`).toBeGreaterThanOrEqual(look === 'tube' ? 2 : 4) /* its names have no ground, so they keep off the lines too */; }
    }
  });
  test('each look: a tap chooses the same point, its links and names are there, a free place gives it back; the drawing fills the round, and it is another one with one chosen and with a group away', async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(PAGE);
    for (const look of LOOKS) {
      const h = host(page, look), q = (n: string) => h.locator(`[data-el="${n}"]`), shot = async () => { await pause(page, 120); return q('ball').evaluate((c: HTMLCanvasElement) => { const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let ink = 0, sum = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 20) { ink++; sum = (sum * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) % 1e9; } return { ink: ink / (c.width * c.height), sum }; }); };
      await h.scrollIntoViewIfNeeded(); await pause(page, 200);
      const rest = await shot();
      expect(rest.ink, `${look}: something is drawn`).toBeGreaterThan(0.01);
      const r = (await q('stage').boundingBox())!, name = await q('names').locator('> *', { hasText: /^Apple$/i }).boundingBox();
      expect(name, `${look}: a name at rest`).not.toBeNull();
      // where the point is, says the mark of the keys: a name can stand on each side of it
      await q('list').focus();
      for (let i = 0; i < 20 && !/^Apple,/.test(await q('list').evaluate((l: HTMLElement) => (l.getRootNode() as ShadowRoot).getElementById(l.getAttribute('aria-activedescendant')!)?.textContent ?? '')); i++) await page.keyboard.press('a');
      await pause(page, 120);
      const mark = (await q('mark').boundingBox())!;
      await page.mouse.click(mark.x + mark.width / 2 - 5, mark.y + mark.height / 2 + 4);
      await expect(q('title'), look).toHaveText('Apple');
      await expect(q('names').locator('[data-chosen]'), look).toHaveCount(1); // the names come one frame after the look
      const one = await shot();
      expect(one.sum, `${look}: chosen is seen`).not.toBe(rest.sum);
      await page.mouse.click(r.x + 14, r.y + 14);
      await expect(q('title'), look).toHaveText('Garden');
      const back = await shot();
      await h.getByRole('button', { name: 'Fruit' }).click();
      await expect(h.getByRole('button', { name: 'Fruit' })).toHaveAttribute('aria-pressed', 'false');
      expect((await shot()).sum, `${look}: a group that is away is seen`).not.toBe(back.sum);
    }
  });
  for (const mode of ['light', 'dark'] as const) test(`${mode}: each word on its plate has 4.5:1, a word of 24 px 3:1; and the mark of the keys has 3:1`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: mode });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(PAGE);
    await drawnAfter(page, 1000); // esc changes its colours in one step after 0.7 s
    for (const look of LOOKS) {
      const h = host(page, look);
      await h.scrollIntoViewIfNeeded(); await pause(page, 150);
      for (const state of ['rest', 'chosen'] as const) {
        if (state === 'chosen') { await h.locator('[data-el="list"]').evaluate((l: any) => l.focus()); await page.keyboard.press('Home'); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); await pause(page, 900); }
        const list = await h.evaluate((el: any) => { const root = el.shadowRoot, r0 = el.getBoundingClientRect(); return [...root.querySelectorAll('[data-el="title"], [data-el="note"], [data-el="names"] > *, [data-group] > span')].map((e: any) => { const range = document.createRange(), s = getComputedStyle(e); range.selectNodeContents(e); const r = range.getBoundingClientRect(), b = e.getBoundingClientRect(); return { name: e.textContent, size: parseFloat(s.fontSize), bold: +s.fontWeight >= 700, color: s.color, x: r.x - r0.x, y: r.y - r0.y, w: Math.min(r.width, b.right - r.x), h: r.height }; }); });
        await h.evaluate((el: any) => { const s = new CSSStyleSheet(); s.replaceSync(':is([data-el="title"], [data-el="note"], [data-el="names"] > *, [data-group] > span) { color: transparent !important; text-decoration-color: transparent !important; transition: none !important }'); el.shadowRoot.adoptedStyleSheets = [s]; });
        const shot = (await h.screenshot({ scale: 'css' })).toString('base64');
        await h.evaluate((el: any) => { el.shadowRoot.adoptedStyleSheets = []; });
        const found = await page.evaluate(async ([shot, list]) => {
          const i = new Image(); i.src = `data:image/png;base64,${shot}`; await i.decode();
          const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d', { willReadFrequently: true })!; c.drawImage(i, 0, 0);
          const light = (...rgb: number[]) => rgb.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
          return list.map(({ name, size, bold, color, x, y, w, h }) => { const dot = new OffscreenCanvas(1, 1).getContext('2d')!; dot.fillStyle = color; dot.fillRect(0, 0, 1, 1); const k = dot.getImageData(0, 0, 1, 1).data, a = k[3] / 255, d = c.getImageData(Math.max(0, Math.floor(x)), Math.floor(y + 2), Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h - 4))).data, all: number[] = []; for (let j = 0; j < d.length; j += 4) { const back = light(d[j], d[j + 1], d[j + 2]), word = light(...[0, 1, 2].map(n => k[n] * a + d[j + n] * (1 - a))); all.push((Math.max(back, word) + 0.05) / (Math.min(back, word) + 0.05)); } return { name, need: size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5, contrast: all.sort((a, b) => a - b)[all.length >> 1] }; });
        }, [shot, list] as const);
        expect.soft(found.filter(f => f.contrast < f.need).map(f => `${look} ${state} ${f.name}: ${f.contrast.toFixed(2)}`)).toEqual([]);
      }
      // the mark: a ring of pixels that changes by 3:1 when it goes
      const mark = await h.locator('[data-el="mark"]').boundingBox(), clip = { x: Math.max(0, mark!.x - 6), y: mark!.y - 6, width: Math.min(56, 360 - Math.max(0, mark!.x - 6)), height: 56 };
      await expect(h.locator('[data-el="mark"]'), look).toBeVisible();
      const seen = async (hidden: boolean) => { await h.locator('[data-el="mark"]').evaluate((m: any, hidden) => { m.style.opacity = hidden ? '0' : ''; }, hidden); return (await page.screenshot({ clip, scale: 'css' })).toString('base64'); };
      const area = await page.evaluate(async ([a, b]) => { const get = async (s: string) => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }; const light = (d: Uint8ClampedArray, j: number) => [0, 1, 2].map(n => d[j + n] / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, k) => s + v * [0.2126, 0.7152, 0.0722][k], 0); const [p, q] = [await get(a), await get(b)]; let n = 0; for (let j = 0; j < p.length; j += 4) { const [x, y] = [light(p, j), light(q, j)]; if ((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 3) n++; } return n; }, [await seen(false), await seen(true)]);
      expect.soft(area, `${look}: the mark`).toBeGreaterThanOrEqual(64);
      await seen(false);
    }
  });
  test('axe finds no fault, at rest and with one chosen', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(PAGE);
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core') });
    for (let i = 0; i < 2; i++) {
      const found = await page.evaluate(async () => (await (window as any).axe.run('main', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'], rules: { 'color-contrast': { enabled: false } } })).violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => `${n.target.flat().join(' ')} ${n.failureSummary}`).join(' | ')}`));
      expect(found).toEqual([]);
      await page.evaluate(() => { for (const h of document.querySelectorAll('.host[data-kind="sphere"]')) (h as any).shadowRoot.querySelector('[role="option"]').click(); });
    }
  });
});
