// The example app: a list of invoices that one searches, ticks, opens, deletes and adds to. It knows no theme, and no name of one stands here.
import './lib/top-bar.js';
import './lib/side-nav.js';
import './lib/breadcrumbs.js';
import './lib/page-head.js';
import './lib/tag.js';
import './lib/count.js';
import './lib/person.js';
import './lib/table-bar.js';
import './lib/pagination.js';
import './lib/history.js';
import './lib/small-question.js';
import './lib/dialog.js';
import './lib/form.js';
import './lib/field.js';
import './lib/switch-field.js';
import { mount, sync } from './lib/core.js';
import { pick, picksOf } from './lib/pick-rows.js';
import { hide, show } from './lib/side-panel.js';
import { note } from './lib/several-notes.js';

const PAGE = 8, find = (sel, from = document) => from.querySelector(sel), all = (sel, from = document) => [...from.querySelectorAll(sel)];
const list = find('[data-part="pick-rows"]'), body = find('tbody', list), pages = find('[data-part="pagination"]'), panel = find('#invoice'), news = find('#news'), bar = find('[data-part="table-bar"]'), search = find('[type="search"]', bar);
const on = new Set(), gone = new Set();
const numberOf = row => find('[data-tick] input', row).value, rowOf = number => all('tr', body).find(row => numberOf(row) === number);
const text = (row, i) => row.children[i].textContent.trim();

/** Which rows are in the list, and which of them are on this page. */
function draw() {
  const words = search.value.trim().toLowerCase(), live = all('tr', body).filter(row => !gone.has(numberOf(row)));
  const fit = live.filter(row => (!on.has('late') || row.dataset.state === 'late') && (!on.has('december') || text(row, 5).endsWith('Dec')) && (!words || `${text(row, 1)} ${text(row, 2)}`.toLowerCase().includes(words)));
  const count = Math.max(1, Math.ceil(fit.length / PAGE)), at = Math.min(+pages.dataset.at, count), first = (at - 1) * PAGE;
  for (const row of all('tr', body)) row.hidden = !fit.slice(first, first + PAGE).includes(row);
  pages.dataset.at = at; pages.dataset.count = count; sync(pages);
  find('[data-el="output"]', pages).textContent = fit.length ? `${first + 1} to ${Math.min(first + PAGE, fit.length)} of ${fit.length}` : 'None';
  find('[data-part="nothing-here"]', list).hidden = !!fit.length; find('[data-part="table"]', list).hidden = !fit.length;
  find('[data-el="lower"] > [data-el="count"]', bar).textContent = `${fit.length} of ${live.length} invoices`;
  const badge = find('#list-title [data-part="count"]'); badge.dataset.count = live.length; sync(badge);
  for (const tag of all('[data-part="tag"]', bar)) tag.hidden = !on.has(tag.dataset.value);
  for (const tool of all('[aria-pressed]', bar)) tool.setAttribute('aria-pressed', on.has(tool.value));
  for (const item of all('[aria-checked]', bar)) item.setAttribute('aria-checked', on.has(item.value));
  find('[data-el="all-off"]', bar).hidden = on.size < 2;
  sync(bar); sync(list);
}
const again = () => { pages.dataset.at = 1; draw(); };

/** The panel says what the row says. */
function open(row, from) {
  const number = numberOf(row), name = text(row, 1), values = all('[data-part="record-facts"] [data-el="value"]', panel);
  find('[data-el="heading"]', panel).textContent = `Invoice ${number}`;
  find('[data-el="name"]', panel).textContent = name; find('[data-el="letters"]', panel).textContent = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  [5, 6, 4, 3].forEach((column, i) => { values[i].textContent = text(row, column); });
  Object.assign(find('[popovertarget="sure"]', panel), { value: number }).dataset.name = `invoice ${number}`;
  show(panel, from);
}
const say = (words, value) => note(news, words, value ? { value } : { action: false });

// a filter: by its tool, by the same line in the menu, or away by its tag
bar.addEventListener('click', e => { const tool = e.target.closest('[data-el="tool"], [data-el="item"]'); if (!tool) return; if (tool.value === 'export') return void say('The list is on its way to your files'); on.has(tool.value) ? on.delete(tool.value) : on.add(tool.value); again(); });
bar.addEventListener('partchange', e => {
  if (e.target.dataset.part === 'tag') { e.preventDefault(); on.delete(e.target.dataset.value); again(); if (!on.size) search.focus(); }
  else if (e.detail.clear) { e.preventDefault(); on.clear(); again(); search.focus(); }
  else if (e.target.dataset.part === 'search') setTimeout(again);
});
search.addEventListener('input', again);
search.form.addEventListener('submit', e => e.preventDefault());

pages.addEventListener('partchange', e => { if (e.detail.at) { e.preventDefault(); pages.dataset.at = e.detail.at; draw(); } });

// what one does with the rows that are ticked, and with one row
list.addEventListener('partchange', e => {
  const { act, values } = e.detail;
  if (e.target !== list || !act) return;
  if (act === 'paid') for (const row of all('tr', body).filter(r => values.includes(numberOf(r)))) { const state = find('[data-part="state"]', row); state.dataset.kind = 'success'; state.textContent = 'Paid'; row.dataset.state = 'paid'; }
  say(act === 'paid' ? `${values.length} marked as paid` : `${values.length} reminded`); pick(list); draw();
});
let row = null;
list.addEventListener('click', e => { const act = e.target.closest('[data-act] button'); if (act) row = act.closest('tr'); });
find('#row-actions').addEventListener('click', e => { const item = e.target.closest('[data-el="item"]'); if (!item || !row) return; if (item.value === 'open') open(row, find('[data-act] button', row)); else say(`A reminder goes to ${text(row, 1)}`); });
find('[data-el="act"][value="remind"]', panel).addEventListener('click', () => say(`A reminder goes to ${find('[data-el="name"]', panel).textContent}`));

find('#sure').addEventListener('partchange', e => { if (e.detail.yes) { gone.add(e.detail.value); pick(list, picksOf(list).values.filter(one => one !== e.detail.value)); hide(panel); draw(); say(`Invoice ${e.detail.value} is deleted`, e.detail.value); } });
news.addEventListener('partchange', e => { if (e.detail.why === 'action' && gone.delete(e.detail.value)) draw(); });

find('#invoice-form').addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target, got = new FormData(form), number = String(1 + Math.max(...all('tr', body).map(r => +numberOf(r)))), one = rowOf(String(number - 1)).cloneNode(true), price = +got.get('price');
  const tick = find('[data-tick] input', one), act = find('[data-act] button', one), state = find('[data-part="state"]', one);
  tick.value = act.value = number; tick.checked = false; tick.setAttribute('aria-label', `Tick invoice ${number}`); act.setAttribute('aria-label', `Actions for invoice ${number}`);
  one.children[1].textContent = got.get('customer'); one.children[2].textContent = number; one.children[3].textContent = got.get('what') || '–'; one.children[5].textContent = '29 Dec'; one.children[5].dataset.value = '20261229';
  one.children[6].textContent = price.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); one.children[6].dataset.value = price;
  if (got.get('send')) state.dataset.kind = 'info'; else delete state.dataset.kind; state.textContent = got.get('send') ? 'New' : 'Draft'; one.dataset.state = got.get('send') ? 'new' : 'draft';
  body.prepend(one); find('#new-invoice').close(); form.reset(); on.clear(); search.value = ''; again(); say(`Invoice ${number} is saved`);
});

mount(document);
draw();
