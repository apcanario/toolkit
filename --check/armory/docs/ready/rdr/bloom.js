// rdr: the bloom side of the app, line for line (screen.js:45-70), without its clouds.
const TAU = Math.PI * 2, HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = [...HUES, 'tx', 'net', 'rule-of', 'foot-of', 'head-of', 'to-come', 'near', 'pick'];
/** The canvas in the size of the view, empty, and the inks of the look. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 9 || H < 9 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c];
}
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); };
/** The same ink with no strength, so that a light goes out in its own tone. */
const clear = (g, ink) => { g.fillStyle = ink; const s = g.fillStyle; return s[0] === '#' ? `${s}00` : s.startsWith('rgba') ? s.replace(/[\d.]+\)$/, '0)') : s.replace(/( \/ [\d.]+)?\)$/, ' / 0)'); };
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, head, y, lines, heights, stages, past, next, chosen } = view, st = Math.min(w, h) / 16, hair = (x1, y1, x2, y2) => { g.moveTo(x1, y1); g.lineTo(x2, y2); }, x0 = Math.round(head) + 0.5;
    g.strokeStyle = c.net; g.beginPath();
    for (let x = (w / 2) % st; x < w; x += st) hair(Math.round(x) + 0.5, 0, Math.round(x) + 0.5, h);
    for (let v = (h / 2) % st; v < h; v += st) hair(0, Math.round(v) + 0.5, w, Math.round(v) + 0.5);
    g.stroke();
    if (chosen) { g.fillStyle = c.orange; g.globalAlpha = +c.pick; for (const s of stages) if (s.stage === chosen.stage) g.fillRect(s.from, 0, s.to - s.from, h); g.globalAlpha = 1; }
    g.setLineDash([2, 5]); g.strokeStyle = c['rule-of']; g.beginPath(); for (const s of stages) hair(Math.round(s.from) + 0.5, 0, Math.round(s.from) + 0.5, h); g.stroke(); g.setLineDash([]);
    g.fillStyle = c['foot-of']; for (const s of stages) g.fillRect(Math.round(s.from) - 6, h - 16, 12, 3);
    for (let k = 0; k < lines; k++) for (const [points, alpha, wide] of [[past, 0.9, 1.6], [next, +c['to-come'], 1.2]]) { g.strokeStyle = c[HUES[k % 6]]; g.globalAlpha = alpha; g.lineWidth = chosen?.line === k ? wide + 1.4 : wide; way(g, points, k, y); g.stroke(); }
    g.globalAlpha = 1; g.lineWidth = 1;
    g.strokeStyle = c['head-of']; g.beginPath(); hair(x0, 0, x0, h); g.stroke();
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), hue = c[HUES[k % 6]], glow = g.createRadialGradient(head, v, 0, head, v, 18);
      glow.addColorStop(0, hue); glow.addColorStop(1, clear(g, hue));
      g.globalAlpha = +c.near; g.fillStyle = glow; g.beginPath(); g.arc(head, v, 18, 0, TAU); g.fill();
      g.globalAlpha = 1; g.fillStyle = hue; g.fillRect(Math.round(head) - 3, Math.round(v) - 3, 7, 7);
    }
    if (chosen?.line >= 0) { g.strokeStyle = c.tx; g.strokeRect(Math.round(head) - 8.5, Math.round(y(heights[chosen.line])) - 8.5, 17, 17); }
  },
};
