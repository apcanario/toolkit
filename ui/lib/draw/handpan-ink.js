// The default drawing of a hit on a handpan: a ring in the field that gets smaller and goes. Its colours are of draw/handpan.css, so a change of look is seen in it. Less motion: it stands for a moment. With data-hit-as="plate" on the part the plate itself is lit, and only goes out.
const moves = new WeakMap();
export const plain = {
  hit(field, note, still) {
    const from = { opacity: 0.35 + 0.65 * note.strength };
    moves.get(field)?.cancel();
    moves.set(field, field.animate(still ? [from, from] : [{ ...from, scale: 1 }, { opacity: 0, scale: field.parentElement.dataset.hitAs === 'plate' ? 1 : 0.5 }], { pseudoElement: '::after', duration: still ? 260 : 900, easing: 'ease-out' }));
  },
};
/** The pan under the fields holds a finger, so that a slide can begin between two of them. A look by hand has one in its markup. */
export function pan(part) {
  if (part.querySelector(':scope > [data-pan]')) return;
  const el = document.createElement('i');
  el.dataset.pan = '';
  el.setAttribute('aria-hidden', 'true');
  part.prepend(el);
}
