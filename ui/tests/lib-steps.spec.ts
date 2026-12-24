// The step grid and the queued switch of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, then all looks on the page of docs/plans/i6/.
// FAULT=<n> plants one fault of docs/plans/i6/faults.mjs in the files that the page gets: then a test here must be red.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/i6/faults.mjs';
import { LOOKS } from './looks';

const UI = new URL('../', import.meta.url), fault = FAULTS[Number(process.env.FAULT) - 1];
const plant = (text: string, path: string) => {
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
const read = (path: string) => plant(readFileSync(new URL(path, UI), 'utf8'), path);
const GRID = read('lib/instruments/step-grid.html'), SWITCH = read('lib/instruments/queued-switch.html'), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** The same grid with other words: the week of a person, and today. */
const WEEK = `<div data-part="step-grid" data-el="step-grid" data-beat="5" data-names="over" data-text="{row} on {step}" aria-label="Week">${['Run', 'Read', 'Cook'].map(name => `<div data-el="row" data-value="${name.toLowerCase()}"><span data-el="name">${name}</span>${DAYS.map(d => `<button data-el="step" type="button" data-name="${d}">${d[0]}</button>`).join('')}</div>`).join('')}</div>`;

/** Each part in a box of its own, side by side; the page is long. */
async function open(page: Page, parts: string[], { shadow = false, width = 440, height = 330 } = {}) {
  await page.route('http://steps.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const styles = `<style>${read('lib/instruments/step-grid.css')}${read('lib/instruments/queued-switch.css')} body { margin: 0; min-height: 300vh } .box { position: absolute; top: 0; width: ${width}px; height: ${height}px }</style>`, html = parts.map((p, i) => `<div class="box" style="left: ${i * width}px">${p}</div>`).join('');
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>steps</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import { now } from './lib/instruments/step-grid.js'; import { bar } from './lib/instruments/queued-switch.js'; import { mount, sync } from './lib/core.js';
      const host = document.getElementById('host'), root = host.shadowRoot ?? document; Object.assign(window, { now, bar, sync, root, told: [], times: [], own: [] });
      let task = null; for (const type of ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'click']) addEventListener(type, e => { task = e; e.heard = performance.now(); const c = new MessageChannel(); c.port1.onmessage = () => { if (task === e) task = null; }; c.port2.postMessage(0); }, true);
      root.addEventListener('partchange', e => { const { item, ...rest } = e.detail, b = item.matches('button') ? item : item.querySelector('button'); told.push({ ...rest, same: !!task, was: b.getAttribute('aria-pressed') ?? b.getAttribute('aria-checked') }); if (task) { own.push(performance.now() - task.heard); times.push(performance.now() - task.timeStamp); } });
      mount(root); window.ready = true;</script></html>` });
  });
  await page.goto('http://steps.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
type Told = { on: boolean; row: number; step: number; value: string; by: string; phase: string; same: boolean; was: string };
const told = (page: Page) => page.evaluate(() => (window as any).told as Told[]), clear = (page: Page) => page.evaluate(() => { (window as any).told.length = 0; });
/** The rows as text: x is on. */
const picture = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="row"]')].map((r: any) => [...r.querySelectorAll('[data-el="step"]')].map((s: any) => s.getAttribute('aria-pressed') === 'true' ? 'x' : '-').join('')));
const FIRST = ['x---x--x', '--x---x-', 'xx-xxx-x'];
type Point = { x: number; y: number };
const middle = (page: Page, row: number, step: number) => page.evaluate(([row, step]) => { const r = (window as any).root.querySelectorAll('[data-el="row"]')[row].querySelectorAll('[data-el="step"]')[step].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, [row, step]);
const focused = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.getAttribute('aria-label') ?? null);
/** Fingers. In Chromium real ones, through the browser's own input; WebKit has no such door, and gets the events that a finger makes. */
async function hand(page: Page) {
  const on = new Map<number, Point>();
  if (page.context().browser()!.browserType().name() !== 'chromium') {
    const send = (type: string, id: number, p: Point) => page.evaluate(([type, id, p]) => {
      const w = window as any, deep = (root: any): any => { const el = root.elementFromPoint(p.x, p.y); return el?.shadowRoot ? deep(el.shadowRoot) : el; }, target = type === 'pointerdown' ? deep(document) : w.held[id];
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
  test('a tap turns one step when the finger comes down, in its task; a second tap turns it back; the click after a touch is not a second tap', async ({ page }) => {
    await open(page, [GRID], { shadow });
    expect(await picture(page)).toEqual(FIRST);
    const at = await middle(page, 0, 1);
    await page.mouse.move(at.x, at.y); await page.mouse.down();
    expect((await picture(page))[0], 'on the way down').toBe('xx--x--x');
    await page.mouse.up();
    expect((await picture(page))[0]).toBe('xx--x--x');
    expect(await told(page)).toEqual([{ on: true, row: 0, step: 1, value: 'Kick', by: 'hand', same: true, was: 'false' }]);
    await page.mouse.click(at.x, at.y);
    expect(await picture(page)).toEqual(FIRST);
    expect((await told(page)).length).toBe(2);
  });
  test('one stroke draws over many: the first step says on or off, a fast one leaves none out, it goes over rows, and the way back changes nothing', async ({ page }) => {
    await open(page, [GRID], { shadow });
    const to = async (row: number, step: number, steps = 1) => { const p = await middle(page, row, step); await page.mouse.move(p.x, p.y, { steps }); };
    await to(1, 0); await page.mouse.down(); await to(1, 7);
    expect((await picture(page))[1], 'in one move').toBe('xxxxxxxx');
    await to(1, 3);
    expect((await picture(page))[1], 'the way back').toBe('xxxxxxxx');
    await page.mouse.up(); await to(1, 0);
    expect((await told(page)).map(t => [t.row, t.step, t.on, t.by].join()), 'each new one is said one time').toEqual([0, 1, 3, 4, 5, 7].map(i => `1,${i},true,${i ? 'draw' : 'hand'}`));
    expect((await told(page)).every(t => t.same && t.was === 'false')).toBe(true);
    await to(0, 0); await page.mouse.down(); await to(2, 0, 4); await page.mouse.up();
    expect((await picture(page)).map(r => r[0]), 'the first was on, so the stroke takes away').toEqual(['-', '-', '-']);
    await page.mouse.move(5, 5); await to(2, 4, 3);
    expect(await picture(page), 'the hand is up').toEqual(['----x--x', '-xxxxxxx', '-x-xxx-x']);
  });
  test('keys: one tab stop, arrows go by step and by row and stop at the ends, Space and Enter turn, Shift with an arrow draws', async ({ page }) => {
    await open(page, [GRID], { shadow });
    expect(await page.evaluate(() => (window as any).root.querySelectorAll('[data-el="step"][tabindex="0"]').length)).toBe(1);
    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('Kick, step 1');
    for (const [key, name] of [['ArrowRight', 'Kick, step 2'], ['ArrowDown', 'Snare, step 2'], ['ArrowDown', 'Hats, step 2'], ['ArrowDown', 'Hats, step 2'], ['End', 'Hats, step 8'], ['ArrowRight', 'Hats, step 8'], ['ArrowUp', 'Snare, step 8'], ['Home', 'Snare, step 1'], ['ArrowLeft', 'Snare, step 1']]) { await page.keyboard.press(key); expect(await focused(page), key).toBe(name); }
    expect(await picture(page), 'a step of the focus turns nothing').toEqual(FIRST);
    await page.keyboard.press('Space');
    expect((await picture(page))[1]).toBe('x-x---x-');
    await page.keyboard.press('Enter');
    expect(await picture(page)).toEqual(FIRST);
    await page.keyboard.press('Enter');
    for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowRight');
    expect((await picture(page))[1], 'drawn').toBe('xxxx--x-');
    expect((await told(page)).every(t => t.by === 'key' && t.same)).toBe(true);
    expect(await page.evaluate(() => (window as any).root.querySelectorAll('[data-el="step"][tabindex="0"]').length)).toBe(1);
  });
  test('the step that plays now is the one that the app gives, in each row, and a clock of 16 steps in a second writes only what is new', async ({ page }) => {
    await open(page, [GRID], { shadow });
    const seen = () => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="row"]')].map((r: any) => [...r.querySelectorAll('[data-el="step"]')].flatMap((s: any, i: number) => s.hasAttribute('data-now') ? [i] : [])));
    const now = (n: number | null) => page.evaluate(n => (window as any).now((window as any).root.querySelector('[data-part]'), n), n);
    await now(3); expect(await seen()).toEqual([[3], [3], [3]]);
    await now(4); expect(await seen()).toEqual([[4], [4], [4]]);
    expect(await page.evaluate(async () => { const w = window as any, part = w.root.querySelector('[data-part]'); let n = 0; const o = new MutationObserver(l => { n += l.length; }); o.observe(part, { subtree: true, attributes: true, childList: true }); for (let i = 0; i < 5; i++) w.now(part, 4); w.now(part, 5); await new Promise(r => setTimeout(r, 20)); return n; })).toBe(6);
    await now(null); expect(await seen()).toEqual([[], [], []]);
    expect(await told(page)).toEqual([]);
  });
  test('queued: a tap waits and changes nothing yet, a second tap takes it back, and at the bar all that wait turn', async ({ page }) => {
    await open(page, [SWITCH.replace(/ data-waiting="\w+"/g, '')], { shadow });
    const state = () => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="item"]')].map((i: any) => [i.querySelector('button').getAttribute('aria-checked') === 'true' ? 'on' : 'off', i.dataset.waiting ?? '', i.querySelector('[data-el="state"]').textContent].join(' ')));
    const tap = (i: number) => page.locator('[data-el="switch"]').nth(i).click(), bar = () => page.evaluate(() => (window as any).bar((window as any).root));
    expect(await state()).toEqual(['on  On', 'off  Off', 'off  Off', 'on  On']);
    await tap(0); await tap(1); await tap(2);
    expect(await state()).toEqual(['on off Next bar', 'off on Next bar', 'off on Next bar', 'on  On']);
    await tap(2);
    expect((await state())[2]).toBe('off  Off');
    await bar();
    expect(await state()).toEqual(['off  Off', 'on  On', 'off  Off', 'on  On']);
    await bar();
    expect((await told(page)).map(t => [t.value, t.phase, t.on].join(' '))).toEqual(['Drums wait false', 'Bass wait true', 'Keys wait true', 'Keys back false', 'Drums turn false', 'Bass turn true']);
    await page.locator('[data-el="switch"]').nth(3).focus(); await page.keyboard.press('Space');
    expect((await state())[3], 'a key').toBe('on off Next bar');
  });
});

test('a week plan is the same grid with other words: seven days in one line on a phone, the names are heard, the weekend stands apart, and a stroke fills the days of work', async ({ page }) => {
  await open(page, [WEEK], { width: 328 });
  await expect(page.getByRole('group', { name: 'Week' })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Run on Monday', pressed: false })).toHaveCount(1);
  const a = await middle(page, 1, 0), b = await middle(page, 1, 4);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y); await page.mouse.up();
  await expect(page.getByRole('button', { name: 'Read on Friday', pressed: true })).toHaveCount(1);
  expect(await picture(page)).toEqual(['-------', 'xxxxx--', '-------']);
  expect((await told(page))[0]).toMatchObject({ value: 'read', row: 1, step: 0 });
  const boxes = await page.locator('[data-el="row"]').first().locator('[data-el="step"]').evaluateAll(all => all.map(s => { const r = s.getBoundingClientRect(); return { top: r.top, w: r.width, h: r.height, first: s.hasAttribute('data-first') }; }));
  expect(new Set(boxes.map(b => b.top)).size, 'one line').toBe(1);
  expect(Math.min(...boxes.flatMap(b => [b.w, b.h]))).toBeGreaterThanOrEqual(43.9);
  expect(boxes.map(b => +b.first).join('')).toBe('1000010');
  // the names are over the days, and no day is under one
  expect(await page.locator('[data-el="row"]').first().evaluate(r => r.querySelector('[data-el="name"]')!.getBoundingClientRect().bottom <= r.querySelector('[data-el="step"]')!.getBoundingClientRect().top + .5)).toBe(true);
});
test('names: a row, a step and its state; a name of the app stays, and a new name of a row is heard; a switch says that it waits', async ({ page }) => {
  await open(page, [GRID.replace('<button data-el="step"', '<button aria-label="Big one" data-el="step"'), SWITCH]);
  await expect(page.getByRole('button', { name: 'Big one', pressed: true })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Snare, step 3', pressed: true })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Snare, step 4', pressed: false })).toHaveCount(1);
  await page.locator('[data-el="name"]').nth(1).evaluate(n => { n.textContent = 'Clap'; });
  await expect(page.getByRole('button', { name: 'Clap, step 3' })).toHaveCount(1);
  const bass = page.getByRole('switch', { name: 'Bass', exact: true });
  await expect(bass).not.toBeChecked();
  await expect(bass).not.toHaveAccessibleDescription('Next bar');
  await bass.click();
  await expect(bass).toHaveAccessibleDescription('Next bar');
  await expect(page.getByRole('status').nth(1)).toHaveText('BassNext bar');
  await expect(page.getByRole('status').nth(1)).toHaveAttribute('aria-atomic', 'true');
});
test('a click with no touch before it, as a screen reader sends it, turns a step and a switch', async ({ page }) => {
  await open(page, [GRID, SWITCH]);
  await page.getByRole('button', { name: 'Kick, step 3' }).evaluate((b: HTMLElement) => b.click());
  await page.getByRole('switch', { name: 'Drums' }).evaluate((b: HTMLElement) => b.click());
  expect(await told(page)).toMatchObject([{ by: 'click', on: true, row: 0, step: 2 }, { phase: 'wait', on: false }]);
});
test('off, refused, and drawn by the app', async ({ page }) => {
  await open(page, [GRID, SWITCH.replace(/ data-waiting="\w+"/g, '')]);
  const a = await middle(page, 0, 0), b = await middle(page, 0, 7), stroke = async () => { await page.mouse.move(b.x, b.y); await page.mouse.down(); await page.mouse.move(a.x, a.y); await page.mouse.up(); }, bass = page.getByRole('switch', { name: 'Bass' });
  await page.getByRole('button', { name: 'Kick, step 5' }).evaluate((s: HTMLButtonElement) => { s.disabled = true; });
  await stroke();
  expect((await picture(page))[0], 'a step that is off stays').toBe('----x---');
  await page.locator('[data-part]').evaluateAll(all => all.forEach(p => p.setAttribute('aria-disabled', 'true')));
  await clear(page); await stroke(); await bass.click({ force: true });
  expect(await told(page)).toEqual([]);
  await page.evaluate(() => { document.querySelectorAll('[data-part]').forEach(p => p.removeAttribute('aria-disabled')); (window as any).no = (e: Event) => e.preventDefault(); document.addEventListener('partchange', (window as any).no); });
  await stroke(); await bass.click();
  expect([(await told(page)).length, (await picture(page))[0], await page.locator('[data-waiting]').count()], 'refused').toEqual([8, '----x---', 0]);
  await page.evaluate(() => { document.removeEventListener('partchange', (window as any).no); document.querySelectorAll('[data-part]').forEach(p => p.setAttribute('data-controlled', '')); });
  await clear(page);
  await page.mouse.move(b.x, b.y); await page.mouse.down(); await page.mouse.move(a.x, a.y);
  expect(await page.locator('[data-down]').count()).toBe(0);
  await page.mouse.move(b.x, b.y); await page.mouse.up(); await bass.click();
  expect([(await told(page)).length, (await picture(page))[0], await page.locator('[data-waiting]').count()], 'the app writes, not the library; each step is asked one time').toEqual([8, '----x---', 0]);
});
test('one that comes later works; one that goes away under a finger is let go; a switch that the app turned does not wait for what is there', async ({ page }) => {
  await open(page, ['', SWITCH]);
  await page.evaluate(html => document.querySelector('.box')!.append(document.createRange().createContextualFragment(html)), GRID);
  await expect(page.getByRole('button', { name: 'Kick, step 1' })).toHaveCount(1);
  const a = await middle(page, 0, 1), b = await middle(page, 0, 3);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.evaluate(() => document.querySelector('[data-part="step-grid"]')!.remove());
  await page.mouse.move(b.x, b.y); await page.mouse.up();
  expect((await told(page)).length).toBe(1);
  await page.getByRole('switch', { name: 'Keys' }).evaluate(b => b.setAttribute('aria-checked', 'true'));
  await expect(page.locator('[data-el="item"]').nth(2).locator('[data-el="state"]')).toHaveText('On');
});
test('a row that does not fit has more lines of whole beats, and each step has 44 px or more with no hole beside it', async ({ page }) => {
  const long = (n: number) => `<div data-part="step-grid" data-el="step-grid" data-text="{row} {step}"><div data-el="row"><span data-el="name">Kick</span>${'<button data-el="step"></button>'.repeat(n)}</div></div>`;
  for (const [width, n, beat, lines] of [[300, 8, 2, 2], [328, 8, 4, 2], [448, 8, 2, 1], [448, 16, 4, 2], [800, 16, 4, 1], [448, 12, 3, 2], [288, 16, 4, 4]] as const) {
    await open(page, [long(n).replace('data-text', `data-beat="${beat}" data-text`)], { width });
    const all = await page.locator('[data-el="step"]').evaluateAll(all => all.map(s => { const r = s.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, r.right]; }));
    expect(new Set(all.map(r => Math.round(r[1]))).size, `${n} steps in ${width} px`).toBe(lines);
    expect(Math.min(...all.flatMap(r => [r[2], r[3]])), `${n} steps in ${width} px`).toBeGreaterThanOrEqual(43.9);
    for (let i = 1; i < all.length; i++) if (Math.abs(all[i][1] - all[i - 1][1]) < 1) expect(all[i][0] - all[i - 1][4]).toBeLessThan(0.2);
  }
});

test.describe('touch', () => {
  test.use({ hasTouch: true });
  test('two fingers draw two strokes, one on and one off; a stroke does not scroll the page', async ({ page }) => {
    await open(page, [GRID]);
    const f = await hand(page), from = await Promise.all([middle(page, 0, 1), middle(page, 2, 0)]), to = await Promise.all([middle(page, 0, 6), middle(page, 2, 7)]);
    await f.down(1, from[0]); await f.down(2, from[1]);
    for (let i = 1; i <= 6; i++) for (const k of [0, 1]) await f.move(k + 1, { x: from[k].x + (to[k].x - from[k].x) * i / 6, y: from[k].y });
    await expect.poll(() => picture(page)).toEqual(['xxxxxxxx', '--x---x-', '--------']);
    expect(await page.locator('[data-down]').count()).toBe(2);
    await f.up(1); await f.up(2);
    await expect.poll(() => page.locator('[data-down]').count()).toBe(0);
    const s = await middle(page, 0, 3);
    await f.down(1, s); for (let i = 1; i < 10; i++) await f.move(1, { x: s.x, y: s.y + i * 20 }); await f.up(1);
    expect(await page.evaluate(() => [scrollY, getComputedStyle(document.querySelector('[data-el="step"]')!).touchAction, getComputedStyle(document.querySelector('[data-part]')!).touchAction])).toEqual([0, 'none', 'auto']);
  });
  test('the time from the touch to the event, 60 taps and a stroke: the same task, and the library takes under 2 ms of it', async ({ page }) => {
    await open(page, [GRID]);
    const f = await hand(page), mid = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1].toFixed(2), worst = (l: number[]) => Math.max(...l).toFixed(2);
    const spots = await Promise.all(Array.from({ length: 8 }, (_, i) => middle(page, 1, i)));
    for (let i = 0; i < 60; i++) { await f.down(1, spots[i % 8]); await f.up(1); }
    await f.down(1, spots[0]); for (let i = 1; i < 8; i++) await f.move(1, spots[i]); await f.up(1);
    const { times, own, all } = await page.evaluate(() => { const { times, own, told } = window as any; return { times, own, all: told }; }) as { times: number[]; own: number[]; all: Told[] };
    console.log(`${all.length} events. Touch to event: median ${mid(times)} ms, worst ${worst(times)} ms. Of that the library: median ${mid(own)} ms, worst ${worst(own)} ms`);
    expect(all.length).toBeGreaterThan(60);
    expect(all.every(t => t.same)).toBe(true);
    expect(+mid(own)).toBeLessThan(2);
  });
});
