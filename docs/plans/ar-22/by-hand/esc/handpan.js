// esc: the field is lit and fades (engine/main.js:138, flash()), and a ring of light leaves it (:151, pulse()). There the ring goes to 2.4 times the field; here it is gone at 1.3, so that eight notes in a second do not cross.
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    // between lit and not lit no ink can be read, so the light goes through that in 60 ms, and the name turns with it
    const top = 0.62 + 0.33 * note.strength;
    run(field.querySelector('.lamp'), [{ opacity: top }, { opacity: 0.85 * top, offset: 0.34 }, { opacity: 0.24, offset: 0.4 }, { opacity: 0 }], { duration: 620 });
    run(field.querySelector('.nm'), [{ color: 'var(--on-lit)' }, { color: 'var(--on-lit)', offset: 0.38, easing: 'step-end' }, { color: 'var(--fg)', offset: 0.385 }, { color: 'var(--fg)' }], { duration: 620 });
    run(field.querySelector('.pulse'), still ? [{ opacity: 0.7 }, { opacity: 0 }] : [{ opacity: 0.7, transform: 'none' }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 480, easing: 'ease-out' });
  },
};
