// minimal: the ring of the hand is there at once, stands for two beats of 80 ms, and goes out at the right in four steps.
const BEAT = 80, moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    const out = [0, 25, 50, 75, 100].map((cut, i) => ({ clipPath: `inset(0 0 0 ${cut}%)`, offset: 0.4 + 0.6 * i / 4, easing: 'step-end' }));
    run(field.querySelector('.ring-of'), still ? [{ clipPath: 'inset(0)' }, { clipPath: 'inset(0)' }] : [{ clipPath: 'inset(0)', easing: 'step-end' }, ...out], { duration: BEAT * 5 });
  },
};
