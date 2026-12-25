// Reader: a long text in steps. It shows one step at a time or the whole, says which one is read and how far that is, and finds the step of a link.
// It comes from the reading layout of github.com/apcanario/learning at 9daef92: kit/shell.js:107 to :169.
//   import './reader.js'; import { mount } from './core.js'; mount(document);   the list of the steps (contents) and the button of the whole come with it
//   el.addEventListener('partchange', e => { if (e.target === el && e.detail.at) localStorage.setItem('page', e.detail.at); });   data-at="3" is where it begins
import './button.js';
import './contents.js';
import { all, define, named, partOf, send, set, sync, write } from './core.js';

const PART = 'reader', STEP = '[data-el="step"]';
const drawn = new WeakMap(); // reader -> the place, the whole and the count that it shows: what a link opened after the last step stays open until one of them changes
const stepsOf = el => all(el, STEP), isWhole = el => el.hasAttribute('data-whole');
const shut = el => { const menu = named(el, 'menu'); if (menu?.open) menu.open = false; };

/** The step at the head of the page: the first one from the top of what scrolls, each other one from its heading. */
function head(el) {
  const at = +el.dataset.at, step = stepsOf(el)[at - 1];
  if (at > 1 || isWhole(el)) return (named(step, 'head') ?? step).scrollIntoView();
  let pane = step.parentElement;
  while (pane && pane !== document.body && !/auto|scroll/.test(getComputedStyle(pane).overflowY)) pane = pane.parentElement;
  (pane && pane !== document.body ? pane : window).scrollTo(0, 0);
}
/** The link that was used went away with its step. A heading that can take the focus (tabindex="-1") gets it: a screen reader reads on there. */
function follow(el) {
  const at = named(stepsOf(el)[+el.dataset.at - 1], 'head'), root = /** @type {any} */ (el.getRootNode());
  if (at?.hasAttribute('tabindex') && !root.activeElement?.checkVisibility({ visibilityProperty: true })) at.focus({ preventScroll: true });
}
function move(el, to, by) {
  const count = stepsOf(el).length, at = Math.min(Math.max(to, 1), count);
  if (at !== +el.dataset.at && !send(el, { at, count, by })) return false;
  el.dataset.at = at;
  // a move closes what a link opened after the last step
  drawn.delete(el);
  // all that is in the step comes in line before it is measured
  sync(el);
  return true;
}
function turnWhole(el, on) {
  if (!send(el, { whole: on, at: +el.dataset.at })) return false;
  el.toggleAttribute('data-whole', on);
  shut(el);
  sync(el);
  if (!on || +el.dataset.at > 1) head(el);
  return true;
}
/** Show what an element sits in, its step and each details round it, and bring it into view. It works for an element in no reader too. */
export function reveal(target) {
  const el = target.closest(`[data-part="${PART}"]`), step = target.closest(STEP);
  if (el && step && !isWhole(el)) { const at = stepsOf(el).indexOf(step) + 1; if (at && at !== +el.dataset.at && !move(el, at, 'link')) return; }
  if (el && target.closest('[data-el="end"]')) el.setAttribute('data-end', '');
  for (let round = target.closest('details'); round; round = round.parentElement?.closest('details')) round.open = true;
  if (el) { shut(el); follow(el); }
  target.scrollIntoView();
}

define(PART, {
  sync(el) {
    const steps = stepsOf(el), count = steps.length;
    if (!count) return;
    const at = Math.min(Math.max(Math.trunc(el.dataset.at) || 1, 1), count), whole = isWhole(el), contents = el.querySelector('[data-part="contents"]');
    set(el, 'data-at', at);
    steps.forEach((step, i) => step.toggleAttribute('data-on', whole || i + 1 === at));
    if (contents) { set(contents, 'data-at', at); contents.toggleAttribute('data-follow', whole); sync(contents); }
    const link = contents && all(contents, '[data-el="link"]')[at - 1];
    write(named(el, 'number'), String(at));
    if (link) write(named(el, 'title'), (named(link, 'words') ?? link).textContent);
    for (const bar of all(el, '[data-el="progress"]')) { const share = (at / count).toFixed(4); if (bar.style.getPropertyValue('--at') !== share) bar.style.setProperty('--at', share); }
    const button = named(el, 'whole'), now = `${at} ${whole} ${count}`;
    if (button) set(button, 'aria-pressed', whole);
    if (drawn.get(el) !== now) { drawn.set(el, now); el.toggleAttribute('data-end', whole || at === count); }
  },
  on: {
    click(e, root) {
      // a tap beside the open list closes it
      for (const menu of all(root, `[data-part="${PART}"] [data-el="menu"][open]`)) if (!menu.contains(e.target) && !menu.closest('[hidden]')) menu.open = false;
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.('a[href^="#"]'), el = link && partOf(e, PART), target = el && root.getElementById(link.getAttribute('href').slice(1));
      if (!target || !el.contains(target)) return;
      e.preventDefault();
      const at = link.dataset.el === 'link' ? stepsOf(el).indexOf(target.closest(STEP)) + 1 : 0;
      if (!at || isWhole(el)) return reveal(target);
      shut(el);
      if (move(el, at, 'link')) { follow(el); head(el); }
    },
    partchange(e) {
      const el = partOf(e, PART), { on, at } = e.detail ?? {};
      if (!el || el === e.target || e.defaultPrevented) return;
      // the button of the whole text, and the contents that follow the scroll
      if (e.target.dataset.el === 'whole' && typeof on === 'boolean') { if (!turnWhole(el, on)) e.preventDefault(); }
      else if (e.target.dataset.part === 'contents' && e.detail.by === 'scroll' && !move(el, at, 'scroll')) e.preventDefault();
    },
  },
});
