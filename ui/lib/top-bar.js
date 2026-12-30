// Top bar: the head of an app, with its name, its pages, a search, some tools. What does not fit folds into its own button: the same element is a part of the row, or a box that its button opens, so each link stands in the page one time.
// The library folds and unfolds, says at the button which page is the current one, and brings the focus to the content for the link that goes there. The box is of hang.js: its place, Escape, the focus back.
// Read on 2026-12-27: https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/ (banner) and G1 of WCAG 2.2. The rule: parts/top-bar.json.
import { all, define, isControlled, named, partOf, set } from './core.js';
import { hide, isOpen, listens } from './hang.js';
import { skip } from './skip.js';

const PART = 'top-bar', BAR = `[data-part="${PART}"]`, FOLD = `${BAR} [data-el="fold"]`, AWAY = 'data-away', CAN = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';
const widths = new WeakMap(), shared = listens(FOLD);
const NOW = '[aria-current]:not([aria-current="false"])';
const buttonOf = (el, fold) => fold.id ? all(el, `[data-el="open"][popovertarget="${CSS.escape(fold.id)}"]`)[0] : undefined;
/** What can fold, and its button. One with no button stays in the row. */
const pairs = el => all(el, FOLD).flatMap(fold => { const button = buttonOf(el, fold); return button ? [[fold, button]] : []; });
const put = (one, away) => { if (one.hasAttribute(AWAY) !== away) one.toggleAttribute(AWAY, away); };
/** Folded: a box over the page. Else a part of the row, and its button is away. */
function fold(box, button, on) {
  if (box.hasAttribute('popover') !== on) { if (on) box.setAttribute('popover', ''); else box.removeAttribute('popover'); }
  put(button, !on);
}
/** Does something in the row stand out of it? */
function isOver(el) {
  const s = getComputedStyle(el), r = el.getBoundingClientRect(), px = name => parseFloat(s[name]), left = r.left + px('borderLeftWidth') + px('paddingLeft'), right = r.right - px('borderRightWidth') - px('paddingRight');
  return [...el.children].some(one => {
    if (one.hasAttribute('popover') || !one.getClientRects().length || /absolute|fixed/.test(getComputedStyle(one).position)) return false;
    const { left: a, right: b } = one.getBoundingClientRect();
    return a < left - .5 || b > right + .5;
  });
}
/** Does the menu of the app hold these places just now? Then they are not in the bar (side-nav, data-menu). */
const inMenu = (el, box) => !!box.dataset.menu && !!el.getRootNode().getElementById(box.dataset.menu)?.matches('[data-part="side-nav"][popover]');
/** What is folded, the last one first. All of it in one go, before the browser draws: nobody sees a step of it. */
function fit(el) {
  if (isControlled(el) || !el.getClientRects().length) return;
  for (const box of all(el, '[data-el="fold"][data-menu]')) put(box, inMenu(el, box));
  const list = pairs(el), wide = el.clientWidth;
  // with a box open and the same room nothing is asked: to ask is to close it. It is asked when the box is closed
  if (list.some(([box]) => box.hasAttribute('popover') && isOpen(box)) && widths.get(el) === wide) return;
  widths.set(el, wide);
  el.toggleAttribute('data-row', true); // from now on it is one row: with no script it is as many as it needs
  const at = el.getRootNode().activeElement, held = at && list.find(([box, button]) => box.contains(at) || button.contains(at));
  for (const [box, button] of list) fold(box, button, false);
  // what the menu of the app holds just now (side-nav, data-menu) is not here, and its button neither
  for (const [box, button] of list) if (box.hasAttribute(AWAY)) put(button, true);
  for (const [box, button] of list.filter(([box]) => !box.hasAttribute(AWAY)).toReversed()) { if (!isOver(el)) break; fold(box, button, true); }
  // the focus stays with the pages, or with the search
  if (held) { const [box, button] = held, on = box.hasAttribute('popover'); if (on !== button.contains(at)) (on ? button : box.querySelector(NOW) ?? box.querySelector(CAN))?.focus({ preventScroll: true }); }
}
/** The button of the pages says which one is the current one: folded, nobody would see it. */
function tell(el) {
  for (const [box, button] of pairs(el)) {
    set(button, 'aria-expanded', box.hasAttribute('popover') && isOpen(box));
    const now = named(button, 'now'), current = now && box.querySelector(NOW);
    if (now) { const words = current?.textContent.trim().replace(/\s+/g, ' ') ?? ''; if (now.textContent !== words) now.textContent = words; }
  }
}
const seen = new WeakSet(), waits = new Set();
let sizes, marks, frame = 0;
/** A new width of the bar, or of something in it: a face that comes in, the dense size. In the next frame, for a new size inside this answer would be a second one, and the browser says so as an error. */
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(target.closest(BAR)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) fit(one); waits.clear(); });
  });
  // an app that draws its pages itself says with aria-current alone that another one is the current one
  marks ??= new MutationObserver(records => { const asks = records.some(r => r.attributeName === 'data-menu'); for (const one of new Set(records.map(r => r.target.closest(BAR)))) if (one && !isControlled(one)) { for (const { target } of records) if (asks && target.matches('[data-el="fold"]:not([data-menu])') && one.contains(target)) put(target, false); if (asks) fit(one); tell(one); } });
  if (!seen.has(el)) marks.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-current', 'data-menu'] });
  for (const one of [el, ...el.children]) if (!seen.has(one)) { seen.add(one); sizes.observe(one); }
}

define(PART, {
  sync(el) { tell(el); fit(el); watch(el); },
  // the places of a menu that an app drew again, alone
  opens(el) { for (const box of [el, ...all(el, '[data-menu]')]) { const bar = box.matches?.('[data-menu]') && box.closest(BAR); if (bar && !isControlled(bar)) { fit(bar); tell(bar); watch(bar); } } },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      skip(e, partOf(e, PART) && e.target.closest('[data-el="skip"]'));
      // a link goes to another place: the box is out of its way, also when the router of an app took the click
      const box = e.target.closest?.(`${FOLD}[popover]`);
      if (box && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target.closest('a[href]')) hide(box);
    },
    toggle(e, root) {
      shared.toggle(e, root);
      const box = e.target, field = e.newState === 'open' && box.matches(FOLD) && isOpen(box) && !box.querySelector('a[href]') && box.querySelector('input:not([type="hidden"], :disabled)');
      // a search that a person opens is there to type in
      if (field) field.focus({ preventScroll: true });
    },
  },
});
