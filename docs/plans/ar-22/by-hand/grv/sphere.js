// grv: a trackball in its well. The well and its ticks stand; the ball has dimples in rows, and lamps in them.
const TAU = Math.PI * 2, DIMPLES = Array.from({ length: 330 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 330, r = Math.sqrt(1 - y * y), t = i * 2.39996; return [Math.cos(t) * r, y, Math.sin(t) * r]; });
export const look = {
  frame(part, b) {
    const { g, R, v } = b, win = b.ink('--win'), orange = b.ink('--orange'), track = b.ink('--track'), cap = b.ink('--wtx');
    if (!win || !orange) return true; // the colours come with the style sheet
    const round = r => { g.beginPath(); g.arc(0, 0, r, 0, TAU); }, W = Math.max(R, b.R0) + 11;
    // the well in the plate: its lower edge has the light
    g.globalAlpha = 1; round(W); g.fillStyle = track; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(0, 0, W, TAU * 0.52, TAU * 0.98); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(0, 0, W, 0.06, TAU / 2 - 0.06); g.stroke();
    // the ticks: as many are lit as the ball is near
    const lit = (b.zoom - 0.6) / 2.8, from = TAU * 0.375, long = TAU * 0.75; g.lineCap = 'round'; g.lineWidth = 2.5;
    for (let i = 0; i <= 40; i++) { const a = from + i / 40 * long, on = i / 40 <= lit + 0.001; g.strokeStyle = on ? orange : b.ink('--mut'); g.globalAlpha = on ? 1 : 0.35; g.beginPath(); g.moveTo(Math.cos(a) * (W + 5), Math.sin(a) * (W + 5)); g.lineTo(Math.cos(a) * (W + 10), Math.sin(a) * (W + 10)); g.stroke(); }
    const wire = (front, alpha) => { g.strokeStyle = b.ink(front ? '--wtx' : '--mut'); g.lineWidth = 1.2; g.globalAlpha = alpha * b.hush; g.beginPath(); b.quiet(g, front); g.stroke(); g.globalAlpha = 1; };
    wire(false, 0.14);
    // the ball: dark, dull, with a soft light at the top left and its own shade in the well
    g.globalAlpha = 1; round(R + 4); g.fillStyle = 'rgba(0,0,0,.24)'; g.fill();
    const c = g.createRadialGradient(-R * 0.42, -R * 0.5, 0, -R * 0.1, -R * 0.12, R * 1.12); c.addColorStop(0, 'rgba(255,255,255,.46)'); c.addColorStop(0.34, 'rgba(255,255,255,.2)'); c.addColorStop(0.7, 'rgba(255,255,255,.03)'); c.addColorStop(1, 'rgba(0,0,0,.5)');
    round(R); g.fillStyle = win; g.fill(); round(R); g.fillStyle = c; g.fill();
    const hole = b.word(b.ink('--dimple')), light = b.word('#fff'), r = R * 0.024;
    b.write(g, 'dimples', put => { for (const [x, y, z] of DIMPLES) { b.turn(x, y, z); if (v[2] < 0.14) continue; const X = v[0] * R, Y = -v[1] * R, s = r * (0.55 + 0.45 * v[2]); put(X + 1, Y + 1.2, s, light, 0.42 * Math.max(0.1, 0.5 - 0.6 * X / R - 0.6 * Y / R)); put(X, Y, s, hole, 1); } });
    b.dust(g, { colour: () => b.ink('--led'), size: 1.1, alpha: a => a * 0.9 });
    wire(true, 0.36);
    if (b.links.length) for (let q = 0; q < b.groups.length; q++) { g.beginPath(); for (const l of b.links) if (l.group === q) b.bow(g, l, true); g.globalAlpha = 1; g.lineWidth = 1.8; g.strokeStyle = b.hue(q); g.stroke(); }
    // the lamps: a seat, the light, and its middle
    const own = i => b.named[i] && i !== b.chosen, lamp = (k, more) => (g, x, y, r) => { const s = r * k + more; g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); }, faint = a => b.dim > 0.4 && a < 0.34 ? 0.3 : 1;
    b.dots(g, { back: false, pick: own, shape: lamp(2.6, 1), paint(g, q, alpha) { g.globalAlpha = 0.2 * faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.25 + 1 + (b.state[i] ? 1 : 0)), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    b.dots(g, { back: false, pick: i => own(i) && b.r[i] > 1.6 && !b.state[i], shape: lamp(0.5, 0), paint(g, q, alpha) { g.globalAlpha = 0.65 * faint(alpha); g.fillStyle = 'white'; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.lineWidth = 1.8; g.strokeStyle = orange; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); g.beginPath(); g.arc(x, y, r.r + 7, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; for (const [s, colour] of [[12, win], [10.5, cap], [6, orange]]) { g.fillStyle = colour; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
  },
};
