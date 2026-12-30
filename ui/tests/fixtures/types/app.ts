// An app as a person writes it, in strict mode and with no allowJs. lib/ is the library, as take.py puts it there.
import './lib/tabs.js';
import './lib/edit-list.js';
import './lib/theme.js';
import './lib/instruments/work-steps.js';
import { make as makeDialog, show as showDialog, type DialogWords } from './lib/dialog.js';
import { make as makeField } from './lib/combobox.js';
import { make as makePath } from './lib/breadcrumbs.js';
import { show as showRow } from './lib/chart.js';
import { putRows, showRows } from './lib/huge-table.js';
import { pick, picksOf } from './lib/pick-rows.js';
import { note } from './lib/several-notes.js';
import { WORDS, fill, select } from './lib/instruments/sphere.js';
import { wear } from './lib/instruments/handpan.js';
import { look } from './lib/look/handpan.js';
import { mount, sync, type PartChange, type PartElement } from './lib/core.js';

const stop: () => void = mount(document);

const tabs = document.querySelector('[data-part="tabs"]')!;
tabs.addEventListener('partchange', e => {
  const value: string = e.detail.value;
  if (value === 'week') e.preventDefault();
  e.detail.item.focus();
});
tabs.addEventListener('click', e => console.log(e.clientX));
sync(tabs);
document.body.append(tabs);
const plain: HTMLElement = tabs, kept: PartElement<'tabs'> = tabs;

// shapes that differ, and a promise that the listener gives
document.querySelector('main [data-part="edit-list"]')?.addEventListener('partchange', ({ detail }) => {
  if (detail.what === 'move') console.log(detail.from + detail.to, detail.item.id);
  if (detail.what === 'rename') detail.until = fetch('/save', { method: 'POST', body: detail.text });
});
// the events of a part in it come through too
const list = document.querySelector('[data-part="huge-table"]')!;
list.addEventListener('partchange', ({ detail }) => {
  if (detail.rows) putRows(list, detail, at => Object.assign(document.createElement('tr'), { id: `row-${at}` }));
  if (detail.order) showRows(list, 40, { top: true });
});
pick(list, picksOf(list).values.slice(1));

document.querySelector('[data-part="work-steps"]')?.addEventListener('partchange', e => { if (e.detail.open === false) e.detail.until = Promise.resolve(); });

// one listener for all parts says which one it means
const hear = (e: Event) => { const { value } = (e as PartChange<'tabs'>).detail; console.log(value.trim()); };
document.addEventListener('partchange', hear);
document.addEventListener('partchange', e => { if (typeof e.detail.value === 'string') console.log(e.detail.value); });

const dialog = document.querySelector('[data-part="dialog"]')!;
showDialog(dialog, document.querySelector('button'));
dialog.addEventListener('close', () => console.log(dialog.returnValue));
showRow(document.querySelector('[data-part="chart"]')!, 'June');
note(plain, 'Moved to the archive.', { value: 'm1' })?.focus();
document.querySelector('[data-part="theme"]')?.addEventListener('partchange', e => localStorage.setItem('theme', e.detail.value === 'dark' ? 'dark' : 'light'));

const ball = document.querySelector('[data-part="sphere"]')!;
fill(ball, { points: [{ id: 1, name: 'Bread', group: 'food', named: true }], links: [[1, 2, 3, 'made of']], groups: [{ id: 'food', name: 'Food' }], words: { groups: WORDS.groups } });
select(ball, null);
wear(document.querySelector('[data-part="handpan"]')!, look);

// the component writes its own markup, from words
const words: DialogWords = { title: 'Delete Mill Bakery?', text: 'Its 41 invoices go away too.', close: 'Keep it', act: 'Delete it', question: true, danger: true, wide: 'small' };
const made = makeDialog(words);
document.body.append(made, makeField({ label: 'Town', name: 'town', options: ['Braga', { words: 'Porto', value: 7 }], none: 'No town has these letters', value: 7 }));
document.body.prepend(makePath({ name: 'Breadcrumb', steps: [{ words: 'Tern', href: '/' }], here: '1042', between: { one: '{count} step', other: '{count} steps' } }));
showDialog(made);
made.close(made.returnValue);

// what the browser knows by itself stays as it was
const button: HTMLButtonElement | null = document.querySelector('[data-part="tabs"] button'), own = document.querySelector<HTMLDivElement>('[data-part="tabs"]');
document.querySelector('main:has([data-part="card"])')?.classList.add('x');
document.querySelector('button')?.closest('form')?.requestSubmit();
export { button, kept, own, stop };
