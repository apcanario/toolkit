// fantasy: a breath on the flame. It stands up at once in its eye, and it burns down, not evenly: a flame is never still.
const RING = 540;
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
// between lit and dark no ink can be read on it, so it goes through that in 30 ms, and the name turns with it
const BURN = [[0, 0.95, 1, 1.06], [0.12, 0.88, 0.97, 0.97], [0.26, 0.92, 1, 1.02], [0.42, 0.84, 0.97, 0.96], [0.54, 0.84, 0.98, 1], [0.6, 0.2, 0.86, 0.84], [1, 0, 0.7, 0.7]];
export const look = {
  hit(field, note, still) {
    const fire = field.querySelector('.fire-of'), dark = field.querySelector('.cover-of.dark'), s = note.strength;
    // the knot in the middle is dark before the flame, and only while there is a flame
    if (dark) run(dark, [{ opacity: 1 }, { opacity: 1, offset: 0.54 }, { opacity: 0, offset: 0.6 }, { opacity: 0 }], { duration: RING });
    if (note.by === 'app') { run(fire, [{ opacity: 0.6 }, { opacity: 0 }], { duration: RING }); return; }
    run(fire, BURN.map(([offset, opacity, x, y]) => ({ offset, opacity, ...(still ? {} : { transform: `scale(${x}, ${y})` }) })), { duration: RING });
    // the name is dark on the flame, and has its own ink again before the flame is out
    const word = { color: 'var(--soot)', ...(dark && { backgroundColor: 'var(--heart)' }) };
    run(field.querySelector('.rune'), [word, word], { duration: RING * 0.57 });
    run(field.querySelector('.spill-of'), [{ opacity: 0.25 + 0.3 * s }, { opacity: 0 }], { duration: RING * 0.7, easing: 'ease-out' });
    // the strands round this eye are in its light
    const near = field.closest('[data-part]').querySelector('.near-of'), wheel = near.getBoundingClientRect(), r = field.getBoundingClientRect();
    near.style.setProperty('--fx', `${((r.x + r.width / 2 - wheel.x) / wheel.width * 100).toFixed(1)}%`); near.style.setProperty('--fy', `${((r.y + r.height / 2 - wheel.y) / wheel.height * 100).toFixed(1)}%`);
    run(near, [{ opacity: 0.3 + 0.25 * s }, { opacity: 0 }], { duration: 460, easing: 'ease-out' });
  },
};
