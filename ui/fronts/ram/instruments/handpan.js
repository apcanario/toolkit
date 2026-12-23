// ram: a thing is done. The ink turns around at once, the line goes through from the side of the hand, and while the note rings it goes back the way it came.
const RING = 1400, moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    if (note.by === 'app') return;
    const strike = field.querySelector('.strike'), words = field.querySelector('.t-of'), part = field.closest('[data-part]').getBoundingClientRect(), at = field.getBoundingClientRect();
    const left = at.width > part.width * 0.7 ? note.at.x <= 0 : at.x + at.width / 2 < part.x + part.width / 2, from = left ? '0 50%' : '100% 50%', long = 0.55 + 0.45 * note.strength;
    run(field, [{ backgroundColor: 'var(--b)', color: 'var(--c)' }, { backgroundColor: 'var(--b)', color: 'var(--c)' }], { duration: 110 });
    if (still) return run(strike, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 0 }], { duration: RING });
    run(strike, [{ transform: 'scaleX(0)', transformOrigin: from, easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: 'scaleX(1)', transformOrigin: from, offset: 0.09 }, { transform: 'scaleX(1)', transformOrigin: from, offset: 0.4 * long, easing: 'cubic-bezier(.5, 0, .4, 1)' }, { transform: 'scaleX(0)', transformOrigin: from }], { duration: RING });
    // the line pushes the words
    run(words, [{ transform: 'none' }, { transform: `translateX(${left ? 10 : -10}px)`, offset: 0.25 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  },
};
