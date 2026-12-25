// The dial, the number to drag, the fader and the meter of ui/lib/instruments/: the behaviour on the bare markup, in the document and in a shadow root, then all looks on the page of docs/plans/i5/.
// FAULT=<n> plants one fault of docs/plans/i5/faults.mjs in the files that the page gets: then a test here must be red.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/i5/faults.mjs';
import { LOOKS } from './looks';

const UI = new URL('../', import.meta.url), fault = FAULTS[Number(process.env.FAULT) - 1];
const plant = (text: string, path: string) => {
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
const read = (path: string) => plant(readFileSync(new URL(path, UI), 'utf8'), path);
const bare = (name: string) => read(`lib/instruments/${name}.html`), DIAL = bare('dial'), NUMBER = bare('number-drag'), FADER = bare('fader'), METER = bare('meter'), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };

/** Each part in a box of its own, 200 px wide and 200 px high, side by side; the page is long. */
async function open(page: Page, parts: string[], shadow = false) {
  await page.route('http://dial.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const styles = `<style>${read('lib/instruments/dial.css')}${read('lib/instruments/meter.css')} body { margin: 0; min-height: 300vh } .box { position: absolute; top: 0; width: 200px; height: 200px }</style>`, html = parts.map((p, i) => `<div class="box" style="left: ${i * 200}px">${p}</div>`).join('');
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>dial</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import './lib/instruments/dial.js'; import { level } from './lib/instruments/meter.js'; import { mount, sync } from './lib/core.js';
      const host = document.getElementById('host'), root = host.shadowRoot ?? document; Object.assign(window, { level, sync, root, box: host.shadowRoot ?? host, told: [], ends: [], own: [], times: [] });
      let task = null; for (const type of ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'wheel']) addEventListener(type, e => { task = e; e.heard = performance.now(); const c = new MessageChannel(); c.port1.onmessage = () => { if (task === e) task = null; }; c.port2.postMessage(0); }, true);
      root.addEventListener('partchange', e => { const { item, ...rest } = e.detail; told.push({ ...rest, same: !!task, was: +item.value, of: e.target.querySelector('[data-el="label"]')?.textContent }); if (task) { own.push(performance.now() - task.heard); times.push(performance.now() - task.timeStamp); } });
      root.addEventListener('change', e => ends.push(+e.target.value));
      mount(root); window.ready = true;</script></html>` });
  });
  await page.goto('http://dial.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
type Told = { value: number; at: number; by: string; fine: boolean; same: boolean; was: number; of: string };
const told = (page: Page) => page.evaluate(() => (window as any).told as Told[]), ends = (page: Page) => page.evaluate(() => (window as any).ends as number[]);
const clear = (page: Page) => page.evaluate(() => { (window as any).told.length = 0; (window as any).ends.length = 0; });
const value = (page: Page, i = 0) => page.evaluate(i => +(window as any).root.querySelectorAll('[data-el="input"]')[i].value, i);
const at = (page: Page, i = 0) => page.evaluate(i => +(window as any).root.querySelectorAll('[data-part="dial"]')[i].style.getPropertyValue('--at'), i);
const has = (page: Page, name: string, i = 0) => page.evaluate(([name, i]) => (window as any).root.querySelectorAll('[data-part="dial"]')[i].hasAttribute(name), [name, i] as const);
const surface = (page: Page, i = 0) => page.evaluate(i => { const r = (window as any).root.querySelectorAll('[data-el="surface"]')[i].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, top: r.top }; }, i);
/** What groovebox does with a drag of dy px (src/ui/logic.ts:21, dragValue), after the 3 px that a tap may move. */
const groovebox = (start: number, up: number, min: number, max: number, span = 220) => Math.max(min, Math.min(max, min + Math.round(start - min + (up - 3) / span * (max - min))));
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
  test('a drag: up is more, 220 px for all of it as in groovebox, in the task of the input; a touch alone changes nothing; a way too far is a way back; the end is said one time', async ({ page }) => {
    await open(page, [DIAL], shadow);
    const s = await surface(page);
    await page.mouse.move(s.x, s.y); await page.mouse.down();
    expect(await has(page, 'data-down')).toBe(true);
    await page.mouse.move(s.x + 1, s.y - 2);
    expect(await told(page), 'a touch').toEqual([]);
    for (const up of [40, 80, 160, 250, 200, 0, -40, -120]) { await page.mouse.move(s.x, s.y - up); expect(await value(page), `${up} px`).toBe(groovebox(40, up, 0, 100)); }
    const all = await told(page);
    expect(all.every(t => t.same && t.by === 'hand' && !t.fine && t.was !== t.value), 'before the change, in the same task').toBe(true);
    expect(all[0]).toMatchObject({ value: 57, at: 0.57, was: 40 });
    expect(await at(page)).toBe(0);
    expect(await ends(page)).toEqual([]);
    await page.mouse.up();
    expect(await ends(page)).toEqual([0]);
    expect(await has(page, 'data-down')).toBe(false);
    await page.mouse.move(s.x, s.y - 80);
    expect(await value(page), 'the hand is up').toBe(0);
  });
  test('a fine drag: far to the side, or with Shift, the way counts a fifth, and the value does not jump on the way there or back', async ({ page }) => {
    await open(page, [DIAL.replace('max="100" value="40"', 'max="1000" value="400"')], shadow);
    const s = await surface(page);
    await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x, s.y - 25);
    expect(await value(page)).toBe(500);
    await page.mouse.move(s.x + 90, s.y - 25);
    expect([await value(page), await has(page, 'data-fine')]).toEqual([500, true]);
    await page.mouse.move(s.x + 90, s.y - 47);
    expect(await value(page)).toBe(520);
    await page.mouse.move(s.x, s.y - 47);
    expect([await value(page), await has(page, 'data-fine')]).toEqual([520, false]);
    await page.keyboard.down('Shift'); await page.mouse.move(s.x, s.y - 69); await page.keyboard.up('Shift');
    expect(await value(page)).toBe(540);
    await page.mouse.move(s.x, s.y - 91);
    expect(await value(page)).toBe(640);
    await page.mouse.up();
    expect((await told(page)).map(t => t.fine)).toEqual([false, true, true, false]);
  });
  test('two taps give the standard value; two slow ones, two that are far from each other, and one do not', async ({ page }) => {
    await open(page, [DIAL], shadow);
    const s = await surface(page);
    await page.evaluate(() => { const w = window as any, i = w.root.querySelector('[data-el="input"]'); i.value = '80'; w.sync(i.closest('[data-part]')); });
    expect(await at(page)).toBe(0.8);
    await page.mouse.click(s.x, s.y); await page.waitForTimeout(420); await page.mouse.click(s.x, s.y); await page.waitForTimeout(420);
    await page.mouse.click(s.x - 30, s.y); await page.mouse.click(s.x + 30, s.y);
    expect(await told(page)).toEqual([]);
    await page.waitForTimeout(420);
    await page.mouse.dblclick(s.x, s.y);
    expect(await told(page)).toMatchObject([{ value: 40, by: 'home', same: true }]);
    expect(await ends(page)).toEqual([40]);
  });
  test('keys: steps, tenths, the ends, the standard value; the mark of the focus is there for a key and not for a tap', async ({ page }) => {
    await open(page, [DIAL], shadow);
    const s = await surface(page), input = page.locator('[data-el="input"]');
    await page.mouse.click(s.x, s.y);
    expect(await page.evaluate(() => (window as any).root.activeElement?.dataset.el)).toBe('input');
    expect(await has(page, 'data-focus')).toBe(false);
    for (const [key, want] of [['ArrowUp', 41], ['ArrowRight', 42], ['ArrowDown', 41], ['ArrowLeft', 40], ['PageUp', 50], ['Shift+ArrowUp', 60], ['PageDown', 50], ['Shift+ArrowDown', 40], ['End', 100], ['ArrowUp', 100], ['Home', 0], ['Delete', 40], ['End', 100], ['Backspace', 40]] as const) { await page.keyboard.press(key); expect(await value(page), key).toBe(want); }
    expect(await has(page, 'data-focus')).toBe(true);
    expect((await told(page)).every(t => t.by === 'key' && t.same)).toBe(true);
    expect((await ends(page)).length, 'each key that changed it').toBe((await told(page)).length);
    await input.evaluate((e: HTMLElement) => e.blur());
    expect(await has(page, 'data-focus')).toBe(false);
    await input.focus();
    expect(await has(page, 'data-focus')).toBe(true);
  });
});

test('a number: a tap types it, Enter takes it, the limits and the steps hold, Escape and no number put it back, and leaving it takes it', async ({ page }) => {
  await open(page, [NUMBER.replace('max="180"', 'max="180" step="0.5"')]);
  const s = await surface(page), type = async (text: string, key: string) => { await page.mouse.click(s.x, s.y); expect(await has(page, 'data-typing')).toBe(true); if (text) await page.keyboard.type(text); else await page.keyboard.press('Backspace'); if (key === 'blur') await page.evaluate(() => (document.activeElement as HTMLElement).blur()); else await page.keyboard.press(key); await page.waitForTimeout(380); return value(page); };
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('[data-el="input"]')!).pointerEvents), 'a finger on the digits is on the surface').toBe('none');
  await page.mouse.click(s.x, s.y); await page.keyboard.type('12');
  expect(await told(page), 'a half of a number is no change').toEqual([]);
  await page.keyboard.type('4'); await page.keyboard.press('Enter');
  expect(await told(page)).toMatchObject([{ value: 124, by: 'type', was: 124 }]);
  expect([await value(page), await at(page), await ends(page)]).toEqual([124, 0.53333, [124]]);
  await page.waitForTimeout(380);
  await clear(page);
  expect([await type('999', 'Enter'), await ends(page)], 'the app hears the number inside the limits').toEqual([180, [180]]);
  expect(await type('12', 'Enter')).toBe(60);
  await clear(page);
  expect([await type('90.3', 'blur'), await ends(page)]).toEqual([90.5, [90.5]]);
  expect(await has(page, 'data-typing')).toBe(false);
  await clear(page);
  expect(await type('150', 'Escape')).toBe(90.5);
  expect(await type('', 'Enter')).toBe(90.5);
  expect(await type('', 'blur')).toBe(90.5);
  expect([await told(page), await ends(page)]).toEqual([[], []]);
  await page.mouse.click(s.x, s.y);
  for (const [key, want] of [['ArrowUp', 91], ['PageUp', 103], ['Shift+ArrowDown', 91], ['ArrowDown', 90.5]] as const) { await page.keyboard.press(key); expect(await value(page), key).toBe(want); }
  await page.waitForTimeout(380);
  await page.mouse.dblclick(s.x, s.y);
  expect(await value(page), 'two taps').toBe(96);
});

test('a number: it is dragged 400 px for all of it, as the tempo of groovebox, and a drag does not open it; a drag takes what is typed', async ({ page }) => {
  await open(page, [NUMBER]);
  const s = await surface(page);
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x, s.y - 103);
  expect(await value(page)).toBe(groovebox(96, 103, 60, 180, 400));
  await page.mouse.up();
  expect([await has(page, 'data-typing'), await ends(page)]).toEqual([false, [126]]);
  await page.mouse.click(s.x, s.y); await page.keyboard.type('100');
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x, s.y - 23);
  expect([await value(page), await has(page, 'data-typing')]).toEqual([106, false]);
  await page.mouse.up();
});

test('a fader: the thumb stays under the finger from one end to the other, and the way is the track', async ({ page }) => {
  await open(page, [FADER.replace('max="100"', 'max="1000"').replace('value="70"', 'value="200"')]);
  const s = await surface(page), thumb = () => page.evaluate(() => { const r = document.querySelector('[data-thumb]')!.getBoundingClientRect(); return r.y + r.height / 2; });
  const from = await thumb();
  await page.mouse.move(s.x, from); await page.mouse.down();
  for (const y of [from - 20, from - 60, from - 10]) { await page.mouse.move(s.x, y); expect(Math.abs(await thumb() - y), 'the 3 px of a tap, and a half').toBeLessThan(3.6); }
  await page.mouse.move(s.x, s.top - 100);
  expect([await value(page), Math.round(await thumb() - s.top)]).toEqual([1000, 14]);
  await page.mouse.up();
});

test('the wheel turns the one that has the focus, a fiftieth or a step; over another one the page scrolls', async ({ page }) => {
  await open(page, [DIAL, DIAL]);
  const s = await surface(page);
  await page.mouse.move(s.x, s.y);
  await page.mouse.wheel(0, 100);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  expect(await told(page)).toEqual([]);
  await page.mouse.click(s.x, s.y);
  await page.mouse.wheel(0, -100);
  await expect.poll(() => value(page)).toBe(42);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => value(page)).toBe(38);
  await page.mouse.wheel(0, 30); await page.mouse.wheel(0, 30);
  await expect.poll(() => value(page), 'small ones add up').toBe(37);
  expect([await page.evaluate(() => scrollY), await value(page, 1), (await told(page)).every(t => t.by === 'wheel')]).toEqual([0, 40, true]);
});

test('data-plain: the first px counts, there is no fine drag, and a tap or two change nothing; data-way="surface": the way is the height of the surface', async ({ page }) => {
  const plain = (html: string, more = '') => html.replace('data-part="dial"', `data-part="dial" data-plain ${more}`);
  await open(page, [plain(DIAL), plain(DIAL, 'data-way="surface"'), plain(NUMBER)]);
  /** dragValue() of groovebox, src/ui/logic.ts, with a step of 1 */
  const drag = (start: number, up: number, min: number, max: number, span: number) => Math.max(min, Math.min(max, min + Math.round(start - min + up / span * (max - min))));
  for (const i of [0, 1]) {
    const s = await surface(page, i), start = await value(page, i), way = i ? s.h : 220;
    await page.mouse.move(s.x, s.y); await page.mouse.down();
    for (const [aside, up] of [[0, 1], [0, 3], [100, 40], [100, 120], [0, 400], [200, -30]]) { await page.mouse.move(s.x + aside, s.y - up); expect(await value(page, i), `part ${i}, ${up} px`).toBe(drag(start, up, 0, 100, way)); }
    await page.mouse.up();
    expect((await told(page)).every(t => !t.fine)).toBe(true);
    const was = await value(page, i);
    await clear(page);
    for (let n = 0; n < 2; n++) { await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.up(); }
    expect(await told(page), 'two taps').toEqual([]);
    expect(await value(page, i)).toBe(was);
  }
  const n = await surface(page, 2);
  await page.mouse.move(n.x, n.y); await page.mouse.down(); await page.mouse.up();
  expect(await page.evaluate(() => (window as any).root.activeElement.matches('[data-el="input"][type="number"]')), 'a tap types nothing').toBe(false);
});

test('names: a slider, a number with its unit, a meter; their words; the change of a screen reader', async ({ page }) => {
  await open(page, [DIAL, NUMBER, FADER]);
  await expect(page.getByRole('slider', { name: 'Tone' })).toHaveAttribute('aria-valuetext', '40 %');
  await expect(page.getByRole('spinbutton', { name: 'Tempo bpm' })).toHaveValue('96');
  await expect(page.getByRole('slider', { name: 'Bass' })).toHaveAttribute('aria-orientation', 'vertical');
  await expect(page.getByRole('meter', { name: 'Level of bass' })).toHaveAttribute('aria-valuenow', '0');
  await page.getByRole('slider', { name: 'Tone' }).evaluate((r: HTMLInputElement) => { r.value = '60'; r.dispatchEvent(new Event('input', { bubbles: true })); });
  expect(await told(page)).toMatchObject([{ value: 60, by: 'click' }]);
  await expect(page.locator('[data-el="value"]').first()).toHaveText('60 %');
  // the app has words of its own
  await page.evaluate(() => { const part = document.querySelector('[data-part]') as HTMLElement; delete part.dataset.text; part.querySelector('[data-el="value"]')!.textContent = '1.2 kHz'; });
  await expect(page.getByRole('slider', { name: 'Tone' })).toHaveAttribute('aria-valuetext', '1.2 kHz');
});

test('off, refused, and drawn by the app', async ({ page }) => {
  await open(page, [DIAL]);
  const s = await surface(page), drag = async () => { await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x, s.y - 40); await page.mouse.up(); await page.waitForTimeout(380); };
  const part = page.locator('[data-part]');
  await part.evaluate(e => e.setAttribute('aria-disabled', 'true'));
  await drag(); await page.locator('[data-el="input"]').focus(); await page.keyboard.press('ArrowUp');
  expect([await told(page), await value(page)]).toEqual([[], 40]);
  await part.evaluate(e => { e.removeAttribute('aria-disabled'); (window as any).no = (x: Event) => x.preventDefault(); document.addEventListener('partchange', (window as any).no); });
  await drag();
  expect([(await told(page)).length > 0, await value(page), await at(page), await ends(page)]).toEqual([true, 40, 0.4, []]);
  await page.evaluate(() => { document.removeEventListener('partchange', (window as any).no); document.querySelector('[data-part]')!.setAttribute('data-controlled', ''); });
  await clear(page);
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x, s.y - 40);
  expect([(await told(page)).map(t => t.value), await value(page), await has(page, 'data-down')], 'the app writes, not the library').toEqual([[57], 40, false]);
  await page.mouse.up();
});

test('one that comes later works; one that goes away under a finger is let go; a form that is reset gives the first value', async ({ page }) => {
  await open(page, ['<form></form>']);
  await page.evaluate(html => document.querySelector('form')!.append(document.createRange().createContextualFragment(html)), DIAL);
  await expect(page.getByRole('slider', { name: 'Tone' })).toHaveCount(1);
  const s = await surface(page);
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move(s.x, s.y - 40); await page.mouse.up();
  expect(await at(page)).toBe(0.57);
  await page.evaluate(() => document.querySelector('form')!.reset());
  await expect.poll(() => at(page)).toBe(0.4);
  await clear(page);
  await page.mouse.move(s.x, s.y); await page.mouse.down();
  await page.evaluate(() => document.querySelector('[data-part]')!.remove());
  await page.mouse.move(s.x, s.y - 80); await page.mouse.up();
  expect(await told(page)).toEqual([]);
});

for (const form of [false, true]) test(`after going away and back the value, the words and the thumb agree${form ? ', in a form' : ''}: a dial, a number and a fader`, async ({ page }) => {
  await open(page, form ? [DIAL, NUMBER, FADER].map(p => `<form>${p}</form>`) : [DIAL, NUMBER, FADER]);
  await page.route('http://dial.test/other.html', r => r.fulfill({ contentType: 'text/html', body: '<title>other</title>' })); // the last route is asked first
  const seen = () => page.locator('[data-part="dial"]').evaluateAll(all => all.map(part => { const input = part.querySelector<HTMLInputElement>('[data-el="input"]')!, [min, max] = [+(input.min || 0), +(input.max || 100)], out = part.querySelector('[data-el="value"]'); return { value: +input.value, place: +(min + +(part as HTMLElement).style.getPropertyValue('--at') * (max - min)).toFixed(1), said: parseFloat(input.getAttribute('aria-valuetext') ?? input.value), read: parseFloat(out?.textContent ?? input.value) }; }));
  const values = [70, 120, 25], want = values.map(v => ({ value: v, place: v, said: v, read: v }));
  for (const [i, v] of values.entries()) await page.locator('[data-part="dial"]').nth(i).locator('[data-el="input"]').evaluate((input: HTMLInputElement, v) => { input.focus(); input.value = String(v); input.dispatchEvent(new Event('input', { bubbles: true })); input.blur(); }, v);
  expect(await seen()).toEqual(want);
  await page.goto('http://dial.test/other.html'); await page.goBack(); await page.waitForFunction(() => (window as any).ready);
  await expect.poll(async () => (await seen()).map(s => s.value), 'the browser puts the values in again').toEqual(values);
  await expect.poll(seen).toEqual(want);
  // a key goes on from the value that is there
  await page.locator('[data-el="input"]').first().focus(); await page.keyboard.press('ArrowUp');
  expect((await seen())[0]).toEqual({ value: 71, place: 71, said: 71, read: 71 });
});

test.describe('touch', () => {
  test.use({ hasTouch: true });
  test('two fingers on two controls, each has its own; a second finger on one is not heard', async ({ page }) => {
    await open(page, [DIAL, FADER]);
    const a = await surface(page), b = await surface(page, 1), f = await hand(page);
    await f.down(1, a); await f.down(2, b); await f.down(3, { x: a.x + 20, y: a.y });
    for (let i = 1; i <= 5; i++) { await f.move(1, { x: a.x, y: a.y - 11 * i }); await f.move(2, { x: b.x, y: b.y + 8 * i }); await f.move(3, { x: a.x + 20, y: a.y + 12 * i }); }
    await expect.poll(async () => [await value(page), await value(page, 1) < 60]).toEqual([groovebox(40, 55, 0, 100), true]);
    await page.waitForTimeout(80);
    expect((await told(page)).filter(t => t.of === 'Tone').every(t => t.value > t.was), 'the second finger goes down, and the dial does not').toBe(true);
    await f.up(1);
    expect([await has(page, 'data-down'), await has(page, 'data-down', 1)]).toEqual([false, true]);
    const was = await value(page, 1);
    await f.move(2, { x: b.x, y: b.y - 20 });
    await expect.poll(() => value(page, 1)).toBeGreaterThan(was);
    await f.up(2); await f.up(3);
  });
  test('data-last: a second finger on the same one takes it from the value that it has; the first one does nothing more, and its lift ends nothing', async ({ page }) => {
    await open(page, [DIAL.replace('data-part="dial"', 'data-part="dial" data-plain data-last')]);
    const h = await hand(page), s = await surface(page), start = await value(page);
    await h.down(1, s); await h.move(1, { x: s.x, y: s.y - 22 });
    await expect.poll(() => value(page)).toBe(start + 10);
    await h.down(2, { x: s.x + 20, y: s.y });
    expect(await ends(page), 'the drag of the first is done').toEqual([start + 10]);
    await h.move(1, { x: s.x, y: s.y - 110 });
    await page.waitForTimeout(100);
    expect(await value(page), 'the first').toBe(start + 10);
    await h.move(2, { x: s.x + 20, y: s.y - 44 });
    await expect.poll(() => value(page), 'the second').toBe(start + 30);
    await h.up(1); await h.move(2, { x: s.x + 20, y: s.y - 22 });
    await expect.poll(() => value(page), 'after the lift of the first').toBe(start + 20);
    await h.up(2);
    expect(await ends(page)).toEqual([start + 10, start + 20]);
  });
  test('a drag does not scroll the page, also out of the control; beside it the page scrolls; two taps of a finger give the standard value', async ({ page }) => {
    await open(page, [DIAL]);
    const s = await surface(page), f = await hand(page);
    await f.down(1, s);
    for (let i = 1; i < 14; i++) await f.move(1, { x: s.x + 2, y: s.y + i * 14 });
    await f.up(1);
    expect([await page.evaluate(() => scrollY), await value(page)]).toEqual([0, 0]);
    expect(await page.evaluate(() => { const q = (s: string) => getComputedStyle(document.querySelector(s)!).touchAction; return [q('[data-el="surface"]'), q('[data-part]')]; })).toEqual(['none', 'auto']);
    await f.down(1, s); await f.up(1); await f.down(1, s); await f.up(1);
    expect(await value(page)).toBe(40);
  });
  test('a finger that covers the value gets its words in another place, on a dial and on a number; they go when it goes', async ({ page }) => {
    await open(page, [DIAL, NUMBER]);
    const s = await surface(page), n = await surface(page, 1), f = await hand(page), said = (i = 0) => page.evaluate(i => { const p = document.querySelectorAll('[data-part="dial"]')[i], c = getComputedStyle(p, '::after'); return [p.getAttribute('data-said'), c.content.includes(String(p.getAttribute('data-said')))]; }, i);
    await f.down(1, s); await f.move(1, { x: s.x, y: s.y - 20 });
    expect((await said())[0]).toBe(null);
    await f.move(1, { x: s.x, y: s.y - 74 });
    await expect.poll(() => said()).toEqual([`${groovebox(40, 74, 0, 100)} %`, true]);
    await f.move(1, { x: s.x, y: s.y - 78 });
    await expect.poll(async () => (await said())[0]).toBe(`${groovebox(40, 78, 0, 100)} %`);
    // the hand is still over it when the finger is past it: the words stay until it is up, at the left; with no room there, at the right
    await f.move(1, { x: s.x, y: s.y - 10 });
    await expect.poll(async () => (await said())[0]).toBe(`${groovebox(40, 10, 0, 100)} %`);
    expect([await has(page, 'data-right')]).toEqual([false]);
    await f.up(1);
    expect((await said())[0]).toBe(null);
    await page.evaluate(() => { const b = document.querySelector('.box') as HTMLElement; b.style.width = '104px'; });
    const e = await surface(page);
    await f.down(1, e); await f.move(1, { x: e.x, y: e.y - 74 });
    await expect.poll(() => has(page, 'data-right')).toBe(true);
    await f.up(1);
    await f.down(1, { x: n.x - n.w / 2 + 30, y: n.y }); await f.move(1, { x: n.x - n.w / 2 + 30, y: n.y - 23 });
    await expect.poll(() => said(1)).toEqual(['102', true]);
    await f.up(1);
    expect((await said(1))[0]).toBe(null);
  });
  test('the time from the touch to the event in a drag of 120 moves: the same task, and the library takes under 2 ms of it', async ({ page }) => {
    await open(page, [DIAL.replace('step', 'x').replace('max="100"', 'max="100" step="any"')]);
    const s = await surface(page), f = await hand(page), middle = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1].toFixed(2), worst = (l: number[]) => Math.max(...l).toFixed(2);
    await f.down(1, s);
    for (let i = 1; i <= 120; i++) await f.move(1, { x: s.x, y: s.y - 60 * Math.sin(i / 9) - 4 });
    await f.up(1);
    const { times, own, all } = await page.evaluate(() => { const { times, own, told } = window as any; return { times, own, all: told }; }) as { times: number[]; own: number[]; all: Told[] };
    console.log(`${all.length} events in a drag of 120 moves. Touch to event: median ${middle(times)} ms, worst ${worst(times)} ms. Of that the library: median ${middle(own)} ms, worst ${worst(own)} ms`);
    expect(all.length).toBeGreaterThan(20);
    expect(all.every(t => t.same)).toBe(true);
    expect(+middle(own)).toBeLessThan(2);
  });
});

// ---- the meter ----
const meter = (page: Page) => page.evaluate(() => { const m = document.querySelector('[data-part="meter"]') as HTMLElement; return { level: +m.style.getPropertyValue('--level'), peak: +m.style.getPropertyValue('--peak'), now: m.getAttribute('aria-valuenow'), text: m.getAttribute('aria-valuetext') }; });
const feed = (page: Page, ...args: unknown[]) => page.evaluate(args => (window as any).level(document.querySelector('[data-part="meter"]'), ...args), args);
test('the meter: the highest number of a frame is drawn, the peak stays a second and falls, and at rest there are no frames', async ({ page }) => {
  await page.addInitScript(() => { const raf = requestAnimationFrame.bind(window), w = window as any; w.frames = 0; w.requestAnimationFrame = (f: FrameRequestCallback) => { w.frames++; return raf(f); }; });
  await open(page, [METER]);
  await page.evaluate(() => { const w = window as any, m = document.querySelector('[data-part="meter"]'); w.level(m, 0.2); w.level(m, 0.9); w.level(m, 0.3); });
  await expect.poll(async () => (await meter(page)).peak).toBe(0.9);
  await expect.poll(async () => (await meter(page)).level).toBe(0.3);
  await page.waitForTimeout(500);
  expect((await meter(page)).peak, 'it is held').toBe(0.9);
  await expect.poll(async () => (await meter(page)).peak, { timeout: 3000 }).toBeLessThan(0.8);
  await expect.poll(async () => (await meter(page)).peak, { timeout: 3000 }).toBe(0.3);
  await feed(page, 7);
  await expect.poll(async () => (await meter(page)).level).toBe(1);
  await feed(page, 0);
  await expect.poll(async () => await meter(page), { timeout: 5000 }).toMatchObject({ level: 0, peak: 0, now: '0' });
  await page.waitForTimeout(80);
  const rest = await page.evaluate(() => (window as any).frames);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => (window as any).frames), 'at rest').toBe(rest);
});
test('the meter: a screen reader finds the level when it looks; it is written one time in a second, and it is no live region', async ({ page }) => {
  await open(page, [METER]);
  await page.evaluate(() => { const w = window as any, m = document.querySelector('[data-part="meter"]')!; w.written = 0; new MutationObserver(l => { w.written += l.length; }).observe(m, { attributes: true, attributeFilter: ['aria-valuenow', 'aria-valuetext', 'aria-label'] }); let n = 0; const run = () => { w.level(m, 0.3 + 0.5 * Math.random(), `${n} dB`); if (n++ < 90) requestAnimationFrame(run); else w.done = true; }; run(); });
  await page.waitForFunction(() => (window as any).done);
  expect(await page.evaluate(() => (window as any).written)).toBeLessThanOrEqual(8);
  expect((await meter(page)).text).toMatch(/^\d+ dB$/);
  expect(await page.locator('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]').count()).toBe(0);
});
test('the meter: a pulse between two notes is told with its peak and the words of its peak, and silence comes with the note after it', async ({ page }) => {
  await open(page, [METER]);
  await page.evaluate(() => {
    const w = window as any, m = document.querySelector('[data-part="meter"]')!; w.notes = [];
    new MutationObserver(() => { w.notes.push({ now: m.getAttribute('aria-valuenow'), text: m.getAttribute('aria-valuetext'), at: performance.now() }); }).observe(m, { attributes: true, attributeFilter: ['aria-valuenow', 'aria-valuetext'] });
    w.pulse = (v: number, words: string) => { w.level(m, v, words); requestAnimationFrame(() => requestAnimationFrame(() => w.level(m, 0, 'silence'))); };
  });
  const pulse = (v: number, words: string) => page.evaluate(([v, words]) => (window as any).pulse(v, words), [v, words] as const), notes = () => page.evaluate(() => (window as any).notes as { now: string; text: string; at: number }[]);
  await pulse(0.4, '-8 dB'); await page.waitForTimeout(300);
  await pulse(0.9, '-1 dB'); await page.waitForTimeout(100);
  await pulse(0.2, '-14 dB');
  await expect.poll(async () => (await notes()).at(-1), { timeout: 5000 }).toMatchObject({ now: '0' });
  const all = await notes();
  expect(all.map(n => [n.now, n.text])).toEqual([['40', '-8 dB'], ['90', '-1 dB'], ['0', 'silence']]);
  for (const [i, n] of all.slice(1).entries()) expect(n.at - all[i].at, 'a second from note to note').toBeGreaterThan(950);
  // a last pulse so low that its mark is gone before the next note: silence is told all the same
  await page.evaluate(() => { (window as any).notes.length = 0; });
  await page.evaluate(() => { const w = window as any; w.pulse(0.5, '-6 dB'); setTimeout(() => w.pulse(0.02, '-34 dB'), 800); });
  await expect.poll(async () => (await notes()).map(n => n.now), { timeout: 5000 }).toEqual(['50', '2', '0']);
  // one that is taken out before the note of its silence, and comes back
  await page.evaluate(() => { const w = window as any, m = document.querySelector('[data-part="meter"]')!, box = m.parentNode!; w.level(m, 0.9, '-1 dB'); setTimeout(() => { w.level(m, 0, 'silence'); m.remove(); setTimeout(() => { box.append(m); w.back = true; }, 100); }, 100); });
  await page.waitForFunction(() => (window as any).back);
  expect(await meter(page), 'it does not come back with an old level').toMatchObject({ now: '0', text: 'silence' });
});
test('the meter: 60 numbers in a second through level() cost no layout', async ({ page, browserName }) => {
  await open(page, [FADER, METER]);
  const cdp = browserName === 'chromium' ? await page.context().newCDPSession(page) : null, layouts = async () => cdp ? (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'LayoutCount')!.value : 0;
  await cdp?.send('Performance.enable');
  await page.waitForTimeout(100);
  const before = await layouts();
  const seen = await page.evaluate(() => new Promise<number>(done => { const w = window as any, all = [...document.querySelectorAll('[data-part="meter"]')] as HTMLElement[], seen = new Set<string>(); let n = 0; const run = () => { for (const m of all) w.level(m, Math.abs(Math.sin(n / 5)), `${n} dB`); seen.add(all[1].style.getPropertyValue('--level')); if (n++ < 60) requestAnimationFrame(run); else done(seen.size); }; run(); }));
  expect(seen, 'other pictures').toBeGreaterThan(40);
  expect(await layouts() - before).toBe(0);
});
test('the meter with less motion: five pictures in a second, and the peak does not glide', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, [METER]);
  const seen = await page.evaluate(() => new Promise<number>(done => { const w = window as any, m = document.querySelector('[data-part="meter"]') as HTMLElement, all: string[] = [], from = performance.now(); const run = (now: number) => { w.level(m, 0.3 + 0.5 * Math.random()); const v = m.style.getPropertyValue('--level'); if (all.at(-1) !== v) all.push(v); if (now - from < 1000) requestAnimationFrame(run); else done(all.length); }; requestAnimationFrame(run); }));
  expect(seen).toBeLessThanOrEqual(8);
});

// ---- the page of all looks ----
const PAGE = plant(readFileSync(new URL('../docs/plans/i5/dials.html', UI), 'utf8'), 'page'), NAMES = ['tempo', 'tone', 'echo', 'space', 'drums', 'bass', 'keys'], FIRST = [96, 62, 30, 18, 74, 66, 48];
async function mixers(page: Page) {
  await page.route('http://dials.test/**', r => r.fulfill({ contentType: 'text/html', body: PAGE }));
  await page.goto('http://dials.test/');
}
const cell = (look: string) => `[data-look="${look}"]`;
const inLook = (page: Page, look: string) => page.locator(cell(look)).evaluate((h: HTMLElement) => { h.scrollIntoView({ block: 'center' }); return [...h.shadowRoot!.querySelectorAll('[data-name]')].map(p => { const r = p.querySelector('[data-el="surface"]')!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; }); });
const valuesOf = (page: Page, look: string) => page.locator(cell(look)).evaluate((h: HTMLElement) => [...h.shadowRoot!.querySelectorAll('[data-el="input"]')].map((i: any) => +i.value));
/** The first values again, as a screen reader and a keyboard give them. */
const first = (page: Page, look: string) => page.locator(cell(look)).evaluate((h: HTMLElement, first: number[]) => { h.shadowRoot!.querySelectorAll<HTMLInputElement>('[data-el="input"]').forEach((i, n) => { i.focus(); i.value = String(first[n]); i.dispatchEvent(new Event(i.type === 'number' ? 'change' : 'input', { bubbles: true })); i.blur(); }); }, FIRST);
test.describe('all looks', () => {
  // Pedro's rule: the UX is the same in each look, the UI adapts. All that a hand goes to, and all that one reads, has one place in all of them
  for (const [width, height] of [[360, 740], [1440, 900]]) test(`one layout in all looks to 2 %, each target is 48 px or more, the value is over it, and the page asks for nothing, at ${width} px`, async ({ page }) => {
    const asked: string[] = [];
    page.on('request', r => { if (!r.url().startsWith('http://dials.test/') && !r.url().startsWith('data:')) asked.push(r.url()); });
    await page.setViewportSize({ width, height });
    await mixers(page);
    expect(await page.locator('.host').evaluateAll(all => all.map(h => (h as HTMLElement).dataset.look))).toEqual(LOOKS);
    const places = (look: string) => page.locator(cell(look)).evaluate((host: HTMLElement) => {
      const box = host.getBoundingClientRect(), of = (v: number, all: number) => v / all * 100;
      // a look has a rule round its tile or not: 3 px at the most, that is what the 2 % are for
      return [...host.shadowRoot!.querySelectorAll('[data-part="dial"] :is([data-el="surface"], [data-el="label"], [data-el="value"], [data-el="unit"], [data-part="meter"], [data-thumb], [data-mark])')].map(e => { const r = e.getBoundingClientRect(); return [of(r.x - box.x, box.width), of(r.y - box.y, box.height), r.width, r.height]; });
    });
    const one = await places(LOOKS[0]);
    expect(one.length).toBe(28);
    for (const look of LOOKS) {
      const mine = await places(look);
      expect(Math.max(...mine.flatMap((r, i) => r.map((v, k) => k < 2 ? Math.abs(v - one[i][k]) : Math.abs(v - one[i][k]) / (one[i][k] || 1) * 100))), look).toBeLessThan(2);
      const found = await page.locator(cell(look)).evaluate((host: HTMLElement) => [...host.shadowRoot!.querySelectorAll('[data-part="dial"]')].map(p => {
        const q = (n: string) => p.querySelector(`[data-el="${n}"]`), s = q('surface')!, r = s.getBoundingClientRect(), out = q('value')?.getBoundingClientRect(), input = q('input') as HTMLInputElement;
        host.scrollIntoView({ block: 'center' });
        const b = s.getBoundingClientRect();
        return Math.min(r.width, r.height) >= 48 && (!out || out.bottom <= r.top + 1) && [0.05, 0.5, 0.95].every(k => host.shadowRoot!.elementFromPoint(b.x + b.width * k, b.y + b.height * k) === s) && getComputedStyle(s).touchAction === 'none' && input.scrollWidth <= input.clientWidth + 1;
      }));
      expect(found, look).toEqual(Array(7).fill(true));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(asked).toEqual([]);
  });
  test.describe('a finger', () => {
    test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
    test('the same drag gives the same values in each look, nothing but the pointers moves or changes its size, and the page stays where it is', async ({ page }) => {
      test.slow();
      await mixers(page);
      const f = await hand(page), results: Record<string, number[]> = {};
      for (const look of LOOKS) {
        const all = await inLook(page, look);
        await first(page, look);
        const top = await page.evaluate(() => scrollY);
        await page.locator(cell(look)).evaluate((h: HTMLElement) => {
          const w = window as any, still = [...h.shadowRoot!.querySelectorAll('.mixer *')].filter(e => !e.closest('[data-turn], [data-thumb], [data-mark], [data-point]') && !(e instanceof SVGElement && e.ownerSVGElement));
          w.boxes = () => still.map(e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(v => Math.round(v * 10)).join(); }).join('|');
          w.before = w.boxes(); w.moved = new Set(); h.shadowRoot!.addEventListener('partchange', () => requestAnimationFrame(() => { if (w.boxes() !== w.before) w.moved.add(h.dataset.look); }));
        });
        // two fingers at a time, on two controls; the number alone
        for (const pair of [[0], [1, 4], [2, 5], [3, 6]]) {
          for (const [k, i] of pair.entries()) await f.down(k + 1, all[i]);
          for (let n = 1; n <= 4; n++) for (const [k, i] of pair.entries()) await f.move(k + 1, { x: all[i].x + 3, y: all[i].y + (k ? 9 : -12) * n });
          await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
          expect(await page.evaluate(() => { const w = window as any; return w.boxes() === w.before; }), `${look}, ${pair.map(i => NAMES[i])} held`).toBe(true);
          for (const [k] of pair.entries()) await f.up(k + 1);
        }
        results[look] = await valuesOf(page, look);
        expect(await page.evaluate(() => [scrollY, [...(window as any).moved]]), look).toEqual([top, []]);
      }
      expect(results[LOOKS[0]].every((v, i) => v !== FIRST[i]), String(results[LOOKS[0]])).toBe(true);
      for (const look of LOOKS) expect(results[look], look).toEqual(results[LOOKS[0]]);
    });
  });
  test('the meters take 60 numbers in a second in each look, and none of them costs a layout', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mixers(page);
    const cdp = browserName === 'chromium' ? await page.context().newCDPSession(page) : null, layouts = async () => { if (!cdp) return 0; const { metrics } = await cdp.send('Performance.getMetrics'); return metrics.find(m => m.name === 'LayoutCount')!.value; };
    await cdp?.send('Performance.enable');
    // what the library writes, --level and --peak, in all looks at once: the library itself is in the test before this one
    await page.getByRole('button', { name: 'Mute' }).click();
    await page.evaluate(() => { const w = window as any; w.columns = [...document.querySelectorAll('.host')].flatMap(h => [...h.shadowRoot!.querySelectorAll('[data-part="meter"]')]) as HTMLElement[]; w.sizes = () => w.columns.flatMap((m: HTMLElement) => [...m.children].map(c => { const s = getComputedStyle(c); return `${s.width} ${s.height}`; })).join(); w.size = w.sizes(); });
    await page.waitForTimeout(300);
    const before = await layouts();
    await page.evaluate(() => new Promise<void>(done => { let n = 0; const w = window as any, run = () => { for (const m of w.columns) { m.style.setProperty('--level', String(Math.abs(Math.sin(n / 5)).toFixed(3))); m.style.setProperty('--peak', String((0.5 + 0.5 * Math.abs(Math.sin(n / 9))).toFixed(3))); } if (n++ < 60) requestAnimationFrame(run); else done(); }; run(); }));
    expect(await layouts() - before, 'layouts in 60 frames, three meters in each look').toBe(0);
    expect(await page.evaluate(() => (window as any).sizes() === (window as any).size)).toBe(true);
  });
  for (const mode of ['light', 'dark'] as const) test(`${mode}: in each look the show of a finger is seen and quiet, the value is seen, the focus and "off" have a mark, and with less motion nothing goes by itself`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width: 400, height: 844 });
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    await mixers(page);
    await page.evaluate(async () => { await document.fonts.ready; });
    const share = (a: string, b: string) => page.evaluate(async ([a, b]) => {
      const data = await Promise.all([a, b].map(async src => { const i = new Image(); i.src = `data:image/png;base64,${src}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d')!; c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; }));
      let other = 0; for (let i = 0; i < data[0].length; i += 4) if (Math.abs(data[0][i] - data[1][i]) + Math.abs(data[0][i + 1] - data[1][i + 1]) + Math.abs(data[0][i + 2] - data[1][i + 2]) > 50) other++;
      return other / data[0].length * 4;
    }, [a, b]);
    for (const look of LOOKS) {
      await inLook(page, look);
      const host = page.locator(cell(look)), shot = async () => (await host.screenshot({ scale: 'css' })).toString('base64'), put = (name: string, attribute: string, on: boolean) => host.evaluate((h: HTMLElement, [name, attribute, on]) => h.shadowRoot!.querySelector(`[data-name="${name}"]`)!.toggleAttribute(attribute as string, on as boolean), [name, attribute, on] as const);
      const rest = await shot();
      for (const name of ['tempo', 'echo', 'bass']) await put(name, 'data-down', true);
      const down = await share(rest, await shot());
      expect(down, `${look}: three fingers are seen`).toBeGreaterThan(0.0003);
      expect(down, `${look}: and quiet`).toBeLessThan(0.04);
      expect(await host.evaluate((h: HTMLElement) => h.shadowRoot!.getAnimations().filter(a => a.playState === 'running').length), look).toBe(0);
      for (const name of ['tempo', 'echo', 'bass']) await put(name, 'data-down', false);
      for (const [name, mark] of [['tempo', 'data-typing'], ['echo', 'data-focus'], ['bass', 'data-focus']]) { await put(name, mark, true); expect(await share(rest, await shot()), `${look}: ${name}, the focus`).toBeGreaterThan(0.0008); await put(name, mark, false); }
      await host.evaluate((h: HTMLElement) => { h.shadowRoot!.querySelector('[data-name="space"]')!.setAttribute('aria-disabled', 'true'); });
      expect(await share(rest, await shot()), `${look}: off`).toBeGreaterThan(0.001);
      await host.evaluate((h: HTMLElement) => { h.shadowRoot!.querySelector('[data-name="space"]')!.removeAttribute('aria-disabled'); for (const n of ['tempo', 'tone', 'keys']) (h.shadowRoot!.querySelector(`[data-name="${n}"]`) as HTMLElement).style.setProperty('--at', '0.95'); });
      expect(await share(rest, await shot()), `${look}: other values`).toBeGreaterThan(0.005);
    }
  });
});
