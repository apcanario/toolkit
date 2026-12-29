// The page of the parts of a desktop app from AR-18.2 on: bare markup and the library, in the document or in a shadow root.
// FAULT=<n> plants one fault of docs/plans/ar-18/faults-2.mjs in the files that the page gets, FAULT=3.<n> one of faults-3.mjs, FAULT=4.<n> one of faults-4.mjs, FAULT=5.<n> one of faults-5.mjs, FAULT=6.<n> one of faults-6.mjs, FAULT=7.<n> one of faults-7.mjs, FAULT=8.<n> one of faults-8.mjs, FAULT=9.<n> one of faults-9.mjs, FAULT=10.<n> one of faults-10.mjs, FAULT=11.<n> one of faults-11.mjs, FAULT=13.<n> one of faults-13.mjs, FAULT=14.<n> one of faults-14.mjs, FAULT=15.<n> one of faults-15.mjs, FAULT=17.<n> one of faults-17.mjs, FAULT=18.<n> one of faults-18.mjs, FAULT=19.<n> one of faults-19.mjs, FAULT=20.<n> one of faults-20.mjs, FAULT=21.<n> one of faults-21.mjs, FAULT=22.<n> one of faults-22.mjs, FAULT=23.<n> one of faults-23.mjs, FAULT=24.<n> one of faults-24.mjs, FAULT=25.<n> one of faults-25.mjs, FAULT=26.<n> one of faults-26.mjs, FAULT=27.<n> one of faults-27.mjs, FAULT=29.<n> one of faults-29.mjs, FAULT=30.<n> one of faults-30.mjs, FAULT=28.<n> one of faults-28.mjs, FAULT=31.<n> one of faults-31.mjs, FAULT=33.<n> one of faults-33.mjs,FAULT=32.<n> one of faults-32.mjs, FAULT=34.<n> one of faults-34.mjs, FAULT=37.<n> one of faults-37.mjs, FAULT=35.<n> one of faults-35.mjs, FAULT=36.<n> one of faults-36.mjs, FAULT=38.<n> one of faults-38.mjs, FAULT=39.<n> one of faults-39.mjs, FAULT=41.<n> one of faults-41.mjs, FAULT=40.<n> one of faults-40.mjs, FAULT=43.<n> one of faults-43.mjs, FAULT=231.<n> one of ar-23/faults-1.mjs, FAULT=232.<n> one of ar-23/faults-2.mjs, FAULT=236.<n> one of ar-23/faults-6.mjs, FAULT=235.<n> one of ar-23/faults-5.mjs, FAULT=44.<n> one of faults-44.mjs, FAULT=45.<n> one of faults-45.mjs, FAULT=46.<n> one of faults-46.mjs, FAULT=42.<n> one of faults-42.mjs, FAULT=16.<n> one of faults-16.mjs: then a test must be red.
import { expect, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { inMarkup } from './each';
import { FAULTS } from '../../docs/plans/ar-18/faults-2.mjs';
import { FAULTS as FAULTS_3 } from '../../docs/plans/ar-18/faults-3.mjs';
import { FAULTS as FAULTS_234 } from '../../docs/plans/ar-23/faults-4.mjs';
import { FAULTS as FAULTS_4 } from '../../docs/plans/ar-18/faults-4.mjs';
import { FAULTS as FAULTS_5 } from '../../docs/plans/ar-18/faults-5.mjs';
import { FAULTS as FAULTS_6 } from '../../docs/plans/ar-18/faults-6.mjs';
import { FAULTS as FAULTS_7 } from '../../docs/plans/ar-18/faults-7.mjs';
import { FAULTS as FAULTS_8 } from '../../docs/plans/ar-18/faults-8.mjs';
import { FAULTS as FAULTS_9 } from '../../docs/plans/ar-18/faults-9.mjs';
import { FAULTS as FAULTS_10 } from '../../docs/plans/ar-18/faults-10.mjs';
import { FAULTS as FAULTS_11 } from '../../docs/plans/ar-18/faults-11.mjs';
import { FAULTS as FAULTS_13 } from '../../docs/plans/ar-18/faults-13.mjs';
import { FAULTS as FAULTS_14 } from '../../docs/plans/ar-18/faults-14.mjs';
import { FAULTS as FAULTS_15 } from '../../docs/plans/ar-18/faults-15.mjs';
import { FAULTS as FAULTS_16 } from '../../docs/plans/ar-18/faults-16.mjs';
import { FAULTS as FAULTS_18 } from '../../docs/plans/ar-18/faults-18.mjs';
import { FAULTS as FAULTS_19 } from '../../docs/plans/ar-18/faults-19.mjs';
import { FAULTS as FAULTS_20 } from '../../docs/plans/ar-18/faults-20.mjs';
import { FAULTS as FAULTS_21 } from '../../docs/plans/ar-18/faults-21.mjs';
import { FAULTS as FAULTS_22 } from '../../docs/plans/ar-18/faults-22.mjs';
import { FAULTS as FAULTS_23 } from '../../docs/plans/ar-18/faults-23.mjs';
import { FAULTS as FAULTS_24 } from '../../docs/plans/ar-18/faults-24.mjs';
import { FAULTS as FAULTS_25 } from '../../docs/plans/ar-18/faults-25.mjs';
import { FAULTS as FAULTS_26 } from '../../docs/plans/ar-18/faults-26.mjs';
import { FAULTS as FAULTS_27 } from '../../docs/plans/ar-18/faults-27.mjs';
import { FAULTS as FAULTS_29 } from '../../docs/plans/ar-18/faults-29.mjs';
import { FAULTS as FAULTS_28 } from '../../docs/plans/ar-18/faults-28.mjs';
import { FAULTS as FAULTS_31 } from '../../docs/plans/ar-18/faults-31.mjs';
import { FAULTS as FAULTS_32 } from '../../docs/plans/ar-18/faults-32.mjs';
import { FAULTS as FAULTS_33 } from '../../docs/plans/ar-18/faults-33.mjs';
import { FAULTS as FAULTS_34 } from '../../docs/plans/ar-18/faults-34.mjs';
import { FAULTS as FAULTS_35 } from '../../docs/plans/ar-18/faults-35.mjs';
import { FAULTS as FAULTS_36 } from '../../docs/plans/ar-18/faults-36.mjs';
import { FAULTS as FAULTS_17 } from '../../docs/plans/ar-18/faults-17.mjs';
import { FAULTS as FAULTS_38 } from '../../docs/plans/ar-18/faults-38.mjs';
import { FAULTS as FAULTS_39 } from '../../docs/plans/ar-18/faults-39.mjs';
import { FAULTS as FAULTS_41 } from '../../docs/plans/ar-18/faults-41.mjs';
import { FAULTS as FAULTS_40 } from '../../docs/plans/ar-18/faults-40.mjs';
import { FAULTS as FAULTS_231 } from '../../docs/plans/ar-23/faults-1.mjs';
import { FAULTS as FAULTS_232 } from '../../docs/plans/ar-23/faults-2.mjs';
import { FAULTS as FAULTS_233 } from '../../docs/plans/ar-23/faults-3.mjs';
import { FAULTS as FAULTS_236 } from '../../docs/plans/ar-23/faults-6.mjs';
import { FAULTS as FAULTS_235 } from '../../docs/plans/ar-23/faults-5.mjs';
import { FAULTS as FAULTS_43 } from '../../docs/plans/ar-18/faults-43.mjs';
import { FAULTS as FAULTS_46 } from '../../docs/plans/ar-18/faults-46.mjs';
import { FAULTS as FAULTS_42 } from '../../docs/plans/ar-18/faults-42.mjs';
import { FAULTS as FAULTS_44 } from '../../docs/plans/ar-18/faults-44.mjs';
import { FAULTS as FAULTS_45 } from '../../docs/plans/ar-18/faults-45.mjs';
import { FAULTS as FAULTS_37 } from '../../docs/plans/ar-18/faults-37.mjs';
import { FAULTS as FAULTS_30 } from '../../docs/plans/ar-18/faults-30.mjs';

/** The table of a newer step: its file is found by its number, so no list here grows. */
const own = (step: string): Fault[] => createRequire(import.meta.url)(`../../docs/plans/ar-18/faults-${step}.mjs`).FAULTS;
type Fault = { file: string; from: string; to: string; name: string };
const LIB = new URL('../lib/', import.meta.url), TYPES: Record<string, string> = { js: 'text/javascript', css: 'text/css' }, [file, n] = (process.env.FAULT ?? '').includes('.') ? process.env.FAULT!.split('.') : ['2', process.env.FAULT], fault = ({ 2: FAULTS, 3: FAULTS_3, 4: FAULTS_4, 5: FAULTS_5, 6: FAULTS_6, 7: FAULTS_7, 8: FAULTS_8, 9: FAULTS_9, 10: FAULTS_10, 11: FAULTS_11, 13: FAULTS_13, 14: FAULTS_14, 15: FAULTS_15, 16: FAULTS_16, 17: FAULTS_17, 18: FAULTS_18, 19: FAULTS_19, 20: FAULTS_20, 21: FAULTS_21, 22: FAULTS_22, 23: FAULTS_23, 24: FAULTS_24, 25: FAULTS_25, 26: FAULTS_26, 27: FAULTS_27, 28: FAULTS_28, 29: FAULTS_29, 31: FAULTS_31, 33: FAULTS_33, 37: FAULTS_37, 34: FAULTS_34, 35: FAULTS_35, 36: FAULTS_36, 38: FAULTS_38, 39: FAULTS_39, 41: FAULTS_41, 40: FAULTS_40, 43: FAULTS_43, 231: FAULTS_231, 232: FAULTS_232, 233: FAULTS_233, 234: FAULTS_234, 236: FAULTS_236, 235: FAULTS_235, 44: FAULTS_44, 45: FAULTS_45, 46: FAULTS_46, 42: FAULTS_42,32: FAULTS_32, 30: FAULTS_30 } as Record<string, Fault[]>)[file]?.[Number(n) - 1] ?? (n ? own(file)[Number(n) - 1] : undefined);
const read = (path: string) => {
  const text = readFileSync(new URL(path, LIB), 'utf8');
  if (fault?.file !== path) return text;
  if (!text.includes(fault.from)) throw new Error(`the fault "${fault.name}" finds nothing to change in ${path}`);
  return text.replace(fault.from, () => fault.to);
};
export const bare = (name: string) => read(`parts/${name}.html`);
const PARTS = ['button', 'field', 'select', 'radio', 'checkbox', 'menu', 'tooltip', 'toolbar', 'form', 'tag', 'combobox', 'multiselect', 'top-bar', 'side-nav', 'breadcrumbs', 'many-tabs', 'pagination', 'sheet', 'dialog', 'side-panel', 'progress', 'waiting', 'work-table', 'act-on-many', 'pick-rows', 'search', 'table-bar', 'help-button', 'split-button', 'right-click', 'field-extras', 'number-field', 'switch-field', 'choice', 'tag-field', 'date-range', 'range-slider', 'edit-in-place', 'upload', 'page-head', 'form-steps', 'tree', 'two-panes', 'history', 'small-question', 'open-rows', 'popover', 'own-columns', 'cells-to-edit', 'huge-table', 'list-to-select', 'move-by-hand', 'count', 'person', 'cut-words', 'message-to-close', 'app-message', 'several-notes', 'grey-forms', 'button-group', 'time-field', 'commands', 'tour','pick-in-levels', 'product-menu', 'error-page', 'used-space', 'table-in-levels', 'filter-rules', 'floating-button', 'two-lists', 'comments', 'large-picture', 'machine-mark', 'old-notes', 'any-colour', 'stars', 'at-name', 'text-editor', 'rich-text', 'foot-bar', 'picture-row', 'chart', 'plan', 'doors', 'compare', 'stage', 'handles', 'undo', 'file-preview', 'page-strip', 'signature', 'month', 'date', 'toast'].filter(f => existsSync(new URL(`${f}.js`, LIB)));

/** window.told: what the app hears; window.no: what it refuses; window.one(selector), window.root. */
export async function open(page: Page, html: string, { shadow = false, css = '', dir = '', app = '', script = true } = {}) {
  const parts = [...PARTS, ...inMarkup(html, 'js')];
  // the letters are the same in each browser and on each machine: `sans-serif` and the letters of a button are not, and then what has room, or is cut, is another thing
  const styles = `<style>:where(button, input, select) { font: 13.333px Arial } ${['lib.css', 'hang.css', 'toolbar.css', 'form.css', 'combobox.css', 'multiselect.css', 'top-bar.css', 'side-nav.css', 'breadcrumbs.css', 'many-tabs.css', 'pagination.css', 'dialog.css', 'side-panel.css', 'waiting.css', 'table.css', 'work-table.css', 'pick-rows.css', 'act-on-many.css', 'table-bar.css', 'record-facts.css', 'split-button.css', 'right-click.css', 'field-extras.css', 'number-field.css', 'tag-field.css', 'date-range.css', 'range-slider.css', 'edit-in-place.css', 'upload.css', 'page-head.css', 'form-steps.css', 'tree.css', 'two-panes.css', 'open-rows.css', 'own-columns.css', 'cells-to-edit.css', 'huge-table.css', 'list-to-select.css', 'move-by-hand.css', 'count.css', 'person.css', 'cut-words.css', 'several-notes.css', 'grey-forms.css', 'button-group.css', 'time-field.css', 'commands.css', 'tour.css','pick-in-levels.css', 'product-menu.css', 'message-to-close.css', 'app-message.css', 'error-page.css', 'used-space.css', 'large-number.css', 'history.css', 'table-in-levels.css', 'filter-rules.css', 'floating-button.css', 'two-lists.css', 'comments.css', 'large-picture.css', 'machine-mark.css', 'old-notes.css', 'any-colour.css', 'stars.css', 'month.css', 'date.css', 'at-name.css', 'text-editor.css', 'foot-bar.css', 'picture-row.css', 'chart.css', 'plan.css', 'doors.css', 'compare.css', 'stage.css', 'handles.css', 'undo.css', 'file-preview.css', ...inMarkup(html, 'css').map(n => `${n}.css`), 'page-strip.css', 'signature.css'].map(read).join('\n')} body { margin: 0; font: 14px/1.2 Arial, sans-serif } [popover] { border: 1px solid; padding: 4px; background: #fff } button { min-width: 60px; min-height: 28px } [data-part="menu"]:popover-open { display: grid; width: 160px } ${css}</style>`;
  const body = `<!doctype html><html lang="en"${dir && ` dir="${dir}"`}><meta charset="utf-8"><title>desk</title>${styles}<div id="host">${shadow ? `<template shadowrootmode="open">${styles}${html}</template>` : html}</div>${script ? `<script type="module">
    import { mount, sync } from './core.js'; ${parts.map((f, i) => `import * as m${i} from './${f}.js';`).join(' ')}
    const host = document.getElementById('host'), root = host.shadowRoot ?? document;
    Object.assign(window, { root, one: s => root.querySelector(s), told: [], no: null, sync, lib: { ${parts.map((f, i) => `'${f}': m${i}`).join(', ')} } });
    root.addEventListener('partchange', e => { const { item, wrong, option, signal, ...rest } = e.detail; told.push({ of: e.target.id || e.target.dataset.part, ...rest, ...wrong && { wrong: wrong.map(w => w.id || w.name) } }); if (window.no?.(e.detail)) e.preventDefault(); });
    ${app}
    window.stop = mount(root); window.ready = true;</script>` : ''}</html>`;
  await page.route('http://desk.test/**', r => {
    const path = new URL(r.request().url()).pathname.slice(1);
    if (path === 'page.html') return r.fulfill({ contentType: 'text/html', body });
    return existsSync(new URL(path, LIB)) ? r.fulfill({ contentType: TYPES[path.split('.').pop()!] ?? 'text/plain', body: read(path) }) : r.fulfill({ status: 404 });
  });
  await page.goto('http://desk.test/page.html');
  if (script) await page.waitForFunction(() => (window as any).ready);
}
export const told = (page: Page) => page.evaluate(() => (window as any).told.splice(0) as any[]);
/** The words, or the id, of what has the focus. */
export const at = (page: Page) => page.evaluate(() => { const e = (window as any).root.activeElement; return e && e !== document.body ? (e.matches('input, select, textarea') ? e.id : e.dataset.el === 'errors' ? 'the list of errors' : e.textContent.trim() || e.id) : ''; });
export const press = async (page: Page, key: string, want: string) => { await page.keyboard.press(key); expect(await at(page), key).toBe(want); };
/** Code that is all done before the browser tells of an opening or a closing with "toggle", which comes later, on a slow machine much later. press: the button of the box, field: the input `id`. What has the focus right after the code, and what has it when "toggle" has come. */
export const early = (page: Page, id: string, code: string) => page.evaluate(`(async () => {
  const key = (e, key) => e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true })), press = one('[data-el="opener"]'), field = one('#${id}'), at = () => { const e = root.activeElement; return e?.value || e?.dataset.el; };
  let told = 0; root.addEventListener('toggle', () => told++, true);
  ${code}
  const now = at(); if (told) throw new Error('toggle came too early');
  for (let i = 0; !told && i < 100; i++) await new Promise(done => setTimeout(done, 20));
  if (!told) throw new Error('toggle did not come');
  await new Promise(done => requestAnimationFrame(() => setTimeout(done)));
  return [now, at()];
})()`);
