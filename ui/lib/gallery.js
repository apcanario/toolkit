// Gallery: one large picture, and a choice of small ones. A small one that is chosen gives the large one its file, its words and its link.
// The old picture can go first: the listener sets e.detail.until to a promise, and the new one comes when it ends, well or not.
import { define, named, partOf, send, set } from './core.js';

const LATE = 600; // ms. A new picture that has not come by then shows as far as it has: better than an empty place
const last = new WeakMap(); // the picture that a gallery goes to: of two fast taps the second one counts

/** Bring the picture of one item into the large place, also one that is chosen already. */
export function show(el, item) {
  const detail = { value: item.value, item }, picture = named(el, 'picture');
  if (!picture || !send(el, detail)) return;
  last.set(el, detail);
  set(el, 'data-changing', '');
  const mine = () => last.get(el) === detail, come = () => {
    if (!mine()) return;
    const full = named(el, 'full'), done = () => { if (mine()) el.removeAttribute('data-changing'); };
    picture.addEventListener('load', done, { once: true });
    setTimeout(done, LATE);
    picture.src = detail.value;
    picture.alt = item.dataset.alt ?? item.querySelector('img')?.alt ?? '';
    if (full) full.href = item.dataset.full ?? detail.value;
  };
  Promise.resolve(detail.until).then(come, come);
}

define('gallery', {
  on: {
    // sent by the choice before its change. Another choice in the gallery (a size, a colour) is not this one
    partchange(e) {
      const el = partOf(e, 'gallery');
      if (el && el !== e.target && named(el, 'choice') === e.target && !e.defaultPrevented) show(el, e.detail.item);
    },
  },
});
