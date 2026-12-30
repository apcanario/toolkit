// rlx: pegs on a shelf, on whole dots.
const DOT = 3, BALLS = ['coral', 'blue', 'brick-6', 'body-blue', 'brick-3'], INKS = [...BALLS, 'ink', 'foam', 'on-body', 'sand', 'shade-target', 'sand-wall'];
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
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part), d = v => Math.round(v / DOT);
    g.fillStyle = c.ink; g.fillRect(0, 8, g.canvas.width, 1);
    for (const { x, on } of clearOf(view, 13)) g.fillRect(d(x), on ? 3 : 7, 1, on ? 5 : 1);
    for (const { i, x } of view.notes) {
      const ink = c[BALLS[i % 5]], a = d(x);
      if (other[i]) { g.fillStyle = c['on-body']; g.fillRect(a - 3, 0, 7, 9); g.fillStyle = c.foam; g.fillRect(a - 2, 1, 5, 7); g.fillStyle = c.ink; g.fillRect(a - 2, 7, 5, 1); }
      else { g.fillStyle = c.sand; g.fillRect(a - 2, 0, 5, 8); g.fillStyle = c.ink; g.fillRect(a - 1, 0, 3, 8); g.fillStyle = ink; g.fillRect(a - 1, 1, 3, 6); }
    }
  },
};
