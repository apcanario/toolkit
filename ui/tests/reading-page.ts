// A page with the bare markup of one part of step I11 (trail-reader, find-all, cited-answer, line-in-place, work-steps) and its data, in the document or in a shadow root.
// FAULT=<n> plants one fault of docs/plans/i11/faults.mjs in the files that the page gets: then a test must be red.
import { existsSync, readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { FAULTS } from '../../docs/plans/i11/faults.mjs';

const UI = new URL('../', import.meta.url), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const fault = (FAULTS as { name: string; file: string; from: string; to: string }[])[Number(process.env.FAULT) - 1];
/** A file of ui/, or `page`: docs/plans/i11/library.html. */
export const read = (path: string) => {
  const text = readFileSync(new URL(path === 'page' ? '../docs/plans/i11/library.html' : path, UI), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replaceAll(fault.from, () => fault.to);
};
export const PARTS = ['trail-reader', 'find-all', 'cited-answer', 'line-in-place', 'work-steps'] as const;
const SHEETS = ['lib.css', ...PARTS.map(p => `instruments/${p}.css`)];

/** What each part gets, as the code of an app. Nobody of these is real. */
const DATA = {
  'trail-reader': `{ draw(id, page) { const PAGES = { bread: ['White bread', 'Dough', ['leaven', 'oven', 'leaven']], leaven: ['Leaven', 'Basics', ['flour', 'bread']], flour: ['Flour', 'Basics', ['bread']], oven: ['The oven', 'Tools', []] }, p = PAGES[id]; if (!p) throw new Error('no page');
    page.innerHTML = '<h1></h1>' + p[2].map(to => '<p style="height: 340px">Read <a data-el="link" href="#' + to + '">' + to + '</a>.</p>').join('') + '<p style="height: 300px">The end.</p>'; page.firstChild.textContent = p[0]; return { name: p[0], kind: p[1] }; } }`,
  'find-all': `(() => { const ALL = { plants: ['Plants', [['p7', 'Blue iris', 'bed 4'], ['p9', 'Yellow iris', 'pond'], ['p1', 'Señor rose', 'gate'], ...Array.from({ length: 120 }, (_, i) => ['x' + i, 'Tulip number ' + (i + 1), 'bed ' + (i % 9)])]], letters: ['Letters', [['l3', 'From Ines, about the iris', 'drawer'], ['p7', 'From Rui, about a blue pot', 'drawer']]], days: ['Days', [['d1', 'Iris day', 'May']]] };
    window.asked = []; return { examples: ['iris', '"blue iris"'], find(words, filters, limit) { asked.push([words, limit]); const fits = lib.fits(words); let room = limit; return { groups: Object.entries(ALL).filter(([id]) => !filters.kind || filters.kind.includes(id)).map(([id, [name, all]]) => { const own = all.filter(r => fits(r[1])), rows = own.slice(0, room).map(([id, title, place]) => ({ id, title, place, date: '2025-05-01' })); room -= rows.length; return { id, name, total: own.length, rows, ...id === 'plants' && { said: { one: '{n} plant', other: '{n} plants' } } }; }) }; } }; })()`,
  'cited-answer': `{ text: 'The blue room was painted in 1911 [2], and the ceiling two years later [2, 5].\\n\\nThe floor is older [5]. Nobody knows who laid it [9], and the letter [7] is lost.', sources: [{ n: 2, id: 's2', name: 'letter of the painter' }, { n: 5, id: 's5', name: 'bill of the workshop' }, { n: 7, id: 's7', name: 'a letter', gone: true }], show(id, page) { page.innerHTML = '<p style="height: 900px">Before.</p><p><mark>The passage of ' + id + '</mark></p><p style="height: 900px">After.</p>'; } }`,
  'line-in-place': `(() => { const LOG = Array.from({ length: 60 }, (_, i) => ({ when: '1931-02-' + String(1 + (i >> 1)).padStart(2, '0'), who: i % 2 ? 'Rui' : 'Marta', text: 'Line ' + i + (i % 5 ? '.' : ', fog.\\nThe second line of it.') })); window.LOG = LOG; window.asked = [];
    return { id: 30, lines(id, before, after) { asked.push([before, after]); if (!LOG[id]) return null; const from = Math.max(0, id - before), to = Math.min(LOG.length, id + after + 1); return { before: LOG.slice(from, id), line: LOG[id], after: LOG.slice(id + 1, to), first: from === 0, last: to === LOG.length }; } }; })()`,
  'work-steps': '{}',
} as const;

type Options = { shadow?: boolean; data?: string; attrs?: string; box?: string; before?: string; after?: string; still?: boolean; script?: string; css?: string; markup?: string; empty?: boolean };
/** window: { part, root, lib (the module of the part), DATA, told }. `box`: the style of what is round the part. `data`: code. empty: fill() is not called. */
export async function open(page: Page, part: typeof PARTS[number], { shadow = false, data = DATA[part], attrs = '', box = '', before = '', after = '', still = true, script = '', css = '', markup, empty = false }: Options = {}) {
  if (still) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.unroute('http://reading.test/**').catch(() => {});
  await page.route('http://reading.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path.startsWith('lib/') && existsSync(new URL(path, UI))) return r.fulfill({ contentType: TYPES[path.split('.').pop()!], body: read(path) });
    if (path !== 'page.html') return r.fulfill({ status: 404 });
    const styles = `<style>${SHEETS.map(f => read(`lib/${f}`)).join('\n')} body { margin: 0; font: 16px/1.4 sans-serif; } ${css}</style>`, html = `${before}<div style="${box}">${(markup ?? read(`lib/instruments/${part}.html`)).replace(`data-part="${part}"`, `data-part="${part}" ${attrs}`)}</div>${after}`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${part}</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import * as lib from './lib/instruments/${part}.js'; import { mount } from './lib/core.js';
      window.lib = lib; const host = document.getElementById('host'), root = host.shadowRoot ?? document, part = root.querySelector('[data-part="${part}"]'), DATA = ${data}; Object.assign(window, { root, part, DATA, told: [] });
      const $ = name => part.querySelector('[data-el="' + name + '"]'); window.$el = $;
      part.addEventListener('partchange', e => { if (e.target === part) told.push(structuredClone(e.detail)); }); ${script}
      window.stop = mount(root); ${empty ? '' : 'lib.fill(part, DATA);'} window.ready = true;</script></html>` });
  });
  await page.goto('http://reading.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
export const told = (page: Page) => page.evaluate(() => (window as any).told as any[]);
export const run = (page: Page, code: string) => page.evaluate(code) as Promise<any>;
/** What has the focus, in the root of the part: its name, or its words. */
export const focused = (page: Page) => page.evaluate(() => { const at = (window as any).root.activeElement as HTMLElement | null; return !at || at === document.body ? '' : at.getAttribute('aria-label') ?? at.textContent!.trim(); });
