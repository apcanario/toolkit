// The step grid and the queued switch of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, then all looks on the page of docs/plans/i6/.
// FAULT=<n> plants one fault of docs/plans/i6/faults.mjs in the files that the page gets: then a test here must be red.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/i6/faults.mjs';
import { LOOKS } from './looks';
import { drawn, drawnAfter } from './drawn';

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
    const state = () => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="channel"]')].map((i: any) => [i.querySelector('button').getAttribute('aria-checked') === 'true' ? 'on' : 'off', i.dataset.waiting ?? '', i.querySelector('[data-el="state"]').textContent].join(' ')));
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
test('the queued switch with keys: Tab goes from switch to switch as they stand, and Enter makes one wait and takes it back', async ({ page, browserName }) => {
  await open(page, [SWITCH.replace(/ data-waiting="\w+"/g, '')]);
  const names = ['Drums', 'Bass', 'Keys', 'Voice'], on = () => page.evaluate(() => { const at = document.activeElement!; return at.getAttribute('role') === 'switch' ? at.closest('[data-el="channel"]')!.querySelector('[data-el="label"]')!.textContent : ''; });
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab', seen: unknown[] = []; // Safari goes to buttons with Alt
  for (const _ of names) { await page.keyboard.press(tab); seen.push(await on()); }
  expect(seen).toEqual(names);
  await page.keyboard.press(`Shift+${tab}`);
  expect(await on()).toBe('Keys');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-el="channel"]').nth(2)).toHaveAttribute('data-waiting', 'on');
  expect(await on(), 'the focus stays').toBe('Keys');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-waiting]')).toHaveCount(0);
  expect((await told(page)).map(t => [t.value, t.phase, t.on].join(' '))).toEqual(['Keys wait true', 'Keys back false']);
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
  await expect(page.locator('[data-el="channel"]').nth(2).locator('[data-el="state"]')).toHaveText('On');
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
  // in a low box too: then it is cut, and no step is small
  await open(page, [GRID], { width: 328, height: 280 });
  expect(await page.locator('[data-el="step"]').evaluateAll(all => Math.min(...all.map(s => s.getBoundingClientRect().height)))).toBeGreaterThanOrEqual(43.9);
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

// ---- the page of all looks ----
const PAGE = plant(readFileSync(new URL('../docs/plans/i6/steps.html', UI), 'utf8'), 'page'), BEATS = '.host[data-kind="beat"]';
async function songs(page: Page) {
  await page.route('http://songs.test/**', r => r.fulfill({ contentType: 'text/html', body: PAGE }));
  await page.goto('http://songs.test/');
}
const cell = (look: string) => `${BEATS}[data-look="${look}"]`;
/** How much of the picture is another one. */
const share = (page: Page, a: string, b: string, grey = false) => page.evaluate(async ([a, b, grey]) => {
  const data = await Promise.all([a, b].map(async src => { const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }));
  const light = (d: Uint8ClampedArray, i: number) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  let other = 0; for (let i = 0; i < data[0].length; i += 4) if (grey ? Math.abs(light(data[0], i) - light(data[1], i)) > 40 : Math.abs(data[0][i] - data[1][i]) + Math.abs(data[0][i + 1] - data[1][i + 1]) + Math.abs(data[0][i + 2] - data[1][i + 2]) > 50) other++;
  return other / data[0].length * 4;
}, [a, b, grey] as const);
test.describe('all looks', () => {
  // Pedro's rule: the UX is the same in each look, the UI adapts. All that a hand goes to has one place in all of them
  for (const [width, height] of [[360, 740], [1440, 900]]) test(`one layout in all looks to 2 %, each target is 44 px or more and takes the finger to its edge, and the page asks for nothing, at ${width} px`, async ({ page }) => {
    const asked: string[] = [];
    page.on('request', r => { if (!r.url().startsWith('http://songs.test/') && !r.url().startsWith('data:')) asked.push(r.url()); });
    await page.setViewportSize({ width, height });
    await songs(page);
    expect(await page.locator(BEATS).evaluateAll(all => all.map(h => (h as HTMLElement).dataset.look))).toEqual(LOOKS);
    const places = (look: string) => page.locator(cell(look)).evaluate((host: HTMLElement) => {
      const box = host.getBoundingClientRect(), of = (v: number, all: number) => v / all * 100;
      return [...host.shadowRoot!.querySelectorAll('[data-el="step"], [data-el="row"], [data-el="row"] > [data-el="name"], [data-el="switch"], [data-lamp]:not(i[data-lamp] i), [data-el="words"]')].map(e => { const r = e.getBoundingClientRect(); return [of(r.x - box.x, box.width), of(r.y - box.y, box.height), of(r.width, box.width), of(r.height, box.height)]; });
    });
    const one = await places(LOOKS[0]);
    expect(one.length).toBe(24 + 3 + 3 + 3 * 3);
    for (const look of LOOKS) {
      const mine = await places(look);
      expect(Math.max(...mine.flatMap((r, i) => r.map((v, k) => Math.abs(v - one[i][k])))), look).toBeLessThan(2);
      const found = await page.locator(cell(look)).evaluate((host: HTMLElement) => {
        host.scrollIntoView({ block: 'center' });
        const at = host.shadowRoot!;
        return [...at.querySelectorAll<HTMLElement>('[data-el="step"], [data-el="switch"]')].map(s => { const r = s.getBoundingClientRect(); return Math.min(r.width, r.height) >= 43.9 && [[.5, .5], [.04, .04], [.96, .04], [.04, .96], [.96, .96]].every(([x, y]) => at.elementFromPoint(r.x + r.width * x, r.y + r.height * y)?.closest('[data-el]') === s); });
      });
      expect(found, look).toEqual(Array(27).fill(true));
      const words = await page.locator(cell(look)).evaluate((host: HTMLElement) => [...host.shadowRoot!.querySelectorAll('[data-el="row"] > [data-el="name"], [data-el="words"]')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent));
      expect(words, `${look}: a name is cut`).toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(asked).toEqual([]);
  });
  test('the week plan has seven days in one line on a phone, in its three looks, and today is marked for the eye and for a screen reader', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await songs(page);
    const weeks = await page.locator('.host[data-kind="week"]').evaluateAll(all => all.map(h => { const rows = [...h.shadowRoot!.querySelectorAll('[data-el="row"]')], days = [...rows[0].querySelectorAll('[data-el="step"]')], at = days.findIndex(d => d.hasAttribute('data-now')); return { lines: new Set(days.map(d => Math.round(d.getBoundingClientRect().top))).size, wide: Math.min(...days.map(d => d.getBoundingClientRect().width)) >= 43.9, today: at === (new Date().getDay() + 6) % 7 && days[at].getAttribute('aria-current') === 'date', name: days[1].getAttribute('aria-label') }; }));
    expect(weeks).toEqual(Array(3).fill({ lines: 1, wide: true, today: true, name: 'Run on Tuesday' }));
  });
  test.describe('a finger', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test('the same stroke draws the same steps in each look, no target moves or changes its size, and the page stays where it is', async ({ page }) => {
      test.slow();
      await songs(page);
      const f = await hand(page), results: Record<string, string> = {};
      for (const look of LOOKS) {
        const host = page.locator(cell(look));
        const spots = await host.evaluate((h: HTMLElement) => { h.scrollIntoView({ block: 'center' }); const w = window as any; w.boxes = () => [...h.shadowRoot!.querySelectorAll('[data-el="step"], [data-el="switch"]')].map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => v.toFixed(2)).join(); }).join(' '); w.before = w.boxes(); return [...h.shadowRoot!.querySelectorAll('[data-el="step"]')].map(e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); });
        await drawnAfter(page, 60);
        // the same start in each look: it is one song
        await host.evaluate((h: HTMLElement) => { h.shadowRoot!.querySelectorAll('[data-el="step"]').forEach((s, i) => s.setAttribute('aria-pressed', String([0, 4, 7, 10, 14, 16, 17, 19, 20, 21, 23].includes(i)))); });
        const top = await page.evaluate(() => scrollY);
        await f.down(1, spots[8]);
        await f.move(1, spots[11]);
        await f.move(1, spots[13]);
        expect(await page.evaluate(() => { const w = window as any; return w.boxes() === w.before; }), `${look}: held`).toBe(true);
        await f.up(1);
        const waits = () => host.locator('[data-el="channel"]').nth(1).getAttribute('data-waiting'), was = LOOKS.indexOf(look) % 2 ? 'on' : null;
        // it is one song: what waits in the look before waits here too, as soon as this one is in view
        await expect.poll(waits, look).toBe(was);
        const tap = await host.evaluate((h: HTMLElement) => { const b = h.shadowRoot!.querySelectorAll('[data-el="switch"]')[1], r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
        if (page.context().browser()!.browserType().name() === 'chromium') { await f.down(1, tap); await f.up(1); } else await host.locator('[data-el="switch"]').nth(1).click();
        await expect.poll(waits, `${look}: a tap waits, and the next one takes it back`).toBe(was ? null : 'on');
        results[look] = await host.evaluate((h: HTMLElement) => [...h.shadowRoot!.querySelectorAll('[data-el="step"]')].map(s => s.getAttribute('aria-pressed') === 'true' ? 'x' : '-').join(''));
        expect(await page.evaluate(() => { const w = window as any; return [scrollY, w.boxes() === w.before]; }), look).toEqual([top, true]);
      }
      expect(results[LOOKS[0]]).toMatch(/^x---x--xxxxx.x..xx-xxx-x$/);
      for (const look of LOOKS) expect(results[look], look).toBe(results[LOOKS[0]]);
    });
  });
  for (const mode of ['light', 'dark'] as const) test(`${mode}: in each look a finger is seen and quiet; the beat, now, the focus and "off" have a mark; the four states of a switch differ with no colour; with less motion nothing goes by itself`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 400, height: 844 });
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    await songs(page);
    await page.evaluate(async () => { await document.fonts.ready; });
    for (const look of LOOKS) {
      const host = page.locator(cell(look));
      await host.evaluate((h: HTMLElement) => h.scrollIntoView({ block: 'center' }));
      await drawnAfter(page, 50);
      const shot = async () => (await host.screenshot({ scale: 'css' })).toString('base64'), put = (i: number | string, attribute: string, on: boolean) => host.evaluate((h: HTMLElement, [i, attribute, on]) => { const s = typeof i === 'number' ? h.shadowRoot!.querySelectorAll('[data-el="step"]')[i] : h.shadowRoot!.querySelector(i as string)!; if (attribute.includes('=')) { const [n, v] = attribute.split('='); s.setAttribute(n, v); } else s.toggleAttribute(attribute, on); }, [i, attribute, on] as const);
      const one = async (i: number) => (await host.locator('[data-el="step"]').nth(i).screenshot({ scale: 'css' })).toString('base64');
      const rest = await shot();
      // five fingers, on steps that are on and off
      for (const i of [1, 4, 10, 13, 20]) await put(i, 'data-down', true);
      const down = await share(page, rest, await shot());
      expect.soft(down, `${look}: five fingers are seen`).toBeGreaterThan(0.0003);
      expect.soft(down, `${look}: and quiet`).toBeLessThan(0.04);
      expect.soft(await host.evaluate((h: HTMLElement) => h.shadowRoot!.getAnimations().filter(a => a.playState === 'running').length), look).toBe(0);
      for (const i of [1, 4, 10, 13, 20]) await put(i, 'data-down', false);
      // now: seen on one that is off and on one that is on, also with no colour, and quiet in a clock of 16 in a second
      for (const i of [1, 0]) { const was = await one(i); await put(i, 'data-now', true); expect.soft(await share(page, was, await one(i), true), `${look}: now, on a step that is ${i ? 'off' : 'on'}`).toBeGreaterThan(0.025); await put(i, 'data-now', false); }
      for (const i of [2, 10, 18]) await put(i, 'data-now', true);
      expect.soft(await share(page, rest, await shot()), `${look}: a column of now is quiet`).toBeLessThan(0.05);
      for (const i of [2, 10, 18]) await put(i, 'data-now', false);
      // off, on, and the first of a beat, with no colour
      expect.soft(await share(page, await one(8), await one(10), true), `${look}: on and off`).toBeGreaterThan(0.08);
      // the same step as the first of a beat and as another one: a neighbour lies on other parts of a pixel. The library gives the mark, so it is told of another beat
      const as = (beat: string, text: string) => host.evaluate(async (h: HTMLElement, [beat, text]) => { const s = h.shadowRoot!.querySelectorAll('[data-el="step"]')[12]; (s.closest('[data-part]') as HTMLElement).dataset.beat = beat; s.textContent = text; await new Promise(r => setTimeout(r, 30)); return s.hasAttribute('data-first'); }, [beat, text]);
      const first = await one(12);
      expect(await as('8', ''), 'no first of a beat, and the row breaks at the same place').toBe(false);
      const beat = await share(page, first, await one(12), true);
      expect(await as('2', '3'), 'and again').toBe(true);
      if (process.env.SHOW) console.log(`${mode} ${look}: the mark of a beat is ${(beat * 100).toFixed(1)} % of a step`);
      expect.soft(beat, `${look}: the first of a beat`).toBeGreaterThan(0.012);
      await host.locator('[data-el="step"]').first().focus();
      await page.keyboard.press('ArrowRight');
      expect.soft(await share(page, rest, await shot()), `${look}: the focus`).toBeGreaterThan(0.0006);
      await page.evaluate(() => { let at: any = document.activeElement; while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement; at?.blur(); });
      await put('[data-part="step-grid"]', 'aria-disabled=true', true);
      expect.soft(await share(page, rest, await shot()), `${look}: off`).toBeGreaterThan(0.01);
      await put('[data-part="step-grid"]', 'aria-disabled', false);
      // the four states of one switch, the words taken away: the drawing alone must say it
      const states: string[] = [], item = host.locator('[data-el="channel"]').first();
      for (const [on, waiting] of [['false', ''], ['true', ''], ['false', 'on'], ['true', 'off']]) { await item.evaluate((i: HTMLElement, [on, waiting]) => { (i.querySelector('[data-el="words"]') as HTMLElement).style.visibility = 'hidden'; if (waiting) i.dataset.waiting = waiting; else delete i.dataset.waiting; i.querySelector('button')!.setAttribute('aria-checked', on); }, [on, waiting]); states.push((await item.screenshot({ scale: 'css' })).toString('base64')); }
      for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) expect.soft(await share(page, states[a], states[b], true), `${look}: states ${a} and ${b} of a switch`).toBeGreaterThan(0.006);
    }
  });
});

// ---- a tap after a stroke. The browser calls a stroke that ends while it moves a throw, and takes the next tap to stop it: 29 of 1680 taps on the switch gave no click on an overloaded machine, and here without noThrow() more than half
test.describe('a throw', () => {
  test.use({ hasTouch: true });
  for (const [name, path, spot] of [['step grid', 'step-grid', '[data-el="step"]'], ['touch pad', 'touch-pad', '[data-el="surface"]'], ['harmony pad', 'harmony-pad', '[data-el="surface"]'], ['dial', 'dial', '[data-el="surface"]'], ['fader', 'fader', '[data-el="surface"]'], ['handpan', 'handpan', '[data-el="field"]'], ['radar', 'radar', '[data-el="surface"]'], ['bloom', 'bloom', '[data-el="surface"]'], ['sphere', 'sphere', '[data-el="grip"]'], ['bands', 'bands', '[data-el="field"]']] as const) test(`${name}: after a quick stroke on it the next tap on any button gives a click`, async ({ page }) => {
    test.skip(page.context().browser()!.browserType().name() !== 'chromium', 'only Chromium takes real touches from a test');
    const part = { handpan: 'handpan', 'step-grid': 'step-grid', 'touch-pad': 'touch-pad', 'harmony-pad': 'touch-pad', dial: 'dial', fader: 'dial', radar: 'radar', bloom: 'bloom', sphere: 'sphere', bands: 'bands' }[path], css = ['instruments.css', `${part}.css`].map(f => read(`lib/instruments/${f}`)).join('');
    await page.route('http://throw.test/**', r => {
      const file = new URL(r.request().url()).pathname.slice(1);
      return file === 'page.html' ? r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width"><title>throw</title><style>${css} body { margin: 0; height: 3000px } #box { position: absolute; top: 0; left: 0; width: 360px; height: 360px } #tap { position: absolute; z-index: 9; top: 600px; left: 20px; width: 300px; height: 60px }</style><div id="box">${read(`lib/instruments/${path}.html`)}</div><button id="tap">Play</button>
        <script type="module">import * as own from './lib/instruments/${part}.js'; import { mount } from './lib/core.js'; mount(document); own.fill?.(document.querySelector('[data-part]'), { points: Array.from({ length: 40 }, (_, i) => ({ id: 'p' + i, name: 'Plant ' + i, group: 'one' })), links: [['p0', 'p1']], groups: [{ id: 'one', name: 'Herbs' }] }); ${path === 'sphere' ? "own.wear(document.querySelector('[data-part]'), { frame() {} }); " : ''}window.ups = window.clicks = 0; const b = document.getElementById('tap'); b.onpointerup = () => ups++; b.onclick = () => clicks++;
        setInterval(() => { const t = performance.now(); while (performance.now() - t < ${path === "sphere" ? 3 : 12}); }, 25); window.ready = true;</script>` }) : r.fulfill({ contentType: TYPES[file.split('.').pop()!] ?? 'text/plain', body: read(file) });
    });
    await page.goto('http://throw.test/page.html');
    await page.waitForFunction(() => (window as any).ready);
    // a ball has its round place for a finger when it is drawn. Without a look it had none: the stroke was on the page, and there one to the right is the way back of the browser, by chance
    await expect.poll(() => page.locator(spot).first().evaluate(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), 'the stroke begins on the part').toBe(true);
    const f = await hand(page), from = await page.locator(spot).first().evaluate(e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    // a ball with no look has a grip with no size: then the stroke went to the page, and now and then the browser took it for "back"
    await expect.poll(() => page.evaluate(([x, y, spot]) => !!document.elementFromPoint(x as number, y as number)?.closest(spot as string), [from.x, from.y, spot]), 'the stroke begins on the part').toBe(true);
    for (let i = 1; i <= 12; i++) {
      await f.down(1, from); await f.move(1, { x: from.x + 90, y: from.y - 10 }); await f.move(1, { x: from.x + 180, y: from.y - 30 }); await f.up(1);
      await f.down(1, { x: 150, y: 630 }); await f.up(1);
      await expect.poll(() => page.evaluate(() => (window as any).ups), 'the finger was on the button').toBe(i);
      await expect.poll(() => page.evaluate(() => (window as any).clicks), { message: `tap ${i}`, timeout: 1500 }).toBe(i);
    }
  });
});
// The same with the time of the finger in the events, 12 ms from one to the next: then the old code loses each tap. For each part that a finger draws on: as it is, drawn by the app (data-controlled: the library
// brings no state in line there, and noThrow() came with it before), and the shell of a handpan in an app that has touch-action: none on the whole pan.
test.describe('a throw, with the time of the finger', () => {
  test.use({ hasTouch: true });
  const PLACES = { 'step-grid': '[data-el="step"]', 'touch-pad': '[data-el="surface"]', dial: '[data-el="surface"]', handpan: '[data-el="field"]', radar: '[data-el="surface"]', bloom: '[data-el="surface"]', sphere: '[data-el="grip"]', bands: '[data-el="field"]' };
  const CASES = [...Object.entries(PLACES).flatMap(([part, spot]) => [[part, spot, '', part], [`${part}, drawn by the app`, spot, 'data-controlled', part]]), ['the shell of a handpan', '[data-part]', 'style="touch-action: none"', 'handpan'], ['the shell of a handpan, drawn by the app', '[data-part]', 'data-controlled style="touch-action: none"', 'handpan']];
  // an app that draws the part anew while the finger is on its way: the finger still belongs to the element that left the page
  CASES.push(...['step-grid', 'bands', 'handpan', 'dial', 'radar'].map(part => [`${part}, drawn anew under the finger`, PLACES[part as keyof typeof PLACES], 'data-controlled data-anew', part]));
  // a stroke that goes out and ends near its start, on a straight way and in a circle
  CASES.push(...['step-grid', 'touch-pad', 'handpan', 'sphere', 'bands'].flatMap(part => [['back', 'out and back'], ['circle', 'in a circle']].map(([way, words]) => [`${part}, ${words}`, PLACES[part as keyof typeof PLACES], `data-way="${way}"`, part])));
  for (const [name, spot, attrs, part] of CASES) test(`${name}: eight taps after eight throws are eight clicks`, async ({ page }) => {
    test.skip(page.context().browser()!.browserType().name() !== 'chromium', 'only Chromium takes real touches from a test');
    const css = ['instruments.css', `${part}.css`].map(f => read(`lib/instruments/${f}`)).join('');
    await page.route('http://throw.test/**', r => {
      const file = new URL(r.request().url()).pathname.slice(1);
      return file === 'page.html' ? r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width"><title>throw</title><style>${css} body { margin: 0; height: 3000px } #box { position: absolute; top: 0; left: 0; width: 360px; height: 480px } #tap { position: absolute; z-index: 9; top: 600px; left: 20px; width: 300px; height: 60px }</style><div id="box">${read(`lib/instruments/${part}.html`).replace('data-part=', `${attrs} data-part=`)}</div><button id="tap">Play</button>
        <script type="module">import * as own from './lib/instruments/${part}.js'; import { mount } from './lib/core.js'; const part = document.querySelector('[data-part]'); mount(document); own.fill?.(part, { points: Array.from({ length: 40 }, (_, i) => ({ id: 'p' + i, name: 'Plant ' + i, group: 'one' })), links: [['p0', 'p1']], groups: [{ id: 'one', name: 'Herbs' }] }); own.wear?.(part, { frame() {} });
        window.clicks = 0; document.getElementById('tap').onclick = () => clicks++; if (part.hasAttribute('data-anew')) { const html = part.innerHTML; part.addEventListener('pointerdown', () => requestAnimationFrame(() => { part.innerHTML = html; window.anew = true; })); } setTimeout(() => { window.ready = true; }, 200);</script>` }) : r.fulfill({ contentType: TYPES[file.split('.').pop()!] ?? 'text/plain', body: read(file) });
    });
    await page.goto('http://throw.test/page.html');
    await page.waitForFunction(() => (window as any).ready);
    const cdp = await page.context().newCDPSession(page);
    // a place of the part: the middle of the element, or for the shell the first place that is of the part itself
    const from = await page.locator(spot).first().evaluate((e, shell) => { const r = e.getBoundingClientRect(); if (shell) for (let y = r.top + 4; y < r.bottom; y += 6) for (let x = 8; x < 180; x += 6) if (document.elementFromPoint(x, y) === e) return { x, y }; return { x: Math.min(170, r.x + r.width / 2), y: r.y + r.height / 2 }; }, spot === '[data-part]');
    let time = Date.now() / 1000;
    const send = (type: string, x?: number, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as any, timestamp: time += 0.012, touchPoints: x === undefined ? [] : [{ x, y: y! }] });
    for (let i = 1; i <= 8; i++) {
      await send('touchStart', from.x, from.y); if (attrs.includes('data-anew')) { await page.waitForFunction(() => (window as any).anew); await page.evaluate(() => { (window as any).anew = false; }); } for (const [dx, dy] of attrs.includes('back') ? [[40, 0], [20, 0], [4, 0], [-3, 0]] : attrs.includes('circle') ? Array.from({ length: 12 }, (_, k) => [20 - 20 * Math.cos((k + 1) * Math.PI / 6), 20 * Math.sin((k + 1) * Math.PI / 6)]) : [[50, -5], [100, -10], [150, -15]]) await send('touchMove', from.x + dx, from.y + dy); await send('touchEnd');
      await send('touchStart', 150, 630); await send('touchEnd');
      await drawnAfter(page, 60);
    }
    expect(await page.evaluate(() => (window as any).clicks)).toBe(8);
  });
  // with two fingers down Chromium sends the page each px, and when the first ones are let through it asks no more
  for (const how of ['two fingers that begin slowly', 'one finger that rests while another one taps beside the part, and then goes slowly', 'one finger that trembles: it is a tap']) for (const side of [false, true]) test(`${how}${side ? ', in the form for a way to the side' : ''}`, async ({ page }) => {
    test.skip(page.context().browser()!.browserType().name() !== 'chromium', 'only Chromium takes real touches from a test');
    await page.route('http://throw.test/**', r => { const file = new URL(r.request().url()).pathname.slice(1); return file === 'page.html' ? r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width"><title>slow</title><style>body { margin: 0; height: 3000px } #box { display: block; width: 360px; height: 300px; touch-action: ${side ? 'pan-y' : 'none'} } #tap { position: fixed; top: 500px; left: 20px; width: 300px; height: 60px }</style><button id="box">Draw</button><button id="tap">Play</button><script type="module">import { noThrow } from './lib/strokes.js'; noThrow(document.getElementById('box'), '#box', ${side}); window.clicks = window.own = 0; document.getElementById('tap').onclick = () => clicks++; document.getElementById('box').onclick = () => own++; window.ready = true;</script>` }) : r.fulfill({ contentType: 'text/javascript', body: read(file) }); });
    await page.goto('http://throw.test/page.html'); await page.waitForFunction(() => (window as any).ready);
    const cdp = await page.context().newCDPSession(page); let time = Date.now() / 1000;
    type P = { id: number; x: number; y: number }; const send = (type: string, ...touchPoints: P[]) => cdp.send('Input.dispatchTouchEvent', { type: type as any, timestamp: time += 0.008, touchPoints });
    const one = (x = 60): P => ({ id: 0, x, y: 80 }), two = (x = 60): P => ({ id: 1, x, y: 200 }), beside: P = { id: 1, x: 60, y: 420 };
    for (let i = 1; i <= 6; i++) {
      await send('touchStart', one());
      if (how.includes('trembles')) { for (const dx of [1, 3, 4, 2]) await send('touchMove', one(60 + dx)); await send('touchEnd'); await expect.poll(() => page.evaluate(() => (window as any).own)).toBe(i); continue; }
      if (how.startsWith('two')) await send('touchStart', one(), two()); else { await send('touchStart', one(), beside); await send('touchEnd', one()); }
      for (const dx of [1, 4, 9, 20, 40, 70, 110]) await send('touchMove', one(60 + dx), ...how.startsWith('two') ? [two(60 + dx)] : []);
      await send('touchEnd'); await send('touchStart', { id: 0, x: 150, y: 530 }); await send('touchEnd'); await drawnAfter(page, 80);
      expect(await page.evaluate(() => (window as any).clicks), `tap ${i}`).toBe(i);
    }
  });
  // touch-action: pan-y gives two fingers nothing, and yet the browser took their stroke for a throw. With pinch-zoom they are its own: the page grows and scrolls as with no library, and a stroke to the side took no tap there before
  for (const act of ['pan-y', 'pan-y pinch-zoom', 'pan-y, pinch-zoom round it']) test(`the form for a way to the side, two fingers, touch-action ${act}: a stroke takes no tap away; zoom and scroll are as with no library`, async ({ page }) => {
    test.skip(page.context().browser()!.browserType().name() !== 'chromium', 'only Chromium takes real touches from a test');
    const [own, round = 'auto'] = act.replace(' round it', '').split(', ');
    await page.route('http://throw.test/**', r => { const file = new URL(r.request().url()).pathname.slice(1); return file === 'page.html' ? r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width"><title>two</title><style>body { margin: 0; height: 3000px } main { touch-action: ${round} } #box { height: 340px; touch-action: ${own} } #tap { position: fixed; top: 500px; left: 0; width: 360px; height: 200px }</style><main><div id="box"></div></main><button id="tap">Play</button><script type="module">import { noThrow } from './lib/strokes.js'; const box = document.getElementById('box'); if (!location.search) noThrow(box, '#box', true); window.clicks = 0; document.getElementById('tap').onclick = () => clicks++; window.held = 0; addEventListener('touchmove', e => { if (e.defaultPrevented) held++; }); window.ready = true;</script>` }) : r.fulfill({ contentType: 'text/javascript', body: read(file) }); });
    const cdp = await page.context().newCDPSession(page); let time = Date.now() / 1000;
    const send = (type: string, ...at: number[][]) => cdp.send('Input.dispatchTouchEvent', { type: type as any, timestamp: time += 0.012, touchPoints: at.map(([x, y], id) => ({ id, x, y })) });
    const stroke = async (way: (k: number) => number[][], late = false) => { await send('touchStart', way(0)[0]); await send('touchStart', ...way(0)); for (let i = 1; i <= 8; i++) { await send('touchMove', ...way(i / 8)); if (late) await drawn(page); } await send('touchEnd'); };
    const open = async (search = '') => { await page.goto(`http://throw.test/page.html${search}`); await page.waitForFunction(() => (window as any).ready); };
    await open();
    for (const [i, way] of [(k: number) => [[60 + 120 * k, 120], [60 + 120 * k, 240]], (k: number) => [[200 - 120 * k, 120], [200 - 90 * k, 240]], (k: number) => [[60 + 60 * Math.sin(Math.PI * k), 120], [60 + 60 * Math.sin(Math.PI * k), 240]]].entries()) {
      await stroke(way); await send('touchStart', [150, 600]); await send('touchEnd'); await drawnAfter(page, 80);
      expect(await page.evaluate(() => (window as any).clicks), `tap ${i + 1}`).toBe(i + 1);
    }
    const seen = async (way: (k: number) => number[][]) => { const all: any[] = []; for (const search of ['?bare', '']) { await open(search); await stroke(way, !!process.env.LATE && !search); await drawnAfter(page, 500); all.push(await page.evaluate(() => ({ scale: visualViewport!.scale, scrolled: scrollY > 50, held: (window as any).held }))); } return all; };
    // Chromium multiplies the places of a test's fingers by the size that the page had in the last frame it saw: once the page grows, a frame more or less between two moves is another pinch (docs/plans/tk-47/).
    // So the fingers go slowly until the browser has the pinch, and all that makes the page grow is in the last move. LATE=1 puts a frame after each move, for the page with the library alone
    const wide = (k: number) => k < 1 ? k * 4 / 7 : 1;
    const [bare, ours] = await seen(k => [[180, 170 - 90 * wide(k)], [180, 190 + 90 * wide(k)]]);
    expect(ours, 'a pinch').toEqual(bare); expect(bare.scale > 1.5).toBe(own.includes('zoom'));
    const across = await seen(k => [[170 - 100 * wide(k), 180], [190 + 100 * wide(k), 180]]);
    expect(across[1].scale, 'a pinch across').toBe(across[0].scale); expect(across[0].scale > 1.5).toBe(own.includes('zoom'));
    // up and down is not held: a browser that scrolls with two fingers there keeps it
    const up = await seen(k => [[100, 260 - 160 * k], [220, 260 - 160 * k]]);
    expect(up[1], 'two fingers up').toEqual(up[0]); expect(up[0].scrolled).toBe(own.includes('zoom'));
    // the first px of a hand that trembles goes to the side
    const late = await seen(k => [[k ? 101 : 100, 260 - 160 * Math.max(0, k - 1 / 8)], [k ? 221 : 220, 260 - 160 * Math.max(0, k - 1 / 8)]]);
    expect(late[1].held, 'one px to the side, then up').toBeLessThanOrEqual(1); expect(late[1].scrolled).toBe(late[0].scrolled);
  });
  // Chromium asks for the first px only: let through, it hears nothing more, and the stroke takes the next tap
  for (const act of ['pan-y', 'pan-y pinch-zoom']) test(`the form for a way to the side, two fingers, touch-action ${act}: the first px goes in any direction, then to the side, and no tap is lost; one finger, and two that go up, are held as before`, async ({ page }) => {
    test.skip(page.context().browser()!.browserType().name() !== 'chromium', 'only Chromium takes real touches from a test');
    await page.route('http://throw.test/**', r => { const file = new URL(r.request().url()).pathname.slice(1); return file === 'page.html' ? r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width"><title>first</title><style>body { margin: 0; height: 3000px } #box { height: 400px; touch-action: ${act} } #tap { position: fixed; top: 500px; left: 0; width: 360px; height: 200px }</style><div id="box"></div><button id="tap">Play</button><script type="module">import { noThrow } from './lib/strokes.js'; noThrow(document.getElementById('box'), '#box', true); window.clicks = 0; window.held = []; document.getElementById('tap').onclick = () => clicks++; addEventListener('touchmove', e => held.push(e.defaultPrevented)); window.ready = true;</script>` }) : r.fulfill({ contentType: 'text/javascript', body: read(file) }); });
    await page.goto('http://throw.test/page.html'); await page.waitForFunction(() => (window as any).ready);
    const cdp = await page.context().newCDPSession(page); let time = Date.now() / 1000, taps = 0;
    const send = (type: string, ...at: number[][]) => cdp.send('Input.dispatchTouchEvent', { type: type as any, timestamp: time += 0.012, touchPoints: at.map(([x, y], id) => ({ id, x, y })) });
    /** The moves of one finger or two, from their start, and which of them were held. */
    const stroke = async (fingers: number, moves: number[][]) => {
      const at = ([x, y]: number[]) => [[120 + x, 150 + y], [120 + x, 270 + y]].slice(0, fingers);
      await page.evaluate(() => { (window as any).held.length = 0; scrollTo(0, 0); });
      for (let n = 1; n <= fingers; n++) await send('touchStart', ...at([0, 0]).slice(0, n));
      for (const move of moves) await send('touchMove', ...at(move));
      await send('touchEnd'); await drawnAfter(page, 80);
      return page.evaluate(() => (window as any).held as boolean[]);
    };
    for (const [x, y] of [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]) {
      await stroke(2, [[x, y], ...[2, 4, 9, 20, 40, 70, 110].map(d => [x + d, y])]);
      await send('touchStart', [150, 600]); await send('touchEnd'); await drawnAfter(page, 80);
      expect(await page.evaluate(() => (window as any).clicks), `first px ${x}, ${y}`).toBe(++taps);
    }
    // the way is clear: up. The browser has it from then on
    expect((await stroke(2, [[0, -2], [0, -12], [0, -40], [0, -80]])).slice(1)).not.toContain(true);
    expect(await stroke(1, [[0, -2], [0, -12], [0, -40], [0, -80]]), 'one finger up').not.toContain(true);
  });
  test('the form for a way to the side: across, and across and back, take no tap away; up and down still scroll', async ({ page }) => {
    test.skip(page.context().browser()!.browserType().name() !== 'chromium', 'only Chromium takes real touches from a test');
    await page.route('http://throw.test/**', r => { const file = new URL(r.request().url()).pathname.slice(1); return file === 'page.html' ? r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name="viewport" content="width=device-width"><title>side</title><style>body { margin: 0; height: 3000px } #box { height: 400px; touch-action: pan-y } #tap { position: fixed; top: 500px; left: 20px; width: 300px; height: 60px }</style><div id="box"></div><button id="tap">Play</button><script type="module">import { noThrow } from './lib/strokes.js'; noThrow(document.getElementById('box'), '#box', true); window.clicks = 0; document.getElementById('tap').onclick = () => clicks++; window.ready = true;</script>` }) : r.fulfill({ contentType: 'text/javascript', body: read(file) }); });
    await page.goto('http://throw.test/page.html'); await page.waitForFunction(() => (window as any).ready);
    const cdp = await page.context().newCDPSession(page); let time = Date.now() / 1000;
    const send = (type: string, ...at: [number, number][]) => cdp.send('Input.dispatchTouchEvent', { type: type as any, timestamp: time += 0.012, touchPoints: at.map(([x, y], id) => ({ id, x, y })) });
    let taps = 0;
    for (const way of [[50, 100, 150], [40, 20, 4, -3]]) for (let i = 0; i < 4; i++) {
      await send('touchStart', [100, 200]); for (const dx of way) await send('touchMove', [100 + dx, 200]); await send('touchEnd');
      await send('touchStart', [150, 530]); await send('touchEnd'); await drawnAfter(page, 60);
      expect(await page.evaluate(() => (window as any).clicks), `${way}`).toBe(++taps);
    }
    await send('touchStart', [100, 350]); for (let k = 1; k <= 10; k++) { await send('touchMove', [100, 350 - 20 * k]); await page.waitForTimeout(16); } await page.waitForTimeout(120); await send('touchEnd');
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  });
});
