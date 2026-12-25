// The parts beside the switchboard, from esc and ram: the behaviour on the bare markup, in the document and in a shadow root; then the page docs/plans/lib-em/ten.html, where each look has all of them.
// The cases are those of the two apps (docs/plans/esc-2/check.mjs of esc at 3494495, test/parts/parts.mjs of ram at 43c04fc).
// FAULT=<n> plants one fault of docs/plans/lib-em/faults.mjs in the files that the page gets: then a test here must be red.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { FAULTS } from '../../docs/plans/lib-em/faults.mjs';
import { LOOKS } from './looks';
import { drawnAfter } from './drawn';

const LIB = new URL('../lib/', import.meta.url), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' }, fault = FAULTS[Number(process.env.FAULT) - 1];
const read = (path: string) => {
  const text = readFileSync(path.startsWith('engines/') ? new URL(`../../${path}`, import.meta.url) : new URL(path, LIB), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
const bare = (name: string) => read(`${['bands', 'breath-ring', 'halo', 'scenes', 'handpan'].includes(name) ? 'instruments' : 'parts'}/${name}.html`);
const FILES = ['slider', 'tick-row', 'edit-list', 'grouped-list', 'long-press', 'fit', 'hidden-controls', 'instruments/breath-ring', 'instruments/bands', 'instruments/scenes', 'instruments/handpan'];

/** A page with this markup and all the parts. window.answer: what the listener of the app does. */
async function open(page: Page, html: string, shadow = false) {
  await page.route('http://beside.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const styles = `<style>${['lib.css', 'instruments/instruments.css', 'instruments/bands.css', 'instruments/breath-ring.css', 'instruments/handpan.css'].map(read).join('\n')} body { margin: 0 }</style>`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>beside</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main><script type="module">
      import { mount, sync } from './core.js'; import { stage } from './engines/stage/stage.js'; ${FILES.map((f, i) => `import * as m${i} from './${f}.js';`).join(' ')}
      const host = document.getElementById('host'), root = host.shadowRoot ?? document;
      Object.assign(window, { root, one: s => root.querySelector(s), told: [], answer: {}, ends: [], lib: Object.assign({ sync, stage }, ${FILES.map((_, i) => `m${i}`).join(', ')}, { playBand: m8.play, scenes: m9.scenes }) });
      root.addEventListener('partchange', e => { const { item, until, at, ...rest } = e.detail; told.push(rest); if (answer.no?.(rest)) e.preventDefault(); if (answer.until && rest.phase !== 'back') e.detail.until = answer.until(); });
      mount(root); window.ready = true;</script></html>` });
  });
  await page.goto('http://beside.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
const told = (page: Page) => page.evaluate(() => (window as any).told.splice(0) as any[]);
const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? e.ariaLabel ?? e.getAttribute('value') ?? e.textContent.trim() : ''; });
const values = (page: Page) => page.locator('[data-el="name"]').evaluateAll(l => l.map(e => (e as HTMLInputElement).value));
/** Each write waits until ended(), and then it is refused: by a promise that fails, or by false. */
const refuse = (page: Page, how: 'fails' | 'false' | 'the second' | 'the first') => page.evaluate(how => { const w = window as any; let n = 0; w.answer.until = () => { const mine = n++; return new Promise<void>(ok => { w.ends.push(ok); }).then(() => { if (how === 'fails') throw new Error('full'); return how === 'the second' ? mine === 0 : how === 'the first' && mine > 0; }); }; }, how);
const ended = (page: Page) => page.evaluate(async () => { for (const end of (window as any).ends.splice(0)) end(); await new Promise(ok => setTimeout(ok)); });
const middle = async (page: Page, s: string) => { const r = (await page.locator(s).first().boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
/** Fingers: in Chromium those of the browser; elsewhere the events that a finger makes. */
async function finger(page: Page) {
  if (page.context().browser()!.browserType().name() === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    return (type: 'Start' | 'Move' | 'End', points: { x: number; y: number }[]) => cdp.send('Input.dispatchTouchEvent', { type: `touch${type}`, touchPoints: points.map((p, id) => ({ ...p, id })) });
  }
  let was: { x: number; y: number }[] = [];
  return async (type: 'Start' | 'Move' | 'End', points: { x: number; y: number }[]) => {
    const send = (name: string, id: number, p: { x: number; y: number }) => page.evaluate(([name, id, p]) => { const w = window as any, under = w.root.elementFromPoint(p.x, p.y); if (name === 'pointerdown') (w.held ??= {})[id] = under; w.held[id].dispatchEvent(new PointerEvent(name, { bubbles: true, composed: true, cancelable: true, pointerId: id + 5, isPrimary: !id, pointerType: 'touch', clientX: p.x, clientY: p.y })); }, [name, id, p] as const);
    if (type === 'End') for (const [id, p] of was.entries()) await send('pointerup', id, p);
    else for (const [id, p] of points.entries()) if (!was[id] || was[id].x !== p.x || was[id].y !== p.y) await send(was[id] ? 'pointermove' : 'pointerdown', id, p);
    was = type === 'End' ? [] : points;
  };
}
let errors: string[] = [];
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', e => errors.push(String(e))); });
test.afterEach(() => { expect(errors).toEqual([]); });

for (const shadow of [false, true]) test.describe(shadow ? 'in a shadow root' : 'in the document', () => {
  test('slider with ticks: a tick for each step that a key or a finger crosses, none for a value of the app, held while a finger is down', async ({ page }) => {
    await open(page, bare('slider-ticks'), shadow);
    const range = page.getByRole('slider', { name: 'Background' }), part = page.locator('[data-part="slider"]');
    await range.focus();
    for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowRight');
    expect(await told(page), '70 to 79').toEqual([]);
    await page.keyboard.press('ArrowRight');
    expect(await told(page)).toEqual([{ tick: 8, from: 7, value: '80' }]);
    await expect(page.locator('output')).toHaveText('80 %');
    await page.evaluate(() => { const w = window as any, i = w.one('input'); i.value = 12; w.lib.sync(i.parentElement); });
    expect(await told(page)).toEqual([]);
    await page.keyboard.press('ArrowRight');
    expect(await told(page), 'the step is read again before a key: 12 to 13 is no tick').toEqual([]);
    // a screen reader moves it with no key and no finger
    await page.evaluate(() => { const i = (window as any).one('input'); i.value = 55; i.dispatchEvent(new Event('input', { bubbles: true, composed: true })); });
    expect(await told(page)).toEqual([{ tick: 5, from: 1, value: '55' }]);
    const m = await middle(page, 'input');
    await page.mouse.move(m.x, m.y); await page.mouse.down();
    await expect(part).toHaveAttribute('data-held', '');
    await page.mouse.up();
    await expect(part).not.toHaveAttribute('data-held');
  });

  test('a slider with no data-ticks is as before: no event, no attribute', async ({ page }) => {
    await open(page, bare('slider'), shadow);
    const before = await page.locator('[data-part="slider"]').evaluate(e => e.getAttributeNames().sort().join());
    const m = await middle(page, 'input');
    await page.mouse.move(m.x, m.y); await page.mouse.down(); await page.mouse.move(m.x + 40, m.y);
    expect(await page.locator('[data-part="slider"]').evaluate(e => e.getAttributeNames().sort().join())).toBe(before);
    await page.mouse.up();
    expect(await told(page)).toEqual([]);
  });

  test('tick row: at once, and back when the write is refused; the last tap decides; the app can say no', async ({ page }) => {
    await open(page, bare('tick-row'), shadow);
    const row = page.getByRole('button', { name: 'Water' }), on = (v: string) => expect(row).toHaveAttribute('aria-pressed', v);
    await row.click(); await on('true');
    expect(await told(page)).toEqual([{ on: true, phase: 'turn' }]);
    await refuse(page, 'fails'); await row.click(); await on('false'); await ended(page); await on('true');
    expect(await told(page)).toEqual([{ on: false, phase: 'turn' }, { on: true, phase: 'back' }]);
    await refuse(page, 'the second'); await row.click(); await row.click(); await on('true'); await ended(page); await on('false'); // the first one was written, the second not
    await refuse(page, 'the first'); for (let i = 0; i < 3; i++) await row.click(); await on('true'); await ended(page); await on('true'); // three taps: the first is refused, and the last one stands
    await page.evaluate(() => { const { answer } = window as any; answer.until = null; answer.no = () => true; }); await row.click(); await on('true');
    await expect(page.getByRole('button', { name: 'Buy' })).toBeDisabled();
  });

  test('list to edit: rename, move, remove, undo, add; the focus stays with the hand', async ({ page, browserName }) => {
    await open(page, bare('edit-list'), shadow);
    const by = (name: string) => page.getByRole('button', { name }), field = (name: string) => page.getByRole('textbox', { name }), undo = () => page.evaluate(() => { const w = window as any; w.lib.undo(w.one('[data-part]')); });
    // a click in WebKit gives a button no focus: there the hand is a key
    const press = async (name: string) => { if (browserName === 'webkit') { await by(name).focus(); await page.keyboard.press('Enter'); } else await by(name).click(); };
    expect(await page.locator('[aria-disabled="true"]').evaluateAll(l => l.map(e => e.ariaLabel))).toEqual(['Move Stretch up', 'Move Long run down']);
    await field('Habit 1').fill('Yoga'); await page.keyboard.press('Enter');
    expect(await at(page)).toBe('Habit 1');
    expect(await told(page)).toEqual([{ what: 'rename', value: 'a', text: 'Yoga', was: 'Stretch' }]);
    await field('Habit 2').focus();
    expect(await told(page), 'one time, and not again at the step away').toEqual([]);
    await by('Move Write up').focus(); await page.keyboard.press('Enter');
    expect(await values(page)).toEqual(['Write', 'Yoga', 'Long run']); expect(await at(page)).toBe('Move Write up');
    expect(await told(page)).toEqual([{ what: 'move', value: 'b', from: 1, to: 0 }]);
    await page.keyboard.press('Enter');
    expect(await told(page), 'the end is off, and has the focus').toEqual([]);
    await press('Move Write down'); await press('Move Write down');
    expect(await values(page)).toEqual(['Yoga', 'Long run', 'Write']); expect(await at(page)).toBe('Move Write down');
    expect(await page.evaluate(() => { const w = window as any; return w.lib.read(w.one('[data-part]')); })).toEqual([{ value: 'a', text: 'Yoga' }, { value: 'c', text: 'Long run' }, { value: 'b', text: 'Write' }]);
    await told(page); await press('Remove Long run');
    expect(await values(page)).toEqual(['Yoga', 'Write']); expect(await at(page)).toBe('Remove Write');
    expect(await told(page)).toEqual([{ what: 'remove', value: 'c', from: 1, by: 'tap' }]);
    await undo();
    expect(await values(page)).toEqual(['Yoga', 'Long run', 'Write']); expect(await at(page)).toBe('Habit 3');
    await field('Habit 1').fill(' '); await page.keyboard.press('Enter');
    expect((await told(page))[0].by).toBe('empty');
    await undo();
    expect(await values(page), 'with the words that it had').toEqual(['Yoga', 'Long run', 'Write']);
    await field('Add a habit').fill('  Swim '); await page.keyboard.press('Enter');
    expect(await told(page)).toEqual([{ what: 'add', text: 'Swim' }]); expect(await at(page)).toBe('Add a habit'); await expect(field('Add a habit')).toHaveValue('');
  });

  for (const how of ['fails', 'false'] as const) test(`list to edit: a write that ${how === 'fails' ? how : 'gives false'} goes back, and no word is lost`, async ({ page }) => {
    await open(page, bare('edit-list'), shadow);
    const by = (name: string) => page.getByRole('button', { name }), field = (name: string) => page.getByRole('textbox', { name }), was = ['Stretch', 'Write', 'Long run'];
    await refuse(page, how);
    await by('Move Write up').click(); expect(await values(page), 'at once').toEqual(['Write', 'Stretch', 'Long run']); await ended(page); expect(await values(page)).toEqual(was);
    await by('Remove Long run').click(); expect(await values(page)).toHaveLength(2); await ended(page); expect(await values(page)).toEqual(was);
    await expect(by('Move Long run down')).toHaveAttribute('aria-disabled', 'true');
    await field('Habit 2').fill('Write a page'); await page.keyboard.press('Enter'); await ended(page); await expect(field('Habit 2')).toHaveValue('Write a page');
    expect(await page.evaluate(() => { const w = window as any; return w.lib.unsent(w.one('[data-part]')).length; })).toBe(1);
    await field('Add a habit').fill('Swim'); await page.keyboard.press('Enter'); await ended(page); await expect(field('Add a habit')).toHaveValue('Swim');
    await page.evaluate(() => { const w = window as any; w.answer.until = null; w.told.length = 0; w.lib.commit(w.one('[data-part]')); });
    expect((await told(page)).map(s => s.text), 'commit() sends it again').toEqual(['Write a page']);
  });

  test('grouped list: the rest of one group, with the focus on the first row that comes; rows that come later count', async ({ page }) => {
    await open(page, bare('grouped-list'), shadow);
    expect(await page.locator('li:visible').allTextContents()).toEqual(['Fix the tap', 'Paint the door', 'Answer the letter']);
    await expect(page.locator('[data-el="more"]:visible')).toHaveCount(1);
    await page.getByRole('button', { name: '+2 older' }).focus(); await page.keyboard.press('Enter');
    await expect(page.locator('li:visible')).toHaveCount(5); expect(await at(page)).toBe('Oil the hinge');
    expect(await told(page)).toEqual([{ open: true, value: 'house' }]);
    await page.evaluate(() => (window as any).one('[data-value=post] ul').insertAdjacentHTML('beforeend', '<li data-el=row>a</li><li data-el=row>b</li>'));
    await expect(page.getByRole('button', { name: '+1 older' })).toBeVisible();
  });

  test('long press: a hold, a key, and what is no hold; also on a tick row, which does not tick then', async ({ page }) => {
    await page.clock.install();
    await open(page, bare('long-press'), shadow);
    await page.evaluate(() => { const w = window as any; w.taps = 0; w.root.addEventListener('click', () => { w.taps++; }); });
    const taps = () => page.evaluate(() => (window as any).taps), row = page.getByRole('button', { name: 'Letter' }), m = await middle(page, 'button');
    const hold = async (ms: number, by = 0, p = m) => { await page.mouse.move(p.x, p.y); await page.mouse.down(); if (by) await page.mouse.move(p.x + by, p.y); await page.clock.runFor(ms); await page.mouse.up(); };
    await hold(520); expect(await told(page)).toEqual([{ hold: 'press' }]); expect(await taps(), 'the click at its end reaches nobody').toBe(0);
    await row.click(); expect(await taps(), 'the next tap is a tap').toBe(1);
    await hold(100); await hold(620, 14); expect(await told(page)).toEqual([]);
    for (const key of ['ContextMenu', 'Shift+F10']) { await row.focus(); await page.keyboard.press(key); expect(await told(page), key).toEqual([{ hold: 'key' }]); }
    await page.evaluate(() => { const w = window as any; w.taps = 0; w.answer.no = () => true; }); await hold(620); expect(await taps(), 'refused: it was a tap').toBe(1);
    await page.evaluate(() => { (window as any).answer.no = null; }); await told(page);
    const second = await middle(page, '[data-part="tick-row"]');
    await hold(600, 0, second); expect(await told(page), 'data-hold="700"').toEqual([{ on: true, phase: 'turn' }]);
    await hold(720, 0, second); expect(await told(page)).toEqual([{ hold: 'press' }]);
    await expect(page.locator('[data-part="tick-row"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('fitted words: smaller until they are in, also by a part of a pixel; never under the floor; large again when they can be', async ({ page }) => {
    await open(page, '<style>[data-fit] { display: block; font: 400 30px sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }</style><b id="a" data-fit style="width: 120px">Garden and</b><b id="b" data-fit="20" style="width: 60px">Garden and balcony</b><b id="c" data-fit style="width: 300px">Ok</b>', shadow);
    const size = (id: string) => page.evaluate(id => { const e = (window as any).one(`#${id}`); return [parseFloat(getComputedStyle(e).fontSize), e.scrollWidth <= e.clientWidth]; }, id);
    const [a, fits] = await size('a'); expect(a).toBeLessThan(30); expect(a).toBeGreaterThan(12); expect(fits).toBe(true);
    expect(await size('b')).toEqual([20, false]); expect((await size('c'))[0]).toBe(30);
    // at each width the words are in their box, by the measure that has fractions: else the browser cuts them with three dots
    const cut = await page.evaluate(() => { const w = window as any, e = w.one('#a'), out = []; for (let px = 90; px < 170; px += 1) { e.style.width = `${px}px`; w.lib.fitAll(w.root); const r = document.createRange(); r.selectNodeContents(e); const words = r.getBoundingClientRect().width; if (words > e.getBoundingClientRect().width + 0.02) out.push(`${px}: ${words}`); } return out; });
    expect(cut).toEqual([]);
    await page.evaluate(() => { const w = window as any; w.one('#a').textContent = 'Ok'; w.lib.fitAll(w.root); }); expect((await size('a'))[0]).toBe(30);
  });

  test('hidden controls: a touch on a free place hides, a touch brings back and does nothing else, the seconds hide, a no is asked again, a key brings back with the focus', async ({ page }) => {
    await open(page, `<div style="height:300px;padding:40px">${bare('hidden-controls').replace('data-after="5"', 'data-after="0.3"').replace('<div data-part', '<div style="height:200px" data-part')}</div>`, shadow);
    const part = page.locator('[data-part]'), away = (yes: boolean) => yes ? expect(part).toHaveAttribute('data-hidden', '') : expect(part).not.toHaveAttribute('data-hidden');
    const touch = await finger(page), tap = async (p: { x: number; y: number }) => { await touch('Start', [p]); await touch('End', []); };
    const button = await middle(page, 'button'), keep = await middle(page, '[data-keep]'), free = { x: button.x + 200, y: button.y + 90 };
    await page.evaluate(() => { const w = window as any; w.answer.no = (d: any) => d.by === 'time'; });
    await tap(button); await away(false); await tap(keep); await away(false);
    await page.waitForTimeout(750); expect((await told(page)).length, 'after a no it asks again').toBeGreaterThanOrEqual(2);
    await tap(free); await away(true); await tap(free); await away(false);
    expect((await told(page)).filter(t => t.by === 'touch')).toEqual([{ hidden: true, by: 'touch' }, { hidden: false, by: 'touch' }]);
    await page.evaluate(() => { (window as any).answer.no = null; }); await page.locator('button').focus(); await away(true);
    await page.evaluate(() => (window as any).root.activeElement?.blur()); await page.keyboard.press('Shift'); await away(true);
    if (!shadow) { await page.keyboard.press('Enter'); await away(false); expect(await at(page)).toBe('Next'); }
    await page.evaluate(() => (window as any).one('[data-part]').removeAttribute('data-armed')); await page.evaluate(() => (window as any).one('[data-part]').removeAttribute('data-hidden'));
    await tap(free); await page.waitForTimeout(400); await away(false);
  });

  test('hidden controls: the touch that brings them back presses nothing, the next one does, and a key and a screen reader are heard at once', async ({ page }) => {
    await open(page, bare('hidden-controls').replace(' data-after="5"', ''), shadow);
    await page.evaluate(() => { const w = window as any; w.pressed = 0; w.one('button').addEventListener('click', () => { w.pressed++; }); w.hide = () => w.one('[data-part]').setAttribute('data-hidden', ''); });
    const part = page.locator('[data-part]'), touch = await finger(page), button = await middle(page, 'button'), pressed = () => page.evaluate(() => (window as any).pressed);
    // WebKit gets the events of a finger from the test, and the click after them too
    const real = page.context().browser()!.browserType().name() === 'chromium', tap = async () => { await touch('Start', [button]); await touch('End', []); if (!real) await page.evaluate(() => (window as any).one('button').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, detail: 1 }))); await page.waitForTimeout(60); };
    await tap(); expect(await pressed(), 'they are shown: a touch presses').toBe(1);
    await page.evaluate(() => (window as any).hide()); await tap();
    await expect(part).not.toHaveAttribute('data-hidden'); expect(await pressed(), 'it brings them back and presses nothing').toBe(1);
    await tap(); expect(await pressed(), 'the next one presses').toBe(2);
    await page.evaluate(() => (window as any).hide()); await tap(); expect(await pressed()).toBe(2);
    await page.locator('button').focus(); await page.keyboard.press('Enter'); expect(await pressed(), 'a key at once after it').toBe(3);
    await page.evaluate(() => (window as any).one('button').click()); expect(await pressed(), 'a screen reader').toBe(4);
  });
  test('hidden controls: nothing goes away under a finger that is down; the seconds begin when it leaves', async ({ page }) => {
    await open(page, bare('hidden-controls').replace('data-after="5"', 'data-after="0.4"'), shadow);
    const part = page.locator('[data-part]'), touch = await finger(page), button = await middle(page, 'button'), keep = await middle(page, '[data-keep]');
    for (const [where, p] of [['a control', button], ['a place that is played', keep]] as const) {
      await touch('Start', [p]); await told(page); await page.waitForTimeout(1000);
      await expect(part, where).not.toHaveAttribute('data-hidden'); expect((await told(page)).filter(t => t.by === 'time'), `${where}: the app is not even asked`).toEqual([]);
      await touch('End', []); await page.waitForTimeout(150); await expect(part, `${where}: not at once`).not.toHaveAttribute('data-hidden');
      await expect(part, `${where}: the seconds after it left`).toHaveAttribute('data-hidden', '');
      await page.evaluate(() => (window as any).one('[data-part]').removeAttribute('data-hidden'));
    }
    // the other button of a mouse opens a menu, and its end never comes: it holds nothing
    await page.mouse.move(keep.x, keep.y); await page.mouse.down({ button: 'right' }); await expect(part).toHaveAttribute('data-hidden', ''); await page.mouse.up({ button: 'right' });
  });

  test('breath ring: --at in steps, a word and an event for each new phase but the first, no frame at rest, a clock that fails, the halo', async ({ page }) => {
    await open(page, `<div style="height:400px;width:600px;container-type:size;position:relative">${bare('breath-ring')}</div>${bare('halo')}`, shadow);
    const seen = () => page.evaluate(() => { const w = window as any, r = w.one('[data-el=ring]'); return { at: r.style.getPropertyValue('--at'), word: w.one('[data-el=word]').textContent, text: w.one('[data-el=text]').textContent, wide: Math.round(r.getBoundingClientRect().width) }; });
    const set = async (now: any) => { await page.evaluate(now => { const w = window as any; w.now = now; w.asked ??= 0; w.lib.follow(w.one('[data-part=breath-ring]'), w.reader ??= () => { w.asked++; if (w.now === 'fails') throw new Error('x'); return w.now; }); }, now); await drawnAfter(page, 60); };
    const asked = () => page.evaluate(() => (window as any).asked);
    await set({ text: 'rest' }); expect(await seen()).toEqual({ at: '0', word: '', text: 'rest', wide: 200 });
    const idle = await asked(); await drawnAfter(page, 80); expect(await asked(), 'no frame at rest').toBe(idle);
    await set({ at: 0.33337, key: '0:0', word: 'in', text: 'left 5', run: 1 }); expect(await seen()).toEqual({ at: '0.3334', word: 'in', text: 'left 5', wide: 267 }); expect(await told(page)).toEqual([]);
    await set({ at: 1, key: '0:1', word: 'out', text: 'left 4', run: 1 }); expect(await seen()).toEqual({ at: '1.0000', word: 'out', text: 'left 4', wide: 400 }); expect(await told(page)).toEqual([{ phase: '0:1', word: 'out' }]);
    await set({ at: 0, key: '0:0', word: 'in', text: 'new', run: 2 }); expect(await told(page), 'a new run: its first phase is no change').toEqual([]);
    await set('fails'); const dead = await asked(); await drawnAfter(page, 60); expect(await asked(), 'a clock that fails stops the ring').toBe(dead);
    await set({ text: 'rest again' }); expect(await seen()).toEqual({ at: '0', word: '', text: 'rest again', wide: 200 });
    const halo = page.locator('[data-form="halo"]');
    await page.evaluate(() => { const w = window as any; w.lib.phase(w.one('[data-form=halo]'), 'in'); }); await expect(halo).toHaveAttribute('data-phase', 'in');
    await page.evaluate(() => { const w = window as any; w.lib.phase(w.one('[data-form=halo]'), null); }); await expect(halo).not.toHaveAttribute('data-phase');
  });

  const strip = (more = '') => `<style>[data-el=field] { border: 0; padding: 0 }</style><div style="height:560px;width:300px;display:grid">${bare('bands').replace('data-part="bands"', `data-part="bands" data-ring="0.2" ${more}`)}</div>`;
  const field = (n: number) => `[data-el="field"]:nth-child(${n})`;
  test('bands: a tap is one hit, a slide one for each field, two fingers each on their own, the gap plays nothing, a hit is shown and goes', async ({ page }) => {
    await open(page, strip(), shadow);
    await expect(page.locator('[data-part="bands"]')).toHaveAttribute('role', 'group'); await expect(page.locator('[data-el="field"][tabindex="0"]')).toHaveCount(1);
    const high = await page.locator('[data-el="field"]').evaluateAll(l => l.map(e => e.getBoundingClientRect().height));
    expect(high[8] / high[0], 'the lowest is one and a half times as high').toBeCloseTo(1.5, 1);
    const touch = await finger(page), [p1, p2, p3, p4, p8, p9] = await Promise.all([1, 2, 3, 4, 8, 9].map(n => middle(page, field(n)))), says = async () => (await told(page)).map(g => `${g.by} ${g.value}`);
    await touch('Start', [p3]); await touch('End', []);
    expect(await told(page), 'the click after the touch is no second hit').toEqual([{ value: '65', strength: 0.75, by: 'hand' }]);
    await expect(page.locator(field(3))).toHaveAttribute('data-hit', 'hand'); await expect(page.locator(field(3))).not.toHaveAttribute('data-hit');
    const gap = { x: p1.x, y: (p1.y + p2.y) / 2 };
    await touch('Start', [p1]); await touch('Move', [p2]); await touch('Move', [gap]); await touch('Move', [p2]); await touch('Move', [p4]); await touch('End', []);
    expect(await says()).toEqual(['hand 69', 'slide 67', 'slide 64']);
    await touch('Start', [p1]); await touch('Start', [p1, p9]); await touch('Move', [p1, p8]); await touch('Move', [p2, p8]); await touch('Move', [p2, p9]); await touch('End', []);
    expect(await says(), 'each finger has its own last field').toEqual(['hand 69', 'hand 50', 'slide 57', 'slide 67', 'slide 50']);
    await touch('Start', [gap]); await touch('Move', [p2]); await touch('End', []);
    expect(await says()).toEqual([]);
  });

  test('bands: keys, the click of a screen reader, a note of the app, a part that the app draws', async ({ page }) => {
    await open(page, strip(), shadow);
    const says = async () => (await told(page)).map(g => `${g.by} ${g.value}`), low = page.locator(field(9));
    await low.focus(); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await expect(low).toHaveAttribute('data-down', ''); await page.keyboard.up('Enter');
    expect(await says(), 'a held key does not repeat, and no click comes after it').toEqual(['key 50']);
    for (const [key, want] of [['ArrowUp', '57'], ['ArrowDown', '50'], ['End', '69'], ['Home', '50']]) { await page.keyboard.press(key); expect(await at(page), key).toBe(want); }
    await page.keyboard.press('3'); expect(await says(), 'aria-keyshortcuts').toEqual(['key 58']);
    await page.locator(field(5)).evaluate((e: HTMLElement) => e.click()); expect(await says()).toEqual(['click 62']);
    await page.evaluate(() => { const w = window as any; w.lib.playBand(w.one('[data-part=bands]'), 60); }); await expect(page.locator(field(6))).toHaveAttribute('data-hit', 'app'); expect(await says()).toEqual([]);
    await page.unrouteAll(); await open(page, strip('data-controlled'), shadow);
    await page.locator(field(2)).click(); expect(await says()).toHaveLength(1);
    expect(await page.locator(field(2)).getAttribute('data-hit')).toBe(null); await expect(page.locator('[tabindex]')).toHaveCount(0);
  });

  test('scenes: what lies under, a drawing that throws is dropped and told one time, the colours fade, cut(), not shown: no frame', async ({ page }) => {
    await open(page, `<div style="width:300px;height:200px">${bare('scenes').replace('<canvas', '<canvas style="width:100%;height:100%"')}</div>`, shadow);
    await page.evaluate(() => { const w = window as any; Object.assign(w, { log: [], pick: 'a', list: [[0, 0, 0]], bad: [] });
      w.show = w.lib.scenes(w.one('canvas'), { stage: w.lib.stage, fade: 1, read: () => ({ name: w.pick, colours: w.list, extra: 7 }), failed: (n: string, e: Error) => w.bad.push(`${n}: ${e.message}`), under: [() => w.log.push('under'), () => { throw new Error('under'); }],
        drawings: { a: (g: any, f: any) => w.log.push(`a ${f.w}x${f.h} ${f.extra} ${f.c[0].map(Math.round).join()}`), wrong: () => { w.log.push('wrong'); throw new Error('no'); } } }); });
    const log = () => page.evaluate(() => (window as any).log.splice(0) as string[]), run = (code: string) => page.evaluate(code);
    await expect(page.locator('canvas')).toHaveAttribute('aria-hidden', 'true'); await drawnAfter(page, 80); expect(await log(), 'not shown').toEqual([]);
    await run('show.run(true, false)'); await expect.poll(log, 'one still frame').toEqual(['under', 'a 300x200 7 0,0,0']);
    // the clock of the frames is the browser's: the fade is asked for on the way, and at its end
    await run('window.reds = []; list = [[200, 100, 0]]; show.run(true)'); const reds: number[] = []; await expect.poll(async () => { reds.push(...(await log()).filter(l => l.startsWith('a')).map(l => +l.split(' ')[3].split(',')[0])); return reds.at(-1); }, 'it fades to its end').toBe(200);
    expect(reds.some(r => r > 0 && r < 200), `it fades: ${reds}`).toBe(true); expect(reds.at(-1)).toBe(200);
    await run("pick = 'wrong'"); await drawnAfter(page, 150); await expect.poll(() => run('log.filter(l => l === "under").length'), 'the frames go on').toBeGreaterThan(1); const after = await log(); expect(after.filter(l => l === 'wrong'), 'tried one time').toHaveLength(1); expect(after.filter(l => l === 'under').length).toBeGreaterThan(1);
    expect(await run('bad')).toEqual(['wrong: no']);
    await run("pick = 'a'; list = [[10, 20, 30]]; show.cut(); show.run(true, false)"); await drawnAfter(page, 80); expect((await log()).at(-1), 'cut: at once').toBe('a 300x200 7 10,20,30');
    await run('show.run(false)'); await page.waitForTimeout(40); await log(); await drawnAfter(page, 80); expect(await log()).toEqual([]);
  });

  test('handpan with data-room="none": as large as its box, in the middle; without it the places are as before', async ({ page }) => {
    const pan = (more: string) => `<div style="width:300px;height:380px">${bare('handpan').replace('data-part="handpan"', `data-part="handpan" ${more}`)}</div>`;
    await open(page, pan('data-room="none"') + pan(''), shadow);
    const box = (n: number) => page.evaluate(n => { const p = (window as any).root.querySelectorAll('[data-part="handpan"]')[n], r = p.getBoundingClientRect(), c = p.querySelector('[data-centre]').getBoundingClientRect(); return { x: Math.round(c.x + c.width / 2 - r.x), y: Math.round(c.y + c.height / 2 - r.y), wide: Math.round(c.width) }; }, n);
    expect(await box(0)).toEqual({ x: 150, y: 190, wide: 90 });
    expect(await box(1)).toEqual({ x: 150, y: 206, wide: 84 });
  });
});

const PAGE = new URL('../../docs/plans/lib-em/ten.html', import.meta.url).href;
test('the page: no request, no fault, nothing wider than a phone, and each look has all of it, day and night', async ({ page }) => {
  test.setTimeout(90_000);
  const asked: string[] = []; page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) asked.push(r.url()); });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(PAGE);
  expect(await page.locator('#look option').evaluateAll(l => l.map(o => (o as HTMLOptionElement).value).filter(Boolean))).toEqual(LOOKS);
  for (const look of LOOKS) {
    await page.locator('#look').selectOption(look);
    await expect(page.locator('.host')).toHaveCount(11);
    const small = await page.locator('.host').evaluateAll(all => all.flatMap(h => [...h.shadowRoot!.querySelectorAll('button, input')].filter(e => e.checkVisibility() && !(e as HTMLElement).closest('[data-part="breath-ring"], [data-part="bands"]')).map(e => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.height < 43.5 || r.width < 43.5 || r.height > 60).map(({ e, r }) => `${(h as HTMLElement).dataset.of} ${(e as HTMLElement).className}: ${Math.round(r.width)} by ${Math.round(r.height)}`)));
    expect(small, `${look}: a control is 44 px or more, and not blown up`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), look).toBe(360);
  }
  await page.locator('#dark').click();
  await expect(page.locator('.host').first()).toHaveAttribute('data-mode', 'dark');
  await page.locator('#look').selectOption(''); await page.locator('#part').selectOption('tick-row');
  await expect(page.locator('.host')).toHaveCount(LOOKS.length);
  expect(asked).toEqual([]);
});

test('the page is an app: a refused tick goes back, a new name comes, a hold is no tap, the ring stops at a tap, a scene is painted in each look', async ({ page }) => {
  await page.goto(`${PAGE}#look=ram&mode=light`);
  const of = (part: string) => page.locator(`.host[data-of="${part}"]`), said = (part: string) => page.locator(`figure:has([data-of="${part}"]) [role="status"]`);
  const plants = of('tick-row').getByRole('button', { name: 'Send the letter' });
  await plants.click(); await expect(plants).toHaveAttribute('aria-pressed', 'false'); await expect(plants).toHaveAttribute('aria-pressed', 'true'); await expect(said('tick-row')).toHaveText('Refused: it is as it was');
  await of('edit-list').getByRole('textbox', { name: 'Add a habit' }).fill('Swim'); await page.keyboard.press('Enter');
  await expect(of('edit-list').locator('[data-el="row"]')).toHaveCount(4); await expect(of('edit-list').getByRole('button', { name: 'Move Swim down' })).toHaveAttribute('aria-disabled', 'true');
  await of('long-press').getByRole('button', { name: 'Letter' }).click({ delay: 650 }); await expect(said('long-press')).toHaveText('Held: Letter to the bank');
  await of('breath-ring').getByRole('button', { name: 'Stop' }).click({ force: true }); // it never stands still await expect(of('breath-ring').locator('[data-el="word"]')).toHaveText('');
  await of('grouped-list').getByRole('button', { name: '+2 older' }).click(); await expect(of('grouped-list').locator('li:visible')).toHaveCount(5);
  await page.goto('about:blank'); await page.goto(`${PAGE}#part=scenes&mode=dark&at=2.8`);
  const inks = () => page.locator('.host canvas').evaluateAll(all => all.map(c => { const g = (c as HTMLCanvasElement).getContext('2d')!, { width, height } = c as HTMLCanvasElement; if (!width) return 0; const d = g.getImageData(0, 0, width, height).data, seen = new Set<string>(); for (let i = 0; i < d.length; i += 404) seen.add([d[i], d[i + 1], d[i + 2]].join()); return seen.size; }));
  for (const canvas of await page.locator('.host canvas').all()) await canvas.scrollIntoViewIfNeeded();
  await expect.poll(async () => (await inks()).filter(n => n >= 2).length, 'two colours or more on each').toBe(LOOKS.length);
});

for (const shadow of [false, true]) test(`edit-list${shadow ? ' in a shadow root' : ''}: the app draws the list again under a press on Add, and the cross of a row lies there then: nothing goes, with a finger, a slow finger, a mouse and the keys; the next tap counts`, async ({ page, browserName }) => {
  const list = page.locator('[data-part="edit-list"]'), names = ['Stretch', 'Write', 'Long run'];
  /** All of it anew, as an app draws it, and moved so that the last cross lies where Add was. anew: false: the same nodes only move. */
  const redraw = (anew: boolean) => list.evaluate((part, anew) => {
    const middle = (e: Element) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [x, y] = middle(part.querySelector('[data-el="add"]')!), words = (part.querySelector('[data-el="field"]') as HTMLInputElement).value;
    if (anew) { part.innerHTML = part.innerHTML; (part.querySelector('[data-el="field"]') as HTMLInputElement).value = words; }
    const cross = [...part.querySelectorAll<HTMLElement>('[data-el="remove"]')].at(-1)!, [a, b] = middle(cross);
    Object.assign((part as HTMLElement).style, { position: 'relative', left: `${x - a}px`, top: `${y - b}px` });
    return cross.contains((part.getRootNode() as Document).elementFromPoint(x, y));
  }, anew);
  const fresh = async () => { await open(page, bare('edit-list').replace('data-part=', 'style="padding: 100px 0 0 100px" data-part='), shadow); await page.locator('[data-el="field"]').fill('Swim'); await told(page); return middle(page, '[data-el="add"]'); };
  for (const anew of [true, false]) {
    for (const slow of browserName === 'chromium' ? [40, 400] : []) {
      const p = await fresh(), cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); expect(await redraw(anew)).toBe(true); await page.waitForTimeout(slow); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(100);
      expect((await told(page)).filter(t => t.what === 'remove'), `finger, ${slow} ms, ${anew ? 'drawn anew' : 'moved'}`).toEqual([]); expect(await values(page)).toEqual(names);
    }
    const p = await fresh();
    await page.mouse.move(p.x, p.y); await page.mouse.down(); expect(await redraw(anew)).toBe(true); await page.mouse.up();
    expect((await told(page)).filter(t => t.what === 'remove'), 'mouse').toEqual([]); expect(await values(page)).toEqual(names);
    // the events as a finger gives them where the click goes to what lies there at the end
    await page.locator('[data-el="add"]').dispatchEvent('pointerdown'); await page.locator('[data-el="remove"]').last().dispatchEvent('click', { detail: 1 });
    expect(await told(page)).toEqual([]); expect(await values(page)).toEqual(names);
    // and where a press of a mouse comes right after the finger, as in WebKitGTK
    await page.evaluate(() => { const one = (window as any).one, all = [...(window as any).root.querySelectorAll('[data-el="remove"]')], go = (on: Element, type: string, pointerType: string) => on.dispatchEvent(type === 'click' ? new MouseEvent(type, { bubbles: true, composed: true, detail: 1 }) : new PointerEvent(type, { bubbles: true, composed: true, pointerType })); go(one('[data-el="add"]'), 'pointerdown', 'touch'); go(all.at(-1), 'pointerup', 'touch'); go(all.at(-1), 'pointerdown', 'mouse'); go(all.at(-1), 'click', ''); });
    expect(await told(page)).toEqual([]); expect(await values(page)).toEqual(names);
    await page.waitForTimeout(80);
    await page.locator('[data-el="remove"]').last().click();
    expect((await told(page)).map(t => t.what), 'the next tap counts').toEqual(['remove']); expect(await values(page)).toEqual(names.slice(0, 2));
  }
  // the keys: the press began on Add, and the app gives the focus to a cross
  for (const down of ['Space', 'Enter']) {
    await fresh(); await page.locator('[data-el="add"]').focus();
    await page.keyboard.down(down); await redraw(true); await page.locator('[data-el="remove"]').last().focus(); if (down === 'Enter') await page.keyboard.down(down); // held: it comes again
    await page.keyboard.up(down);
    expect((await told(page)).filter(t => t.what === 'remove'), down).toEqual([]); expect(await values(page)).toEqual(names);
    await page.waitForTimeout(20); await page.keyboard.press(down);
    expect((await told(page)).map(t => t.what), `${down}, a new press`).toEqual(['remove']);
  }
  // the same control, drawn anew at its place under the press, still counts; and so does a click with no press before it, as a screen reader sends it
  await fresh(); const same = page.locator('[data-el="add"]');
  await same.dispatchEvent('pointerdown'); await list.evaluate(part => { const words = (part.querySelector('[data-el="field"]') as HTMLInputElement).value; part.innerHTML = part.innerHTML; (part.querySelector('[data-el="field"]') as HTMLInputElement).value = words; }); await same.dispatchEvent('click', { detail: 1 });
  expect((await told(page)).map(t => t.what)).toEqual(['add']);
  await page.locator('[data-el="remove"]').first().evaluate((e: HTMLElement) => e.click()); expect((await told(page)).map(t => t.what)).toEqual(['remove']);
});

for (const shadow of [false, true]) test(`edit-list ${shadow ? 'in a shadow root' : 'in the document'}: a held key whose way up never comes here (another window, a frame, a field outside) does not stop the next click; a key that is held still removes one row`, async ({ page }) => {
  await open(page, bare('edit-list') + '<iframe title="another page" srcdoc="<input>"></iframe>', shadow);
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<input id="outside">'));
  const field = page.locator('[data-el="field"]'), button = (name: string) => page.locator(`[data-el="${name}"]`), what = async () => (await told(page)).map(t => t.what);
  const ways: [string, () => Promise<unknown>][] = [
    ['the window loses the focus', () => page.evaluate(() => { window.dispatchEvent(new FocusEvent('blur')); })],
    ['a frame takes the focus', () => page.frameLocator('iframe').locator('input').focus()],
    ['the key goes up in a field of the page outside', async () => { await page.locator('#outside').focus(); await page.keyboard.up('Enter'); await page.waitForTimeout(20); }],
  ];
  for (const [how, away] of ways) {
    await field.fill('Swim'); await field.press('End'); await page.keyboard.down('Enter');
    expect(await what(), 'Enter adds').toEqual(['add']);
    await away();
    await button('remove').first().evaluate((e: HTMLElement) => e.click());
    expect(await what(), how).toEqual(['remove']);
    await page.evaluate(() => { const w = window as any; w.lib.undo(w.one('[data-part]')); });
    await page.keyboard.up('Enter'); await page.waitForTimeout(20);
  }
  // a Mac says no way up of a key while Cmd is held: only that of Cmd comes
  await field.fill('Swim'); await field.evaluate(f => { f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true, composed: true, cancelable: true })); f.dispatchEvent(new KeyboardEvent('keyup', { key: 'Meta', bubbles: true, composed: true })); });
  await page.waitForTimeout(20); await what();
  await button('remove').first().evaluate((e: HTMLElement) => e.click());
  expect(await what(), 'after Cmd and Enter').toEqual(['remove']);
  await page.evaluate(() => { const w = window as any; w.lib.undo(w.one('[data-part]')); });
  // held on the cross: the browser sends it again and again, and the focus is on the next cross. One row goes, also when the window was away in between
  await button('remove').first().focus();
  for (let i = 0; i < 4; i++) await page.keyboard.down('Enter');
  expect(await what(), 'held').toEqual(['remove']);
  await page.evaluate(() => { window.dispatchEvent(new FocusEvent('blur')); });
  for (let i = 0; i < 3; i++) await page.keyboard.down('Enter');
  expect(await what(), 'held, and back from another window').toEqual([]);
  await page.keyboard.up('Enter'); await page.waitForTimeout(20); await page.keyboard.press('Enter');
  expect(await what(), 'a new press').toEqual(['remove']);
});

for (const form of [false, true]) test(`slider in the document${form ? ', in a form' : ''}: after going away and back the value, the words and the thumb agree`, async ({ page }) => {
  const html = `${bare('slider')}<div data-part="slider" data-text="{value} km"><input data-el="input" type="range" aria-label="Way" max="50" value="10"><output data-el="output">x</output></div>`;
  await open(page, form ? `<form>${html}</form>` : html);
  await page.route('http://beside.test/other.html', r => r.fulfill({ contentType: 'text/html', body: '<title>other</title>' })); // the last route is asked first
  const seen = () => page.locator('[data-part="slider"]').evaluateAll(all => all.map(part => { const input = part.querySelector('input')!, [min, max] = [+(input.min || 0), +(input.max || 100)]; return { value: +input.value, place: +(min + +(part as HTMLElement).style.getPropertyValue('--at') * (max - min)).toFixed(3), said: parseFloat(input.getAttribute('aria-valuetext')!), read: parseFloat(part.querySelector('output')!.textContent!) }; }));
  const all = (...values: number[]) => values.map(v => ({ value: v, place: v, said: v, read: v }));
  for (const [i, v] of [[0, '35'], [1, '45']] as const) await page.locator('[data-part="slider"] input').nth(i).fill(v);
  expect(await seen()).toEqual(all(35, 45));
  await page.goto('http://beside.test/other.html'); await page.goBack(); await page.waitForFunction(() => (window as any).ready);
  await expect.poll(async () => (await seen()).map(s => s.value), 'the browser puts the values in again').toEqual([35, 45]);
  await expect.poll(seen).toEqual(all(35, 45));
});
