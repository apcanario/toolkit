// ram: a thing is done. The ink turns around at once, the line goes through the word, and while the note rings it goes off to the box: the word is free first.
const RING = 1400, moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    if (note.by === 'app') return;
    const strike = field.querySelector('.strike'), words = field.hasAttribute('data-centre') && field.closest('[data-part]').querySelector('[data-el="tuning"]'), left = '0 50%', right = '100% 50%', hold = 0.14 + 0.1 * note.strength;
    run(field, [{ backgroundColor: 'var(--b)', color: 'var(--c)' }, { backgroundColor: 'var(--b)', color: 'var(--c)' }], { duration: 110 });
    if (words) run(words, [{ color: 'var(--press)' }, { color: 'var(--press)' }], { duration: 110 });
    if (still) return run(strike, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 0, offset: 0.5 }, { transform: 'none', opacity: 0 }], { duration: RING });
    run(strike, [{ transform: 'scaleX(0)', transformOrigin: left, easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: 'scaleX(1)', transformOrigin: left, offset: 0.08 }, { transform: 'scaleX(1)', transformOrigin: right, offset: hold, easing: 'cubic-bezier(.2, .6, .5, 1)' }, { transform: 'scaleX(0)', transformOrigin: right }], { duration: RING });
  },
};
