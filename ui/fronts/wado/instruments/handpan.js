// wado: a step. The foot is pale and stands behind the name; the line from the middle to the place has the red, and both are gone in half a second.
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    const part = field.closest('[data-part]'), all = [...part.querySelectorAll('[data-el="field"]')], line = !field.hasAttribute('data-centre') && part.querySelectorAll('.yard path')[all.indexOf(field) - 1], s = note.strength;
    if (line) run(line, [{ stroke: 'var(--accent-ink)', strokeWidth: 1.4 + 2.2 * s }, { stroke: 'var(--accent-ink)', strokeWidth: 2, offset: 0.5 }, {}], { duration: 520 });
    else field.animate([{ boxShadow: 'inset 0 0 0 3px var(--on-accent)' }, { boxShadow: 'inset 0 0 0 0 var(--on-accent)' }], { duration: 420 });
    if (note.by === 'app') return;
    run(field.querySelector('.tread'), [{ opacity: 'var(--step-of)', ...(still ? {} : { transform: 'scale(1.12)' }) }, { opacity: 'var(--step-of)', ...(still ? {} : { transform: 'none' }), offset: 0.1 }, { opacity: 'var(--step-of)', ...(still ? {} : { transform: 'none' }), offset: 0.3 }, { opacity: 0, ...(still ? {} : { transform: 'none' }) }], { duration: 480 });
  },
};
