// fantasy: rings that are cut in the sheet. A ring is open where it sounds, and the light stays in the cut.
const TAU = Math.PI * 2, INKS = ['line', 'shine', 'shade', 'slot', 'lit', 'lit-high', 'brass', 'raised'];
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
/** A plug of the paper with a thin ring of old brass, between two dark lines. */
function plug(g, c, x, y, r) { const disc = (ink, r, dx = 0, dy = 0) => { g.fillStyle = ink; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }; disc(c.shade, r + 0.5, 1, 1.5); disc(c.slot, r); disc(c.brass, r - 1); disc(c.slot, r - 4); disc(c.raised, r - 5); }
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, arc = (r, a = 0, b = TAU) => { g.beginPath(); g.arc(x0, y0, r, a, b); g.stroke(); };
    // the scale of the wheel: a line for each five degrees, as the dial has it
    g.strokeStyle = c.line; g.lineWidth = 1; g.beginPath();
    for (let k = 0; k < 72; k++) { const a = k / 72 * TAU, x = Math.cos(a), y = Math.sin(a), to = R * (k % 6 ? 1.055 : 1.075); g.moveTo(x0 + x * R * 1.035, y0 + y * R * 1.035); g.lineTo(x0 + x * to, y0 + y * to); }
    g.stroke();
    for (const { radius: r } of rings) { g.lineWidth = 1; g.strokeStyle = c.shine; arc(r - 1.2); g.lineWidth = 1.5; g.strokeStyle = c.line; arc(r); }
    g.fillStyle = c.line; g.beginPath(); g.arc(x0, y0, 2.5, 0, TAU); g.fill();
    // where a note sounds the ring opens to both sides, and it shuts as the note goes
    for (const { radius: r, dots } of rings) for (const { at, level } of dots) if (level) {
      const a = at * TAU - TAU / 4, half = Math.min(TAU / 7, 44 / r) * Math.sqrt(level);
      g.strokeStyle = c.slot; g.lineWidth = 8; arc(r, a - half - 1.5 / r, a + half + 1.5 / r);
      g.strokeStyle = c.lit; g.lineWidth = 5; arc(r, a - half, a + half); g.strokeStyle = c['lit-high']; g.lineWidth = 2.5; arc(r, a - half * 0.7, a + half * 0.7);
    }
    for (const { radius: r, dots } of rings) for (const { at } of dots) { const a = at * TAU - TAU / 4; plug(g, c, x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, 9); }
  },
};
