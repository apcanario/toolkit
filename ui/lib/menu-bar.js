// Menu bar: a row of names, each with a menu behind it, as at the top of a program. The menus are those of menu.js, with all that they do: the arrows, a letter, a tick, Escape, the levels below, the mouse that rests.
// Here is only what the row adds: one stop of the Tab key, the arrows from name to name, and with one menu open the way to the next one, by key and by mouse.
// The keys and the roles are those of https://www.w3.org/WAI/ARIA/apg/patterns/menubar/, read on 2026-12-29. The rule: parts/menu-bar.json.
import { all, define, give, isControlled, isOff, partOf, set } from './core.js';
import { boxOf, hide, isOpen } from './hang.js';
import { openMenu } from './menu.js';

const PART = 'menu-bar', NAME = '[data-el="opener"]';
const namesOf = bar => all(bar, NAME).filter(name => name.closest(`[data-part="${PART}"]`) === bar && !name.hidden && !name.disabled);
const menuOf = name => boxOf(name, 'menu', name.getRootNode());
const openName = bar => namesOf(bar).find(name => { const menu = menuOf(name); return menu && isOpen(menu); });
/** One stop of the Tab key: the name that had the focus last, or the first one that is not off. */
const stop = (names, on = names.find(name => name.getAttribute('tabindex') === '0') ?? names.find(name => !isOff(name)) ?? names[0]) => { for (const name of names) set(name, 'tabindex', name === on ? 0 : -1); };
/** The focus to another name. With a menu open, the one of this name opens in its place. */
function go(bar, name) {
  const open = openName(bar);
  name.focus();
  if (!open || open === name) return;
  hide(menuOf(open));
  const menu = menuOf(name);
  if (menu && !isOff(name)) openMenu(menu, name);
}

define(PART, {
  sync(el) {
    const names = namesOf(el);
    give(el, 'role', 'menubar');
    for (const name of names) give(name, 'role', 'menuitem');
    stop(names);
  },
  on: {
    focusin(e) { const bar = partOf(e, PART), name = e.target.closest(NAME); if (bar && name && !isControlled(bar)) stop(namesOf(bar), name); },
    // menu.js hears a key first. What it leaves is for the row: an arrow in a menu that has no level to open or to close
    keydown(e) {
      const bar = partOf(e, PART), { key } = e;
      if (!bar || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const names = namesOf(bar), own = e.target.closest(NAME), at = names.indexOf(own ?? openName(bar)), n = names.length, [ahead, back] = getComputedStyle(bar).direction === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
      if (at < 0) return;
      let to = { [ahead]: names[(at + 1) % n], [back]: names[(at - 1 + n) % n] }[key];
      if (own) to ??= { Home: names[0], End: names[n - 1] }[key];
      if (own && !to && key.length === 1 && key !== ' ') to = [...names.slice(at + 1), ...names.slice(0, at + 1)].find(name => name.textContent.trim().toLowerCase().startsWith(key.toLowerCase()));
      if (!to) return;
      e.preventDefault();
      go(bar, to);
    },
    // with one menu open the mouse opens the next one as it goes along the row. Only when it moves: one that lies still takes nothing from the keyboard
    pointermove(e) {
      const bar = partOf(e, PART), name = bar && e.target.closest(NAME);
      if (e.pointerType !== 'mouse' || !name || !e.movementX && !e.movementY || isOff(name)) return;
      const open = openName(bar);
      if (open && open !== name && namesOf(bar).includes(name) && menuOf(name)) go(bar, name);
    },
  },
});
