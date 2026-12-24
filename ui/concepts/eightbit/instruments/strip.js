// eightbit: gulls on a roof, on whole dots.
const DOT = 2, INKS = ['ink', 'bone', 'lamp', 'rust'];
/** The canvas in whole dots, empty, and the inks of the look: a dot of it is DOT px of the page. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), W = Math.ceil(w / DOT), H = Math.ceil(h / DOT), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 5 || H < 5 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) { canvas.width = W; canvas.style.width = `${W * DOT}px`; }
  if (canvas.height !== H) { canvas.height = H; canvas.style.height = `${H * DOT}px`; }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
  return [g, c];
}
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
/** The steps, but for the short ones that touch a note. */
const clearOf = ({ ticks, notes }, by) => ticks.filter(t => t.on || notes.every(n => Math.abs(n.x - t.x) > by));
/** A picture of letters: k ink, o bone, y lamp. */
function put(g, c, rows, x, y) { rows.forEach((row, v) => [...row].forEach((dot, u) => { const ink = { k: c.ink, o: c.bone, y: c.lamp }[dot]; if (ink) { g.fillStyle = ink; g.fillRect(x + u, y + v, 1, 1); } })); }
const GULL = ['....kkk..', '...kooook', '...koooyy', 'kkkkooook', 'koooooook', '.kooooook', '..kooook.', '...kkkk..', '....k.k..'], DOOR = ['..kkkkk..', '.kyyyyyk.', 'kyyyyyyyk', 'kyykkkyyk', 'kyyyyyyyk', 'kyykkkyyk', 'kyyyyyyyk', 'kyyyyyykk', 'kyyyyyyyk', 'kyykkkyyk', 'kyyyyyyyk', 'kyykkkyyk', 'kyyyyyyyk', 'kkkkkkkkk'];
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part), d = v => Math.round(v / DOT);
    g.fillStyle = c.ink; g.fillRect(0, 10, g.canvas.width, 4);
    for (const { x, on } of clearOf(view, 12)) { g.fillStyle = on ? c.lamp : c.bone; g.fillRect(d(x) - +on, on ? 11 : 12, on ? 3 : 1, on ? 3 : 1); if (on) { g.fillStyle = c.ink; g.fillRect(d(x), 1, 1, 9); } }
    for (const { i, x } of view.notes) put(g, c, other[i] ? DOOR : GULL, d(x) - 4, other[i] ? 0 : 1);
  },
};
