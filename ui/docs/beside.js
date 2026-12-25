// What the parts beside the board need of their app, on the page that shows one live (build.py, SHEETS). It is in js/reader.js and js/extra.js.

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
  // the app of `continue` has a last page, or has none
  if (way) { const [last, start] = ['link', 'start'].map(name => way.querySelector(`[data-el="${name}"]`)), other = link === last ? start : last; last.hidden = other === start; start.hidden = !last.hidden; other.focus({ preventScroll: true }); }
  // the last place can come to the head of its pane too
  if (pane) { pane.lastElementChild.style.marginBottom = `${pane.clientHeight}px`; pane.scrollTop += place.getBoundingClientRect().top - pane.getBoundingClientRect().top; }
});
// the light of the tile is that of the switch beside it
root.addEventListener('partchange', e => { if (e.target.dataset.part === 'theme') { e.preventDefault(); document.getElementById('mode').click(); } });
