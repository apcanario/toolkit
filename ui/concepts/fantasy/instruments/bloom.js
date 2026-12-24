// fantasy: grooves, a rail and bosses. The light comes from the top left.
const TAU = Math.PI * 2, INKS = ['stone-lit', 'stone-deep', 'scribe', 'shine', 'shade', 'edge', 'flame', 'heart', 'rim', 'brass', 'hand'];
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
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view;
    for (const s of stages) {
      g.fillStyle = c.scribe; g.fillRect(s.from - 0.5, 10, 1, h - 20); g.fillStyle = c.shine; g.fillRect(s.from + 0.5, 10, 1, h - 20);
      if (s.stage === chosen?.stage) {
        const [x, wide] = [s.from + 3, s.to - s.from - 6];
        g.fillStyle = c.shade; g.beginPath(); g.roundRect(x + 2, 10, wide, h - 16, 5); g.fill(); g.fillStyle = c['stone-lit']; g.beginPath(); g.roundRect(x, 7, wide, h - 15, 5); g.fill();
        g.strokeStyle = c.shine; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x + 1, 8, wide - 2, h - 17, 4); g.stroke(); g.strokeStyle = c.brass; g.lineWidth = 2; g.beginPath(); g.roundRect(x, 7, wide, h - 15, 5); g.stroke();
      }
    }
    const groove = (points, k, wide) => { way(g, points, k, v => y(v) + 1.4); g.strokeStyle = c.shine; g.lineWidth = wide; g.stroke(); way(g, points, k, y); g.strokeStyle = c['stone-deep']; g.stroke(); way(g, points, k, v => y(v) - wide * 0.32); g.strokeStyle = c.shade; g.lineWidth = 2.2; g.stroke(); };
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, wide = own ? 13 : 9;
      groove(next, k, wide); groove(past, k, wide);
      for (const [ink, w] of [[c.rim, wide - 1.5], [c.flame, wide - 4], [c.heart, own ? 6 : 2]]) { way(g, past, k, y); g.strokeStyle = ink; g.lineWidth = w; g.stroke(); }
    }
    g.fillStyle = c.shade; g.fillRect(head - 1, 0, 6, h);
    const rail = g.createLinearGradient(head - 3, 0, head + 3, 0); rail.addColorStop(0, c.brass); rail.addColorStop(0.35, c.heart); rail.addColorStop(0.6, c.brass); rail.addColorStop(1, `color-mix(in srgb, ${c.brass} 60%, #000)`);
    g.fillStyle = rail; g.fillRect(head - 3, 0, 6, h);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k, r = own ? 15 : 12, boss = g.createRadialGradient(head - r * 0.36, v - r * 0.42, 0, head, v, r);
      g.fillStyle = c.shade; g.beginPath(); g.arc(head + 2, v + 3, r + 0.5, 0, TAU); g.fill();
      if (own) { g.fillStyle = c.heart; g.beginPath(); g.arc(head, v, r + 4, 0, TAU); g.fill(); g.strokeStyle = c.hand; g.lineWidth = 1.5; g.stroke(); }
      boss.addColorStop(0, c.heart); boss.addColorStop(0.45, c.brass); boss.addColorStop(1, `color-mix(in srgb, ${c.brass} 58%, #000)`);
      g.fillStyle = boss; g.beginPath(); g.arc(head, v, r, 0, TAU); g.fill(); g.strokeStyle = c.shade; g.lineWidth = 1; for (const s of [0.42, 0.74]) { g.beginPath(); g.arc(head, v, r * s, 0, TAU); g.stroke(); }
    }
  },
};
