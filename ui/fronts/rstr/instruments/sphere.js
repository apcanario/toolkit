// rstr: a ball in three strips. The strips stand, and the figure of the ball goes round under them: two leaves from pole to pole and the lines between them.
const TAU = Math.PI * 2, STEPS = 36, LINES = 12;
/** A line from pole to pole, x y z x y z …, at an angle round the ball. */
const pole = turn => Array.from({ length: STEPS + 1 }, (_, i) => { const a = i / STEPS * Math.PI, r = Math.sin(a); return [Math.cos(turn) * r, Math.cos(a), Math.sin(turn) * r]; }).flat();
const WAYS = Array.from({ length: LINES }, (_, i) => pole(i / LINES * TAU));
const sheets = new WeakMap();
export const look = {
  frame(part, b) {
    const { g, R, k, W, H } = b, main = b.ink('--main'), plate = b.ink('--plate'), dealt = part.querySelector('[data-print]');
    if (!main || !dealt.children.length) return true; // the colours come with the style sheet
    const strips = [...dealt.children].map(s => [s.getAttribute('color'), ...[...s.children].map(p => p.getAttribute('fill'))]), high = 2 * R / 3;
    const bands = (g, colour) => { for (let i = 0; i < 3; i++) { g.fillStyle = strips[i][colour]; g.fillRect(-R - 2, -R + high * i - (i ? 0 : 60), 2 * R + 4, high + (i % 2 ? 0 : 60)); } };
    const ball = () => { g.beginPath(); g.arc(0, 0, R, 0, TAU); };
    // the ink of a strip is that of the place and not of the point: all is drawn one time in one colour on a sheet beside, and then the three inks go over it
    const inked = (colour, paint) => {
      let s = sheets.get(part); if (!s) sheets.set(part, s = document.createElement('canvas').getContext('2d'));
      const w = Math.ceil(W * k), h = Math.ceil(H * k); if (s.canvas.width !== w || s.canvas.height !== h) Object.assign(s.canvas, { width: w, height: h });
      s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1; s.clearRect(0, 0, w, h); s.setTransform(k, 0, 0, k, w / 2, h / 2);
      paint(s); s.globalAlpha = 1; s.globalCompositeOperation = 'source-atop'; bands(s, colour); g.globalAlpha = 1; g.drawImage(s.canvas, -w / 2 / k, -h / 2 / k, w / k, h / k);
    };
    g.save(); ball(); g.clip(); bands(g, 0); g.restore();
    // two leaves of the second ink, a sixth of the ball each. A leaf is drawn as the many quarters of its two sides that are in front
    inked(2, s => { s.save(); s.beginPath(); s.arc(0, 0, R, 0, TAU); s.clip(); for (const at of [0, LINES / 2]) for (let q = 0; q < 8; q++) { const [m, n] = [q, q + 1].map(v => pole((at + v / 4) / LINES * TAU)); s.beginPath(); for (let j = 0; j < STEPS; j++) { const p = [[m, j], [m, j + 1], [n, j + 1], [n, j]].map(([l, i]) => { const [x, y, z] = b.turn(l[3 * i], l[3 * i + 1], l[3 * i + 2]); return [x * R, -y * R, z]; }); if (p.some(v => v[2] < 0)) continue; p.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); } s.fill(); s.lineWidth = .6; s.stroke(); } s.restore(); });
    inked(1, s => { s.lineWidth = 1; s.globalAlpha = .55; s.beginPath(); for (const line of WAYS) b.line(s, line, true); s.stroke(); });
    const sign = (by, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * by + more), faint = a => b.dim > .4 && a < .34 ? .3 : 1;
    inked(1, s => b.dust(s, { colour: () => main, size: 1.5, alpha: a => a < .1 ? 0 : faint(a) }));
    // the two cuts, and the line round the ball
    g.globalAlpha = 1; g.fillStyle = plate; for (const y of [-high / 2, high / 2]) { const x = Math.sqrt(R * R - y * y) + 1; g.fillRect(-x, y - 1, 2 * x, 2); }
    g.strokeStyle = b.ink('--edge'); g.lineWidth = 1.5; ball(); g.stroke();
    // a point with a name: its sign is whole, in the ink of the strip that its middle is in, with a line of that paper round it
    for (let n = 0; n < 3; n++) {
      const pick = i => b.named[i] && i !== b.chosen && Math.max(0, Math.min(2, Math.floor((b.y[i] + R) / high))) === n;
      b.dots(g, { back: false, pick, shape: sign(1.7, 4.4), paint(g, q, a) { if (faint(a) < 1) return; g.globalAlpha = 1; g.fillStyle = strips[n][0]; g.fill(); } });
      b.dots(g, { back: false, pick, shape: (g, x, y, r, i) => sign(b.bright(i) ? 1.7 : 1, 2)(g, x, y, r, i), paint(g, q, a) { g.globalAlpha = faint(a); g.fillStyle = strips[n][1]; g.fill(); } });
    }
    g.globalAlpha = 1;
    if (b.links.length) for (const [colour, wide] of [[plate, 3.6], [main, 1.3]]) { if (colour === plate && b.slow > 1) continue; g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.stroke(); }
    if (b.chosen >= 0 && b.z[b.chosen] > -.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const [colour, r] of [[plate, 19], [main, 16]]) { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      for (const ring of b.rings) for (const [colour, wide] of [[plate, 4], [main, 1.8]]) { g.globalAlpha = Math.min(1, ring.alpha * 1.4); g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); g.arc(x, y, ring.r + 11, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = b.ink('--on-main'); g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 7.5); g.fill();
    }
  },
};
