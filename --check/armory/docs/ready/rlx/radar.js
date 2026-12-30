// rlx: balls on whole dots. A hit: a ring of dots stands round the ball, breaks into eight pieces, then four, and is gone.
const DOT = 3, TAU = Math.PI * 2, BALLS = ['coral', 'body-blue', 'brick-6', 'blue', 'brick-3'], INKS = [...BALLS, 'ink', 'keel', 'foam', 'on-body', 'rim-of', 'sand', 'shade-target'];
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
  key += ` ${g.canvas.width} ${g.canvas.height}`; // a page that is made larger has more dots in the same size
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
/** The dots of the ring of a hit, 5 from the middle: each with its turn in eighths. */
const HOOP = Array.from({ length: 225 }, (_, n) => [n % 15 - 7, Math.floor(n / 15) - 7]).filter(([a, b]) => Math.abs(Math.hypot(a, b) - 5.2) < 0.55).map(([a, b]) => [a, b, (Math.atan2(b, a) / TAU * 8 + 8.5) % 8]);
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { rings, marks, side } = view, x0 = Math.floor((view.left + view.centre) / DOT), y0 = Math.floor((view.top + view.centre) / DOT), at = (t, r) => [Math.round(x0 + Math.sin(t * TAU) * r / DOT), Math.round(y0 - Math.cos(t * TAU) * r / DOT)], line = `color-mix(in srgb, ${c.ink} 62%, ${c.sand})`;
    stands(g, `${view.w} ${view.h} ${rings.length} ${c.sand}${c.ink}`, p => {
      p.fillStyle = line; for (const { radius: r } of rings) { const n = Math.round(TAU * r / DOT / 3); for (let i = 0; i < n; i++) p.fillRect(...at(i / n, r), 1, 1); }
      p.fillStyle = c.ink; p.fillRect(x0 - 1, y0, 3, 1); p.fillRect(x0, y0 - 1, 1, 3);
    });
    for (const { at: t, on } of marks) {
      const [x, y] = at(t, side * 0.465);
      // the cushion is open behind a mark
      g.fillStyle = c.sand; g.fillRect(x - 5, y - 5, 11, 11);
      const button = (by, ink) => { g.fillStyle = ink; g.fillRect(x - by, y - by + 1, 2 * by + 1, 2 * by - 1); g.fillRect(x - by + 1, y - by, 2 * by - 1, 2 * by + 1); };
      button(3, on ? c['rim-of'] : line); button(2, on ? c.coral : c.sand);
      if (on) { g.fillStyle = c.foam; g.fillRect(x - 1, y - 2, 3, 1); g.fillStyle = `color-mix(in srgb, ${c.coral} 62%, ${c['shade-target']})`; g.fillRect(x - 1, y + 2, 3, 1); }
    }
    rings.forEach(({ radius: r, dots }, i) => {
      const ink = c[BALLS[i % 5]];
      for (const { at: t, level } of dots) {
        const step = DOT / (TAU * r), [x, y] = at(t, r), many = Math.min(18, Math.floor(0.3 / step));
        // its way: two dots wide, then one, then every second one
        g.fillStyle = ink; for (let n = 1; n <= many; n++) { const f = n / many; if (f > 0.66 && n % 2) continue; const [a, b] = at(t - n * step, r); if (f < 0.4) g.fillRect(a - 1, b - 1, 2, 2); else g.fillRect(a, b, 1, 1); }
        if (level > 0.12) {
          g.fillStyle = c.ink; for (const [a, b, turn] of HOOP) if (level > 0.55 || Math.abs(turn % 1 - 0.5) < 0.3 && (level > 0.33 || Math.floor(turn) % 2)) g.fillRect(x + a, y + b, 1, 1);
        }
        ball(g, x, y, 3, ink, c['on-body'], c);
      }
    });
  },
};
