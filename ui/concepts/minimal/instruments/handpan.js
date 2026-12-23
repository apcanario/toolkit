// minimal: a block is struck. Three beats of 80 ms: it goes, it goes one unit too far, it stands. Then it climbs back in steps while the note rings.
const UNIT = 6, BEAT = 80, RING = 1400, moves = new WeakMap();
const move = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    const [fall, name] = [field.querySelector('.fall'), field.querySelector('.name')], deep = Math.round(fall.offsetHeight * 0.42 * note.strength / UNIT) * UNIT, down = y => ({ transform: `translateY(${y}px)` });
    if (still) { move(fall, [{ ...down(UNIT) }, { ...down(UNIT) }], { duration: RING }); }
    else {
      const first = BEAT * 3 / RING, climb = [1, 0.72, 0.5, 0.32, 0.18, 0.08, 0], keys = [{ ...down(0), offset: 0 }, { ...down(deep), offset: BEAT / 2 / RING }, { ...down(deep + UNIT), offset: BEAT * 1.4 / RING }, { ...down(deep), offset: first }];
      // each step stands, and then jumps
      climb.slice(1).forEach((k, i) => { const at = first + (1 - first) * (i + 1) / (climb.length - 1), y = Math.round(deep * climb[i] / UNIT) * UNIT; keys.push({ ...down(y), offset: at - 0.012 }, { ...down(Math.round(deep * k / UNIT) * UNIT), offset: Math.min(1, at) }); });
      for (const el of [fall, name]) move(el, keys, { duration: RING });
      // what stands beside it gives way
      const x = field.getBoundingClientRect().x;
      for (const other of field.parentElement.querySelectorAll('.pipe')) {
        const far = other.getBoundingClientRect().x - x;
        if (other !== field && Math.abs(far) < field.offsetWidth * 1.5) other.animate([{ translate: '0' }, { translate: `${Math.sign(far) * UNIT}px`, offset: 0.4 }, { translate: '0' }], { duration: BEAT * 3 });
      }
    }
    if (note.by !== 'app') move(field.querySelector('.hand'), [{ clipPath: 'inset(0)' }, { clipPath: 'inset(0)', offset: 0.4 }, { clipPath: 'inset(0 0 0 100%)' }], { duration: still ? BEAT * 5 : BEAT * 5, easing: 'linear' });
  },
};
