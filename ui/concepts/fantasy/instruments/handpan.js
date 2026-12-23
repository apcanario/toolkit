// fantasy: a breath on the flame. It stands up at once, its light goes over the stone, and it burns down with the note, not evenly: a flame is never still.
const moves = new WeakMap(), RING = 1400;
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    const fire = field.querySelector('.fire-of'), spill = field.querySelector('.spill-of'), app = note.by === 'app', s = note.strength;
    if (app) { run(fire, [{ opacity: 0.75 }, { opacity: 0 }], { duration: RING }); return; }
    const burn = [[0, 1, 1.16, 1.3], [0.05, 1, 1.05, 1.12], [0.14, 0.94, 1, 0.98], [0.24, 1, 1.03, 1.1], [0.36, 0.86, 0.97, 0.95], [0.46, 0.9, 0.98, 1.03], [0.6, 0.62, 0.9, 0.9], [0.72, 0.6, 0.88, 0.94], [0.86, 0.26, 0.76, 0.78], [1, 0, 0.6, 0.6]];
    run(fire, burn.map(([offset, opacity, x, y]) => ({ offset, opacity, ...(still ? {} : { transform: `scale(${x}, ${y})` }) })), { duration: RING });
    run(spill, burn.map(([offset, opacity, x]) => ({ offset, opacity: opacity * (0.45 + 0.5 * s), ...(still ? {} : { transform: `scale(${offset ? x : 0.4})` }) })), { duration: RING * 0.9 });
    if (still) return;
    field.querySelectorAll('.spark').forEach((spark, i) => {
      const x = (i - 1) * 15 + note.at.x * 8, up = 34 + 26 * s + i % 2 * 16;
      run(spark, [{ opacity: 0, transform: 'none' }, { opacity: 1, transform: `translate(${x * 0.4}px, ${-up * 0.3}px)`, offset: 0.12 }, { opacity: 0.9, transform: `translate(${x * 1.1}px, ${-up * 0.75}px) scale(.8)`, offset: 0.55 }, { opacity: 0, transform: `translate(${x * 0.8}px, ${-up}px) scale(.3)` }], { duration: 620 + i * 140, easing: 'cubic-bezier(.2, .6, .4, 1)' });
    });
  },
};
