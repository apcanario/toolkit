// Reader: a long text in steps. It shows one step at a time or the whole, says which one is read and how far that is, and finds the step of a link.
// It comes from the reading layout of github.com/apcanario/learning at 9daef92: kit/shell.js:107 to :169.
//   import './reader.js'; import { mount } from './core.js'; mount(document);   the list of the steps (contents) and the button of the whole come with it
//   el.addEventListener('partchange', e => { if (e.target === el && e.detail.at) localStorage.setItem('page', e.detail.at); });   data-at="3" is where it begins
import './button.js';
import { placeOf } from './contents.js';
import { all, define, isSeen, named, partOf, send, set, sync, write } from './core.js';

const PART = 'reader', STEP = '[data-el="step"]';
const drawn = new WeakMap(); // reader -> the place, the whole and the count that it shows: what a link opened after the last step stays open until one of them changes
let hand = false; // the last press was of a finger or a mouse: Space scrolls the page then, and does not open the list
// a pager in the text has steps too: those of this reader stand in no other part
const stepsOf = el => all(el, STEP).filter(step => step.parentElement.closest('[data-part]') === el), isWhole = el => el.hasAttribute('data-whole');
const stepOf = (el, target) => stepsOf(el).find(step => step.contains(target));
const shut = el => { const menu = named(el, 'menu'); if (menu?.open) menu.open = false; };

/** The step at the head of the page: the first one from the top of what scrolls, each other one from its heading. */
function head(el) {
  const at = +el.dataset.at, step = stepsOf(el)[at - 1];
  if (at > 1 || isWhole(el)) return (named(step, 'head') ?? step).scrollIntoView();
  let pane = step.parentElement;
  while (pane && pane !== document.body && !(pane.scrollHeight > pane.clientHeight && /auto|scroll/.test(getComputedStyle(pane).overflowY))) pane = pane.parentElement;
  (pane && pane !== document.body ? pane : window).scrollTo(0, 0);
  // what stands over the first step is the head of this text: its top is the place
  if (el.hasAttribute('data-top')) return;
  // something stands over the reader, and its first step is not there yet
  const top = (named(step, 'head') ?? step).getBoundingClientRect().top;
  if (top > (pane && pane !== document.body ? pane.getBoundingClientRect().bottom : innerHeight)) (named(step, 'head') ?? step).scrollIntoView();
}
/** Was the focus on something that is not shown now? */
function lost(el) {
  const at = /** @type {any} */ (el.getRootNode()).activeElement;
  return !!at && at !== document.body && !isSeen(at);
}
/** The link that was used went away with its step or with the list. A heading that can take the focus (tabindex="-1") gets it: a screen reader reads on there. */
function follow(el, step) {
  const at = step && named(step, 'head');
  if (at?.hasAttribute('tabindex') && lost(el)) at.focus({ preventScroll: true });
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
  // the button can stand in the list that is closed now: then the way into the list has the focus
  if (!hand && lost(el)) named(el, 'menu')?.querySelector('summary')?.focus({ preventScroll: true });
  if (!on || +el.dataset.at > 1) head(el);
  return true;
}
/** Show what an element sits in, its step and each details round it, and bring it into view. It works for an element in no reader too. */
export function reveal(target) {
  const el = target.closest(`[data-part="${PART}"]`), step = el && stepOf(el, target);
  if (el && step && !isWhole(el)) { const at = stepsOf(el).indexOf(step) + 1; if (at && at !== +el.dataset.at && !move(el, at, 'link')) return; }
  if (el && target.closest('[data-el="end"]')) el.setAttribute('data-end', '');
  for (let round = target.closest('details'); round; round = round.parentElement?.closest('details')) round.open = true;
  if (el) { shut(el); follow(el, step); }
  target.scrollIntoView();
}

define(PART, {
  sync(el) {
    const steps = stepsOf(el), count = steps.length;
    if (!count) return;
    const at = Math.min(Math.max(Math.trunc(el.dataset.at) || 1, 1), count), whole = isWhole(el), contents = el.querySelector('[data-part="contents"]');
    set(el, 'data-at', at);
    // from here on only the step that is on is shown
    set(el, 'data-count', count);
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
    pointerdown() { hand = true; },
    keydown() { hand = false; },
    click(e, root) {
      // a tap beside the open list closes it
      for (const menu of all(root, `[data-part="${PART}"] [data-el="menu"][open]`)) if (!menu.contains(e.target) && !menu.closest('[hidden]')) menu.open = false;
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest?.('a[href^="#"]'), el = link && partOf(e, PART), target = el && placeOf(link, root);
      if (!target || !el.contains(target)) return;
      e.preventDefault();
      const at = link.dataset.el === 'link' ? stepsOf(el).indexOf(stepOf(el, target)) + 1 : 0;
      if (!at || isWhole(el)) return reveal(target);
      shut(el);
      if (move(el, at, 'link')) { follow(el, stepsOf(el)[at - 1]); head(el); }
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
