// rdr: the radar on a canvas, drawn with the sums of the app's screen.js. The place of a dot at rest is that of its live field.
const TAU = Math.PI * 2, HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = [...HUES, 'tx', 'mut', 'lattice', 'range', 'tick', 'trigger', 'sweep', 'cloud'], STRIP = 34;
const ease = x => 1 - (1 - x) ** 2.4;
export const look = {
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, H = box.height, w = Math.round(W * k), h = Math.round(H * k);
    if (w < 40 || h < 80) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d'), style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()])), S = Math.min(W, H - STRIP), cx = W / 2, cy = (H - STRIP) / 2, R = S * 0.425;
    if (!c.tx) return false;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const ring = +part.dataset.ring || 1.4;
    const dots = fields.map((f, i) => {
      const r = f.el.getBoundingClientRect(), x = r.x + r.width / 2 - box.x - cx, y = r.y + r.height / 2 - box.y - cy, share = f.note && f.level ? Math.min(1, Math.max(0, now - f.note.time) / 1000 / ring) : 1;
      return { ...f, r: Math.hypot(x, y), a: Math.atan2(y, x), hue: c[HUES[i % 6]], v: f.note ? f.level / f.note.strength : 0, share, app: f.note?.by === 'app', mid: f.el.hasAttribute('data-centre') };
    });
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); g.globalAlpha = 1; };
    // the chord as weather: the colour of what sounds
    for (const d of dots) if (d.v > 0) { const x = cx + Math.cos(d.a) * d.r * 0.7, y = cy + Math.sin(d.a) * d.r * 0.7, cloud = g.createRadialGradient(x, y, 0, x, y, S * 0.6); cloud.addColorStop(0, d.hue); cloud.addColorStop(1, 'transparent'); g.globalAlpha = parseFloat(c.cloud) / 100 * 1.3 * d.v; g.fillStyle = cloud; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    g.save(); g.translate(cx, cy);
    // the furniture: the scale of the rim, the spokes, the range rings
    for (let q = 0; q < 64; q++) { const a = q / 64 * TAU, r0 = R + S * 0.022, r1 = r0 + S * (q % 8 ? 0.008 : 0.02); line(c.tick, 1, q % 8 ? 0.5 : 1, () => { g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }); }
    line(c.lattice, 1, 1, () => { for (let q = 0; q < 24; q++) { const a = q / 24 * TAU; g.moveTo(Math.cos(a) * R * 0.06, Math.sin(a) * R * 0.06); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } });
    // a finger that is down holds the hand of the radar
    for (const d of dots) if (d.down && !d.mid) line(c.sweep, 1, 1, () => { g.moveTo(0, 0); g.lineTo(Math.cos(d.a) * (R + S * 0.022), Math.sin(d.a) * (R + S * 0.022)); });
    // rings that breathe with their note
    for (const [i, d] of dots.entries()) {
      if (d.mid) continue;
      const wave = still || d.app ? 0 : d.v * S * 0.021;
      line(d.hue, 1 + d.v * 1.4, 0.36 + d.v * 0.6, () => {
        if (!wave) return g.arc(0, 0, d.r, 0, TAU);
        for (let q = 0; q <= 144; q++) { const t = q / 144 * TAU, r = d.r + wave * Math.sin(6 * t + now / 1000 * 9 + i * 1.7); g.lineTo(Math.cos(t) * r, Math.sin(t) * r); }
      });
    }
    // the tail swells and thins back; the dot goes one time round and comes home
    for (const d of dots) {
      if (d.mid) continue;
      const runs = d.v > 0 && !still && !d.app, head = d.a + (runs ? ease(Math.max(0, d.share - 0.1) / 0.9) * TAU : 0), e = d.v * d.v * (3 - 2 * d.v), long = (0.05 + (runs ? 0.34 * e : 0)) * TAU;
      for (let s = 0; s < 24; s++) { const f = (s + 1) / 24; line(d.hue, (1.4 + 5 * e) * (0.35 + 0.65 * f), f * f * (0.5 + 0.5 * e), () => g.arc(0, 0, d.r, head - long * (1 - s / 24), head - long * (1 - (s + 1) / 24) + 0.01)); }
      // the place it left keeps its trigger point
      const x = Math.cos(d.a) * d.r, y = Math.sin(d.a) * d.r;
      if (runs && d.share < 0.16) { g.fillStyle = d.hue; g.beginPath(); g.arc(x, y, 13, 0, TAU); g.fill(); }
      if (runs) { g.strokeStyle = c.trigger; g.lineWidth = 1; g.strokeRect(Math.round(x) - 4.5, Math.round(y) - 4.5, 9, 9); }
      g.fillStyle = d.hue; g.beginPath(); g.arc(Math.cos(head) * d.r, Math.sin(head) * d.r, 6 + 4.5 * d.v, 0, TAU); g.fill();
      if (d.v > 0 && !runs || d.down) line(c.tx, 1, 1, () => g.arc(x, y, 13, 0, TAU));
    }
    // the middle: a hub, and the thump that goes out from it
    for (const d of dots) {
      if (!d.mid) continue;
      g.fillStyle = c.tx; g.fillRect(-5 - 3 * d.v, -5 - 3 * d.v, 10 + 6 * d.v, 10 + 6 * d.v);
      line(d.hue, 1 + 2 * d.v, 0.6 + 0.4 * d.v, () => g.arc(0, 0, S * 0.085, 0, TAU));
      if (d.v > 0 && !still) for (let q = 0; q < 3; q++) { const t = Math.min(1, ease(Math.max(0, d.share * 1.9 - q * 0.13))); if (t > 0 && t < 1) line(q ? d.hue : c.tx, 2.5 - q * 0.6, (1 - t) * 0.95, () => g.arc(0, 0, S * 0.085 + t * (R - S * 0.085), 0, TAU)); }
      if (d.v > 0 && still || d.down) line(c.tx, 1, 1, () => g.arc(0, 0, S * 0.105, 0, TAU));
    }
    g.restore();
    // the strip: a ruler with a mark for each note, and a square for each that sounds
    const top = H - STRIP + 4, last = Math.max(1, dots.length - 1), X = i => 18 + (W - 36) * i / last;
    line(c.range, 1, 1, () => { g.moveTo(0, top - 3.5); g.lineTo(W, top - 3.5); });
    for (let q = 0; q <= last * 4; q++) { g.fillStyle = c.tick; g.fillRect(Math.round(X(q / 4)), top + (q % 4 ? 11 : 5), 1, q % 4 ? 5 : 17); }
    for (const [i, d] of dots.entries()) if (d.v > 0) { const tall = d.mid; g.fillStyle = tall ? c.tx : d.hue; g.globalAlpha = 0.25 + 0.75 * d.v; g.fillRect(Math.round(X(i)) - 5, top + (tall ? 4 : 8), 11, tall ? 19 : 11); g.globalAlpha = 1; }
  },
};
