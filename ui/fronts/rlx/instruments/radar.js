// rlx: balls on whole dots. A hit: the rim of the ball is light, and four dots stand off from it, by one dot and then by two.
const DOT = 3, TAU = Math.PI * 2, BALLS = ['coral', 'body-blue', 'brick-6', 'blue', 'brick-3'], INKS = [...BALLS, 'ink', 'keel', 'foam', 'on-body', 'pool-ring', 'deep', 'sand', 'sand-wall', 'shade-target'];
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
const kept = new WeakMap();
/** What stands still is drawn one time for each size and each set of inks. */
function stands(g, key, paint) {
  let one = kept.get(g);
  if (one?.key !== key) { one = { key, on: Object.assign(document.createElement('canvas'), { width: g.canvas.width, height: g.canvas.height }) }; const p = one.on.getContext('2d'); p.setTransform(g.getTransform()); paint(p); kept.set(g, one); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(one.on, 0, 0); g.restore();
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
    const { rings, marks, side } = view, x0 = Math.floor((view.left + view.centre) / DOT), y0 = Math.floor((view.top + view.centre) / DOT), at = (t, r) => [Math.round(x0 + Math.sin(t * TAU) * r / DOT), Math.round(y0 - Math.cos(t * TAU) * r / DOT)], line = `color-mix(in srgb, ${c.ink} 42%, ${c.sand})`;
    stands(g, `${view.w} ${view.h} ${rings.length} ${c.sand}${c.ink}`, p => {
      p.fillStyle = line; for (const { radius: r } of rings) { const n = Math.round(TAU * r / DOT / 3); for (let i = 0; i < n; i++) p.fillRect(...at(i / n, r), 1, 1); }
      p.fillStyle = c.ink; p.fillRect(x0 - 1, y0, 3, 1); p.fillRect(x0, y0 - 1, 1, 3);
    });
    for (const { at: t, on } of marks) {
      const [x, y] = at(t, side * 0.465);
      g.fillStyle = c['pool-ring']; disc(g, x, y, 4); g.fillStyle = c.deep; disc(g, x, y, 3);
      if (on) ball(g, x, y, 3, c.foam, c.keel, c);
    }
    rings.forEach(({ radius: r, dots }, i) => {
      const ink = c[BALLS[i % 5]];
      for (const { at: t, level } of dots) {
        const step = DOT / (TAU * r), [x, y] = at(t, r), many = Math.min(18, Math.floor(0.3 / step));
        // its way: two dots wide, then one, then every second one
        g.fillStyle = ink; for (let n = 1; n <= many; n++) { const f = n / many; if (f > 0.66 && n % 2) continue; const [a, b] = at(t - n * step, r); if (f < 0.4) g.fillRect(a - 1, b - 1, 2, 2); else g.fillRect(a, b, 1, 1); }
        ball(g, x, y, 3, ink, level > 0.25 ? c.foam : c['on-body'], c);
        if (level > 0) { const far = level > 0.66 ? 4 : level > 0.33 ? 5 : 0; if (far) { g.fillStyle = c.ink; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(x + a * far, y + b * far, 1, 1); } }
      }
    });
  },
};
