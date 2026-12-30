// Each line with "wrong:" has a fault that tsc must mark, and no other line has one.
import { mount, type PartChange } from './lib/core.js';
import { show } from './lib/chart.js';
import './lib/edit-list.js';
import { putt } from './lib/handles.js'; // wrong: the name of a function
import './lib/tabs.js';
import './lib/tabz.js'; // wrong: the name of a file
import './lib/theme.js';
import { make } from './lib/dialog.js';
import { fill } from './lib/instruments/thread.js';

const tabs = document.querySelector('[data-part="tabs"]')!, list = document.querySelector('[data-part="edit-list"]')!, theme = document.querySelector('[data-part="theme"]')!;
document.querySelector('[data-part="tabz"]')!.addEventListener('partchange', () => {}); // wrong: the name of a part
document.querySelector('button')!.closest('[data-part="tabz"]')!.id; // wrong: the name of a part
document.querySelector('[data-part="tabs"], [data-part="dialog"]')!.showModal(); // wrong: it can be the tabs
document.querySelector('section:has([data-part="dialog"])')!.showModal(); // wrong: a section
document.querySelector('p:not([data-part="dialog"])')!.showModal(); // wrong: a p that is no dialog
let one: PartChange<'tabz'>; // wrong: the name of a part
tabs.addEventListener('partchnage', () => {}); // wrong: the name of an event
tabs.addEventListener('partchange', e => console.log(e.detail.valeu)); // wrong: the name of a value
document.addEventListener('partchange', e => console.log(e.detail.valeu)); // wrong: the name of a value
tabs.addEventListener('partchange', e => { e.detail.until = fetch('/'); }); // wrong: tabs waits for no promise
list.addEventListener('partchange', e => console.log(e.detail.what === 'renamed')); // wrong: a word that never comes
list.addEventListener('partchange', e => { if (e.detail.what === 'add') e.detail.item.id; }); // wrong: an added row is not there yet
theme.addEventListener('partchange', e => console.log(e.detail.value === 'drak')); // wrong: a word that never comes
mount('main'); // wrong: no root
show(tabs); // wrong: which row
fill(tabs, { items: [{ id: 1, date: '2019', nam: 'Tide', group: 'sea' }] }); // wrong: the name of a value
fill(tabs, { items: [], order: 'forward' }); // wrong: no such order
make({ title: 'Delete it?', text: 'It goes away.' }); // wrong: no way out
make({ title: 'Delete it?', close: 'Keep it', titel: 'x' }); // wrong: the name of a word
make({ title: 'Delete it?', close: 'Keep it', wide: 'wide' }); // wrong: no such width
export { one, putt };
