// What the parts beside the board need of their app, on the page that shows one live (build.py, SHEETS). It is in js/reader.js alone.
import { resume } from './continue.js';

const root = document.getElementById('grid').shadowRoot;
// a reader brings its step to the head of the page: here the page is a tile, and the one round it stays
let top = 0;
root.addEventListener('click', () => { top = scrollY; }, true);
// the parts hear a tap first; then a link goes nowhere, for its place is in the tile and not in the page
root.addEventListener('click', e => {
  if (scrollY !== top) scrollTo({ top, behavior: 'instant' });
  const link = e.target.closest?.('a[href]');
  if (!link) return;
  e.preventDefault();
  const way = link.closest('[data-part="continue"]'), place = root.getElementById(link.hash.slice(1)), pane = place?.closest('[data-el="pane"]');
  if (way) resume(way, link.dataset.el === 'start' ? { href: '#walls', words: '7 The walls' } : null);
  if (pane) pane.scrollTop += place.getBoundingClientRect().top - pane.getBoundingClientRect().top;
});
// the light of the tile is that of the switch beside it
root.addEventListener('partchange', e => { if (e.target.dataset.part === 'theme') { e.preventDefault(); document.getElementById('mode').click(); } });
