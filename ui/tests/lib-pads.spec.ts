// The touch pad and the harmony pad of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, then all looks of each on the page of docs/plans/i4/.
// FAULT=<n> plants one fault of docs/plans/i3/faults.mjs in the files that the page gets: then a test here must be red.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/i3/faults.mjs';
import { LOOKS } from './looks';

const UI = new URL('../', import.meta.url), fault = FAULTS[Number(process.env.FAULT) - 1];
const read = (path: string) => {
  const text = readFileSync(new URL(path, UI), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, fault.to);
};
const PAD = 'lib/instruments/touch-pad.html', LANES = 'lib/instruments/harmony-pad.html', TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
// a pad and nothing else, in the layout of the library: the surface is 300 px wide and 200 px high, 20 px from the corner; a wide lane is three times a thin one: 200 / 16
const LOOK = `body { margin: 0; min-height: 200vh } [data-part] { position: absolute; left: 8px; top: 8px; width: 324px; height: 224px !important } [data-part]:has([data-el="chord"]) { top: -40px; height: 272px !important } i, output, span { font-size: 0 } i { display: block }`;
const several = (n: number) => read(PAD).replace('<i data-el="finger"></i>', '<i data-el="finger"></i>'.repeat(n));

async function open(page: Page, html = read(PAD), shadow = false) {
  await page.route('http://pad.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const styles = `<style>${read('lib/instruments/touch-pad.css')}${LOOK}</style>`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>pad</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import * as pads from './lib/instruments/touch-pad.js'; import { mount } from './lib/core.js';
      const host = document.getElementById('host'), root = host.shadowRoot ?? document; Object.assign(window, { pads, root, box: host.shadowRoot ?? host, told: [], times: [], own: [] });
      let task = null; for (const type of ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'keyup']) addEventListener(type, e => { task = e; e.heard = performance.now(); const c = new MessageChannel(); c.port1.onmessage = () => { if (task === e) task = null; }; c.port2.postMessage(0); }, true);
      root.addEventListener('partchange', e => { const { item, ...rest } = e.detail; told.push({ ...rest, same: !!task }); if (task) { const now = performance.now(); times.push(now - task.timeStamp); own.push(now - task.heard); } });
      window.stop = mount(root); window.ready = true;</script></html>` });
  });
  await page.goto('http://pad.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
type Told = { phase: string; finger: number; x: number; y: number; at: { x: number; y: number }; lane?: string; crossed: boolean; by: string; same: boolean };
const told = (page: Page) => page.evaluate(() => (window as any).told as Told[]);
const clear = (page: Page) => page.evaluate(() => { (window as any).told.length = 0; });
const line = (t: Told) => `${t.phase} ${t.finger}: ${t.x} ${t.y}`;
const lines = async (page: Page) => (await told(page)).map(line);
/** What one sees: the values of the ranges, --x and --y of the part, the fingers that are down, and if the part is. */
const state = (page: Page) => page.evaluate(() => { const q = (s: string) => [...(window as any).root.querySelectorAll(s)] as HTMLElement[], part = q('[data-part]')[0], n = (e: HTMLElement, a: string) => Math.round(+e.style.getPropertyValue(a) * 100) / 100;
  return { values: [q('[data-el="x"]')[0], q('[data-el="y"]')[0]].map((r: any) => +r.value), part: [n(part, '--x'), n(part, '--y')], down: q('[data-el="finger"][data-down]').map(f => [n(f, '--x'), n(f, '--y')]), held: part.hasAttribute('data-down') }; });
const lit = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="lane"][data-hit]')].map((l: any) => l.dataset.value));
/** A place on the surface, 0 to 1 from the left and from the foot. */
const at = (x: number, y: number) => ({ x: 20 + 300 * x, y: 20 + 200 * (1 - y) });
/** Fingers. In Chromium real ones, through the browser's own input; WebKit has no such door, and gets the events that a finger makes. */
type Point = { x: number; y: number };
async function hand(page: Page) {
  const on = new Map<number, Point>();
  if (page.context().browser()!.browserType().name() !== 'chromium') {
    const send = (type: string, id: number, p: Point) => page.evaluate(([type, id, p]) => {
      const w = window as any, deep = (root: any): any => { const el = root.elementFromPoint(p.x, p.y); return el?.shadowRoot ? deep(el.shadowRoot) : el; }, target = type === 'pointerdown' ? deep(document) : w.held[id]; // a finger keeps the target of its touch
      (w.held ??= {})[id] = target;
      target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: id + 10, pointerType: 'touch', isPrimary: id === 1, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, clientX: p.x, clientY: p.y }));
    }, [type, id, p] as const);
    return { down: (id: number, p: Point) => { on.set(id, p); return send('pointerdown', id, p); }, move: (id: number, p: Point) => { on.set(id, p); return send('pointermove', id, p); }, up: (id: number) => send('pointerup', id, on.get(id)!) };
  }
  const cdp = await page.context().newCDPSession(page);
  const send = (type: string, points: [number, Point][]) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: points.map(([id, p]) => ({ id, ...p })) });
  return { down: (id: number, p: Point) => { on.set(id, p); return send('touchStart', [...on]); }, move: (id: number, p: Point) => { on.set(id, p); return send('touchMove', [...on]); }, up: (id: number) => { const p = on.get(id)!; on.delete(id); return send('touchEnd', on.size ? [[id, p]] : []); } };
}
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('a drag: both values with each move, in the task of the input; out of the pad it stays at the edge, and it comes back', async ({ page }) => {
    await open(page, read(PAD), shadow);
    const go = async (x: number, y: number) => page.mouse.move(at(x, y).x, at(x, y).y);
    await go(0.25, 0.5);
    await page.mouse.down();
    expect(await told(page)).toMatchObject([{ phase: 'down', finger: 0, x: 25, y: 50, at: { x: 0.25, y: 0.5 }, by: 'hand', same: true }]);
    expect(await state(page)).toEqual({ values: [25, 50], part: [0.25, 0.5], down: [[0.25, 0.5]], held: true });
    await go(0.5, 0.75);
    await page.mouse.move(500, 300); // out at the right, under the foot
    expect(await state(page)).toMatchObject({ values: [100, 0], down: [[1, 0]] });
    await go(0.1, 0.9);
    expect(await lines(page)).toEqual(['down 0: 25 50', 'move 0: 50 75', 'move 0: 100 0', 'move 0: 10 90']);
    expect((await told(page)).every(t => t.same)).toBe(true);
    await page.mouse.move(500, 10);
    await page.mouse.up();
    expect((await lines(page)).slice(-2)).toEqual(['move 0: 100 100', 'up 0: 100 100']);
    expect(await state(page), 'the value stays').toEqual({ values: [100, 100], part: [1, 1], down: [], held: false });
    await go(0.5, 0.5);
    await page.mouse.click(at(0.5, 0.5).x, at(0.5, 0.5).y, { button: 'right' });
    expect((await told(page)).length, 'the hand is up, and the other button of a mouse does not play').toBe(6);
  });
  test('lanes: a finger is in the lane under it, the wide ones too; it says when it crosses, and keeps its height when the chord is another', async ({ page }) => {
    await open(page, read(LANES), shadow);
    const go = async (y: number) => page.mouse.move(at(0.4, y).x, at(0.4, y).y);
    await go(2 / 16);
    await page.mouse.down();
    await go(1 / 16); await go(3.5 / 16); await go(5 / 16); await go(1.2);
    expect((await told(page)).map(t => [t.lane, t.crossed])).toEqual([['62', true], ['62', false], ['64', true], ['66', true], ['74', true]]);
    expect(await lit(page)).toEqual(['74']);
    await go(9 / 16);
    expect(await lit(page)).toEqual(['69']);
    await clear(page);
    // the next chord: nine lanes, and the finger does not move
    await page.evaluate(() => { const s = (window as any).root.querySelector('[data-el="surface"]'); s.querySelectorAll('[data-el="lane"]').forEach((l: any) => l.remove()); s.insertAdjacentHTML('afterbegin', [57, 59, 61, 62, 64, 66, 68, 69].map((n, i) => `<span data-el="lane" data-value="${n}"${[0, 2, 4, 7].includes(i) ? ' data-wide' : ''}>n${n}</span>`).join('')); });
    await expect.poll(() => lit(page)).toEqual(['64']);
    expect((await told(page)).map(t => [t.phase, t.lane, t.by, t.crossed, Math.round(t.y * 16)])).toEqual([['move', '64', 'app', true, 9]]);
    await page.mouse.up();
    expect(await lit(page)).toEqual([]);
    expect((await told(page)).at(-1)).toMatchObject({ phase: 'up', lane: '64' });
  });
  test('keys: one tab stop, arrows on both axes, the focus goes to the axis that moves, the ends, ten steps, and a finger as long as a key is down', async ({ page, browserName }) => {
    await open(page, read(PAD), shadow);
    const focus = () => page.evaluate(() => (window as any).root.activeElement?.dataset.el);
    const stops = () => page.evaluate(() => [...(window as any).root.querySelectorAll('input')].map((r: any) => r.tabIndex));
    expect(await stops()).toEqual([0, -1]);
    if (browserName === 'webkit') await page.locator('[data-el="x"]').focus(); else await page.keyboard.press('Tab');
    expect(await focus()).toBe('x');
    const values = async () => (await state(page)).values;
    for (const [key, want, axis] of [['ArrowRight', [71, 20], 'x'], ['ArrowLeft', [70, 20], 'x'], ['ArrowUp', [70, 21], 'y'], ['ArrowDown', [70, 20], 'y'], ['PageUp', [70, 30], 'y'], ['End', [70, 100], 'y'], ['Home', [70, 0], 'y'], ['Shift+ArrowLeft', [60, 0], 'x'], ['End', [100, 0], 'x'], ['ArrowRight', [100, 0], 'x']] as const) { await page.keyboard.press(key); expect(await values(), key).toEqual(want); expect(await focus(), key).toBe(axis); }
    await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowDown');
    expect(await stops(), 'the axis that moved last').toEqual([-1, 0]);
    await page.keyboard.press('ArrowRight');
    const all = await told(page);
    expect(all.map(t => t.phase).join(' ')).toBe(Array(13).fill('down up').join(' '));
    expect(all.every(t => t.by === 'key' && t.same)).toBe(true);
    await clear(page);
    await page.keyboard.down('Enter'); await page.keyboard.down('Enter');
    await page.keyboard.down('ArrowUp'); await page.keyboard.down('ArrowUp');
    expect((await state(page)).held).toBe(true);
    await page.keyboard.up('ArrowUp');
    expect((await state(page)).held, 'one key is still down').toBe(true);
    await page.keyboard.up('Enter');
    expect(await lines(page)).toEqual(['down 0: 100 0', 'move 0: 100 1', 'move 0: 100 2', 'up 0: 100 2']);
    await page.keyboard.down('ArrowLeft');
    await page.evaluate(() => (window as any).root.activeElement.blur());
    expect((await state(page)).held, 'the focus went while a key was down').toBe(false);
    await page.keyboard.up('ArrowLeft');
  });
});

test('a key that is held has the note until it goes up, also when Control and an arrow move the range meanwhile, as the browser itself does it', async ({ page }) => {
  await open(page, read(PAD));
  await page.locator('[data-el="x"]').focus();
  await page.keyboard.down('Enter');
  expect((await state(page)).held).toBe(true);
  // the pad leaves Control and an arrow to the browser: the range moves and says input, with no key of the pad
  await page.locator('[data-el="x"]').evaluate((r: HTMLInputElement) => { r.value = String(+r.value + 5); r.dispatchEvent(new Event('input', { bubbles: true, composed: true })); });
  await page.waitForTimeout(600);
  expect((await state(page)).held, 'after the 400 ms that a change of a screen reader holds the pad').toBe(true);
  await page.keyboard.up('Enter');
  expect((await state(page)).held).toBe(false);
});

test('PageDown goes ten steps down on the axis that has the focus, or three lanes; the space bar is a finger as long as it is down', async ({ page }) => {
  await open(page, read(PAD));
  const values = async () => (await state(page)).values;
  await page.locator('[data-el="x"]').focus(); await page.keyboard.press('PageDown');
  expect(await values()).toEqual([60, 20]);
  await page.locator('[data-el="y"]').focus(); await page.keyboard.press('PageDown');
  expect(await values()).toEqual([60, 10]);
  await page.keyboard.press('PageDown'); await page.keyboard.press('PageDown');
  expect(await values(), 'and not below the foot').toEqual([60, 0]);
  await clear(page);
  await page.keyboard.down('Space'); await page.keyboard.down('Space');
  expect((await state(page)).held).toBe(true);
  await page.keyboard.up('Space');
  expect((await state(page)).held).toBe(false);
  expect(await lines(page)).toEqual(['down 0: 60 0', 'up 0: 60 0']);
  expect(await page.evaluate(() => scrollY), 'the page stays').toBe(0);
  await open(page, read(LANES));
  await page.locator('[data-el="y"]').focus();
  for (const key of ['End', 'PageDown']) await page.keyboard.press(key);
  expect((await told(page)).filter(t => t.phase === 'down').map(t => t.lane)).toEqual(['74', '69']);
});

test('keys go from lane to lane, and say the name of the lane', async ({ page }) => {
  await open(page, read(LANES));
  await page.locator('[data-el="y"]').focus();
  const said = () => page.locator('[data-el="y"]').getAttribute('aria-valuetext');
  expect(await said()).toBe('E');
  for (const [key, want] of [['ArrowUp', 'F# · 3rd'], ['ArrowUp', 'G'], ['ArrowDown', 'F# · 3rd'], ['PageUp', 'B'], ['End', 'D · root'], ['ArrowUp', 'D · root'], ['Home', 'D · root'], ['ArrowUp', 'E']]) { await page.keyboard.press(key); expect(await said(), key).toBe(want); }
  expect((await told(page)).filter(t => t.phase === 'down').map(t => t.lane)).toEqual(['66', '67', '66', '71', '74', '74', '62', '64']);
  await page.keyboard.press('ArrowRight');
  expect((await told(page)).at(-1)).toMatchObject({ x: 51, lane: '64' });
  const chosen = () => page.locator('[data-chosen]').evaluateAll(all => all.map(l => (l as HTMLElement).dataset.value));
  expect(await chosen(), 'the lane that Enter would play').toEqual(['64']);
  await page.mouse.click(at(0.5, 0.9).x, at(0.5, 0.9).y);
  expect(await chosen(), 'a hand needs no mark').toEqual([]);
});

test('a tap gives the pad the keys and no mark of the focus; the first key shows it, and it goes with the focus', async ({ page }) => {
  await open(page);
  const mark = () => page.evaluate(() => [(document.activeElement as HTMLElement).dataset.el, document.querySelector('[data-part]')!.getAttribute('data-focus')]);
  await page.mouse.click(at(0.5, 0.5).x, at(0.5, 0.5).y);
  expect(await mark()).toEqual(['x', null]);
  await page.keyboard.press('ArrowUp');
  expect(await mark()).toEqual(['y', 'y']);
  await page.mouse.click(at(0.5, 0.5).x, at(0.5, 0.5).y);
  expect(await mark()).toEqual(['y', null]);
  await page.locator('[data-el="x"]').focus();
  expect(await mark()).toEqual(['x', 'x']);
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  expect((await mark())[1]).toBe(null);
});

test('the lanes have their places from the library: a wide one is three thin ones; with data-at each goes halfway to the next note, and the keys go to the note', async ({ page }) => {
  await open(page, read(LANES));
  const boxes = () => page.locator('[data-el="lane"]').evaluateAll(all => all.map(l => { const r = l.getBoundingClientRect(); return [220 - r.bottom, r.height].map(v => Math.round(v * 10) / 10); }));
  expect((await boxes()).slice(0, 3)).toEqual([[0, 37.5], [37.5, 12.5], [50, 37.5]]);
  await page.evaluate(() => { const y = document.querySelector('[data-el="y"]') as HTMLInputElement; y.max = '10'; y.value = '1'; const all = [...document.querySelectorAll('[data-el="lane"]')] as HTMLElement[]; all.slice(4).forEach(l => l.remove()); [1, 2, 6, 9].forEach((at, i) => { all[i].dataset.at = String(at); }); });
  await expect.poll(boxes).toEqual([[0, 30], [30, 50], [80, 70], [150, 50]]);
  await page.locator('[data-el="y"]').focus();
  await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
  expect((await told(page)).filter(t => t.phase === 'down').map(t => [t.y, t.lane])).toEqual([[2, '64'], [6, '66']]);
});

test('names: a group with two ranges, their names, their words, and the change of a screen reader is a short touch', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('group', { name: 'Filter' })).toMatchAriaSnapshot(`- group "Filter":\n  - text: Tone\n  - status: "70"\n  - text: Edge\n  - status: "20"\n  - slider "Tone": "70"\n  - slider "Edge": "20"`);
  expect(await page.locator('[data-el="y"]').getAttribute('aria-orientation')).toBe('vertical');
  await page.locator('[data-el="y"]').evaluate((r: HTMLInputElement) => { r.dataset.text = '{value} percent'; r.value = '60'; r.dispatchEvent(new Event('input', { bubbles: true })); });
  expect(await told(page)).toMatchObject([{ phase: 'down', x: 70, y: 60, by: 'click' }]);
  await expect.poll(async () => (await told(page)).length).toBe(2);
  expect((await told(page))[1]).toMatchObject({ phase: 'up', x: 70, y: 60 });
  expect(await page.locator('[data-el="y"]').getAttribute('aria-valuetext')).toBe('60 percent');
  await expect(page.locator('[data-el="y-value"]')).toHaveText('60 percent');
});

test('data-release="home": the values go home when the last finger is up; the range has steps, the finger has none', async ({ page }) => {
  await open(page, several(2).replace('"stay"', '"home"').replace('max="100" value="70"', 'max="100" step="25" value="50"'));
  await page.mouse.move(at(0.9, 0.61).x, at(0.9, 0.61).y);
  await page.mouse.down();
  expect((await told(page))[0]).toMatchObject({ x: 100, y: 61 });
  expect(await state(page)).toMatchObject({ values: [100, 61], part: [1, 0.61], down: [[0.9, 0.61]] });
  await page.mouse.up();
  expect((await told(page)).at(-1)).toMatchObject({ phase: 'up', x: 50, y: 20 });
  expect(await state(page)).toEqual({ values: [50, 20], part: [0.5, 0.2], down: [], held: false });
});

test.describe('touch', () => {
  test.use({ hasTouch: true });
  test('four fingers at once, each with its number; a fifth is not heard; the number of a finger that went up is free again', async ({ page }) => {
    await open(page, several(4));
    const fingers = await hand(page);
    for (let i = 0; i < 5; i++) await fingers.down(i + 1, at(0.1 + 0.2 * i, 0.5));
    expect(await lines(page)).toEqual(['down 0: 10 50', 'down 1: 30 50', 'down 2: 50 50', 'down 3: 70 50']);
    expect((await state(page)).down.length).toBe(4);
    await clear(page);
    await fingers.move(3, at(0.55, 0.8));
    await expect.poll(() => lines(page)).toEqual(['move 2: 55 80']);
    expect((await state(page)).down).toEqual([[0.1, 0.5], [0.3, 0.5], [0.55, 0.8], [0.7, 0.5]]);
    await fingers.up(2);
    expect(await state(page), 'the values are those of the finger that moved last').toMatchObject({ values: [55, 80], down: [[0.1, 0.5], [0.55, 0.8], [0.7, 0.5]] });
    await fingers.down(6, at(0.2, 0.2));
    expect((await lines(page)).slice(1)).toEqual(['up 1: 55 80', 'down 1: 20 20']);
    expect((await state(page)).values).toEqual([20, 20]);
    await fingers.up(6);
    expect((await state(page)).values, 'the last one is up: those of the finger that moved before it').toEqual([55, 80]);
    expect((await lines(page)).at(-1)).toBe('up 1: 55 80');
    for (const id of [1, 3, 4, 5]) await fingers.up(id);
    expect((await state(page)).held).toBe(false);
  });
  test('a second finger on a pad for one is not heard, and does not stop the first', async ({ page }) => {
    await open(page);
    const fingers = await hand(page);
    await fingers.down(1, at(0.2, 0.2)); await fingers.down(2, at(0.8, 0.8)); await fingers.move(2, at(0.7, 0.7)); await fingers.move(1, at(0.3, 0.3)); await fingers.up(2);
    await expect.poll(() => lines(page)).toEqual(['down 0: 20 20', 'move 0: 30 30']);
    expect((await state(page)).held).toBe(true);
    await fingers.up(1);
    expect((await state(page)).held).toBe(false);
  });
  test('a drag on the pad does not scroll the page, up, down and out of it; beside the pad the page scrolls', async ({ page }) => {
    await open(page);
    const fingers = await hand(page);
    await fingers.down(1, at(0.5, 0.1));
    for (let i = 1; i < 12; i++) await fingers.move(1, at(0.5, 0.1 + i * 0.12));
    await fingers.up(1);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect((await told(page)).at(-1)).toMatchObject({ phase: 'up', y: 100 });
    expect(await page.evaluate(() => { const q = (s: string) => getComputedStyle(document.querySelector(s)!).touchAction; return [q('[data-el="surface"]'), q('[data-part]')]; })).toEqual(['none', 'auto']);
  });
  test('the time from the touch to the event, in 40 touches and in a drag of 120 moves: the same task, and the library takes under 2 ms of it', async ({ page }) => {
    await open(page, read(LANES));
    const fingers = await hand(page), middle = (list: number[]) => [...list].sort((a, b) => a - b)[list.length >> 1].toFixed(2), worst = (list: number[]) => Math.max(...list).toFixed(2);
    for (let i = 0; i < 40; i++) { await fingers.down(1, at(0.1, 0.1)); await fingers.up(1); }
    const first = await page.evaluate(() => { const w = window as any, down = w.times.filter((_: number, i: number) => w.told[i].phase === 'down'); for (const list of [w.times, w.own, w.told]) list.length = 0; return down as number[]; });
    await fingers.down(1, at(0.1, 0.1));
    for (let i = 1; i <= 120; i++) await fingers.move(1, at(0.1 + 0.8 * i / 120, 0.5 + 0.4 * Math.sin(i / 9)));
    await fingers.up(1);
    const { times, own, all } = await page.evaluate(() => { const { times, own, told } = window as any; return { times, own, all: told }; }) as { times: number[]; own: number[]; all: Told[] };
    console.log(`40 touches. Touch to event: median ${middle(first)} ms, worst ${worst(first)} ms. ${all.length} events in a drag of 120 moves, which the browser gives with its frames. Input to event: median ${middle(times)} ms, worst ${worst(times)} ms. Of that the library: median ${middle(own)} ms, worst ${worst(own)} ms`);
    expect(first.length).toBe(40);
    expect(all.length).toBeGreaterThan(20);
    expect(all.every(t => t.same)).toBe(true);
    expect(+middle(own)).toBeLessThan(2);
  });
});

test('a pad that comes later plays; one that goes away under a finger says that the finger is up', async ({ page }) => {
  await open(page, '<p>empty</p>');
  await page.evaluate(html => (window as any).box.append(document.createRange().createContextualFragment(html)), read(PAD));
  await expect(page.locator('[data-part]')).toHaveAttribute('role', 'group');
  await expect(page.getByRole('slider', { name: 'Edge' })).toHaveCount(1);
  await page.mouse.move(at(0.3, 0.4).x, at(0.3, 0.4).y);
  await page.mouse.down();
  expect(await lines(page)).toEqual(['down 0: 30 40']);
  await page.evaluate(() => { const part = document.querySelector('[data-part]')!; (window as any).last = []; part.addEventListener('partchange', (e: any) => (window as any).last.push(e.detail.phase)); part.remove(); });
  await page.mouse.move(400, 300);
  await page.mouse.up();
  expect(await page.evaluate(() => (window as any).last)).toEqual(['up']);
});

for (const how of ['the pad', 'a box round it', 'the host of its shadow root'] as const) test.describe(`${how} leaves the page under a finger`, () => {
  test.use({ hasTouch: true });
  test('"up" comes with no further move, one time, for each finger and for a key that is held; also when it goes in the task of the touch', async ({ page }) => {
    const fresh = async () => {
      await open(page, `<div id="round">${several(3)}</div>`, how === 'the host of its shadow root');
      await page.evaluate(how => { const w = window as any, part = w.root.querySelector('[data-part]'); Object.assign(w, { last: [], part, leave: () => (how === 'the pad' ? part : how === 'a box round it' ? part.parentNode : w.root.host).remove() }); part.addEventListener('partchange', (e: any) => w.last.push(`${e.detail.phase} ${e.detail.finger} ${e.detail.by}`)); }, how);
      return hand(page);
    };
    const last = () => page.evaluate(() => [...(window as any).last] as string[]), rest = () => page.evaluate(() => { const { pads, part } = window as any; return [pads.fingersOf(part).length, part.hasAttribute('data-down')]; });
    const touch = await fresh();
    await page.locator('[data-el="x"]').focus(); await page.keyboard.down('Enter');
    await touch.down(1, at(0.3, 0.4)); await touch.down(2, at(0.7, 0.4));
    expect(await last()).toEqual(['down 0 key', 'down 1 hand', 'down 2 hand']);
    await page.evaluate(async () => { const w = window as any; for (let n = 0; n < 3; n++) await new Promise(requestAnimationFrame); w.last.length = 0; w.leave(); }); // not in the frame after the touch: later
    await expect.poll(async () => (await last()).sort(), 'the fingers are still on the glass').toEqual(['up 0 key', 'up 1 hand', 'up 2 hand']);
    expect(await rest()).toEqual([0, false]);
    await touch.up(1); await touch.up(2); await page.keyboard.up('Enter');
    await page.waitForTimeout(80);
    expect((await last()).length, 'one time').toBe(3);
    const next = await fresh();
    await page.evaluate(() => { const w = window as any; w.part.addEventListener('partchange', () => w.leave(), { once: true }); });
    await next.down(1, at(0.3, 0.4));
    await expect.poll(last, 'the touch itself takes the pad away').toEqual(['down 0 hand', 'up 0 hand']);
    expect(await rest()).toEqual([0, false]);
  });
});

test('stop() of mount under a finger: the finger is up, and no frame runs after it', async ({ page }) => {
  await page.addInitScript(() => { const raf = requestAnimationFrame.bind(window), w = window as any; w.frames = 0; w.requestAnimationFrame = (f: FrameRequestCallback) => { w.frames++; return raf(f); }; });
  await open(page);
  await page.mouse.move(at(0.3, 0.4).x, at(0.3, 0.4).y); await page.mouse.down();
  await page.evaluate(() => (window as any).stop());
  await expect.poll(() => lines(page)).toEqual(['down 0: 30 40', 'up 0: 30 40']);
  await page.mouse.up(); await page.waitForTimeout(80);
  const frames = () => page.evaluate(() => (window as any).frames), rest = await frames();
  await page.waitForTimeout(150);
  expect(await frames()).toBe(rest);
});

test('off, refused, and drawn by the app', async ({ page }) => {
  await open(page);
  const tap = async (x: number, y: number) => { await page.mouse.move(at(x, y).x, at(x, y).y); await page.mouse.down(); };
  await page.locator('[data-part]').evaluate(e => e.setAttribute('aria-disabled', 'true'));
  await tap(0.5, 0.5); expect((await state(page)).held).toBe(false); await page.mouse.up();
  await page.locator('[data-el="x"]').focus(); await page.keyboard.press('ArrowRight');
  expect(await lines(page)).toEqual([]);
  expect((await state(page)).values).toEqual([70, 20]);
  await page.locator('[data-part]').evaluate(e => { e.removeAttribute('aria-disabled'); (window as any).no = (e: Event) => e.preventDefault(); document.addEventListener('partchange', (window as any).no); });
  await tap(0.5, 0.5); await page.mouse.move(at(0.6, 0.6).x, at(0.6, 0.6).y); await page.mouse.up();
  expect(await lines(page), 'refused when it comes down: it is not heard again').toEqual(['down 0: 50 50']);
  expect(await state(page)).toEqual({ values: [70, 20], part: [0.7, 0.2], down: [], held: false });
  await page.evaluate(() => { document.removeEventListener('partchange', (window as any).no); document.querySelector('[data-part]')!.setAttribute('data-controlled', ''); });
  await clear(page);
  await tap(0.5, 0.5); await page.mouse.move(at(0.6, 0.6).x, at(0.6, 0.6).y); await page.mouse.up();
  expect(await lines(page)).toEqual(['down 0: 50 50', 'move 0: 60 60', 'up 0: 60 60']);
  expect(await state(page), 'the app writes, not the library').toEqual({ values: [70, 20], part: [0.7, 0.2], down: [], held: false });
});

test('a value of the app is drawn and sends nothing; the hand has the pad before the app', async ({ page }) => {
  await open(page, read(LANES));
  const app = (...to: number[]) => page.evaluate(to => { const w = window as any; w.pads.place(w.root.querySelector('[data-part]'), ...to); }, to), hit = () => page.locator('[data-part]').getAttribute('data-hit');
  await app(80, 0.3);
  expect(await state(page)).toMatchObject({ values: [80, 0.3], part: [0.8, 0.3], held: false });
  expect([await hit(), await lit(page), await told(page)]).toEqual(['app', ['66'], []]);
  await page.mouse.move(at(0.2, 0.05).x, at(0.2, 0.05).y); await page.mouse.down();
  await app(10, 0.9);
  expect([await hit(), await lit(page), (await state(page)).values[0]]).toEqual(['hand', ['62'], 20]);
  await page.mouse.up();
  await app(10, 0.9); await app();
  expect([await hit(), await lit(page)]).toEqual([null, []]);
});

test('the drawing of a look: it hears each move and less motion; its frames run while a finger is down or it asks for more, and at rest there are none', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const w = window as any; Object.assign(w, { moves: [], frames: 0, more: 0 }); w.pads.wear(w.root.querySelector('[data-part]'), { move: (_: any, f: any, d: any, still: boolean) => w.moves.push([d.phase, f.slot, still]), frame: () => { w.frames++; return w.more-- > 0; } }); });
  const frames = () => page.evaluate(() => (window as any).frames as number);
  await page.waitForTimeout(80);
  expect(await frames(), 'one, when it is put on').toBeLessThanOrEqual(2);
  await page.mouse.move(at(0.5, 0.5).x, at(0.5, 0.5).y); await page.mouse.down();
  await page.waitForTimeout(150);
  const held = await frames();
  expect(held, 'a finger that is still').toBeGreaterThan(4);
  await page.evaluate(() => { (window as any).more = 5; });
  await page.mouse.up();
  await page.waitForTimeout(250);
  const rest = await frames();
  await page.waitForTimeout(150);
  expect(await frames(), 'at rest').toBe(rest);
  // a browser gives the setting to the page with its next frame, not at once
  const system = (on: boolean) => page.waitForFunction(on => matchMedia('(prefers-reduced-motion: reduce)').matches === on && new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))), on);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await system(true);
  await page.mouse.down(); await page.mouse.up();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await system(false);
  await page.locator('[data-part]').evaluate(e => e.setAttribute('data-still', ''));
  await page.mouse.down(); await page.mouse.up();
  expect(await page.evaluate(() => (window as any).moves)).toEqual([['down', 0, false], ['up', 0, false], ['down', 0, true], ['up', 0, true], ['down', 0, true], ['up', 0, true]]);
});

test('a form that is reset gives the pad its first values; a value that the app sets in code is drawn after sync()', async ({ page }) => {
  await open(page, `<form>${read(PAD)}</form>`);
  await page.mouse.click(at(0.3, 0.3).x, at(0.3, 0.3).y);
  expect((await state(page)).part).toEqual([0.3, 0.3]);
  await page.evaluate(() => document.querySelector('form')!.reset());
  await expect.poll(async () => (await state(page)).part).toEqual([0.7, 0.2]);
  await page.mouse.click(at(0.3, 0.3).x, at(0.3, 0.3).y);
  await page.evaluate(() => document.querySelector('form')!.reset());
  await expect.poll(async () => (await state(page)).part, 'a second time').toEqual([0.7, 0.2]);
});

test('after going away and back the values, the words and the place of the pad agree', async ({ page }) => {
  await open(page);
  await page.route('http://pad.test/other.html', r => r.fulfill({ contentType: 'text/html', body: '<title>other</title>' })); // the last route is asked first
  await page.mouse.click(at(0.3, 0.4).x, at(0.3, 0.4).y);
  await page.goto('http://pad.test/other.html'); await page.goBack(); await page.waitForFunction(() => (window as any).ready);
  await expect.poll(() => state(page)).toMatchObject({ values: [30, 40], part: [0.3, 0.4] });
});

// ---- the page of all looks ----
const PAGE = new URL('../../docs/plans/i4/pads.html', import.meta.url).href, CELLS = ['touch-pad', 'harmony-pad'].flatMap(pad => LOOKS.map(look => `[data-look="${look}"][data-pad="${pad}"]`));
const pixels = async (page: Page, cell: string) => (await page.locator(cell).screenshot()).toString('base64');
/** How many pixels are another colour in two pictures: more than 24 steps, all three channels together. A browser that paints a part of a gradient again gives it 3 steps beside the rest, and nobody sees that. */
const apart = (page: Page, a: string, b: string, steps = 24) => page.evaluate(async ([a, b, steps]) => {
  const [p, q] = await Promise.all([a, b].map(async src => { const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }));
  let other = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > +steps) other++;
  return other;
}, [a, b, steps] as [string, string, number]);
/** A look that goes from the colours of one mode to those of the other does it on its host. */
const settled = (page: Page, cell: string) => expect.poll(() => page.locator(cell).evaluate((h: HTMLElement) => h.getAnimations().length + h.shadowRoot!.getAnimations().length), { timeout: 12_000 }).toBe(0);
test.describe('all looks', () => {
  test.describe.configure({ timeout: 90_000 });
  for (const [width, height] of [[360, 740], [1440, 900]]) test(`the surface is in its look, large, and has the hand; the page asks for nothing, at ${width} px`, async ({ page }) => {
    const asked: string[] = [];
    page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) asked.push(r.url()); });
    await page.setViewportSize({ width, height });
    await page.goto(PAGE);
    for (const cell of CELLS) {
      const found = await page.locator(cell).evaluate((host: HTMLElement) => {
        host.scrollIntoView({ block: 'center' });
        const root = host.shadowRoot!, q = (s: string) => root.querySelector(`[data-el="${s}"]`)!, s = q('surface').getBoundingClientRect(), box = host.getBoundingClientRect(), lanes = [...root.querySelectorAll('[data-el="lane"]')];
        return { large: s.width >= 200 && s.height >= 200, inside: s.x >= box.x - 1 && s.right <= box.right + 1 && s.y >= box.y - 1 && s.bottom <= box.bottom + 1, own: [0.03, 0.5, 0.97].every(k => root.elementFromPoint(s.x + s.width * k, s.y + s.height * k) === q('surface')),
          touch: getComputedStyle(q('surface')).touchAction, low: host.dataset.pad === 'touch-pad' ? 16 : Math.min(...lanes.map(l => l.getBoundingClientRect().height)), names: ['x', 'y'].map(a => !!((q(a) as HTMLInputElement).getAttribute('aria-label') || root.getElementById(q(a).getAttribute('aria-labelledby')!)?.textContent)) };
      });
      expect(found, cell).toMatchObject({ large: true, inside: true, own: true, touch: 'none', names: [true, true] });
      expect(found.low, cell).toBeGreaterThanOrEqual(16);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(asked).toEqual([]);
  });
  // Pedro's rule: the UX is the same in each look, the UI adapts. All that a hand goes to has one place in all of them, and nothing of it moves under the fingers
  for (const [width, height] of [[360, 740], [1440, 900]]) test(`one layout in all looks, and no target moves or changes under four fingers, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(PAGE);
    const places = (cell: string) => page.locator(cell).evaluate((host: HTMLElement) => {
      const box = host.getBoundingClientRect(), all = [...host.shadowRoot!.querySelectorAll('[data-el="surface"], [data-el="lane"], [data-el="chord"], [data-el="x-label"], [data-el="y-label"]')] as HTMLElement[];
      // of a name the corner counts: its letters are of the look
      return all.map(e => { const r = e.getBoundingClientRect(), of = (v: number, all: number) => Math.round(v / all * 1000), name = e.dataset.el!.endsWith('label'); return [e.dataset.el, e.dataset.value ?? '', of(r.x - box.x, box.width), name && e.dataset.el === 'y-label' ? of(r.y - box.y, box.height) : of(r.bottom - box.y, box.height), name ? 0 : of(r.width, box.width), name ? 0 : of(r.height, box.height)].join(' '); }).sort();
    });
    for (const pad of ['touch-pad', 'harmony-pad']) {
      const cells = CELLS.filter(c => c.includes(pad)), first = await places(cells[0]);
      expect(first.length).toBe(pad === 'touch-pad' ? 3 : 10);
      for (const cell of cells) {
        const own = await places(cell);
        // the same things in the same order, and no place or size is 2 % of the tile from the first look
        expect(own.map(p => p.split(' ').slice(0, 2)), cell).toEqual(first.map(p => p.split(' ').slice(0, 2)));
        for (const [i, p] of own.entries()) p.split(' ').slice(2).forEach((v, n) => expect(Math.abs(+v - +first[i].split(' ')[n + 2]), `${cell} ${p}, in the first look ${first[i]}`).toBeLessThanOrEqual(20));
        const moved = await page.locator(cell).evaluate(async (host: HTMLElement) => {
          const root = host.shadowRoot!, s = root.querySelector('[data-el="surface"]')!, r = s.getBoundingClientRect(), all = [...root.querySelectorAll('[data-el="surface"], [data-el="lane"], [data-el="x-label"], [data-el="y-label"], .numbers')];
          const read = () => all.map(e => { const b = e.getBoundingClientRect(); return e.className.includes?.('numbers') ? `${b.right} ${b.bottom}` : `${b.x} ${b.y} ${b.width} ${b.height}`; }).join('|'), before = read();
          const send = (type: string, id: number, x: number, y: number) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 90 + id, button: type === 'pointermove' ? -1 : 0, buttons: 1, clientX: r.x + r.width * x, clientY: r.y + r.height * y }));
          const found = new Set<string>();
          for (const i of [0, 1, 2, 3]) send('pointerdown', i, 0.05 + i * 0.3, 0.1);
          for (let n = 1; n <= 12; n++) { for (const i of [0, 1, 2, 3]) send('pointermove', i, 0.05 + i * 0.3, 0.1 + 0.07 * n); await new Promise(requestAnimationFrame); found.add(read()); }
          for (const i of [0, 1, 2, 3]) send('pointerup', i, 0.5, 0.94);
          await new Promise(requestAnimationFrame); found.add(read());
          return [...found].filter(f => f !== before);
        });
        expect(moved, `${cell} under four fingers`).toEqual([]);
      }
    }
  });
  test('the show of four fast fingers is quiet: most of a touch pad looks as it does at rest, and the names are over the marks', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PAGE);
    for (const cell of CELLS.filter(c => c.includes('touch-pad'))) {
      const surface = page.locator(cell).locator('[data-el="surface"]');
      await surface.scrollIntoViewIfNeeded();
      await settled(page, cell);
      const shot = async () => (await surface.screenshot()).toString('base64'), rest = await shot();
      await surface.evaluate(async s => {
        const r = s.getBoundingClientRect(), send = (type: string, id: number, x: number, y: number) => s.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 90 + id, button: type === 'pointermove' ? -1 : 0, buttons: 1, clientX: r.x + r.width * x, clientY: r.y + r.height * y }));
        for (const i of [0, 1, 2, 3]) send('pointerdown', i, 0.1, 0.2 + i * 0.2);
        for (let n = 1; n <= 10; n++) { for (const i of [0, 1, 2, 3]) send('pointermove', i, 0.1 + 0.07 * n, 0.2 + i * 0.2 + 0.08 * Math.sin(n)); await new Promise(requestAnimationFrame); }
      });
      const box = (await surface.boundingBox())!, share = await apart(page, rest, await shot(), 60) / (box.width * box.height);
      if (process.env.SAY) console.log(cell, share.toFixed(3));
      expect(share, cell).toBeGreaterThan(0.001);
      expect(share, cell).toBeLessThan(0.12);
      expect(await surface.evaluate(s => [...s.querySelectorAll('[data-el="x-label"], [data-el="y-label"], .numbers')].map(e => [getComputedStyle(e).zIndex, getComputedStyle(e).backgroundColor !== 'rgba(0, 0, 0, 0)'].join())), cell).toEqual(Array(3).fill('1,true'));
    }
  });
  test.describe('a finger', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test('drags over each pad and out of it, and the page stays where it is; then the next chord, under the finger', async ({ page }) => {
      await page.goto(PAGE);
      const fingers = await hand(page);
      for (const cell of CELLS) {
        const r = await page.locator(cell).evaluate((h: HTMLElement) => { h.scrollIntoView({ block: 'center' }); const w = window as any; w.heard = []; h.shadowRoot!.addEventListener('partchange', (e: any) => w.heard.push([e.detail.phase, e.detail.by])); const b = h.shadowRoot!.querySelector('[data-el="surface"]')!.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
        const top = await page.evaluate(() => scrollY);
        await fingers.down(1, { x: r.x + r.w / 2, y: r.y + r.h * 0.8 });
        for (let i = 1; i <= 8; i++) { await fingers.move(1, { x: r.x + r.w * (0.5 + i / 40), y: r.y + r.h * (0.8 - i * 0.12) }); await page.waitForTimeout(16); }
        if (cell.includes('harmony')) { await page.evaluate(() => { (window as any).heard.length = 0; document.getElementById('chord')!.click(); }); await expect.poll(() => page.evaluate(() => (window as any).heard), { message: cell }).toEqual([['move', 'app']]); }
        await fingers.up(1);
        expect(await page.evaluate(() => (window as any).heard.at(-1)), cell).toEqual(['up', cell.includes('harmony') ? 'app' : 'hand']);
        expect(await page.evaluate(() => scrollY), cell).toBe(top);
      }
    });
  });
  for (const [mode, still] of [['light', false], ['dark', true]] as const) for (const look of LOOKS) test(`${look}, ${mode}${still ? ', less motion' : ''}: a finger is seen, its move too, it comes to rest, and each axis has its mark of the focus`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: still ? 'reduce' : 'no-preference', colorScheme: mode });
    // each frame that a drawing asks for is known until it has run: at rest there are none. A busy machine gives a frame late, so a while with no new one says nothing
    await page.addInitScript(() => { const raf = requestAnimationFrame.bind(window), no = cancelAnimationFrame.bind(window), w = window as any, open = new Set<number>(); w.asked = 0; w.open = open; w.painted = () => new Promise<void>(done => raf(() => raf(() => done())));
      w.requestAnimationFrame = (f: FrameRequestCallback) => { w.asked++; const id = raf(now => { open.delete(id); f(now); }); open.add(id); return id; }; w.cancelAnimationFrame = (id: number) => { open.delete(id); no(id); }; });
    await page.goto(PAGE);
    for (const cell of CELLS.filter(c => c.includes(`"${look}"`))) {
      const surface = page.locator(cell).locator('[data-el="surface"]'), rests = () => page.locator(cell).evaluate(async (h: HTMLElement) => {
        const w = window as any, from = performance.now();
        for (;;) { const n = w.asked; await new Promise(r => setTimeout(r, 80)); await w.painted(); if (w.asked === n && !w.open.size && !h.shadowRoot!.getAnimations().length && !h.getAnimations().length) return true; if (performance.now() - from > 6000) return false; }
      });
      await page.locator(cell).scrollIntoViewIfNeeded();
      expect(await rests()).toBe(true);
      const rest = await pixels(page, cell), r = (await surface.boundingBox())!;
      const send = (type: string, x: number, y: number) => surface.dispatchEvent(type, { pointerId: 7, pointerType: 'touch', button: type === 'pointermove' ? -1 : 0, buttons: 1, clientX: r.x + r.width * x, clientY: r.y + r.height * y });
      await send('pointerdown', 0.3, 0.3);
      if (still) await page.waitForTimeout(60);
      const down = await pixels(page, cell);
      expect(await apart(page, rest, down), `${cell} a finger`).toBeGreaterThan(60);
      if (still) { await page.waitForTimeout(100); expect(await apart(page, down, await pixels(page, cell)), `${cell} held, less motion: nothing goes by itself`).toBe(0); }
      await send('pointermove', 0.7, 0.75);
      await page.waitForTimeout(60);
      expect(await apart(page, down, await pixels(page, cell)), `${cell} a move`).toBeGreaterThan(60);
      await send('pointerup', 0.7, 0.75);
      expect(await rests(), `${cell} comes to rest`).toBe(true);
      // a tap leaves nothing: what a pad with no value at rest shows after it is what it showed before
      const plain = await pixels(page, cell);
      if (cell.includes('harmony')) expect(await apart(page, rest, plain), `${cell} after a touch`).toBeLessThan(5); // one dot at a round corner of glass is no mark
      // a key first: a browser shows the focus that comes from a key. Then each axis has it at the same value, so that only the marks are another
      await page.locator(cell).locator('[data-el="x"]').focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft');
      const marks: string[] = [];
      for (const axis of ['x', 'y']) { await page.locator(cell).locator(`[data-el="${axis}"]`).focus(); expect(await rests()).toBe(true); marks.push(await pixels(page, cell)); }
      for (const [n, [a, b]] of [[plain, marks[0]], [plain, marks[1]], marks].entries()) expect(await apart(page, a, b), `${cell} the focus, on each axis ${n}`).toBeGreaterThan(20);
      await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
    }
  });
});
