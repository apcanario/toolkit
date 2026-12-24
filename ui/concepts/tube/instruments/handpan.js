// tube: a hull of wire and the plates on it. What stands still is drawn one time for each size and each set of inks.
const TAU = Math.PI * 2, INKS = ['beam', 'far', 'deep', 'back', 'lit', 'hot', 'signal', 'alert', 'glow', 'plate'], LIT = 700, SIDES = 8, kept = new WeakMap();
const ring = (g, x, y, r, n = 64, turn = 0) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i + turn) / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } };
export const look = {
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, w = Math.round(W * k), h = Math.round(box.height * k);
    if (w < 40 || h < 40) return;
    const style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
    if (INKS.some(n => !c[n])) return false; // the colours come with the style sheet: not all there yet
    const g = canvas.getContext('2d'), M = W / 2, all = fields.map(f => { const b = f.el.getBoundingClientRect(); return { f, x: b.x + b.width / 2 - box.x - M, y: b.y + b.height / 2 - box.y - M, r: b.width / 2 - 1.5 }; });
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const key = `${w} ${h} ${fields.length} ${c.beam}`;
    let one = kept.get(canvas);
    if (one?.key !== key) {
      one = { key, on: Object.assign(document.createElement('canvas'), { width: w, height: h }) }; kept.set(canvas, one);
      const p = one.on.getContext('2d'); p.setTransform(k, 0, 0, k, M * k, M * k); p.lineJoin = 'round';
      const lip = parseFloat(style.getPropertyValue('--lip')) || 0; // by day a line has a lit lip under it, by night a glow round it
      const line = (ink, wide) => { p.strokeStyle = ink; p.lineWidth = wide; if (ink === c.glow && lip) { p.save(); p.translate(0, lip); p.lineWidth = 2; p.stroke(); p.restore(); } else p.stroke(); }, R = M * .965, up = M * .035, ribs = Math.max(1, fields.length - 1) * 4;
      // the hull: its ribs go from the rim to the plate in the middle
      p.setLineDash((style.getPropertyValue('--dash').match(/\d+/g) ?? []).map(Number)); // the pen breaks a line that is far
      p.beginPath(); for (let i = 0; i < ribs; i++) { const a = (i + .5) / ribs * TAU, from = M * .3; p.moveTo(Math.cos(a) * from, Math.sin(a) * from - up * .2); p.quadraticCurveTo(Math.cos(a) * M * .7, Math.sin(a) * M * .7 - up * .9, Math.cos(a) * R, Math.sin(a) * R - up * .4); } line(c.far, 1); p.setLineDash([]);
      ring(p, 0, -up * .4, R); line(c.glow, 8); line(c.beam, 2.2);
      for (const { x, y, r } of all) { ring(p, x, y, r, SIDES, .5); p.fillStyle = c.plate; p.fill(); line(c.glow, 6); line(c.beam, 1.8); p.fillStyle = c.hot; for (let q = 0; q < SIDES; q++) { const a = (q + .5) / SIDES * TAU; p.beginPath(); p.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.8, 0, TAU); p.fill(); } }
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.drawImage(one.on, 0, 0);
    g.setTransform(k, 0, 0, k, M * k, M * k); g.lineJoin = 'round';
    for (const { f, x, y, r } of all) {
      const age = f.note && f.level ? Math.max(0, now - f.note.time) : 1e9, app = f.note?.by === 'app', v = Math.max(0, 1 - age / LIT) * (f.note ? .5 + .5 * f.note.strength : 0);
      if (v) {
        g.globalAlpha = Math.min(1, v * 1.5); ring(g, x, y, r, SIDES, .5); g.fillStyle = c.alert; if (!app) g.fill(); g.strokeStyle = app ? c.hot : c.signal; g.lineWidth = 2 + 2 * v; g.stroke();
        if (!still && !app) { g.globalAlpha = v * .8; g.lineWidth = 1.2; ring(g, x, y, r + 14 * (1 - (1 - Math.min(1, age / LIT)) ** 2), SIDES, .5); g.stroke(); }
        g.globalAlpha = 1;
      }
      if (f.down) { ring(g, x, y, r - 5, SIDES, .5); g.strokeStyle = c.beam; g.lineWidth = 2; g.stroke(); }
    }
  },
};
