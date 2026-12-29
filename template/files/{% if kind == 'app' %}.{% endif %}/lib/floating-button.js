// Floating button: the one thing that most people come to a page for, always in reach at its foot. Alone it is a native button and the click is the app's; with a menu it opens a few ways to begin.
// With data-shrinks its words go while a person reads down, and come back on the way up. The menu, its keys and its place are of menu.js and hang.js. The rule: parts/floating-button.json.
import { define, isControlled, named } from './core.js';
import './menu.js';

const PART = 'floating-button', FAR = 8; // px: a finger that rests moves less than this
const live = new Set(); // the parts in the page that shrink
const marks = new WeakMap(); // part -> the highest or the lowest place since it turned round
const heard = new WeakSet(); // the roots that are listened to: what scrolls in a shadow root is told there alone

/** Does this one scroll what lies under the button? The page does, and what the button stands in. In a frame: what stands there with it. */
const isUnder = (el, scroller) => el.dataset.in === 'frame' ? !!el.parentElement?.contains(scroller) : scroller === document.scrollingElement || scroller.contains(el);
function moved(e) {
  const at = e.composedPath()[0], scroller = at.nodeType === 9 ? at.scrollingElement : at;
  if (!scroller) return;
  // at both ends a phone goes on for a moment and springs back: that is no way up or down
  const top = Math.max(0, Math.min(scroller.scrollTop, scroller.scrollHeight - scroller.clientHeight));
  for (const el of live) {
    if (!el.isConnected || isControlled(el) || !el.hasAttribute('data-shrinks') || !isUnder(el, scroller)) continue;
    // its menu hangs on it: it keeps its width until that is closed
    if (named(el, 'button')?.getAttribute('aria-expanded') === 'true') continue;
    const small = el.hasAttribute('data-small'), was = marks.get(el) ?? 0, mark = small ? Math.max(was, top) : Math.min(was, top);
    const now = top > FAR && (small ? mark - top <= FAR : top - mark > FAR);
    marks.set(el, now === small ? mark : top);
    if (now !== small) el.toggleAttribute('data-small', now);
  }
}
const listen = root => { if (!heard.has(root)) { heard.add(root); root.addEventListener('scroll', moved, { capture: true, passive: true }); } };

define(PART, {
  sync(el, root) {
    if (!el.hasAttribute('data-shrinks')) { live.delete(el); el.removeAttribute('data-small'); return; }
    live.add(el);
    listen(root); listen(document);
  },
  gone(el) { live.delete(el); },
});
