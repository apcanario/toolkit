// Gallery: one large picture, and a choice of small ones. A small one that is chosen gives the large one its file, its words and its link.
// The old picture can go first: the listener sets e.detail.until to a promise, and the new one comes when it ends, well or not.
import { all, define, named, partOf, send, set } from './core.js';

const last = new WeakMap(); // the picture that a gallery goes to: of two fast taps the second one counts

/** Bring the picture of one item into the large place, also one that is chosen already. */
export function show(el, item) {
  const detail = { value: item.value, item };
  if (!named(el, 'picture') || !send(el, detail)) return;
  last.set(el, detail);
  set(el, 'data-changing', '');
  const mine = () => last.get(el) === detail, done = () => { if (mine()) el.removeAttribute('data-changing'); };
  const come = () => {
    if (!mine()) return;
    // the app can have drawn the gallery again meanwhile, or filled it with another thing: then this picture is not in it any more
    const now = el.contains(item) ? item : all(el, '[data-el="item"]').find(i => i.value === detail.value), picture = named(el, 'picture'), full = named(el, 'full');
    if (!now || !picture) return done();
    // until the file is there, or is known not to come: before that a browser still shows the old one, and that under the new words
    for (const end of ['load', 'error']) picture.addEventListener(end, done, { once: true });
    picture.src = detail.value;
    picture.alt = now.dataset.alt ?? now.querySelector('img')?.alt ?? '';
    if (full) full.href = now.dataset.full ?? detail.value;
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
