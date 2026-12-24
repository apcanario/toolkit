// eightbit: wires, gulls, a pole and houses, on whole dots.
const DOT = 2, INKS = ['ink', 'bone', 'lamp', 'verdigris'];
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
/** A picture of letters: k ink, o bone, y lamp. */
function put(g, c, rows, x, y) { rows.forEach((row, v) => [...row].forEach((dot, u) => { const ink = { k: c.ink, o: c.bone, y: c.lamp }[dot]; if (ink) { g.fillStyle = ink; g.fillRect(x + u, y + v, 1, 1); } })); }
const GULL = ['.......kkkk...', '......koooook.', '......kookookk', 'kk....koooyyyk', 'kookkkkooookk.', '.koooooooook..', '..kkkoooook...', '....kkkkkk....', '.....k..k.....'];
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { lines, heights, stages, past, next, chosen } = view, d = v => Math.round(v / DOT), H = g.canvas.height, head = d(view.head), y = v => d(view.y(v)), roof = H - 17;
    for (const s of stages) {
      const a = d(s.from), b = d(s.to), own = s.stage === chosen?.stage;
      // a house as wide as its chord: a step in the roof, and three windows
      g.fillStyle = c.ink; g.fillRect(a + 1, roof, b - a - 2, H - roof); g.fillRect(a + 4, roof - 2, b - a - 8, 2);
      g.fillStyle = own ? c.lamp : c.verdigris; const n = Math.max(1, Math.floor((b - a - 6) / 7)), from = a + Math.round((b - a - (n * 7 - 3)) / 2); for (let i = 0; i < n; i++) { g.fillRect(from + i * 7, roof + 5, 4, 7); g.fillRect(from + i * 7 + 1, roof + 4, 2, 1); }
      if (own) { g.fillStyle = c.lamp; g.fillRect(a + 1, roof - 5, b - a - 2, 2); g.fillRect(a + 1, 0, b - a - 2, 3); for (let v = 6; v < roof - 8; v += 6) { g.fillRect(a + 1, v, 1, 3); g.fillRect(b - 2, v, 1, 3); } }
    }
    const walk = (points, k, a, b, dot) => { let i = 0; for (let x = Math.max(0, a); x <= b; x++) { while (i < points.length - 2 && points[i + 1][0] < x * DOT) i++; const [[x1, v1], [x2, v2]] = [points[i], points[i + 1]], f = Math.min(1, Math.max(0, (x * DOT - x1) / (x2 - x1 || 1))); dot(x, y(v1[k] + (v2[k] - v1[k]) * f)); } };
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      let was = null;
      for (const [ink, wide] of own ? [[c.ink, 6], [c.lamp, 4]] : [[c.ink, 4], [c.bone, 2]]) { was = null; g.fillStyle = ink; walk(past, k, 0, head, (x, v) => { const top = Math.min(v, was ?? v), foot = Math.max(v, was ?? v); g.fillRect(x, top - wide / 2, 1, foot - top + wide); was = v; }); }
      g.fillStyle = own ? c.lamp : c.ink; walk(next, k, head, d(view.w), (x, v) => { if (x % 4 < 1 + own) g.fillRect(x, v - 1, 1 + +own, 2); });
    }
    g.fillStyle = c.ink; g.fillRect(head - 1, 0, 3, H);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]); if (chosen?.line === k) { g.fillRect(head - 7, v - 2, 15, 6); g.fillStyle = c.lamp; g.fillRect(head - 6, v - 1, 13, 4); g.fillStyle = c.ink; } else g.fillRect(head - 6, v - 1, 13, 3); }
    for (let k = 0; k < lines; k++) put(g, c, GULL, head - 6, y(heights[k]) - 10 - +(chosen?.line === k));
  },
};
