// rstr: a hit takes the three strips of a window out of line, the more the harder it is, and away from the hand. They come back before the next beat.
export const look = {
  hit(field, note, still) {
    if (still || note.by === 'app') return; // the ring says it (handpan.css)
    const far = (10 + 16 * note.strength) * (note.at.x > 0 ? -1 : 1);
    field.querySelectorAll('.sheet > svg').forEach((s, i) => s.animate([{ transform: `translateX(${far * [1, -0.7, 0.5][i]}%)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2, .7, .3, 1)' }));
  },
};
