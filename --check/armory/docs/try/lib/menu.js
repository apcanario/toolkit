// Menu: a few actions behind one button. The arrows, a first letter, Escape; an item that is off, one with a tick, a line between groups, one level below.
// The keys and the roles are those of https://www.w3.org/WAI/ARIA/apg/patterns/menubar/ and menu-button/, read on 2026-12-27. The rule: parts/menu.json. The place comes from hang.js.
import { all, define, give, idOf, isControlled, isOff, partOf, send, set, within } from './core.js';
import { boxOf, hide, isOpen, listens, openersOf, show, usedBy } from './hang.js';

const PART = 'menu', MENU = `[data-part="${PART}"]`, ITEM = '[data-el="item"]', REST = 200; // ms that the mouse rests on an item before the level below opens or closes: the way to it can go over other items
const parentOf = menu => menu.parentElement?.closest(MENU) ?? null;
const topOf = menu => { while (parentOf(menu)) menu = parentOf(menu); return menu; };
const itemsOf = menu => all(menu, ITEM).filter(item => item.closest(MENU) === menu && !item.hidden && !item.disabled);
const wordsOf = item => (item.getAttribute('aria-label') ?? item.textContent).trim();
const rtl = el => getComputedStyle(el).direction === 'rtl';
/** In a menu-bar, at any level: there a menu has as many levels as the app writes, and the arrows go on to the next name of the bar (menu-bar.js). */
const inBar = menu => !!topOf(menu).parentElement?.closest('[data-part="menu-bar"]');
const shared = listens(PART, menu => !!parentOf(menu) && !!parentOf(parentOf(menu)) && !inBar(menu)); // else one level below, and no more
let rest;
const named = new WeakMap(); // menu -> the button that gave it its name
/** The name of a menu is that of its button, or of the words that name the button (a tooltip): nobody follows two steps. One menu for many buttons has the name of the one that opens it. A name of the app stays. */
function name(menu, button, root) {
  if (!button || menu.hasAttribute('aria-label') || menu.hasAttribute('aria-labelledby') && named.get(menu) !== menu.getAttribute('aria-labelledby')) return;
  const id = button.getAttribute('aria-labelledby') ?? idOf(button, root);
  named.set(menu, id); set(menu, 'aria-labelledby', id);
}

/** Open a menu at its button, or at an element that is given; the focus goes to an item. end: to the last one. */
export function openMenu(menu, at, end = false) {
  const root = menu.getRootNode();
  if (!isControlled(menu) && openersOf(menu, root).includes(at)) name(menu, at, root);
  if (show(menu, at)) itemsOf(menu).at(end ? -1 : 0)?.focus({ preventScroll: true });
}
function choose(menu, item) {
  const tick = item.hasAttribute('aria-checked'), on = !tick || item.getAttribute('aria-checked') !== 'true', value = item.getAttribute('value') ?? item.dataset.value ?? wordsOf(item);
  // closed first, with the focus at the button: what the app opens now takes it from there, and gives it back to there
  hide(topOf(menu));
  if (send(menu, { value, on, item }) && tick) set(item, 'aria-checked', on);
}

define(PART, {
  sync(el, root) {
    const button = openersOf(el, root)[0];
    give(el, 'role', 'menu');
    if (parentOf(el)) give(el, 'data-side', 'beside');
    if (!named.has(el)) name(el, button, root);
    for (const item of itemsOf(el)) { give(item, 'role', item.hasAttribute('aria-checked') ? 'menuitemcheckbox' : 'menuitem'); set(item, 'tabindex', -1); }
  },
  opens(el, root) {
    for (const button of within(el, '[popovertarget]')) { const menu = boxOf(button, PART, root), by = menu && usedBy(menu); if (menu && !isControlled(menu)) { give(button, 'aria-haspopup', 'menu'); set(button, 'aria-expanded', isOpen(menu) && (button === by || !openersOf(menu, root).includes(by))); } }
  },
  on: {
    ...shared,
    click(e, root) {
      if (e.defaultPrevented) return;
      const item = e.target.closest?.(ITEM), menu = item && partOf(e, PART), box = boxOf(e.target.closest?.('[popovertarget]'), PART, root);
      clearTimeout(rest);
      if (menu && isOff(item)) return e.preventDefault();
      // the library opens it and not the browser, so that the focus is in it at once. With no script the browser does it
      if (box) { e.preventDefault(); if (!menu && isOpen(box)) hide(box); else if (!isOff(e.target.closest('[popovertarget]'))) openMenu(box, e.target.closest('[popovertarget]')); }
      else if (menu) choose(menu, item);
    },
    keydown(e, root) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const menu = partOf(e, PART), button = e.target.closest?.('[popovertarget]'), below = boxOf(button, PART, root), { key } = e;
      if (!menu) { if (below && !isOff(button) && !e.shiftKey && (key === 'ArrowDown' || key === 'ArrowUp')) { e.preventDefault(); openMenu(below, button, key === 'ArrowUp'); } return; }
      const list = itemsOf(menu), item = e.target.closest(ITEM), at = list.indexOf(item), n = list.length, [ahead, back] = rtl(menu) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
      clearTimeout(rest);
      // a key that is held opened the menu: it chooses nothing in it
      if (e.repeat && (key === 'Enter' || key === ' ')) return e.preventDefault();
      // the focus goes on from the button, as if the menu had not been there
      if (key === 'Tab') return hide(topOf(menu));
      let to;
      if (key === ahead) { if (below && !isOff(item)) openMenu(below, item); else if (inBar(menu)) return; } else if (key === back) { if (parentOf(menu)) hide(menu); else if (inBar(menu)) return; }
      else if (key.length === 1 && key !== ' ') { const from = [...list.slice(at + 1), ...list.slice(0, at + 1)]; to = from.find(one => wordsOf(one).toLowerCase().startsWith(key.toLowerCase())); if (!to) return; }
      else { const goal = { ArrowDown: (at + 1) % n, ArrowUp: (Math.max(at, 0) - 1 + n) % n, Home: 0, End: n - 1 }[key]; if (goal === undefined) return; to = list[goal]; }
      e.preventDefault();
      to?.focus();
    },
    // the item under the mouse has the focus, as in the menus of a system. Only when the mouse moves: a menu that opens under it takes nothing from the keyboard
    pointermove(e, root) {
      const menu = partOf(e, PART), item = menu && e.target.closest(ITEM);
      if (e.pointerType !== 'mouse' || !item || !e.movementX && !e.movementY || item === root.activeElement) return;
      item.focus({ preventScroll: true });
      const below = isOff(item) ? null : boxOf(item, PART, root);
      clearTimeout(rest);
      rest = setTimeout(() => {
        if (!isOpen(menu) || item !== item.getRootNode().activeElement) return;
        for (const other of all(menu, MENU)) if (other !== below && isOpen(other)) hide(other);
        if (below) show(below, item);
      }, REST);
    },
    pointerover(e) { const menu = partOf(e, PART); if (menu && parentOf(menu)) clearTimeout(rest); },
  },
});
