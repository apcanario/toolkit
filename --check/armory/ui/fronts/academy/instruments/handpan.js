// academy: the plate has a tint, and its lines get bold one after the other, from the core out. No line leaves its place.
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    const hand = note.by !== 'app', tone = hand ? 'var(--c)' : 'var(--teal)', s = note.strength, bold = 1.2 + field.offsetWidth / 34 * s;
    if (hand) run(field, [{ backgroundColor: `color-mix(in srgb, var(--c) ${Math.round(10 + 16 * s)}%, var(--card))` }, { backgroundColor: 'var(--card)' }], { duration: 620, easing: 'cubic-bezier(.3, .3, .5, 1)' });
    field.querySelectorAll('.rings path').forEach((line, i) => run(line, [{ stroke: tone, strokeWidth: bold }, { stroke: tone, strokeWidth: 1.2, offset: 0.7 }, {}], { duration: 380, delay: still ? 0 : i * 60, easing: 'ease-out' }));
  },
};
