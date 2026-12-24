// A page with the bare markup of one part of step I9 (task-cards, role-rows, facets, ladder) and its data, in the document or in a shadow root.
// FAULT=<n> plants one fault of docs/plans/i9/faults.mjs in the files that the page gets: then a test must be red.
import { existsSync, readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { FAULTS } from '../../docs/plans/i9/faults.mjs';

const UI = new URL('../', import.meta.url), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' };
const fault = (FAULTS as { name: string; file: string; from: string; to: string }[])[Number(process.env.FAULT) - 1];
/** A file of ui/, or `page`: docs/plans/i9/handbook.html. */
export const read = (path: string) => {
  const text = readFileSync(new URL(path === 'page' ? '../docs/plans/i9/handbook.html' : path, UI), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
export const NAMES = { 'task-cards': 'cards', 'role-rows': 'roles', facets: 'facets', ladder: 'ladder' } as const;
const SHEETS = ['lib.css', ...Object.keys(NAMES).map(p => `instruments/${p}.css`)];

export const SCALE = [{ name: 'Light', about: 'You can talk.' }, { name: 'Easy', about: 'You breathe deeper.' }, { name: 'Steady', about: 'Short words only.' }, { name: 'Hard', about: 'No words.' }, { name: 'All out', about: 'Some seconds.' }];
export const TASKS = {
  groups: [{ id: 'cook', name: 'Recipe' }, { id: 'machine', name: 'Machine' }], levels: ['Easy', 'Medium', 'Demanding'], scale: SCALE,
  tasks: [
    { id: 'soup', name: 'Tomato soup', length: '25 min', level: 1, group: 'cook', tags: ['Quick'], text: 'A soup for four.', steps: ['Cut the onion.', { text: 'Cook it slowly.', who: 'Cook', length: '10 min' }], roles: [{ name: 'Cook', does: 'Stirs.', at: 2 }, { name: 'Helper', at: 1 }], links: [{ name: 'The bread for it', href: '#bread' }] },
    { id: 'oil', name: 'Change the oil', length: '40 min', level: 2, group: 'machine', warnings: ['The oil is hot.'], steps: ['Stop the machine.', 'Let it cool.', 'Open the screw.'], roles: [{ name: 'Fitter', does: 'Opens the screw.', at: 4 }] },
    { id: 'bread', name: 'Dark bread', length: '3 h', level: 3, group: 'cook', tags: ['Oven', 'Weekend'], steps: Array.from({ length: 14 }, (_, i) => `Step ${i + 1} of the bread, in a line that is long enough to break on a phone.`) },
    { id: 'belt', name: 'Tighten the belt', steps: ['Loosen the bolt.'] },
  ],
};
export const STAGES = { at: 'coil', stages: [
  { id: 'clay', name: 'Clay', about: 'Know the material', text: 'Wedge it, cut it, keep it wet.', asks: ['Wedge one kilo'] }, { id: 'pinch', name: 'Pinch pot', asks: ['Three bowls'] }, { id: 'coil', name: 'Coil', about: 'Build upwards', asks: ['A vase', 'A lid'] },
  { id: 'wheel', name: 'Wheel', about: 'Centre and pull', asks: [{ text: 'Centre in a minute', done: true }, { text: 'A cylinder of 15 cm', href: '#cylinder' }, 'Six equal cups'] }, { id: 'glaze', name: 'Glaze', asks: ['Two glazes'] }, { id: 'kiln', name: 'Kiln', text: 'Load it and fire it.' } ] };
export const GROUPS = [
  { id: 'level', name: 'Level', choices: [{ id: 'easy', name: 'Easy' }, { id: 'medium', name: 'Medium' }, { id: 'hard', name: 'Hard' }] },
  { id: 'place', name: 'Place', one: true, choices: [{ id: 'kitchen', name: 'Kitchen' }, { id: 'workshop', name: 'Workshop' }, { id: 'garden', name: 'Garden' }] },
  { id: 'needs', name: 'Needs', every: true, choices: [{ id: 'water', name: 'Water' }, { id: 'fire', name: 'Fire' }] },
  { id: 'q', name: 'Search', search: true } ];
export const ITEMS = [
  { id: 1, in: { level: 'easy', place: 'kitchen', needs: ['water', 'fire'] }, text: 'Purée of beans' }, { id: 2, in: { level: 'easy', place: 'workshop', needs: [] }, text: 'Sharpen a knife' }, { id: 3, in: { level: 'medium', place: 'kitchen', needs: ['water'] }, text: 'Pickled beans' },
  { id: 4, in: { level: 'medium', place: 'workshop', needs: ['fire'] }, text: 'Solder a wire' }, { id: 5, in: { level: ['medium', 'hard'], place: 'kitchen', needs: ['fire'] }, text: 'Dark bread' }, { id: 6, in: { level: 'easy', place: 'kitchen', needs: ['water'] }, text: 'Cold tea' } ];

type Options = { shadow?: boolean; data?: unknown; attrs?: string; box?: string; before?: string; after?: string; still?: boolean; script?: string; hash?: string; css?: string };
/** window: { part, root, lib (the module of the part), DATA, told }. `box`: the style of what is round the part. */
export async function open(page: Page, part: keyof typeof NAMES, { shadow = false, data, attrs = '', box = '', before = '', after = '', still = true, script = '', hash = '', css = '' }: Options = {}) {
  if (still) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.unroute('http://tasks.test/**').catch(() => {});
  await page.route('http://tasks.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path.startsWith('lib/') && existsSync(new URL(path, UI))) return r.fulfill({ contentType: TYPES[path.split('.').pop()!], body: read(path) });
    if (path !== 'page.html') return r.fulfill({ status: 404 });
    const styles = `<style>${SHEETS.map(f => read(`lib/${f}`)).join('\n')} body { margin: 0; font: 16px/1.4 sans-serif; } ${css}</style>`, html = `${before}<div style="${box}">${read(`lib/instruments/${part}.html`).replace(`data-part="${part}"`, `data-part="${part}" ${attrs}`)}</div>${after}`;
    return r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${part}</title>${styles}<main id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</main>
      <script type="module">import * as lib from './lib/instruments/${part}.js'; import * as cards from './lib/instruments/task-cards.js'; import { mount } from './lib/core.js';
      const DATA = ${JSON.stringify(data ?? { 'task-cards': TASKS, 'role-rows': { roles: TASKS.tasks[0].roles, scale: SCALE }, facets: { groups: GROUPS, items: ITEMS }, ladder: STAGES }[part])};
      const host = document.getElementById('host'), root = host.shadowRoot ?? document, part = root.querySelector('[data-part="${part}"]'); Object.assign(window, { lib, cards, root, part, DATA, told: [] });
      part.addEventListener('partchange', e => told.push(structuredClone(e.detail))); ${script}
      window.stop = mount(root); lib.fill(part, DATA); window.ready = true;</script></html>` });
  });
  await page.goto(`http://tasks.test/page.html${hash}`);
  await page.waitForFunction(() => (window as any).ready);
}
export const told = (page: Page) => page.evaluate(() => (window as any).told as any[]);
export const run = (page: Page, code: string) => page.evaluate(code) as Promise<any>;
/** What has the focus, in the root of the part. */
export const focused = (page: Page) => page.evaluate(() => { const at = (window as any).root.activeElement as HTMLElement | null; return !at || at === document.body ? '' : at.getAttribute('aria-label') ?? at.textContent!.trim(); });
