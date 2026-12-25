// The group "Form": the plain fields and buttons of the library, dressed as the grid is (board.js). Out of view a change of look costs nothing here: the group is dressed when it comes near.
import { after, atOnce, cellsOf, draws, hosts, now, settled, wear } from './board.js';
import { mount } from './core.js';

const TAPES = ['Rain on a tin roof', 'Rain in the woods', 'Harbour at night', 'Bees in June', 'A kettle', 'The last tram', 'Choir, first take', 'Choir, second take', 'Snow under boots', 'A gate in the wind', 'River below the mill', 'Market in the morning', 'Swifts', 'An old clock'];
const PAUSE = 300; // ms: how long what is out of view waits, as in board_instruments.js
const host = document.getElementById('form'), root = host?.shadowRoot;
/** The cell of a tile of this group, for a copy; and its tile. */
export const formOf = name => root?.querySelector(`[data-cell="${name}"]`);
export const formTile = name => root?.querySelector(`[data-item="${name}"]`);

if (root) {
  const cells = cellsOf(root);
  let on = root.querySelector('[data-look]').dataset.look, near = false, seen = false, rest;
  const section = document.getElementById('forms');
  // unseen: a person sees the group for the first time in this mode, so it is there, and does not fade from the other one
  const put = unseen => {
    if (unseen && host.dataset.mode !== now.mode) atOnce(root);
    host.dataset.mode = now.mode;
    if (on === now.theme) return;
    const theme = on = now.theme;
    host.dataset.seed = now.seed;
    wear(root, cells, theme, true);
    requestAnimationFrame(() => setTimeout(() => { if (on === theme) settled(root, theme, true); }));
  };
  const show = came => {
    section.hidden = !draws(now.theme, cells[0].part);
    clearTimeout(rest);
    if (section.hidden) return;
    if (seen) put(came === 'came');
    // near, or behind the view of one part: not in the frame of the change, which would pay for it, but when no other change comes
    else if (near || now.part) rest = setTimeout(put, PAUSE, true);
  };
  hosts.push(() => [host]);
  after.push(show);
  new IntersectionObserver(list => { near = list.at(-1).isIntersecting; show(); }, { rootMargin: '60% 0px' }).observe(host);
  new IntersectionObserver(list => { seen = list.at(-1).isIntersecting; if (seen) show('came'); }).observe(host);
  mount(root);
}
// the tiles of a form can stand in the one root of all parts too (groups() of board_build.py)
for (const at of [root, document.getElementById('grid').shadowRoot]) {
  // the search finds something: the words of a person are looked for in these, and the line says how many there are
  const search = at?.querySelector('[data-part="search"]');
  search?.addEventListener('input', e => {
    const words = e.target.value.trim().toLowerCase(), many = TAPES.filter(tape => tape.toLowerCase().includes(words)).length;
    search.querySelector('[data-el="found"]').textContent = words ? `${many} of ${TAPES.length} recordings` : `${TAPES.length} recordings`;
  });
}
