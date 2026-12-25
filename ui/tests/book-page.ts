// A page with the bare markup of one part of step I10 (glossary, picture-dictionary, film, language) and its data, in the document or in a shadow root.
// FAULT=<n> plants one fault of docs/plans/i10/faults.mjs in the files that the page gets: then a test must be red.
import { existsSync, readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { FAULTS } from '../../docs/plans/i10/faults.mjs';

const UI = new URL('../', import.meta.url), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const fault = (FAULTS as { name: string; file: string; from: string; to: string }[])[Number(process.env.FAULT) - 1];
export const read = (path: string) => {
  const text = readFileSync(new URL(path, UI), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
export type Part = 'glossary' | 'picture-dictionary' | 'film' | 'language';
const SHEETS = ['lib.css', ...['finder', 'glossary', 'picture-dictionary', 'film', 'language'].map(p => `instruments/${p}.css`)];

const NAMES = ['Mortise', 'Tenon', 'Dado', 'Rabbet', 'Kerf', 'Burr', 'Chamfer', 'Fillet', 'Gauge', 'Haunch', 'Inlay', 'Jig', 'Knot', 'Lap', 'Mitre'];
export const TERMS = {
  lang: 'en', termLang: 'ja', readingLang: 'ja-Latn', groups: [{ id: 'saw', name: 'Saws' }, { id: 'plane', name: 'Planes' }, { id: 'joint', name: 'Joints' }],
  terms: [
    { id: 'ryoba', term: '両刃鋸', reading: 'Ryōba nokogiri', meaning: 'Saw with teeth on both sides', group: 'saw' }, { id: 'dozuki', term: '胴付鋸', reading: 'Dōzuki nokogiri', meaning: 'Saw with a stiff back', group: 'saw', also: ['backsaw'] }, { id: 'kanna', term: '鉋', reading: 'Kanna', meaning: 'Plane that is pulled', group: 'plane' },
    ...NAMES.map((name, i) => ({ id: `t${i}`, term: name, meaning: `A word of the workshop, number ${i + 1}, in a line that is long enough to break on a phone`, group: i % 3 ? 'joint' : 'plane' })) ],
};
const picture = (n: number, more = '') => `http://book.test/pictures/${n}.svg${more}`;
export const SIGNS = {
  lang: 'en', groups: [{ id: 'way', name: 'The way' }, { id: 'water', name: 'Water' }, { id: 'night', name: 'Night' }],
  signs: [
    ...Array.from({ length: 11 }, (_, i) => ({ id: `way${i}`, name: `Way ${i + 1}`, meaning: `Go on ${i + 1}`, looks: i === 3 ? 'A cross' : 'A bar', group: 'way', pictures: [picture(i)] })),
    { id: 'drink', name: 'Drinking water', meaning: 'Clean all year', looks: 'A drop', group: 'water', pictures: [picture(20)] }, { id: 'deep', name: 'Deep-water', meaning: 'Take the bridge', looks: 'Three waves', group: 'water', pictures: [picture(21)] },
    { id: 'come', name: 'Come here', meaning: 'Come to the lamp', looks: 'A lamp from side to side', group: 'night', pictures: [picture(30), picture(31)] }, { id: 'help', name: 'Help', meaning: 'Get help', looks: 'A lamp goes round', group: 'night', pictures: [picture(32), picture(33), picture(34)] } ],
};
export const FILM = { name: 'How to tie it', src: 'http://films.test/embed/42', host: 'Films', page: 'http://films.test/42', still: '/still.svg', length: '2:14', text: 'It holds, and it opens again.', steps: ['Make a loop.', 'Go through it.'] };
const LINES = Array.from({ length: 30 }, (_, i) => i);
export const WORDS = {
  at: 'en', languages: [{ id: 'en', name: 'English', said: 'The page is in English.', group: 'Language' }, { id: 'pt-PT', name: 'Português', said: 'A página está em português.', group: 'Língua' }, { id: 'ar', name: 'العربية' }],
  words: { en: { title: 'The shop', search: 'Search', only: 'Only here', ...Object.fromEntries(LINES.map(i => [`p${i}`, `Line ${i}. Short.`])) }, 'pt-PT': { title: 'A loja', search: 'Procurar', ...Object.fromEntries(LINES.map(i => [`p${i}`, `Linha ${i}. ${'Esta é muito mais comprida do que a outra, e por isso o texto fica mais abaixo. '.repeat(1 + i % 3)}`])) }, ar: { title: 'المتجر' } },
};
const PAGE = `<h1 data-t="title">The shop</h1><input data-t-attr="placeholder:search aria-label:search"><p data-t="only">Only here</p>${LINES.map(i => `<p id="p${i}" data-t="p${i}">Line ${i}. Short.</p>`).join('')}`;

type Options = { shadow?: boolean; data?: unknown; attrs?: string; box?: string; before?: string; after?: string; still?: boolean; script?: string; css?: string; bare?: string };
/** window: { part, root, lib (the module of the part), DATA, told }. `box`: the style of what is round the part. */
export async function open(page: Page, part: Part, { shadow = false, data, attrs = '', box = '', before = '', after = '', still = true, script = '', css = '', bare }: Options = {}) {
  if (still) await page.emulateMedia({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  await page.unroute('http://book.test/**').catch(() => {});
  await page.route('http://book.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path.startsWith('lib/') && existsSync(new URL(path, UI))) return r.fulfill({ contentType: TYPES[path.split('.').pop()!], body: read(path) });
    if (path.endsWith('.svg') && !path.includes('gone')) return r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 96 96"><path d="M48 20v56" stroke="#111" stroke-width="8"/></svg>' });
    if (path !== 'page.html') return r.fulfill({ status: 404 });
    const markup = (bare ?? read(`lib/instruments/${part}.html`)).replace(`data-part="${part}"`, `data-part="${part}" ${attrs}`), styles = `<style>${SHEETS.map(f => read(`lib/${f}`)).join('\n')} body { margin: 0; font: 16px/1.4 sans-serif; } mark { background: yellow; } ${css}</style>`, html = `${before}<div style="${box}">${markup}</div>${after}`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title data-t="title">The shop</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import * as lib from './lib/instruments/${part}.js'; import { mount } from './lib/core.js';
      const DATA = ${JSON.stringify(data ?? { glossary: TERMS, 'picture-dictionary': SIGNS, film: FILM, language: WORDS }[part])};
      const host = document.getElementById('host'), root = host.shadowRoot ?? document, part = root.querySelector('[data-part="${part}"]'); Object.assign(window, { lib, root, part, DATA, told: [] });
      const box = part.querySelector('[data-el="page"]'); if (box) box.innerHTML = ${JSON.stringify(PAGE)};
      root.addEventListener('partchange', e => told.push(structuredClone(e.detail))); ${script}
      window.stop = mount(root); lib.fill(part, DATA); window.ready = true;</script></html>` });
  });
  await page.goto('http://book.test/page.html');
  await page.waitForFunction(() => (window as any).ready);
}
export { PAGE };
export const told = (page: Page) => page.evaluate(() => (window as any).told as any[]);
export const run = (page: Page, code: string) => page.evaluate(code) as Promise<any>;
/** What has the focus, in the root of the part. */
export const focused = (page: Page) => page.evaluate(() => { const at = (window as any).root.activeElement as HTMLElement | null; return !at || at === document.body ? '' : at.getAttribute('aria-label') ?? at.textContent!.trim(); });
