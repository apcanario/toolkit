// Right click: the menu of a thing opens at the mouse, at the finger that holds it, or with the key for a menu. It is the menu of the button that stands in the thing, and no second one.
// The library presses that button, so the menu has its state, its name and its app from there, and then hangs it at the point. Read: parts/right-click.json has the rule and its pages.
import { all, define, isOff, partOf, send } from './core.js';
import { boxOf, hang, hide, isOpen, show, usedBy } from './hang.js';
import { swallow } from './long-press.js';
import './menu.js';

const PART = 'right-click', MENU = '[data-part="menu"]', THING = '[data-el="thing"]', WAIT = 500, STILL = 10; // ms that a finger holds, and px that it may move in that time, as in long-press
// here a person wants the menu of the browser: a link in a new window, words to correct or to paste
const THEIRS = 'a[href], input:not([type="checkbox"], [type="radio"]), textarea, select, audio, video, [contenteditable]:not([contenteditable="false"])';
let down = null; // the press of now, or the last one: { id, x, y, words, finger, timer, up, done }
let mine = null; // the menu that was opened here

const thingOf = el => { const thing = el.closest?.(THING); return thing?.closest(`[data-part="${PART}"]`) && !el.closest(MENU) ? thing : null; };
/** The button in a thing that opens its menu: with popovertarget, or a button of a work table. */
const openerOf = (thing, root) => all(thing, '[popovertarget], [aria-haspopup="menu"]').find(one => !one.closest(MENU) && (one.hasAttribute('popovertarget') ? boxOf(one, 'menu', root) : true));
/** What the menu is asked for: a thing with a button that is not off, or null when the browser shows its own. */
function asked(target, root) {
  const thing = thingOf(target), opener = thing && !target.closest(THEIRS) && openerOf(thing, root);
  return opener && !isOff(opener) ? { thing, opener } : null;
}
/** Are there words marked under the mouse? A person wants to copy them. */
function marked(target, root) {
  const range = root.getSelection?.() ?? document.getSelection();
  return !!range && !range.isCollapsed && range.containsNode(target, true);
}
function openAt({ opener }, root, at) {
  for (const menu of all(root, MENU)) if (isOpen(menu)) hide(menu);
  // from the button: the browser gives the focus back to what had it, and a right click has put it anywhere
  if (at.nodeType !== 1) opener.focus({ preventScroll: true });
  opener.click();
  const menu = all(root, MENU).find(isOpen);
  if (!menu) return null; // the app said no
  if (at.nodeType === 1) show(menu, at); // the focus goes back to there
  // a mouse needs no mark of the keyboard on the first item. The browser hears that only with a new focus
  else { const item = root.activeElement; if (item && menu.contains(item)) { item.blur(); item.focus({ preventScroll: true, focusVisible: false }); } }
  hang(menu, at);
  return mine = menu;
}
/** At the mouse or the finger. The point goes along with its thing when the page scrolls. */
function openHere(what, root, x, y) {
  let { thing } = what, last = thing.getBoundingClientRect();
  const from = last;
  // the app drew the thing again: it is the one of the button that hang.js has found
  const point = { get of() { if (!thing.isConnected) thing = (menu && thingOf(usedBy(menu))) ?? thing; return thing; }, getBoundingClientRect() { if (this.of.isConnected) last = thing.getBoundingClientRect(); return new DOMRect(last.x + x - from.x, last.y + y - from.y, 0, 0); } };
  const press = down && !down.up ? down : null;
  let menu = null;
  menu = openAt(what, root, point);
  if (!press) return;
  clearTimeout(press.timer);
  press.done = true;
  // the press goes on, and its end outside the menu would close it: the end is for the menu
  if (menu) try { menu.setPointerCapture(press.id); } catch { /* the press has ended */ }
  if (press.finger) swallow(thing, root);
}

define(PART, {
  on: {
    pointerdown(e, root) {
      clearTimeout(down?.timer); // for a second finger too: two are no hold
      if (!e.isPrimary) return;
      const { target, clientX: x, clientY: y } = e, finger = e.pointerType !== 'mouse', words = marked(target, root); // now: some systems mark a word with the right click itself
      down = { id: e.pointerId, x, y, words, finger };
      if (finger && !words && asked(target, root)) down.timer = setTimeout(() => { const what = target.isConnected && asked(target, root); if (what) openHere(what, root, x, y); }, WAIT);
    },
    pointermove(e) { if (down?.id === e.pointerId && Math.hypot(e.clientX - down.x, e.clientY - down.y) > STILL) clearTimeout(down.timer); },
    pointerup(e) { if (down?.id === e.pointerId) { clearTimeout(down.timer); down.up = true; } },
    pointercancel(e) { if (down?.id === e.pointerId) { clearTimeout(down.timer); down.up = true; } },
    // what the browser makes of the end of a hold: it would take the focus out of the menu
    mousedown(e) { if (down?.done && down.finger) e.preventDefault(); },
    contextmenu(e, root) {
      if (e.defaultPrevented) return;
      // on the menu itself, and the one that comes with a hold that has opened it already
      if (mine && isOpen(mine) && (mine.contains(e.target) || down?.done && !down.up)) return e.preventDefault();
      const what = asked(e.target, root);
      // with Shift it is always that of the browser
      if (!what || e.shiftKey || down?.words && marked(e.target, root)) return;
      e.preventDefault();
      openHere(what, root, e.clientX, e.clientY);
    },
    keydown(e, root) {
      if (e.defaultPrevented || e.repeat || !(e.key === 'ContextMenu' || e.key === 'F10' && e.shiftKey)) return;
      const what = asked(e.target, root);
      if (!what) return;
      e.preventDefault();
      openAt(what, root, e.target);
    },
    // the menu does not know its thing: the app hears it from here, for a press on the button too. A work table says it itself
    partchange(e) {
      let menu = e.target.closest?.(MENU);
      if (menu !== e.target) return;
      for (let up = menu; up; up = up.parentElement?.closest(MENU)) menu = up;
      const { value, on, item, open } = e.detail, by = usedBy(menu), thing = by?.nodeType === 1 && by.hasAttribute('popovertarget') && thingOf(by);
      if (!thing || !item && !(open && menu === e.target)) return;
      const which = { thing: by.getAttribute('value') ?? thing.dataset.value ?? '', act: by };
      if (item) send(partOf({ target: thing }, PART), { ...which, value, on, item });
      else if (!partOf({ target: thing }, PART).dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail: { ...which, open } }))) e.preventDefault();
    },
  },
});
