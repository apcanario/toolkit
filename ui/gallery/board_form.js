// The group "Form": the plain fields and buttons of the library, dressed as the grid is (board.js). Out of view a change of look costs nothing here: the group is dressed when it comes near.
import { after, cellsOf, draws, hosts, now, settled, wear } from './board.js';
import { mount } from './core.js';

const PAUSE = 300; // ms: how long what is out of view waits, as in board_instruments.js
const host = document.getElementById('form'), root = host?.shadowRoot;
/** The cell of a tile of this group, for a copy; and its tile. */
export const formOf = name => root?.querySelector(`[data-cell="${name}"]`);
export const formTile = name => root?.querySelector(`[data-item="${name}"]`);

if (root) {
  const cells = cellsOf(root);
  let on = root.querySelector('[data-look]').dataset.look, near = false, seen = false, rest;
  const section = document.getElementById('forms');
  const put = () => {
    host.dataset.mode = now.mode;
    if (on === now.theme) return;
    const theme = on = now.theme;
    host.dataset.seed = now.seed;
    wear(root, cells, theme, true);
    requestAnimationFrame(() => setTimeout(() => { if (on === theme) settled(root, theme, true); }));
  };
  const show = () => {
    section.hidden = !draws(now.theme, cells[0].part);
    clearTimeout(rest);
    if (section.hidden) return;
    if (seen) put();
    // near, or behind the view of one part: not in the frame of the change, which would pay for it, but when no other change comes
    else if (near || now.part) rest = setTimeout(put, PAUSE);
  };
  hosts.push(() => [host]);
  after.push(show);
  new IntersectionObserver(list => { near = list.at(-1).isIntersecting; show(); }, { rootMargin: '60% 0px' }).observe(host);
  new IntersectionObserver(list => { seen = list.at(-1).isIntersecting; if (seen) show(); }).observe(host);
  mount(root);
}
