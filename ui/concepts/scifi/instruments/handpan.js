// scifi: the disc of a hit comes to the first sheet, stands there while the finger is down, and goes back. Its name has the ink of the sheet it is on.
const BACK = 620, GONE = 0.55; // ms; the part of it after which the disc leaves the first sheet: one step, and the ink changes with it
const moves = new WeakMap();
export const look = {
  hit(field, note) {
    for (const move of moves.get(field) ?? []) move.cancel();
    const lit = field.querySelector('.lit-of'), hand = note.by !== 'app', high = hand ? 1 : 0.85, options = { duration: BACK * (0.6 + 0.5 * note.strength), easing: 'linear' };
    const ring = { boxShadow: hand ? 'inset 0 0 0 4px var(--here), var(--one)' : 'var(--one)' }, off = { boxShadow: 'none' };
    moves.set(field, [
      lit.animate([{ opacity: high, ...ring }, { opacity: high, offset: GONE, ...ring }, { opacity: 0.16, offset: GONE, ...off }, { opacity: 0, ...off }], options),
      field.animate([{ color: 'var(--on-cut)' }, { color: 'var(--on-cut)', offset: GONE }, { color: 'var(--words)', offset: GONE }, { color: 'var(--words)' }], options),
    ]);
  },
  // a finger that stays holds the disc in front
  frame(part, fields) {
    for (const { el, down } of fields) for (const move of moves.get(el) ?? []) {
      if (down && move.playState === 'running') { move.pause(); move.currentTime = 0; } else if (!down && move.playState === 'paused') move.play();
    }
  },
};
