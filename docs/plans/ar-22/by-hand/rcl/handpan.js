// rcl: a hit goes away from the hand: the tone of the body gets smaller until it is a point. Less motion: it stands for a moment and is gone.
const AWAY = 'cubic-bezier(.22, .61, .36, 1)', moves = new WeakMap();
const run = (el, frames, duration) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, { duration, easing: AWAY })); };
export const look = {
  hit(field, note, still) {
    const [tone, spark] = [field.querySelector('.fall'), field.querySelector('.spark')], near = 0.72 + 0.22 * note.strength;
    run(tone, still ? [{ scale: near }, { scale: near }] : [{ scale: near }, { scale: 0 }], still ? 260 : 900);
    if (note.by !== 'app') run(spark, still ? [{ scale: 1 }, { scale: 1 }] : [{ scale: 1 }, { scale: 1, offset: 0.3 }, { scale: 0 }], still ? 260 : 700);
  },
};
