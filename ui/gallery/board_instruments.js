// The instruments, a group of their own after the standard parts. Each is one live part that the looks dress, as in the grid (board.js), and its look draws the hits (wear()).
// A change of look costs nothing here while the group is out of sight: it is dressed when it comes near. The sound is off until a person turns it on.
import * as handpan from './instruments/handpan.js';
import { mount } from './core.js';
import { after, cellsOf, dress, instruments, now, worn } from './board.js';
import { sound, struck, wake } from './board_sound.js';

const section = document.getElementById('instruments'), host = document.getElementById('played'), KINDS = { handpan };
const names = Object.keys(instruments.bare).filter(name => KINDS[name]), root = host?.attachShadow({ mode: 'open' });
/** What the look draws on an instrument. It is asked again after a change of the mode: a canvas has the old colours. */
export const draw = (cell, look) => { const part = cell.querySelector('[data-part]'), own = globalThis.switchboardLooks?.[look]?.[part.dataset.part]; if (own) KINDS[part.dataset.part].wear(part, own); };
/** The hits of a root make the sound of the page. */
export const listen = at => at.addEventListener('partchange', e => { if (e.detail.strength) struck(e.detail); });
/** The cell of an instrument, for a copy. */
export const cellOf = name => root?.querySelector(`[data-cell="${name}"]`);
export const isPlayed = name => names.includes(name);

if (root && names.length) {
  for (const name of names) {
    const item = document.createElement('div'), cell = document.createElement('div'), slot = document.createElement('slot');
    item.style.cssText = 'display:grid;grid-template:minmax(0,1fr) 24px/minmax(0,1fr);gap:6px;min-width:0;contain:strict';
    cell.dataset.cell = slot.name = name;
    cell.innerHTML = instruments.bare[name];
    item.append(cell, slot);
    root.append(item);
  }
  const cells = cellsOf(root);
  let near = false, stale = true, on = null, struckAt = -Infinity;
  const show = () => {
    if (!near) { stale = true; return; }
    stale = false;
    const other = on !== now.theme, drawn = cells.filter(one => worn(now.theme, one.part));
    host.dataset.mode = now.mode;
    if (other) {
      // the hits of the look before end here. The question alone makes the browser work out all styles, in the middle of a change: it is asked only when somebody played
      if (performance.now() - struckAt < 5000) for (const a of root.getAnimations()) a.cancel();
      root.adoptedStyleSheets = [...new Set(drawn.flatMap(one => worn(now.theme, one.part)))];
      for (const one of drawn) dress(one, now.theme);
      on = drawn.length ? now.theme : null;
    }
    for (const one of cells) one.cell.parentElement.style.display = drawn.includes(one) ? 'grid' : 'none';
    section.hidden = !drawn.length;
    for (const one of drawn) draw(one.cell, now.theme);
  };
  after.push(show);
  // one screen before it is seen
  new IntersectionObserver(list => { near = list.at(-1).isIntersecting || section.hidden; if (near && stale) show(); }, { rootMargin: '60% 0px' }).observe(section);
  // a canvas that had no colours while it was out of view is drawn when it comes in
  new IntersectionObserver(list => { if (list.at(-1).isIntersecting && !stale) for (const one of cells) if (worn(now.theme, one.part)) draw(one.cell, now.theme); }).observe(host);
  mount(root);
  listen(root);
  root.addEventListener('partchange', () => { struckAt = performance.now(); });
  const button = document.getElementById('sound');
  button.addEventListener('click', () => button.setAttribute('aria-pressed', sound(!sound())));
  for (const type of ['pointerup', 'keydown']) addEventListener(type, wake, true);
}
