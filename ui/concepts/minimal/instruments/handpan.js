// minimal: a piece is struck. Three beats of 80 ms: it goes in, it goes one unit too far, it stands. Then it comes back in steps while the note rings.
const UNIT = 6, BEAT = 80, RING = 1400, moves = new WeakMap();
const move = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    const stone = field.querySelector('.stone'), box = field.getBoundingClientRect(), deep = Math.max(1, Math.min(3 + Math.round(3 * note.strength), Math.floor(Math.min(box.width, box.height) * 0.2 / UNIT)));
    // the piece is knocked in, and the paper stands round it: more on the side where the hand came down
    const inn = n => { const side = v => Math.max(0, n + (n > 1 ? Math.round(v * 1.4) : 0)) * UNIT; return { clipPath: `inset(${side(-note.at.y)}px ${side(note.at.x)}px ${side(note.at.y)}px ${side(-note.at.x)}px)` }; };
    if (still) move(stone, [inn(1), inn(1)], { duration: RING });
    else {
      const first = BEAT * 3 / RING, keys = [{ ...inn(0), offset: 0 }, { ...inn(deep), offset: BEAT / 2 / RING }, { ...inn(deep + 1), offset: BEAT * 1.4 / RING }, { ...inn(deep), offset: first }];
      // each step stands, and then jumps
      for (let n = deep; n > 0; n--) { const at = first + (1 - first) * (deep - n + 1) / deep; keys.push({ ...inn(n), offset: at - 0.012 }, { ...inn(n - 1), offset: Math.min(1, at) }); }
      move(stone, keys, { duration: RING });
      // what touches it is cut back on that side: the line between two pieces stays
      for (const other of field.parentElement.querySelectorAll('.cut-of')) {
        const r = other.getBoundingClientRect(), dx = r.x >= box.right - 2 ? 1 : r.right <= box.x + 2 ? -1 : 0, dy = r.y >= box.bottom - 2 ? 1 : r.bottom <= box.y + 2 ? -1 : 0, near = Math.max(r.x - box.right, box.x - r.right, r.y - box.bottom, box.y - r.bottom) < 3;
        if (other !== field && near && !(dx && dy)) { const cut = `inset(${dy > 0 ? UNIT : 0}px ${dx < 0 ? UNIT : 0}px ${dy < 0 ? UNIT : 0}px ${dx > 0 ? UNIT : 0}px)`; if (moves.get(other.querySelector('.stone'))?.playState !== 'running') other.querySelector('.stone').animate([{ clipPath: 'inset(0)' }, { clipPath: cut, offset: 0.4 }, { clipPath: 'inset(0)' }], { duration: BEAT * 3 }); }
      }
    }
    if (note.by !== 'app') move(field.querySelector('.hand'), [{ clipPath: 'inset(0)' }, { clipPath: 'inset(0)', offset: 0.4 }, { clipPath: 'inset(0 0 0 100%)' }], { duration: BEAT * 5, easing: 'linear' });
  },
};
