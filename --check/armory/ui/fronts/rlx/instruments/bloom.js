// rlx: lines, balls and a post, on whole dots.
const DOT = 3, BALLS = ['coral', 'blue', 'brick-6', 'body-blue', 'brick-3'], INKS = [...BALLS, 'ink', 'keel', 'foam', 'on-body', 'light-on', 'sky-top', 'shade-target'];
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
const row = (r, y) => Math.floor(Math.sqrt((r + 0.4) ** 2 - y * y));
const disc = (g, x, y, r) => { for (let v = -r; v <= r; v++) g.fillRect(x - row(r, v), y + v, 2 * row(r, v) + 1, 1); };
/** A ball: its rim, its body, a dark line at the foot and a light at the top. */
function ball(g, x, y, r, ink, rim, c) {
  g.fillStyle = rim; disc(g, x, y, r);
  g.fillStyle = ink; disc(g, x, y, r - 1);
  g.fillStyle = `color-mix(in srgb, ${ink} 62%, ${c['shade-target']})`; g.fillRect(x - 1, y + r - 1, 3, 1); g.fillRect(x + r - 1, y - 1, 1, 3);
  g.fillStyle = c.foam; g.fillRect(x - 1, y - 1, 1, 1);
  if (r > 3) g.fillRect(x - 1, y - 2, 2, 1);
}
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { lines, heights, stages, past, next, chosen } = view, d = v => Math.round(v / DOT), H = g.canvas.height, head = d(view.head), y = v => d(view.y(v));
    for (const s of stages) {
      const a = d(s.from), b = d(s.to);
      if (s.stage === chosen?.stage) { g.fillStyle = c['light-on']; g.fillRect(a, 0, b - a, H); g.fillStyle = c.ink; g.fillRect(a, H - 6, b - a, 2); g.fillRect(a, 0, b - a, 2); for (let v = 4; v < H - 8; v += 4) { g.fillRect(a, v, 1, 2); g.fillRect(b, v, 1, 2); } }
      g.fillStyle = `color-mix(in srgb, ${c.ink} 45%, ${c['sky-top']})`; for (let v = 3; v < H - 8; v += 4) g.fillRect(a, v, 1, 1);
      g.fillStyle = c.ink; g.fillRect(a - 1, H - 8, 3, 4);
    }
    /** The height of a line at each dot from a to b: the points are 3 px apart, and here each dot has its own. */
    const walk = (points, k, a, b, put) => { let i = 0; for (let x = Math.max(0, a); x <= b; x++) { while (i < points.length - 2 && points[i + 1][0] < x * DOT) i++; const [[x1, v1], [x2, v2]] = [points[i], points[i + 1]], f = Math.min(1, Math.max(0, (x * DOT - x1) / (x2 - x1 || 1))); put(x, y(v1[k] + (v2[k] - v1[k]) * f)); } };
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, wide = own ? 4 : 2, ink = c[BALLS[k % 5]];
      let was = null;
      for (const [rim, by] of [[c['on-body'], 1], [ink, 0]]) { if (by && !own) continue; was = null; g.fillStyle = rim; walk(past, k, 0, head, (x, v) => { const top = Math.min(v, was ?? v), foot = Math.max(v, was ?? v); g.fillRect(x, top - (wide >> 1) - by, 1, foot - top + wide + 2 * by); was = v; }); }
      // the dots go up and down with the line too, so that no step of it is a gap
      let n = 0; was = null; g.fillStyle = `color-mix(in srgb, ${ink} 66%, ${c.ink})`; walk(next, k, head, d(view.w), (x, v) => { const from = was ?? v, to = v < from ? -1 : 1; for (let q = was === null || v === from ? v : from + to; ; q += to) { if (own ? n % 4 < 2 : n % 3 === 0) g.fillRect(x, q - +own, 1 + +own, 1 + +own); n++; if (q === v) break; } was = v; });
    }
    g.fillStyle = c['on-body']; g.fillRect(head - 1, 0, 3, H); g.fillStyle = c.foam; g.fillRect(head, 0, 1, H);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), own = chosen?.line === k; if (own) { g.fillStyle = c.ink; disc(g, head, v, 5); g.fillStyle = c['sky-top']; disc(g, head, v, 4); } ball(g, head, v, 3, c[BALLS[k % 5]], c['on-body'], c); }
  },
};
