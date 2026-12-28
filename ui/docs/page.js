// The frame of the site: copy, the search, the list of needs, and the examples that run in pages of their own (try.js). With no script each of them is a link or a list.
// The parts of the frame (side-nav, top-bar, tabs, disclosure, field, sheet, button) are the library's own.
import { isSeen, mount } from './core.js';

const KEY = Symbol.for('toolkit.lib.roots');
if (!globalThis[KEY]?.has(document)) mount(document); // the board did it already where there is one

// an old address names a place that stands on another page now, or under another name: the page has a link with that id, and the way goes on
const onward = () => { const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (to && 'moved' in to.dataset) location.replace(to.href); };
onward();
addEventListener('hashchange', onward);

const make = (tag, more = {}, ...inside) => { const el = Object.assign(document.createElement(tag), more); el.append(...inside); return el; };

// ---- copy
const heard = make('p', { className: 'hush', role: 'status' });
document.body.append(heard);
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission, or no https */ }
  const box = make('textarea', { value: text, className: 'hush' });
  document.body.append(box);
  box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
}
document.addEventListener('click', async e => {
  const button = e.target.closest('.copy');
  if (!button) return;
  // the button at the part copies its example with a whole page round it; the one under the looks, the example of the form that is on the screen
  const { of } = button.dataset, here = (of ? document.querySelector(`.example iframe[src$="/${of}"]`)?.closest('.example') : button.closest('figure'))?.querySelector('pre code');
  // the example of a form can stand on the page of another part
  const code = here?.textContent ?? await fetch(`${button.dataset.from}.json`).then(r => r.json()).then(part => part.examples.find(e => e.page.endsWith(`/${of}`)).code, () => '');
  // with the empty page round it: what is copied there works when it is pasted into a new file
  const text = of ? [...document.querySelectorAll('.code code')].find(c => c.textContent.includes('<!-- the example -->')).textContent.replace('<!-- the example -->', () => code) : code;
  const done = !!code && await copy(text), word = button.dataset.word ??= button.textContent;
  button.focus();
  button.textContent = heard.textContent = done ? 'Copied' : 'Select it';
  if (!done && here) getSelection().selectAllChildren(here);
  setTimeout(() => { button.textContent = word; heard.textContent = ''; }, 2000);
});
document.addEventListener('click', e => {
  const more = e.target.closest('.more');
  if (more) { const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', open); more.dataset.word ??= more.textContent; more.textContent = open ? 'Show less' : more.dataset.word; }
});

// ---- the live part: all looks at once, and one form of the part at a time on a phone
const allLooks = document.getElementById('all-looks'), themes = document.getElementById('themes');
allLooks?.addEventListener('click', () => { const open = allLooks.getAttribute('aria-expanded') !== 'true'; allLooks.setAttribute('aria-expanded', open); allLooks.dataset.word ??= allLooks.textContent; allLooks.textContent = open ? 'One row' : allLooks.dataset.word; });
if (themes) { const edges = () => { themes.toggleAttribute('data-before', themes.scrollLeft > 2); themes.toggleAttribute('data-after', themes.scrollLeft + themes.clientWidth < themes.scrollWidth - 2); }; themes.addEventListener('scroll', edges, { passive: true }); new ResizeObserver(edges).observe(themes); }
const forms = document.querySelector('.forms'), tiles = document.getElementById('played');
if (forms) {
  const names = [...forms.children].map(item => item.value), first = document.querySelector('.copy.form');
  // the button copies what is on the screen
  const follow = () => { const on = forms.querySelector('[aria-checked="true"]'); if (!first) return; first.hidden = !on?.dataset.of; if (on?.dataset.of) Object.assign(first.dataset, { of: on.dataset.of, from: on.dataset.from }); };
  new MutationObserver(follow).observe(forms, { subtree: true, attributeFilter: ['aria-checked'] });
  follow();
  forms.addEventListener('partchange', e => tiles.scrollTo({ left: names.indexOf(e.detail.value) * (tiles.clientWidth + 12), behavior: 'instant' }));
  // the focus can go to another form with a key: then its name is on
  tiles.addEventListener('scroll', () => { const at = Math.round(tiles.scrollLeft / (tiles.clientWidth + 12)); [...forms.children].forEach((item, i) => { if (item.getAttribute('aria-checked') !== String(i === at)) item.setAttribute('aria-checked', i === at); }); }, { passive: true });
}

// ---- the search. Its script comes when a person goes to the field the first time (find.js); the page "Choose a component" has it already
const find = document.getElementById('find'), query = document.getElementById('query');
let came = 'ready' in find.dataset;
const bring = () => {
  if (came || 'ready' in find.dataset) return;
  came = true;
  document.head.append(make('script', { src: `${find.dataset.from}js/find.js`, onerror() { this.remove(); came = false; find.dataset.open = ''; document.getElementById('found-now').textContent = 'The search did not load. Type again.'; } }));
};
query.addEventListener('focus', bring);
query.addEventListener('input', bring);
// with no script it goes to the list of needs. Enter and the arrow can come before the script: find.js does then what the last one asked
find.addEventListener('submit', e => { e.preventDefault(); if (!('ready' in find.dataset)) find.dataset.waits = 'go'; });
query.addEventListener('keydown', e => { if (e.key === 'ArrowDown' && !('ready' in find.dataset)) { e.preventDefault(); find.dataset.waits = 'open'; } });
document.addEventListener('click', e => { if (e.target.closest('a[data-opens="find"]')) { e.preventDefault(); query.focus(); query.select(); } });
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.composedPath()[0].closest?.('input, textarea, select, [contenteditable], [role="textbox"], dialog[open]')) return;
  e.preventDefault();
  query.focus();
  query.select();
});
if (document.activeElement === query) bring();

// ---- the menu: what a person opens and closes stays so on the next page (the line after the menu in build.py puts it back)
const menu = document.querySelector('.side'), own = menu?.querySelector('[aria-current="page"]'), marks = [...document.querySelectorAll('.side a[href^="#"]')];
const keep = (id, open) => { try { sessionStorage.setItem('library menu', JSON.stringify({ ...JSON.parse(sessionStorage.getItem('library menu')), [id]: open })); } catch { /* private: it stays for this page */ } };
menu?.addEventListener('partchange', e => { if (e.target.dataset.el === 'body') keep(e.target.id, e.detail.open); });
menu?.addEventListener('click', e => {
  const link = e.target.closest('a[data-el="link"]');
  if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  // the name of another page opens it there
  if (link !== own) return keep(`places-${link.pathname.split('/').at(-1).replace('.html', '')}`, true);
  if (!own.hasAttribute('aria-controls')) return;
  // the name of this page opens and closes what is on it, and goes nowhere. A menu over the page stays (side-nav.js would close it)
  e.preventDefault();
  e.stopPropagation();
  const open = own.getAttribute('aria-expanded') !== 'true';
  own.setAttribute('aria-expanded', open);
  keep(own.getAttribute('aria-controls'), open);
});
own?.addEventListener('keydown', e => { if (e.key === ' ' && own.hasAttribute('aria-controls')) { e.preventDefault(); if (!e.repeat) own.click(); } });
// the page of a long list comes into view in the menu, and nothing else moves
if (own && !menu.hasAttribute('popover')) {
  // where its group is closed, the name of that
  const now = [...menu.querySelectorAll('[data-el="head"][aria-current]'), own].findLast(isSeen);
  if (now) menu.scrollTop += now.getBoundingClientRect().top - menu.getBoundingClientRect().top - menu.clientHeight / 3;
  // no row lies half under the name of its group, which stays at the head: 4 px of the 32 at most, for then each piece of a row that is left has the 24 px of WCAG 2.5.8
  const name = menu.querySelector('h2'), foot = menu.getBoundingClientRect().top + name.offsetHeight + parseFloat(getComputedStyle(name).top), half = [...menu.querySelectorAll('a')].filter(isSeen).map(a => a.getBoundingClientRect()).find(r => r.top <= foot && r.bottom > foot);
  if (half && menu.scrollTop) menu.scrollTop += half.top - foot + 4;
}
if (marks.length) {
  const at = [...new Set(marks.map(a => a.hash.slice(1)))].map(id => document.getElementById(id));
  let wait = 0;
  const look = () => { wait = 0; const now = at.findLast(h => h.getBoundingClientRect().top < innerHeight / 3); for (const a of marks) a.toggleAttribute('data-now', !!now && a.hash === `#${now.id}`); };
  addEventListener('scroll', () => { wait ||= requestAnimationFrame(look); }, { passive: true });
  look();
}

// the files of the library are to be kept, and not to be read
for (const a of document.querySelectorAll('.files a')) a.download = '';

// ---- the examples
const frames = [...document.querySelectorAll('.live iframe')];
const left = (frame, to) => { frame.closest('figure').querySelector('.left').textContent = to; };
addEventListener('message', e => {
  const frame = frames.find(f => f.contentWindow === e.source), { high, to } = e.data?.example ?? {};
  if (!frame) return;
  if (high) frame.height = Math.max(high, 48);
  if (to) left(frame, `It left the page for ${to}`);
});
// a browser that cannot hold an example in its page: it is put back
for (const frame of frames) {
  const src = frame.getAttribute('src');
  let loads = 0;
  frame.addEventListener('load', () => { if ((loads += 1) % 2 === 0) { left(frame, 'It left the page'); frame.src = src; } });
}
