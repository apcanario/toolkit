// Tiles: buttons, each opens its panel in one place of the page that all of them share. One is open at a time, or none.
// The row of tiles stays whole: the panel comes after all of them, and not under its own button as in an accordion.
import { all, define, isControlled, isOff, named, partOf, redrawn, send, set, sync } from './core.js';

const PART = '[data-part="tiles"]', TILE = '[data-el="tile"]';
const isOpen = tile => tile.getAttribute('aria-expanded') === 'true';
const valueOf = tile => tile.getAttribute('value') || tile.getAttribute('aria-controls');
const panelOf = (tile, root) => root.getElementById(tile?.getAttribute('aria-controls'));
// a panel can hold tiles of its own: those are another part
const own = (el, selector) => all(el, selector).filter(x => x.closest(PART) === el);
// what lies over the page and takes Escape first
const OVER = 'dialog:modal, [data-part="drawer"][data-open]';
// a popover that the browser closes with Escape
const MENU = globalThis.CSS?.supports?.('selector(:popover-open)') ? '[popover]:not([popover="manual"]):popover-open' : null;

// A front end can fold the place shut. The last panel stays in it until that has ended, else an empty box folds. `inert`: nobody can use it any more.
// Only a motion that runs and comes to an end is a fold: not one that is over and keeps its last picture, one that stands, or one that never ends
function shut(panel, place) {
  const folds = panel.hidden || !place ? [] : place.getAnimations().filter(a => a.playState === 'running' && a.effect?.getComputedTiming().endTime < Infinity);
  panel.inert = folds.length > 0;
  if (!folds.length) { if (!panel.hidden) panel.hidden = true; return; }
  Promise.allSettled(folds.map(fold => fold.finished)).then(() => panel.inert && !place.hasAttribute('data-open') && shut(panel, place));
}

// by: 'tile', 'close' or 'key'. A panel that closes gives the focus to its tile; one that makes place for another and held the focus gives it to the other tile
function turn(el, tile, root, by) {
  const value = valueOf(tile), open = !isOpen(tile), id = el.id, at = root.activeElement, held = own(el, TILE).some(t => t !== tile && isOpen(t) && panelOf(t, root)?.contains(at));
  const go = send(el, { value, open, item: tile, by });
  if (redrawn(el, tile, id, root, !open || held || tile === at, now => own(now, TILE).find(t => valueOf(t) === value))) return;
  if (go) {
    for (const other of own(el, TILE)) set(other, 'aria-expanded', open && other === tile);
    sync(el);
  }
  // a tile that is disabled takes no focus: then the first one that can
  if (open ? go && held : go || isControlled(el)) (tile.disabled ? own(el, TILE).find(t => !t.disabled) : tile)?.focus();
}

define('tiles', {
  sync(el, root) {
    // an app that writes a second open tile means the one whose panel is not there yet
    const tiles = own(el, TILE), opens = tiles.filter(isOpen), open = opens.find(t => panelOf(t, root)?.hidden) ?? opens[0], shown = panelOf(open, root), place = named(el, 'place');
    place?.toggleAttribute('data-open', !!open);
    for (const tile of tiles) set(tile, 'aria-expanded', tile === open);
    // also a panel whose tile is gone
    for (const panel of new Set([...tiles.map(t => panelOf(t, root)), ...own(el, '[data-el="panel"]')])) {
      if (!panel) continue;
      if (panel === shown) { panel.inert = false; if (panel.hidden) panel.hidden = false; }
      else if (shown) { panel.inert = false; if (!panel.hidden) panel.hidden = true; }
      else shut(panel, place);
    }
  },
  on: {
    click(e, root) {
      const el = partOf(e, 'tiles'), tile = el && e.target.closest(TILE);
      if (tile) return isOff(tile) ? undefined : turn(el, tile, root, 'tile');
      // a sheet or a toast in the panel has a close button of its own
      const close = el && e.target.closest('[data-el="close"]'), open = close && own(el, TILE).find(isOpen);
      if (open && close.closest(`[data-part="sheet"], [data-part="toast"], ${PART}`) === el) turn(el, open, root, 'close');
    },
    // Escape closes from anywhere on the page: the panel can be long, and the focus can be on none of it. First the one that has the focus, the inner one before the outer one
    keydown(e, root) {
      // one press closes one thing: a sheet over the page, also one in a shadow root, an open drawer, a menu of the browser or of the app (it says preventDefault()), and a word that is being written take the key first
      if (e.key !== 'Escape' || e.repeat || e.defaultPrevented || e.isComposing || root.querySelector(OVER) || document.querySelector(OVER) || (MENU && root.querySelector(MENU)) || e.composedPath().some(n => n.matches?.('dialog:modal'))) return;
      const parts = all(root, PART).filter(el => own(el, TILE).some(isOpen)), el = parts.findLast(p => p.contains(root.activeElement)) ?? parts[0];
      if (!el) return;
      e.preventDefault();
      turn(el, own(el, TILE).find(isOpen), root, 'key');
    },
  },
});
