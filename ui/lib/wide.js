// Wide: a frame in which a drawing or a table that is wider than the screen scrolls sideways. It says on which side there is more, shows a line of words only then, and opens where the drawing begins.
// It comes from the figures of github.com/apcanario/learning at 9daef92: kit/shell.js:75 to :106.
//   import './wide.js'; import { mount } from './core.js'; mount(document);
import { define, give, isControlled, named, set } from './core.js';

const PART = 'wide', AIR = 12; // px of the empty margin that stay in view before the drawing
const seen = new WeakSet(), stops = new WeakSet(); // the frames that are heard; those that this file made a stop for the keyboard
const cueOf = el => el.nextElementSibling?.dataset.el === 'cue' ? el.nextElementSibling : null;

function edges(el) {
  // from right to left the browser counts from 0 down
  const rest = el.scrollWidth - el.clientWidth, x = el.scrollLeft + (getComputedStyle(el).direction === 'rtl' ? rest : 0);
  const left = x > (+el.dataset.begin || 0) + 1, right = x < rest - 1, more = (left ? 'l' : '') + (right ? 'r' : '');
  if (more) set(el, 'data-more', more); else if (el.hasAttribute('data-more')) el.removeAttribute('data-more');
}
/** The first time that a frame is seen and does not hold all: past the empty margin of the drawing (data-from, a share of its width), and far enough that data-to is in view. */
function begin(el) {
  const drawing = named(el, 'drawing');
  if (!drawing || el.hasAttribute('data-begin')) return;
  const width = drawing.getBoundingClientRect().width, from = Math.max(0, (+el.dataset.from || 0) * width - AIR);
  el.scrollLeft = Math.max(from, (+el.dataset.to || 0) * width - el.clientWidth);
  set(el, 'data-begin', from);
}
// a frame that is hidden has no size: it stays as it is, and is measured when it is seen. In print it can be seen with no script
function measure(el) {
  if (!el.clientWidth) return;
  const more = el.scrollWidth > el.clientWidth + 1, cue = cueOf(el);
  if (cue && cue.hidden === more) cue.hidden = !more;
  // the arrows scroll it: a stop for the keyboard, when the app gave it a name
  if (more && !el.hasAttribute('tabindex') && (el.ariaLabel || el.hasAttribute('aria-labelledby'))) { stops.add(el); set(el, 'tabindex', 0); give(el, 'role', 'region'); }
  else if (!more && stops.delete(el)) el.removeAttribute('tabindex');
  if (more) begin(el);
  edges(el);
}
const sizes = globalThis.ResizeObserver && new ResizeObserver(list => { for (const { target } of list) if (!isControlled(target)) measure(target); });

define(PART, {
  sync(el) {
    if (!seen.has(el)) { seen.add(el); el.addEventListener('scroll', () => edges(el), { passive: true }); sizes.observe(el); }
    measure(el);
  },
});
