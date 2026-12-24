// The group "Form": the plain fields and buttons of the library, dressed as the grid is (board.js). Out of view a change of look costs nothing here: the group is dressed when it comes near.
import { after, cellsOf, now, settled, wear } from './board.js';
import { mount } from './core.js';

const host = document.getElementById('form'), root = host?.shadowRoot;
/** The cell of a tile of this group, for a copy; and its tile. */
export const formOf = name => root?.querySelector(`[data-cell="${name}"]`);
export const formTile = name => root?.querySelector(`[data-item="${name}"]`);

if (root) {
  const cells = cellsOf(root);
  let on = root.querySelector('[data-look]').dataset.look, near = false;
  const show = () => {
    if (!near) return;
    host.dataset.mode = now.mode;
    if (on === now.theme) return;
    const theme = on = now.theme;
    wear(root, cells, theme);
    requestAnimationFrame(() => setTimeout(() => { if (on === theme) settled(root, theme); }));
  };
  after.push(show);
  new IntersectionObserver(list => { near = list.at(-1).isIntersecting; show(); }, { rootMargin: '60% 0px' }).observe(host);
  mount(root);
}
