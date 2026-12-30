// fantasy: the lamp stands behind the note at once, stays for a moment, and goes out evenly. Nothing moves, so it is the same when a person wants less motion.
const LONG = 560;
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note) {
    const lamp = field.querySelector('.lamp-of');
    if (note.by === 'app') { run(lamp, [{ opacity: 0.9 }, { opacity: 0 }], { duration: LONG }); return; }
    // between lit and dark no ink can be read on it: it goes through that in 40 ms, and the name turns with it
    run(lamp, [{ opacity: 1 }, { opacity: 0.86, offset: 0.7 }, { opacity: 0.12, offset: 0.77 }, { opacity: 0 }], { duration: LONG });
    run(field.querySelector('.name-of'), [{ color: 'var(--on-lit)' }, { color: 'var(--on-lit)' }], { duration: LONG * 0.735 });
  },
};
