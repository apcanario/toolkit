// The bare markup of a part of ui/lib/instruments/ on a page of its own, in the document or in a shadow root, for the tests of step I8.
// FAULT=<n> plants one fault of docs/plans/i8/faults.mjs in the files that the page gets: then a test must be red.
import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { FAULTS } from '../../docs/plans/i8/faults.mjs';
import { drawnAfter } from './drawn';

const UI = new URL('../', import.meta.url), fault = FAULTS[Number(process.env.FAULT) - 1], TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const plant = (text: string, path: string) => {
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
/** A file of ui/, with the fault in it. */
export const read = (path: string) => plant(readFileSync(new URL(path, UI), 'utf8'), path);
export type Point = { x: number; y: number };
/** html: the markup; styles: files of lib/instruments/; script: what the page does, after `root` and `mount` are there. What it gives to window is for the test. */
export async function openBare(page: Page, { html, styles, script, css = '', shadow = false, still = false }: { html: string; styles: string[]; script: string; css?: string; shadow?: boolean; still?: boolean }) {
  if (still) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('http://bare.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path !== 'page.html') return r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) });
    const own = `<style>${read('lib/lib.css')}${styles.map(s => read(`lib/instruments/${s}`)).join('\n')} body { margin: 0 } ${css}</style>`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><title>bare</title>${own}<button id="before">before</button><main id="host">${shadow ? `<template shadowrootmode="open">${own}${html}</template>` : html}</main><button id="after">after</button><div style="height:2000px"></div>
      <script type="module">import { mount } from './lib/core.js'; ${script.match(/^\s*import .*$/gm)?.join('\n') ?? ''}
      const host = document.getElementById('host'), root = host.shadowRoot ?? document; Object.assign(window, { root, told: [], ball: null });
      let task = null; for (const type of ['pointerup', 'keydown', 'click']) addEventListener(type, e => { task = e; const c = new MessageChannel(); c.port1.onmessage = () => { if (task === e) task = null; }; c.port2.postMessage(0); }, true);
      window.inTask = () => !!task;
      ${script.replace(/^\s*import .*$/gm, '')}
      window.ready = true;</script></html>` });
  });
  await page.goto('http://bare.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
export const run = (page: Page, f: string) => page.evaluate(f) as Promise<any>;
/** A step of a stroke is a time; from 50 ms on it is a wait for the picture. */
export const pause = (page: Page, ms: number) => ms < 50 ? page.waitForTimeout(ms) : drawnAfter(page, ms);
/** What has the focus, also in a shadow root: its data-el, id or name. */
export const focused = (page: Page) => page.evaluate(() => { let at: any = document.activeElement; while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement; return at === document.body ? null : at.dataset.el ?? at.id; });
/** One finger. In Chromium a real one, through the browser's own input; WebKit gets the events that a finger makes, with the mouse events after them. */
export async function tap(page: Page, { x, y }: Point) {
  if (page.context().browser()!.browserType().name() === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    return void await drawnAfter(page, 60); // and Chromium sends the mouse events of a tap itself, as a phone does
  }
  await page.evaluate(({ x, y }) => {
    const deep = (root: any): any => { const el = root.elementFromPoint(x, y); return el?.shadowRoot && el.shadowRoot !== root ? deep(el.shadowRoot) : el; }, target = deep(document), at = { bubbles: true, composed: true, cancelable: true, clientX: x, clientY: y, button: 0, detail: 1 };
    for (const type of ['pointerdown', 'pointerup']) target.dispatchEvent(new PointerEvent(type, { ...at, pointerId: 11, pointerType: 'touch', isPrimary: true, buttons: type === 'pointerdown' ? 1 : 0 }));
    const down = new MouseEvent('mousedown', at), kept = deep(document).dispatchEvent(down);
    if (kept) { let up = deep(document); while (up && !(up.tabIndex >= 0)) up = up.parentElement; if (up) up.focus(); else (document.activeElement as any)?.blur(); }
    deep(document).dispatchEvent(new MouseEvent('mouseup', at)); deep(document).dispatchEvent(new PointerEvent('click', { ...at, pointerType: 'touch' }));
  }, { x, y });
}
export const middleOf = async (page: Page, selector: string): Promise<Point> => { const r = (await page.locator(selector).first().boundingBox())!; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
/** In each frame from now on, what lies over what in the names of a sphere, and what goes out of its stage. */
export const watchNames = (page: Page, part = 'part') => page.evaluate(part => {
  const el = (window as any)[part], box = el.querySelector('[data-el="names"]'), out: any = (window as any).seen = { frames: 0, words: 0, over: [], out: [] };
  const look = () => {
    const s = el.querySelector('[data-el="stage"]').getBoundingClientRect(), all = [...box.children].map((n: any) => ({ name: n.textContent, word: 'word' in n.dataset, r: n.getBoundingClientRect() }));
    const free = (window as any).keep?.().map((r: DOMRect) => ({ name: 'the small ball', word: false, r })) ?? [];
    out.frames++; out.words = Math.max(out.words, all.filter(n => n.word).length);
    for (const [i, { name, r }] of [...all, ...free].entries()) { if (i < all.length && (r.left < s.left || r.right > s.right || r.top < s.top || r.bottom > s.bottom)) out.out.push(name); for (const o of [...all, ...free].slice(i + 1)) if (r.left < o.r.right && o.r.left < r.right && r.top < o.r.bottom && o.r.top < r.bottom) out.over.push(`${name} / ${o.name}`); }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}, part);
export const clean = async (page: Page, words = 1) => { await expect.poll(() => run(page, `seen.frames > 30 && seen.words >= ${words}`), 'enough frames were looked at, and words were there').toBe(true); const seen = await run(page, 'seen'); expect([...new Set(seen.over)], 'over each other').toEqual([]); expect([...new Set(seen.out)], 'out of the stage').toEqual([]); expect(seen.frames).toBeGreaterThan(30); expect(seen.words, 'words were there').toBeGreaterThanOrEqual(words); };
/** The errors of a page: a test file asks for them after each test. */
export const errorsOf = (page: Page) => { const errors: string[] = []; page.on('pageerror', e => errors.push(String(e))); return errors; };
