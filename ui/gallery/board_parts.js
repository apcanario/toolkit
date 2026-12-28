// The page of one look: the grid is dressed already, so the library alone makes its parts live. No swap.
import './button.js';
import './choice.js';
import './switch.js';
import './slider.js';
import './tabs.js';
import './sheet.js';
import './disclosure.js';
import './pager.js';
import './field.js';
import './toast.js';
import './select.js';
import './checkbox.js';
import './search.js';
import './table.js';
import { mount } from './core.js';

const grid = document.getElementById('grid').shadowRoot;
// there is no next look here
for (const next of grid.querySelectorAll('[data-el="next"]')) next.hidden = true;
for (const sheet of grid.querySelectorAll('dialog')) new MutationObserver(() => document.documentElement.toggleAttribute('data-sheet-open', sheet.matches('dialog:modal'))).observe(sheet, { attributeFilter: ['open'] });
mount(grid);
const form = document.getElementById('form')?.shadowRoot;
if (form) mount(form);
// a look that draws with a script: the throw of the markup stays, so each visit is the same page
Object.values(globalThis.switchboardFronts ?? {})[0]?.start(grid);
// the page stands: from here on the look moves (BEGIN in board_build.py). The size is asked for first: with it the browser has worked out the styles that the scripts changed
function begun() { requestAnimationFrame(() => requestAnimationFrame(() => { for (const id of ['grid', 'form']) { const root = document.getElementById(id)?.shadowRoot; if (root?.host.getBoundingClientRect()) root.querySelector('[data-begin]')?.remove(); } })); }
if (document.readyState === 'complete') begun(); else addEventListener('load', begun, { once: true });
