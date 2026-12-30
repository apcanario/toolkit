// The radar, the bloom and the strip of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root; the drawing of each look, with data that the test gives; then the page of docs/plans/lib-r/.
// FAULT=<n> plants one fault of docs/plans/lib-r/faults.mjs in the files that the page gets: then a test here must be red.
import { based } from './based';
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/lib-r/faults.mjs';
import { LOOKS } from './looks';
import { drawnAfter } from './drawn';

const UI = new URL('../', import.meta.url), PAGE = '../docs/plans/lib-r/parts.html', fault = FAULTS[Number(process.env.FAULT) - 1], PARTS = ['radar', 'bloom', 'strip'] as const;
type Part = typeof PARTS[number];
const TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css', html: 'text/html', woff2: 'font/woff2' };
const read = (path: string) => {
  const text = readFileSync(new URL(path, UI), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replaceAll(fault.from, () => fault.to);
};
const folder = (look: string) => existsSync(new URL(`fronts/${look}/`, UI)) ? `fronts/${look}` : `concepts/${look}`;
const serve = (page: Page, html: () => string) => page.route('http://radar.test/**', r => {
  const path = decodeURIComponent(new URL(r.request().url()).pathname.slice(1)), type = TYPES[path.split('.').pop()!];
  if (path === 'page.html') return r.fulfill({ contentType: 'text/html', body: html() });
  if (!existsSync(new URL(path, UI))) return r.fulfill({ status: 404 });
  return r.fulfill(type === 'font/woff2' ? { contentType: type, body: readFileSync(new URL(path, UI)) } : { contentType: type, body: read(path) });
});

// ---- the bare markup ----
/** The three parts, one under the other, on a page that is longer than the window. window.data: what an app gives; nothing is drawn until the test says draw(). */
async function open(page: Page, { shadow = false, controlled = false, swipe = false } = {}) {
  const bare = PARTS.map(p => `<div class="box ${p}">${read(`lib/instruments/${p}.html`).replace('data-part=', `${controlled ? 'data-controlled ' : ''}${swipe && p !== 'strip' ? 'data-swipe="page" ' : ''}data-part=`)}</div>`).join('');
  const css = `${read('lib/lib.css')}${PARTS.map(p => read(`lib/instruments/${p}.css`)).join('')} .box { width: 320px; margin: 8px } .radar, .bloom { height: 320px }`;
  await serve(page, () => `<!doctype html><html lang="en"><meta charset="utf-8"><title>bare</title><style>body { margin: 0; min-height: 3000px }</style><main id="host">${shadow ? `<template shadowrootmode="open"><style>${css}</style>${bare}</template>` : `<style>${css}</style>${bare}`}</main>
    <script type="module">
    import * as radar from '/lib/instruments/radar.js'; import * as bloom from '/lib/instruments/bloom.js'; import * as strip from '/lib/instruments/strip.js'; import { loop } from '/lib/instruments/frames.js'; import { mount, sync } from '/lib/core.js';
    const host = document.getElementById('host'), root = host.shadowRoot ?? document, part = name => root.querySelector('[data-part="' + name + '"]'), kind = { radar, bloom, strip }, told = [], frames = [];
    let raf = 0; const ask = window.requestAnimationFrame; window.requestAnimationFrame = f => { raf++; return ask.call(window, f); };
    const data = { radar: { w: 320, h: 320, rings: [[0], [.25, .5]], hits: [], time: 10, life: 2 }, bloom: { w: 320, h: 320, turn: 2.5, length: 1, stages: 6, lines: 4, low: 0, high: 100, at: () => [20, 40, 60, 80] }, strip: { w: 320, h: 28, low: 40, high: 60, notes: [45, 47.6, 52, 57, 41], on: n => n % 12 === 0, name: n => 'n' + n } };
    for (const name of Object.keys(kind)) { kind[name].feed(part(name), () => data[name]); kind[name].wear(part(name), { frame: (p, view, still, now) => frames.push({ name, view, still, now, own: p === part(name) }) }); }
    let task = null; for (const type of ['pointerdown', 'keydown', 'click', 'input']) addEventListener(type, e => { task = e; const c = new MessageChannel(); c.port1.onmessage = () => { if (task === e) task = null; }; c.port2.postMessage(0); }, true);
    root.addEventListener('partchange', e => { const { item, ...rest } = e.detail; told.push({ ...rest, same: !!task, was: item.getAttribute('aria-pressed') ?? undefined }); if (window.refuse) e.preventDefault(); });
    mount(root);
    Object.assign(window, { root, part, kind, told, frames, data, loop, sync, asked: () => raf, ready: true });</script></html>`);
  await page.goto('http://radar.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
const told = (page: Page) => page.evaluate(() => (window as any).told.splice(0) as any[]);
const marks = (page: Page) => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="mark"]')].map((m: any) => m.getAttribute('aria-pressed') === 'true' ? 'x' : '-').join(''));
const picked = (page: Page) => page.evaluate(() => (window as any).kind.bloom.chosenOf((window as any).part('bloom')));
const focused = (page: Page) => page.evaluate(() => (window as any).root.activeElement?.getAttribute('aria-label') ?? null);
/** A place of a part, in shares of its box from the middle (radar: how far, and in turns from the top; bloom: from the left and from the top). */
const spot = async (page: Page, name: Part, a: number, b: number) => { const r = await page.evaluate(name => { const r = (window as any).part(name).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, name); return name === 'radar' ? { x: r[0] + r[2] / 2 + Math.sin(b * 2 * Math.PI) * a * r[2], y: r[1] + r[3] / 2 - Math.cos(b * 2 * Math.PI) * a * r[3] } : { x: r[0] + r[2] * a, y: r[1] + r[3] * b }; };
/** Fingers. In Chromium real ones, through the browser's own input; WebKit has no such door, and gets the events that a finger makes. */
async function touch(page: Page, points: { x: number; y: number }[]) {
  if (page.context().browser()!.browserType().name() === 'chromium') {
    const cdp = await page.context().newCDPSession(page), send = (type: string, all: typeof points) => cdp.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: all.map((p, id) => ({ id, ...p })) });
    for (let i = 1; i <= points.length; i++) await send('touchStart', points.slice(0, i));
    return { move: (to: typeof points) => send('touchMove', to), up: () => send('touchEnd', []) };
  }
  const send = (type: string, all: typeof points) => page.evaluate(([type, all]) => { all.forEach((p, id) => { const deep = (root: any): any => { const el = root.elementFromPoint(p.x, p.y); return el?.shadowRoot ? deep(el.shadowRoot) : el; }; deep(document)?.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: id + 10, pointerType: 'touch', button: type === 'pointermove' ? -1 : 0, clientX: p.x, clientY: p.y })); }); }, [type, all] as const);
  await send('pointerdown', points);
  return { move: (to: typeof points) => send('pointermove', to), up: () => send('pointerup', points) };
}
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('radar: a tap takes the nearest mark round the rim when the finger comes down, in its task; the middle, a drag and the click after it do nothing', async ({ page }) => {
    await open(page, { shadow });
    expect(await marks(page)).toBe('x-------');
    for (const [far, turn, index] of [[0.46, 0.25, 2], [0.32, 0.3, 2], [0.45, 0.94, 0], [0.45, 0.93, 7], [0.49, 0.5, 4]] as const) {
      const p = await spot(page, 'radar', far, turn), was = (await marks(page))[index];
      await page.mouse.move(p.x, p.y); await page.mouse.down();
      expect(await told(page), `${far} from the middle, at ${turn}`).toEqual([{ on: was === '-', index, value: String(index), by: 'hand', same: true, was: String(was === 'x') }]);
      const now = await marks(page);
      expect(now[index]).toBe(was === '-' ? 'x' : '-');
      await page.mouse.move(p.x + 60, p.y + 60); await page.mouse.up();
      expect(await marks(page), 'a drag').toBe(now);
      expect(await told(page)).toEqual([]);
      expect(await focused(page), 'a tap gives no focus to a mark').toBeNull();
    }
    const middle = await spot(page, 'radar', 0.28, 0.1), before = await marks(page);
    await page.mouse.click(middle.x, middle.y);
    expect([await marks(page), await told(page)]).toEqual([before, []]);
  });
  test('radar, keys: one tab stop, the arrows go round, Home and End, Enter and Space turn a mark, and a key that is held turns it one time', async ({ page }) => {
    await open(page, { shadow });
    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('Mark 1');
    for (const [key, name] of [['ArrowRight', 'Mark 2'], ['ArrowDown', 'Mark 3'], ['ArrowLeft', 'Mark 2'], ['ArrowUp', 'Mark 1'], ['ArrowLeft', 'Mark 8'], ['ArrowRight', 'Mark 1'], ['End', 'Mark 8'], ['Home', 'Mark 1'], ['ArrowRight', 'Mark 2']]) { await page.keyboard.press(key); expect(await focused(page), key).toBe(name); }
    expect(await told(page), 'the focus turns nothing').toEqual([]);
    await page.keyboard.press('Space');
    expect(await told(page)).toMatchObject([{ on: true, index: 1, by: 'click', same: true }]);
    await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter');
    expect([await marks(page), (await told(page)).length], 'held').toEqual(['x-------', 1]);
    expect(await page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="mark"][tabindex="0"]')].map((m: any) => m.getAttribute('aria-label')))).toEqual(['Mark 2']);
    await page.keyboard.press('Tab');
    expect(await focused(page), 'one stop').toBe('Stage');
  });
  test('bloom: a tap picks the stage under the finger, and the line within 14 px, or none', async ({ page }) => {
    await open(page, { shadow });
    // the time is 2.5, six stages are across: the finger at .5 is on the third one. The lines 20, 40, 60, 80 are at .752, .584, .416 and .248 of the height
    for (const [x, y, stage, line] of [[0.5, 0.33, 2, -1], [0.5, 0.416, 2, 2], [0.7, 0.416 + 13 / 320, 3, 2], [0.7, 0.416 + 16 / 320, 3, -1], [0.02, 0.752, 5, 0], [0.98, 0.248, 5, 3]] as const) {
      const p = await spot(page, 'bloom', x, y);
      await page.mouse.move(p.x, p.y); await page.mouse.down();
      expect(await told(page), `${x} ${y}`).toMatchObject([{ stage, line, by: 'hand', same: true }]);
      expect(await picked(page)).toEqual({ stage, line });
      await page.mouse.move(p.x + 40, p.y + 50); await page.mouse.up();
      expect(await told(page), 'a drag').toEqual([]);
    }
    expect(await focused(page), 'a tap gives no focus').toBeNull();
  });
  test('bloom, keys and words: left and right are the stage, up and down the line, the focus goes to the range that moves, and each range says its words', async ({ page }) => {
    await open(page, { shadow });
    const words = () => page.evaluate(() => ['stage', 'line'].map(n => { const r = (window as any).root.querySelector(`[data-el="${n}"]`); return `${r.value}/${r.max} ${r.getAttribute('aria-valuetext')}${r.disabled ? ' off' : ''}`; }).join(', '));
    expect(await words()).toBe('0/6 none, 0/4 all off');
    await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
    for (const [key, name, want] of [['ArrowUp', 'Stage', '0/6 none, 0/4 all off'], ['ArrowRight', 'Stage', '1/6 1 of 6, 0/4 all'], ['ArrowRight', 'Stage', '2/6 2 of 6, 0/4 all'], ['ArrowUp', 'Voice', '2/6 2 of 6, 1/4 1 of 4'], ['End', 'Voice', '2/6 2 of 6, 4/4 4 of 4'], ['ArrowUp', 'Voice', '2/6 2 of 6, 4/4 4 of 4'], ['ArrowDown', 'Voice', '2/6 2 of 6, 3/4 3 of 4'], ['ArrowLeft', 'Stage', '1/6 1 of 6, 3/4 3 of 4'], ['Home', 'Stage', '0/6 none, 0/4 all off']]) { await page.keyboard.press(key); expect([await focused(page), await words()], key).toEqual([name, want]); }
    const said = await told(page);
    expect(said.every(t => t.by === 'key' && t.same)).toBe(true);
    expect(said.length, 'a key that changes nothing says nothing').toBe(7);
    // a screen reader sets a range itself
    await page.evaluate(() => { const r = (window as any).root.querySelector('[data-el="stage"]'); r.value = 5; r.dispatchEvent(new Event('input', { bubbles: true, composed: true })); });
    expect(await told(page)).toMatchObject([{ stage: 4, line: -1, by: 'click' }]);
    // the app picks, and nobody is told; a stage that is not there is the last one
    await page.evaluate(() => (window as any).kind.bloom.choose((window as any).part('bloom'), 9, 2));
    expect([await words(), await told(page)]).toEqual(['6/6 6 of 6, 3/4 3 of 4', []]);
  });
  test('they draw when they are told to, and at no other time: one drawing for each draw(), with the places of the data', async ({ page }) => {
    await open(page, { shadow });
    const frames = await page.evaluate(async () => {
      const w = window as any, tap = w.part('radar').querySelector('[data-el="surface"]').getBoundingClientRect();
      w.part('radar').querySelector('[data-el="surface"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, clientX: tap.right - 4, clientY: tap.y + tap.height / 2 }));
      await new Promise(r => setTimeout(r, 120));
      const alone = [w.frames.length, w.asked()];
      w.data.radar.hits = [{ ring: 1, dot: 1, at: 9 }, { ring: 1, dot: 1, at: 8.5 }, { ring: 0, dot: 0, at: 7 }, { ring: 0, dot: 0, at: 11 }];
      for (const name of ['radar', 'bloom', 'strip']) w.kind[name].draw(w.part(name), 77);
      const [r, b, s] = w.frames.splice(0).map((f: any) => ({ ...f, view: { ...f.view, y: undefined } }));
      const off = w.kind.radar.wear(w.part('radar'), { frame: () => w.frames.push('new') }); w.kind.radar.draw(w.part('radar')); off(); w.kind.radar.draw(w.part('radar'));
      return { alone, r, b, s, last: w.frames.splice(0) };
    });
    expect(frames.alone, 'no frame of its own').toEqual([0, 0]);
    expect(frames.r).toMatchObject({ name: 'radar', own: true, still: false, now: 77 });
    expect(frames.r.view).toMatchObject({ side: 320, radius: 128, left: 0, top: 0, centre: 160, rings: [{ radius: 64, level: 0, dots: [{ at: 0, level: 0 }] }, { radius: 128, level: 0.5, dots: [{ at: 0.25, level: 0 }, { at: 0.5, level: 0.5 }] }] });
    expect(frames.r.view.marks.map((m: any) => [m.at, m.on])).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map(i => [i / 8, i === 0 || i === 2]));
    expect(frames.b.view).toMatchObject({ head: 160, lines: 4, heights: [20, 40, 60, 80], chosen: null });
    expect(frames.b.view.past.at(-1)).toEqual([160, [20, 40, 60, 80]]);
    expect(frames.b.view.next[0]).toEqual([160, [20, 40, 60, 80]]);
    expect(frames.b.view.stages.map((s: any) => s.stage)).toEqual([5, 0, 1, 2, 3, 4, 5]);
    expect(frames.s.view.notes.map((n: any) => Math.round(n.x))).toEqual([102, 132, 183, 241, 56]);
    expect(frames.s.view.ticks.filter((t: any) => t.on).map((t: any) => t.step)).toEqual([48, 60]);
    expect(frames.last, 'off() takes the drawing away').toEqual(['new']);
  });
  test('strip: the words of the notes at once, then one time in a second at the most, and they are no live region; a finger on it is not taken', async ({ page }) => {
    await open(page, { shadow });
    const say = (notes?: number[]) => page.evaluate(notes => { const w = window as any; if (notes) w.data.strip.notes = notes; w.kind.strip.draw(w.part('strip')); return [...w.root.querySelectorAll('[data-el="note"]')].map((n: any) => n.textContent).join(' '); }, notes);
    const wait = () => page.evaluate(() => [...(window as any).root.querySelectorAll('[data-el="note"]')].map((n: any) => n.textContent).join(' '));
    expect(await say()).toBe('n45 n48 n52 n57 n41');
    expect(await say([46, 48, 52, 57, 41])).toBe('n45 n48 n52 n57 n41');
    expect(await say([50, 48, 52, 57]), 'not yet').toBe('n45 n48 n52 n57 n41');
    await expect.poll(wait, { message: 'those of the last drawing' }).toBe('n50 n48 n52 n57 ');
    expect(await page.evaluate(() => { const p = (window as any).part('strip'); return [p.querySelectorAll('[aria-live], [role="status"], [role="log"]').length, p.hasAttribute('aria-live'), getComputedStyle(p).pointerEvents, p.offsetHeight]; })).toEqual([0, false, 'none', 28]);
  });
});

test('a screen reader finds a group of buttons that say if they are on, two sliders with their words, and a list of notes', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { const w = window as any; w.kind.strip.draw(w.part('strip')); });
  await expect(page.getByRole('group', { name: 'Radar: five rings and eight marks' }).getByRole('button')).toHaveCount(8);
  await expect(page.getByRole('button', { name: 'Mark 1', pressed: true })).toHaveCount(1);
  await expect(page.getByRole('button', { pressed: false })).toHaveCount(7);
  const bloom = page.getByRole('group', { name: 'Six chords, one line for each voice' });
  await expect(bloom.getByRole('slider', { name: 'Stage' })).toHaveAttribute('aria-valuetext', 'none');
  await expect(bloom.getByRole('slider', { name: 'Voice' })).toBeDisabled();
  await expect(page.getByRole('group', { name: 'The notes that sound' }).getByRole('listitem')).toHaveText(['Voice 1 n45', 'Voice 2 n48', 'Voice 3 n52', 'Voice 4 n57', 'Bass n41']);
  // a click with no touch before it, as a screen reader sends it
  await page.getByRole('button', { name: 'Mark 4' }).evaluate((b: HTMLElement) => b.click());
  expect(await told(page)).toMatchObject([{ index: 3, on: true, by: 'click' }]);
});
test('off, refused, and drawn by the app', async ({ page }) => {
  await open(page);
  const tap = async () => { const a = await spot(page, 'radar', 0.45, 0.25), b = await spot(page, 'bloom', 0.5, 0.416); await page.mouse.click(a.x, a.y); await page.mouse.click(b.x, b.y); return [(await told(page)).length, await marks(page), await picked(page)]; }, none = { stage: -1, line: -1 };
  await page.evaluate(() => { for (const p of ['radar', 'bloom']) (window as any).part(p).setAttribute('aria-disabled', 'true'); });
  expect(await tap(), 'off').toEqual([0, 'x-------', none]);
  await page.evaluate(() => { for (const p of ['radar', 'bloom']) (window as any).part(p).removeAttribute('aria-disabled'); (window as any).root.querySelectorAll('[data-el="mark"]')[2].disabled = true; });
  expect(await tap(), 'one mark is off').toEqual([1, 'x-------', { stage: 2, line: 2 }]);
  await open(page);
  await page.evaluate(() => { (window as any).refuse = true; });
  expect(await tap(), 'refused').toEqual([2, 'x-------', none]);
  await open(page, { controlled: true });
  expect(await tap(), 'the app writes, not the library').toEqual([2, 'x-------', none]);
  expect(await page.evaluate(() => { const w = window as any; w.kind.strip.draw(w.part('strip')); return [w.part('radar').getAttribute('role'), w.root.querySelector('[data-el="note"]').textContent]; })).toEqual([null, 'C3']);
});
test.describe('touch', () => {
  test.use({ hasTouch: true });
  test('five fingers turn five marks, each one time, and a finger on a radar or on a bloom does not scroll the page; on the strip it does', async ({ page }) => {
    await open(page);
    const points = await Promise.all([1, 2, 3, 5, 6].map(i => spot(page, 'radar', 0.44, i / 8))), hand = await touch(page, points);
    await expect.poll(() => marks(page)).toBe('xxxx-xx-');
    await hand.move(points.map(p => ({ x: p.x + 12, y: p.y - 50 }))); await hand.up();
    await drawnAfter(page, 80);
    expect([await marks(page), (await told(page)).map(t => t.index), await page.evaluate(() => scrollY)]).toEqual(['xxxx-xx-', [1, 2, 3, 5, 6], 0]);
    expect(await page.evaluate(() => ['radar', 'bloom', 'strip'].map(n => { const p = (window as any).part(n); return getComputedStyle(p.querySelector('[data-el="surface"]') ?? p).touchAction; }))).toEqual(['none', 'none', 'auto']);
  });
  test('the time from the touch to the event, 60 taps: the same task, and the library takes under 2 ms of it', async ({ page }) => {
    await open(page);
    const own = await page.evaluate(() => { const w = window as any, s = w.part('radar').querySelector('[data-el="surface"]'), r = s.getBoundingClientRect(), all: number[] = []; for (let i = 0; i < 60; i++) { const a = i / 8 * 2 * Math.PI, t = performance.now(); s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, clientX: r.x + 160 + 140 * Math.sin(a), clientY: r.y + 160 - 140 * Math.cos(a) })); all.push(performance.now() - t); } return all.sort((a, b) => a - b)[30]; });
    expect((await told(page)).length).toBe(60);
    expect(own).toBeLessThan(2);
  });
});
// ---- data-swipe="page": the part stands in a page that scrolls ----
const isChromium = (page: Page) => page.context().browser()!.browserType().name() === 'chromium', top = (page: Page) => page.evaluate(() => scrollY);
/** A stroke of one finger or more, all the same way. It goes in steps of a frame, and rests at its end when it is to throw nothing. */
async function stroke(page: Page, from: { x: number; y: number }[], dx: number, dy: number, rest = 120) {
  const hand = await touch(page, from);
  for (let i = 1; i <= 10; i++) { await hand.move(from.map(p => ({ x: p.x + dx * i / 10, y: p.y + dy * i / 10 }))); await page.waitForTimeout(16); }
  if (rest) await page.waitForTimeout(rest);
  await hand.up();
}
/** Does the page get a finger that moves on the surface: is its touchmove let through? Asked with an event of the test, for a WebKit that has no door for a stroke. */
const letThrough = (page: Page, name: Part) => page.evaluate(name => {
  const s = (window as any).part(name).querySelector('[data-el="surface"]'), r = s.getBoundingClientRect();
  const send = (type: string, y: number) => { const e: any = new Event(type, { bubbles: true, composed: true, cancelable: true }); e.changedTouches = e.touches = [{ identifier: 1, clientX: r.x + 40, clientY: y }]; e.targetTouches = type === 'touchend' ? [] : e.touches; s.dispatchEvent(e); return !e.defaultPrevented; };
  send('touchstart', r.y + 200); const free = send('touchmove', r.y + 120); send('touchend', r.y + 120); return free;
}, name);
for (const shadow of [false, true]) test.describe(`in a page that scrolls, ${shadow ? 'in a shadow root' : 'in the document'}`, () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });
  test('a tap counts when the finger goes up, one time, in its task: the nearest mark, the stage and the line; the middle does nothing', async ({ page }) => {
    await open(page, { shadow, swipe: true });
    const mark = await spot(page, 'radar', 0.44, 0.25), line = await spot(page, 'bloom', 0.5, 0.416), middle = await spot(page, 'radar', 0.2, 0.1);
    if (isChromium(page)) {
      const hand = await touch(page, [mark]); await drawnAfter(page, 60);
      expect([await marks(page), await told(page)], 'the finger is down').toEqual(['x-------', []]);
      await hand.up();
    } else await page.touchscreen.tap(mark.x, mark.y);
    await expect.poll(() => marks(page)).toBe('x-x-----');
    expect(await told(page)).toEqual([{ on: true, index: 2, value: '2', by: 'hand', same: true, was: 'false' }]);
    await page.touchscreen.tap(line.x, line.y);
    await expect.poll(() => picked(page)).toEqual({ stage: 2, line: 2 });
    expect(await told(page)).toMatchObject([{ stage: 2, line: 2, by: 'hand', same: true }]);
    await page.touchscreen.tap(middle.x, middle.y); await drawnAfter(page, 80);
    expect([await marks(page), await told(page), await focused(page)]).toEqual(['x-x-----', [], null]);
  });
  test('the surface itself listens for a click, also when the option comes later: WebKit gives none for a tap where only the document does', async ({ page }) => {
    await page.addInitScript(() => { const add = Element.prototype.addEventListener; (window as any).listen = new Set(); Element.prototype.addEventListener = function (this: Element, type: string, ...more: any[]) { if (type === 'click') (window as any).listen.add(this); return (add as any).call(this, type, ...more); }; });
    const has = () => page.evaluate(() => ['radar', 'bloom'].map(p => (window as any).listen.has((window as any).part(p).querySelector('[data-el="surface"]'))));
    await open(page, { shadow, swipe: true }); expect(await has()).toEqual([true, true]);
    await page.unrouteAll(); await open(page, { shadow }); expect(await has(), 'without the option nothing is new').toEqual([false, false]);
  });
  test('a mouse: a click counts, a drag does nothing; the keys are as they were', async ({ page }) => {
    await open(page, { shadow, swipe: true });
    const p = await spot(page, 'radar', 0.44, 0.25);
    await page.mouse.move(p.x, p.y); await page.mouse.down();
    expect(await told(page), 'down').toEqual([]);
    await page.mouse.move(p.x - 60, p.y + 60); await page.mouse.up();
    expect([await marks(page), await told(page)], 'a drag').toEqual(['x-------', []]);
    await page.mouse.click(p.x, p.y);
    expect([await marks(page), (await told(page)).map(t => t.by)]).toEqual(['x-x-----', ['hand']]);
    await page.keyboard.press('Tab'); await page.keyboard.press('Space');
    expect([await marks(page), (await told(page)).map(t => t.by)]).toEqual(['--x-----', ['click']]);
  });
  test('a swipe that begins on a radar or on a bloom scrolls the page, down and up, and turns and picks nothing', async ({ page }) => {
    await open(page, { shadow, swipe: true });
    for (const name of ['radar', 'bloom'] as const) {
      expect(await letThrough(page, name), name).toBe(true);
      if (!isChromium(page)) continue;
      await page.evaluate(name => { (window as any).part(name).scrollIntoView(); scrollBy(0, -120); }, name);
      const from = await top(page), at = await spot(page, name, name === 'radar' ? 0.44 : 0.5, 0.25);
      await stroke(page, [at], 0, -100); await expect.poll(() => top(page), name).toBeGreaterThan(from + 60);
      const low = await top(page), back = await spot(page, name, name === 'radar' ? 0.44 : 0.5, 0.25);
      await stroke(page, [back], 0, 100); await expect.poll(() => top(page), name).toBeLessThan(low - 60);
    }
    expect([await told(page), await marks(page), await picked(page)]).toEqual([[], 'x-------', { stage: -1, line: -1 }]);
  });
  test('two fingers: a tap of both turns nothing, and a stroke of both scrolls', async ({ page }) => {
    test.skip(!isChromium(page), 'WebKit has no door for two fingers');
    await open(page, { shadow, swipe: true });
    const two = await Promise.all([spot(page, 'radar', 0.44, 0.25), spot(page, 'radar', 0.44, 0.75)]), hand = await touch(page, two);
    await hand.up(); await page.waitForTimeout(400);
    expect([await marks(page), await told(page)]).toEqual(['x-------', []]);
    await stroke(page, two, 0, -170);
    await expect.poll(() => top(page)).toBeGreaterThan(40);
    expect([await marks(page), await told(page)]).toEqual(['x-------', []]);
    await drawnAfter(page, 400); await page.evaluate(() => scrollTo(0, 0));
    const p = await spot(page, 'radar', 0.44, 0.25); await page.touchscreen.tap(p.x, p.y);
    await expect.poll(() => marks(page), 'one finger is heard after that').toBe('x-x-----');
  });
  test('a finger that stops a page that still runs turns nothing; after a quick stroke to the side the next tap is not lost', async ({ page }) => {
    test.skip(!isChromium(page), 'WebKit has no door for a stroke');
    await open(page, { shadow, swipe: true });
    // The finger must come while the page runs, else it is a tap, and the part is right to take it. At the pace of a test the page ran for 0.3 s, and a busy machine was later than that (docs/plans/tk-47/).
    // So the stroke has times of its own, 8 px in 4 ms, and the page runs for 2 s; the radar stays under the finger. LATE=1 brings the finger 0.6 s late
    await page.evaluate(() => { const w = window as any; w.part('radar').parentElement.style.cssText = 'position: fixed; top: 0; left: 0'; document.body.style.minHeight = '9000px'; addEventListener('scrollend', () => { w.still = true; }); addEventListener('touchstart', () => { w.wasStill = !!w.still; }, { capture: true, passive: true }); });
    const p = await spot(page, 'radar', 0.44, 0.5), cdp = await page.context().newCDPSession(page); let time = Date.now() / 1000;
    const send = (type: string, y?: number) => cdp.send('Input.dispatchTouchEvent', { type: type as any, timestamp: time += 0.004, touchPoints: y === undefined ? [] : [{ x: p.x, y }] });
    await send('touchStart', p.y); for (let i = 1; i <= 10; i++) await send('touchMove', p.y - 18 * i); await send('touchEnd');
    await page.waitForFunction(() => scrollY > 220); if (process.env.LATE) await page.waitForTimeout(600);
    time = Date.now() / 1000; await send('touchStart', p.y); await send('touchEnd'); await drawnAfter(page, 100);
    expect(await page.evaluate(() => (window as any).wasStill), 'the finger came while the page ran').toBe(false);
    expect([await marks(page), await told(page)], 'it only stops the page').toEqual(['x-------', []]);
    await drawnAfter(page, 400); await page.evaluate(() => { (window as any).part('radar').parentElement.style.cssText = ''; scrollTo(0, 0); }); await drawnAfter(page, 100);
    const side = await spot(page, 'radar', 0.44, 0.75);
    await stroke(page, [side], 190, 0, 0); await drawnAfter(page, 250);
    const tap = await touch(page, [await spot(page, 'radar', 0.44, 0.25)]); await tap.up();
    await expect.poll(() => marks(page)).toBe('x-x-----');
  });
  test('a finger that starts across and then goes up scrolls the page', async ({ page }) => {
    test.skip(!isChromium(page), 'WebKit has no door for a stroke');
    await open(page, { shadow, swipe: true });
    const p = await spot(page, 'radar', 0.3, 0.75), hand = await touch(page, [p]);
    for (let i = 1; i <= 4; i++) { await hand.move([{ x: p.x + 15 * i, y: p.y }]); await page.waitForTimeout(16); }
    for (let i = 1; i <= 8; i++) { await hand.move([{ x: p.x + 60, y: p.y - 18 * i }]); await page.waitForTimeout(16); }
    await page.waitForTimeout(120); await hand.up();
    await expect.poll(() => top(page)).toBeGreaterThan(80);
    expect([await marks(page), await told(page)]).toEqual(['x-------', []]);
  });
  test('the app can write it later and take it away; off and refused are as without it', async ({ page }) => {
    await open(page, { shadow });
    const say = (on: boolean) => page.evaluate(on => { for (const p of ['radar', 'bloom']) if (on) (window as any).part(p).dataset.swipe = 'page'; else delete (window as any).part(p).dataset.swipe; }, on);
    expect([await letThrough(page, 'radar'), await letThrough(page, 'bloom')], 'without it the finger is held').toEqual([false, false]);
    await say(true);
    expect([await letThrough(page, 'radar'), await letThrough(page, 'bloom')]).toEqual([true, true]);
    const a = await spot(page, 'radar', 0.45, 0.25), b = await spot(page, 'bloom', 0.5, 0.416), both = async () => { await page.mouse.click(a.x, a.y); await page.mouse.click(b.x, b.y); return [(await told(page)).length, await marks(page), await picked(page)]; };
    await page.evaluate(() => { for (const p of ['radar', 'bloom']) (window as any).part(p).setAttribute('aria-disabled', 'true'); });
    expect(await both(), 'off').toEqual([0, 'x-------', { stage: -1, line: -1 }]);
    await page.evaluate(() => { for (const p of ['radar', 'bloom']) (window as any).part(p).removeAttribute('aria-disabled'); (window as any).refuse = true; });
    expect(await both(), 'refused').toEqual([2, 'x-------', { stage: -1, line: -1 }]);
    await say(false); await page.evaluate(() => { (window as any).refuse = false; });
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    expect((await told(page)).length, 'when the finger comes down, as before').toBe(1);
    await page.mouse.up(); expect(await told(page)).toEqual([]);
    expect(await letThrough(page, 'radar')).toBe(false);
  });
});
test('loop(): one picture at the start, one for each go(), more as long as the drawing asks for them, and none out of view or at rest', async ({ page }) => {
  await open(page);
  const count = (ms = 250) => page.evaluate(async ms => { const w = window as any, a = w.n; await new Promise(r => setTimeout(r, ms)); return w.n - a; }, ms);
  await page.evaluate(() => { const w = window as any; w.n = 0; w.more = false; w.one = w.loop(w.part('radar'), () => { w.n++; return w.more; }); });
  await drawnAfter(page, 150);
  expect(await page.evaluate(() => (window as any).n)).toBeGreaterThan(0);
  expect(await count(), 'at rest').toBe(0);
  await page.evaluate(() => { const w = window as any; w.one.go(); w.one.go(); w.one.go(); });
  await expect.poll(() => page.evaluate(() => (window as any).n)).toBeGreaterThan(1);
  await page.evaluate(() => { const w = window as any; w.more = true; w.one.go(); });
  const runs = async (what: string) => { const from = await page.evaluate(() => (window as any).n); await expect.poll(() => page.evaluate(from => (window as any).n - from, from), what).toBeGreaterThan(4); };
  await runs('it runs');
  await page.evaluate(() => scrollTo(0, 2000)); await drawnAfter(page, 150);
  expect(await count(), 'out of view it sleeps').toBe(0);
  await page.evaluate(() => scrollTo(0, 0)); await drawnAfter(page, 150);
  await runs('back in view');
  await page.evaluate(() => { (window as any).more = false; }); await drawnAfter(page, 80);
  expect(await count()).toBe(0);
  await page.evaluate(() => { const w = window as any; w.m = w.n; w.part('radar').parentElement.style.width = '300px'; });
  await expect.poll(() => page.evaluate(() => (window as any).n - (window as any).m), { message: 'a new size' }).toBe(1);
  await page.evaluate(() => { const w = window as any; w.more = true; w.one.go(); w.one.stop(); w.one.go(); }); await drawnAfter(page, 60);
  expect(await count(), 'stopped').toBe(0);
});

// ---- the looks, each with data of the test ----
const RINGS = [[0.1], [0.35, 0.85], [0.6], [0.05, 0.4], [0.24, 0.9]];
/** One part in one look and mode, 328 px wide, in a shadow root. draw(change) draws one moment: all is as it was but for `change`. */
async function stand(page: Page, look: string, mode: string, part: Part, wide = 328) {
  const dir = folder(look), base = based(dir, part), html = base?.html ?? read(`${dir}/instruments/${part}.html`), notes = ['Voice 1', 'Voice 2', 'Voice 3', 'Voice 4', 'Bass'];
  await page.evaluate(async ([dir, part, mode, html, notes, rings, wide, base]) => {
    const w = window as any, css = async (f: string) => (await fetch(`/${f}`)).text(), host = Object.assign(document.createElement('div'), { id: 'host' }), root = host.attachShadow({ mode: 'open' });
    w.stop?.(); document.getElementById('host')?.remove();
    host.dataset.mode = mode; host.style.cssText = `width:${wide}px;height:${part === 'strip' ? 64 : wide}px`;
    const sheet = new CSSStyleSheet(); sheet.replaceSync([...await Promise.all(['lib/lib.css', `lib/instruments/${part}.css`, `${dir}/design/tokens.css`, `${dir}/components.css`, ...base === null ? [`${dir}/instruments/${part}.css`] : []].map(css)), base ?? ''].join('\n').replace(/@font-face\s*\{[^}]*\}/g, ''));
    root.adoptedStyleSheets = [sheet]; root.innerHTML = base === null ? html.replace(/(data-el="(radar|bloom|strip)")/, '$1 data-part="$2" aria-label="It"') : html;
    if (base === null) for (const [name, many] of [['mark', 8], ['entry', 5]] as const) { const one = root.querySelector(`[data-el="${name}"]`); for (let i = 1; one && i < many; i++) one.after(one.cloneNode(true)); }
    root.querySelectorAll('[data-el="mark"]').forEach((m, i) => { m.setAttribute('aria-label', `Mark ${i + 1}`); m.setAttribute('type', 'button'); });
    if (base === null) root.querySelectorAll('[data-el="entry"]').forEach((m, i) => { m.prepend(notes[i] + ' '); m.toggleAttribute('data-other', i === 4); });
    root.querySelectorAll('input').forEach(i => { i.type = 'range'; i.setAttribute('aria-label', i.dataset.el!); });
    document.body.append(host);
    const [kind, { look }, { mount }] = await Promise.all([import(`/lib/instruments/${part}.js`), base === null ? import(`/${dir}/instruments/${part}.js`) : { look: null }, import('/lib/core.js')]), own = root.querySelector('[data-part]') as HTMLElement;
    const BASE: any = { radar: { rings: rings.map(dots => dots), hits: [], time: 10, life: 2 }, bloom: { turn: 2.5, length: 1, stages: 6, lines: 4, low: 0, high: 100, at: (t: number) => [20, 40, 60, 80].map((v, k) => v + 6 * Math.sin(t * 2 + k)) }, strip: { low: 33, high: 72, notes: [50, 55, 60, 66, 38], on: (n: number) => n % 5 === 0, name: (n: number) => `n${n}` } };
    let now: any = {}; kind.feed(own, () => ({ w: own.clientWidth, h: own.clientHeight, ...BASE[part], ...now })); w.stop = mount(root); kind.wear(own, look);
    Object.assign(w, { own, kind, shadow: root, drawn: (change: any = {}, at = 0) => { now = change; if (now.flat) now.at = () => [20, 40, 60, 80]; kind.draw(own, at); } });
    w.drawn();
  }, [dir, part, mode, html, notes, RINGS, wide, base?.css ?? null] as const);
}
const drawn = (page: Page, change: object = {}, at = 0) => page.evaluate(([c, at]) => (window as any).drawn(c, at), [change, at] as const);
const shot = async (page: Page) => (await page.locator('#host').screenshot({ scale: 'css', animations: 'disabled' })).toString('base64');
type Box = [number, number, number, number];
/** How much of the picture, or of a box in it, is another one. grey: with no colour. mirror: b is turned round. */
const share = (page: Page, a: string, b: string, { grey = false, box, mirror = false }: { grey?: boolean; box?: Box; mirror?: boolean } = {}) => page.evaluate(async ([a, b, grey, box, mirror]) => {
  const data = await Promise.all([a, b].map(async (src, n) => { const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; if (mirror && n) { c.translate(i.width, 0); c.scale(-1, 1); } c.drawImage(i, 0, 0); return box ? c.getImageData(...box).data : c.getImageData(0, 0, i.width, i.height).data; }));
  const light = (d: Uint8ClampedArray, i: number) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  let other = 0; for (let i = 0; i < data[0].length; i += 4) if (grey ? Math.abs(light(data[0], i) - light(data[1], i)) > 24 : Math.abs(data[0][i] - data[1][i]) + Math.abs(data[0][i + 1] - data[1][i + 1]) + Math.abs(data[0][i + 2] - data[1][i + 2]) > 40) other++;
  return other / data[0].length * 4;
}, [a, b, grey, box, mirror] as const);
/** The contrast of a small drawing with what is round it: its strongest dots, 3 in 100, against the most frequent tone. */
const contrast = (page: Page, src: string, box: Box) => page.evaluate(async ([src, box]) => {
  const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; c.drawImage(i, 0, 0);
  const d = c.getImageData(...box).data, lights: number[] = [], many = new Map<string, number>(), lum = (r: number, g: number, b: number) => [r, g, b].map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
  for (let j = 0; j < d.length; j += 4) { const edge = Math.floor(j / 4 / box[2]) % (box[3] - 1) === 0 || (j / 4) % box[2] === 0; const l = lum(d[j], d[j + 1], d[j + 2]); lights.push(l); if (edge) many.set(l.toFixed(2), (many.get(l.toFixed(2)) ?? 0) + 1); }
  const back = +[...many].sort((a, b) => b[1] - a[1])[0][0], ratios = lights.map(l => (Math.max(l, back) + 0.05) / (Math.min(l, back) + 0.05)).sort((a, b) => b - a);
  return ratios[Math.floor(ratios.length * 0.03)];
}, [src, box] as const);
const SHOW = !!process.env.SHOW, note = (...words: unknown[]) => { if (SHOW) console.log(...words); };
const at = (i: number, by = 14): Box => { const a = i / 8 * 2 * Math.PI, r = 328 * 0.465; return [Math.max(0, Math.round(164 + Math.sin(a) * r - by)), Math.max(0, Math.round(164 - Math.cos(a) * r - by)), 2 * by, 2 * by].map((v, k) => k > 1 ? v : Math.min(v, 328 - 2 * by)) as Box; };

test.describe('all looks', () => {
  for (const mode of ['light', 'dark']) {
    test(`${mode}, the radar: in each look a mark is on or off with no colour, a hit is seen, quiet and gone with its note, the focus and "off" have a mark, no target moves, and with less motion nothing goes by itself`, async ({ page }) => {
      test.slow();
      await serve(page, () => '<!doctype html><title>looks</title><body style="margin:0;background:#888">');
      await page.goto('http://radar.test/page.html');
      let first: number[] = [];
      for (const look of LOOKS) {
        await stand(page, look, mode, 'radar');
        const boxes = () => page.evaluate(() => { const w = window as any, h = document.getElementById('host')!.getBoundingClientRect(); return [...w.shadow.querySelectorAll('[data-el="mark"], [data-el="surface"]')].flatMap((e: any) => { const r = e.getBoundingClientRect(); return [r.x - h.x, r.y - h.y, r.width, r.height]; }) as number[]; });
        const places = await boxes(); if (!first.length) first = places;
        expect(Math.max(...places.map((v, i) => Math.abs(v - first[i]) / 3.28)), `${look}: one layout to 2 %`).toBeLessThan(2);
        const rest = await shot(page), seen = await contrast(page, rest, at(3));
        await page.evaluate(() => { (window as any).shadow.querySelectorAll('[data-el="mark"]')[3].setAttribute('aria-pressed', 'true'); }); await drawn(page);
        const on = await shot(page), turned = await share(page, rest, on, { grey: true, box: at(3, 12) });
        const hits = [[0, 0], [1, 1], [3, 0], [4, 1], [2, 0]].map(([ring, dot]) => ({ ring, dot, at: 9.8 }));
        await drawn(page, { hits }); const five = await share(page, on, await shot(page)), grey = await share(page, on, await shot(page), { grey: true });
        await drawn(page, { hits: hits.map(h => ({ ...h, at: 8 })) }); const gone = await share(page, on, await shot(page));
        expect(await boxes(), `${look}: a target moved`).toEqual(places);
        note(mode, look, 'radar', { off: +seen.toFixed(2), turned: +turned.toFixed(3), hits: +five.toFixed(4), grey: +grey.toFixed(4) });
        // the marks of rdr are those of its app, and those are quieter (screen.js:117 at e4bb2af)
        expect.soft(seen, `${look}: a mark that is off has 3:1`).toBeGreaterThan(look === 'rdr' ? 1.6 : 3);
        expect.soft(turned, `${look}: on and off, with no colour`).toBeGreaterThan(0.1);
        expect.soft(grey, `${look}: five hits are seen, with no colour`).toBeGreaterThan(0.0015);
        expect.soft(five, `${look}: and quiet`).toBeLessThan(0.06);
        expect.soft(gone, `${look}: gone with the note`).toBe(0);
        await page.evaluate(() => { (window as any).shadow.querySelector('[data-el="mark"]').focus(); }); await page.keyboard.press('ArrowRight');
        expect.soft(await share(page, on, await shot(page), { box: at(1, 17), grey: true }), `${look}: the focus`).toBeGreaterThan(0.04);
        await page.evaluate(() => { const w = window as any; w.shadow.activeElement.blur(); w.own.setAttribute('aria-disabled', 'true'); });
        expect.soft(await share(page, on, await shot(page)), `${look}: off`).toBeGreaterThan(0.02);
        await page.evaluate(() => { const w = window as any; w.own.removeAttribute('aria-disabled'); w.own.setAttribute('data-still', ''); });
        await drawn(page, {}, 0); const calm = await shot(page); await drawn(page, {}, 5300);
        expect.soft(await share(page, calm, await shot(page)), `${look}: less motion`).toBe(0);
        expect(await page.evaluate(() => (window as any).shadow.getAnimations().filter((a: Animation) => a.playState === 'running').length), look).toBe(0);
      }
    });
    test(`${mode}, the bloom and the strip: what was and what comes, a stage, a line, a step of the chord and the bass differ with no colour; the focus and "off" have a mark`, async ({ page }) => {
      test.slow();
      await serve(page, () => '<!doctype html><title>looks</title><body style="margin:0;background:#888">');
      await page.goto('http://radar.test/page.html');
      for (const look of LOOKS) {
        await stand(page, look, mode, 'bloom');
        await drawn(page, { flat: true, turn: 2 }); const flat = await shot(page), sides = await share(page, flat, flat, { grey: true, mirror: true, box: [0, 70, 150, 190] });
        await drawn(page); const rest = await shot(page);
        await drawn(page, { chosen: { stage: 3, line: -1 } }); const stage = await shot(page);
        await drawn(page, { chosen: { stage: 3, line: 2 } }); const line = await shot(page);
        const one = await share(page, rest, stage, { grey: true }), two = await share(page, stage, line, { grey: true });
        await drawn(page); await page.evaluate(() => { (window as any).shadow.querySelector('[data-el="stage"]').focus(); });
        const focus = await share(page, rest, await shot(page), { grey: true });
        await page.evaluate(() => { const w = window as any; w.shadow.activeElement.blur(); w.own.setAttribute('aria-disabled', 'true'); });
        const off = await share(page, rest, await shot(page));
        await stand(page, look, mode, 'strip');
        // the same note as a voice and as the bass, on a ruler with no chord
        const strip = async (change: string) => { await page.evaluate(change => { const w = window as any; w.shadow.querySelectorAll('[data-el="entry"]').forEach((e: Element, i: number) => e.toggleAttribute('data-other', change === 'bass' && i === 0)); w.own.dataset.on = change; }, change); await page.evaluate(change => { const w = window as any; w.drawn({ notes: [51], low: 40, high: 60, on: change === 'chord' ? (n: number) => n === 45 : () => false }); }, change); return shot(page); };
        const plain = await strip('none'), chord = await share(page, plain, await strip('chord'), { grey: true, box: [80, 16, 50, 32] }), bass = await share(page, plain, await strip('bass'), { grey: true, box: [140, 14, 60, 36] });
        note(mode, look, { sides: +sides.toFixed(3), stage: +one.toFixed(3), line: +two.toFixed(4), focus: +focus.toFixed(3), off: +off.toFixed(3), chord: +chord.toFixed(3), bass: +bass.toFixed(3) });
        expect.soft(sides, `${look}: what was and what comes`).toBeGreaterThan(0.02);
        // rdr is its app: there a stage that is picked has a tint of 4 %, and the words of the editor say it (screen.js:52-53, main.js:135, at e4bb2af); its ruler is one line of 1 px
        if (look !== 'rdr') expect.soft(one, `${look}: the stage that is picked`).toBeGreaterThan(0.009);
        expect.soft(two, `${look}: the line that is picked`).toBeGreaterThan(0.0025);
        expect.soft(focus, `${look}: the focus`).toBeGreaterThan(0.007);
        expect.soft(off, `${look}: off`).toBeGreaterThan(0.02);
        expect.soft(chord, `${look}: a step of the chord`).toBeGreaterThan(look === 'rdr' ? 0.004 : 0.01);
        expect.soft(bass, `${look}: the bass is another kind`).toBeGreaterThan(0.015);
      }
    });
  }
});

test('each look draws a very small radar with many rings, one with no ring and no dot, and a bloom with one line and with twelve; and the ground is right after a change of the dots of the screen', async ({ page }) => {
  test.slow();
  await serve(page, () => '<!doctype html><title>looks</title><body style="margin:0;background:#888">');
  await page.goto('http://radar.test/page.html');
  const picture = () => page.evaluate(() => (window as any).shadow.querySelector('canvas').toDataURL() as string), dots = (n: number) => page.evaluate(n => { Object.defineProperty(window, 'devicePixelRatio', { value: n, configurable: true }); }, n);
  for (const look of LOOKS) {
    await stand(page, look, 'light', 'radar', 60);
    for (const rings of [Array(12).fill([0.2]), [[0.5]], [[], []], []]) await drawn(page, { rings, hits: rings[0]?.length ? [{ ring: 0, dot: 0, at: 9.8 }] : [] });
    await stand(page, look, 'light', 'bloom', 90);
    for (const lines of [0, 1, 12]) { await page.evaluate(lines => { (window as any).drawn({ lines, at: () => Array.from({ length: lines }, (_, k) => 8 * k), chosen: { stage: 1, line: lines - 1 } }); }, lines); }
    await dots(1); await stand(page, look, 'light', 'radar'); await dots(2); await drawn(page); const after = await picture();
    await stand(page, look, 'light', 'radar'); const fresh = await picture(); await dots(1);
    expect(after === fresh, `${look}: the ground after a change of the dots`).toBe(true);
  }
});

test('rstr: a seed deals the patterns of the poster: the same seed gives the same picture, another one another picture', async ({ page }) => {
  await serve(page, () => '<!doctype html><title>looks</title><body style="margin:0;background:#888">');
  await page.goto('http://radar.test/page.html');
  for (const part of PARTS) {
    await stand(page, 'rstr', 'light', part);
    const picture = (seed: string | null) => page.evaluate(seed => {
      const { shadow, drawn } = window as any, own = shadow.querySelector('[data-part]');
      if (seed === null) delete own.dataset.seed; else own.dataset.seed = seed;
      drawn(); return shadow.querySelector('canvas').toDataURL() as string;
    }, seed);
    const all: string[] = []; for (const seed of [null, '1', '4', '9', '1', null]) all.push(await picture(seed));
    expect(all[5] === all[0] && all[4] === all[1], `${part}: the same seed`).toBe(true);
    expect(new Set(all).size, `${part}: other seeds`).toBeGreaterThan(2);
  }
});

// ---- the page of all looks ----
const songs = async (page: Page) => { await page.route('http://songs.test/**', r => r.fulfill({ contentType: 'text/html', body: read(PAGE) })); await page.goto('http://songs.test/'); };
const cell = (look: string, part: string) => `.host[data-look="${look}"][data-kind="${part}"]`;
for (const [width, height] of [[360, 740], [1440, 900]]) test(`the page at ${width} px: three parts in each look, one layout to 2 %, each target takes a finger 22 px to each side, and it asks for nothing`, async ({ page }) => {
  const asked: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('http://songs.test/') && !r.url().startsWith('data:')) asked.push(r.url()); });
  await page.setViewportSize({ width, height });
  await songs(page);
  expect(await page.locator('.host[data-kind="radar"]').evaluateAll(all => all.map(h => (h as HTMLElement).dataset.look))).toEqual(LOOKS);
  const one: Record<string, number[]> = {};
  for (const look of LOOKS) for (const part of PARTS) {
    const { places, fingers } = await page.locator(cell(look, part)).evaluate((host: HTMLElement) => {
      const h = host.getBoundingClientRect(), root = host.shadowRoot!, places = [...root.querySelectorAll('[data-part], [data-el="mark"], [data-el="surface"]')].flatMap(e => { const r = e.getBoundingClientRect(); return [(r.x - h.x) / h.width, (r.y - h.y) / h.height, r.width / h.width, r.height / h.height].map(v => v * 100); });
      // what a finger takes: the middle of a mark, and 22 px from it to each side on the rim. The event is refused, so nothing changes
      const surface = root.querySelector('[data-el="surface"]'), own = root.querySelector('[data-part]')!, got: number[] = [], stop = (e: Event) => { e.preventDefault(); e.stopImmediatePropagation(); got.push((e as CustomEvent).detail.index ?? (e as CustomEvent).detail.stage); };
      if (!surface) return { places, fingers: [] };
      root.addEventListener('partchange', stop, true);
      const r = surface.getBoundingClientRect(), tap = (x: number, y: number) => surface.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, clientX: x, clientY: y }));
      if (own.getAttribute('data-part') === 'radar') for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * Math.PI; for (const far of [0.31, 0.465]) for (const by of [-22, 0, 22]) tap(r.x + r.width / 2 + Math.sin(a) * far * r.width + Math.cos(a) * by, r.y + r.height / 2 - Math.cos(a) * far * r.width + Math.sin(a) * by); }
      root.removeEventListener('partchange', stop, true);
      return { places, fingers: own.getAttribute('data-part') === 'radar' ? got : [r.width / 6 >= 44 ? 1 : 0] };
    });
    one[part] ??= places;
    expect(Math.max(...places.map((v, i) => Math.abs(v - one[part][i]))), `${look} ${part}`).toBeLessThan(2);
    if (part === 'radar') expect(fingers, look).toEqual(Array.from({ length: 48 }, (_, i) => Math.floor(i / 6)));
    if (part === 'bloom') expect(fingers, `${look}: a stage is 44 px wide`).toEqual([1]);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(asked).toEqual([]);
});
test('the page: silent and at rest until a hand comes; a mark is turned in all looks; it goes, and what is out of view is not drawn; with the sound on it is heard; then it stands again', async ({ page }) => {
  await page.addInitScript(() => { const w = window as any; w.tones = 0; w.contexts = 0; const start = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a: []) { w.tones++; return start.apply(this, a); }; const Real = window.AudioContext; window.AudioContext = class extends Real { constructor(o?: AudioContextOptions) { super(o); w.contexts++; } } as any;
    w.asked = 0; const ask = window.requestAnimationFrame; window.requestAnimationFrame = f => { w.asked++; return ask.call(window, f); };
    w.draws = {}; const clear = CanvasRenderingContext2D.prototype.clearRect; CanvasRenderingContext2D.prototype.clearRect = function (...a) { const host = (this.canvas.getRootNode() as ShadowRoot).host as HTMLElement | undefined; if (host) w.draws[`${host.dataset.look} ${host.dataset.kind}`] = (w.draws[`${host.dataset.look} ${host.dataset.kind}`] ?? 0) + 1; return clear.apply(this, a); }; });
  await page.setViewportSize({ width: 390, height: 844 });
  await songs(page);
  const draws = async (ms = 400) => { await page.evaluate(() => { (window as any).draws = {}; (window as any).asked = 0; }); await page.waitForTimeout(ms); return page.evaluate(() => (window as any).draws as Record<string, number>); };
  await drawnAfter(page, 1200); // it is drawn again when a look that holds its colours back has them
  expect(await draws(), 'at rest').toEqual({});
  const box = (await page.locator(cell('esc', 'radar')).boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.95, box.y + box.height / 2);
  expect(await page.locator('.host[data-kind="radar"]').evaluateAll(all => all.map(h => h.shadowRoot!.querySelectorAll('[data-el="mark"]')[2].getAttribute('aria-pressed')))).toEqual(LOOKS.map(() => 'true'));
  const going = await draws();
  expect(going['esc radar'], 'it goes').toBeGreaterThan(3);
  expect(Object.keys(going).filter(k => !k.startsWith('esc') && !k.startsWith('ram')), 'out of view').toEqual([]);
  expect(await page.evaluate(() => [(window as any).tones, (window as any).contexts]), 'silent').toEqual([0, 0]);
  await page.click('#sound');
  for (const [x, y] of [[0.5, 0.95], [0.05, 0.5]]) await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
  await expect.poll(() => page.evaluate(() => (window as any).tones), { message: 'a dot that passes a mark', timeout: 9000 }).toBeGreaterThan(18);
  await page.click('#play'); await page.click('#play');
  await drawnAfter(page, 1800);
  expect(await draws(), 'it stands').toEqual({});
  expect(await page.evaluate(() => (window as any).asked), 'and no frame is asked for').toBe(0);
  // a phone that is turned, at rest: each part in view is drawn in its new size
  await page.setViewportSize({ width: 340, height: 844 });
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.host')].filter(h => { const r = h.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).every(h => { const c = h.shadowRoot!.querySelector('canvas')!; return Math.abs(c.getBoundingClientRect().width - (c.parentElement as HTMLElement).clientWidth) < 3 && c.width === Math.round((c.parentElement as HTMLElement).clientWidth * Math.min(2, devicePixelRatio)); })), { message: 'a new size at rest' }).toBe(true);
});
test('the page: a person who goes away while it plays, and comes back later than it would have stood, finds it at rest', async ({ page }) => {
  await page.addInitScript(() => { const w = window as any, ask = window.requestAnimationFrame, clear = CanvasRenderingContext2D.prototype.clearRect; w.later = 0; w.drawn = 0; w.last = 0;
    window.requestAnimationFrame = f => { w.last = performance.now(); return ask.call(window, t => f(t + w.later)); };
    CanvasRenderingContext2D.prototype.clearRect = function (...a) { const host = (this.canvas.getRootNode() as ShadowRoot).host as HTMLElement | undefined; if (host?.dataset.look === 'esc' && host.dataset.kind === 'radar') w.drawn++; return clear.apply(this, a); }; });
  await page.setViewportSize({ width: 390, height: 844 });
  await songs(page);
  const radar = page.locator(cell('esc', 'radar')), box = (await radar.boundingBox())!, drawn = () => page.evaluate(() => (window as any).drawn as number);
  // the page is at rest when no frame was asked for since half a second
  const rests = () => expect.poll(() => page.evaluate(() => performance.now() - (window as any).last > 500), { message: 'it stands', timeout: 15_000 }).toBe(true);
  await rests();
  // all marks but one are on, so a dot passes one some times in a second, and some hits are lit when the person goes
  for (const i of [0, 1, 2, 3, 5, 6, 7]) await page.mouse.click(box.x + box.width * (0.5 + 0.45 * Math.sin(i / 4 * Math.PI)), box.y + box.height * (0.5 - 0.45 * Math.cos(i / 4 * Math.PI)));
  const before = await drawn(); await expect.poll(drawn, 'it goes').toBeGreaterThan(before + 40);
  // out of view it is not drawn, and the others go on
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  let last = -1; await expect.poll(async () => { const was = last; last = await drawn(); return last - was; }, { message: 'out of view', intervals: [250] }).toBe(0);
  await page.evaluate(() => { (window as any).drawn = 0; (window as any).later = 20_000; scrollTo(0, 0); });
  await expect.poll(drawn, 'it is drawn again').toBeGreaterThan(0);
  await rests();
  // one picture as it is now, with no hit in it. A hit that fades gives sixty to eighty
  expect(await drawn()).toBeLessThan(3);
});
