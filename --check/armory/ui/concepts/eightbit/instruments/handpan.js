// eightbit: the windows are discs of whole dots for the size that the part gives them. The blind is up for some pictures, and comes down a slat at a time. Twelve pictures a second.
const DOT = 2, FRAME = 1000 / 12, sized = new WeakMap();
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
/** A disc of whole dots as a polygon in px: down the right side and up the left one. cut: dots less on each side. */
function round(n, cut = 0) {
  const r = n / 2 - cut, right = [], left = [];
  for (let y = 0; y < n; y++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - (y + 0.5 - n / 2) ** 2)) + 0.5); if (!w) continue; for (const e of [y, y + 1]) { right.push([(n / 2 + w) * DOT, e * DOT]); left.unshift([(n / 2 - w) * DOT, e * DOT]); } }
  return `polygon(${[...right, ...left].map(([x, y]) => `${x}px ${y}px`).join(', ')})`;
}
const put = (el, box, place) => { const n = Math.floor(box / DOT / 2) * 2, gap = Math.round((box - n * DOT) / 2 / DOT) * DOT; el.style.setProperty('--n', `${n * DOT}px`); el.style.setProperty('--left', `${gap + place[0]}px`); el.style.setProperty('--up', `${gap + place[1]}px`); el.style.setProperty('--round', round(n)); el.style.setProperty('--round-hole', round(n, 2)); el.style.setProperty('--round-in', round(n - 4)); };
export const look = {
  frame(part, fields) {
    const pan = part.querySelector('.wall-of'), wide = pan.clientWidth;
    if (!wide || sized.get(pan) === wide) return;
    sized.set(pan, wide);
    put(pan, wide, [0, 0]);
    // the dots of a window stand on the dots of the tile
    const home = part.getBoundingClientRect(), even = v => Math.round(v / DOT) * DOT - v;
    for (const { el } of fields) { const r = el.getBoundingClientRect(); put(el, r.width, [even(r.x - home.x), even(r.y - home.y)]); }
  },
  hit(field, note, still) {
    if (note.by === 'app') return;
    // it does not go up all the way: the light is a band under it. The large window keeps a third, a small one a slat
    const roll = field.querySelector('.roll'), up = Math.round(roll.offsetHeight / 8 * (roll.offsetHeight > 80 ? 0.66 : 0.86)) * 8, open = 2 + Math.round(note.strength), down = 3, all = open + down, step = (f, y) => ({ offset: Math.min(1, f / all), easing: 'step-end', ...(still ? { clipPath: 'inset(0 0 66% 0)' } : { transform: `translateY(${-y}px)` }) });
    run(roll, [step(0, up), ...Array.from({ length: down }, (_, i) => step(open + i, Math.round(up / 8 * (1 - (i + 1) / (down + 1))) * 8)), step(all, 0)], { duration: all * FRAME });
  },
};
