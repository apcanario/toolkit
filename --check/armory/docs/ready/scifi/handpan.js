// scifi: the rim, the lines and the rings on a canvas. All of a hit is at its note and on its piece of the rim.
const TAU = Math.PI * 2, INKS = ['rest', 'soft', 'faint', 'hi', 'live', 'ember', 'veil', 'val', 'halo'], LIT = 760;
export const look = {
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, H = box.height, w = Math.round(W * k), h = Math.round(H * k);
    if (w < 40 || h < 40) return;
    const at = fields.map(f => f.el.getBoundingClientRect()), style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
    if (INKS.some(n => !c[n])) return false; // the colours come with the style sheet: not all there yet
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d'), M = W / 2;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    g.translate(M, M);
    const arc = (x, y, r, from, to, stroke, wide = 1, alpha = 1) => { g.beginPath(); g.arc(x, y, r, from, to); g.strokeStyle = stroke; g.lineWidth = wide; g.globalAlpha = alpha; g.stroke(); g.globalAlpha = 1; };
    const bars = (r, from, to, stroke, wide, alpha = 1) => { const one = 5.6 / r; g.setLineDash([3.8, 1.8]); arc(0, 0, r, from, from + Math.floor((to - from) / one) * one, stroke, wide, alpha); g.setLineDash([]); };
    // the rim: a scale, and a piece for each note
    arc(0, 0, M * 0.885, 0, TAU, c.soft); arc(0, 0, M * 0.955, 0, TAU, c.soft);
    g.strokeStyle = c.soft; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i < 96; i++) { const a = i / 96 * TAU; g.moveTo(Math.cos(a) * M * 0.968, Math.sin(a) * M * 0.968); g.lineTo(Math.cos(a) * M * 0.992, Math.sin(a) * M * 0.992); }
    g.stroke();
    const half = TAU / Math.max(1, fields.length - 1) / 2 - 0.03, mid = at[fields.findIndex(f => f.el.hasAttribute('data-centre'))], hub = mid ? mid.width / 2 : 0;
    for (const [i, f] of fields.entries()) {
      const b = at[i], x = b.x + b.width / 2 - box.x - M, y = b.y + b.height / 2 - box.y - M, r = b.width / 2 - 2, centre = f.el.hasAttribute('data-centre'), a = Math.atan2(y, x), far = Math.hypot(x, y);
      const age = f.note && f.level ? Math.max(0, now - f.note.time) : 1e9, v = Math.max(0, 1 - age / LIT) * (f.note ? 0.5 + 0.5 * f.note.strength : 0), app = f.note?.by === 'app', e = still ? +(v > 0) : v;
      if (!centre) {
        g.strokeStyle = c.soft; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * (hub + 5), Math.sin(a) * (hub + 5)); g.lineTo(Math.cos(a) * (far - r - 5), Math.sin(a) * (far - r - 5)); g.stroke();
        g.strokeStyle = c.hi; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * M * 0.962, Math.sin(a) * M * 0.962); g.lineTo(Math.cos(a) * M * 0.996, Math.sin(a) * M * 0.996); g.stroke();
        bars(M * 0.92, a - half, a + half, e ? c.live : c.val, M * (0.052 - 0.03 * i / fields.length), e ? 1 : 0.8); // a low note has a heavy piece
      }
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = e && !app ? c.ember : c.veil; g.fill();
      if (e || f.down) { // closed: one heavy ring
        for (const [w, a] of [[22, 0.14], [15, 0.22], [9, 0.34]]) arc(x, y, r, 0, TAU, c.halo, w, a * Math.min(1, e + (f.down ? 0.5 : 0))); arc(x, y, r - 1, 0, TAU, c.live, 2 + 3 * Math.max(e, f.down ? 0.7 : 0));
        if (e && !app) for (let q = 0; q < 3; q++) { const from = -TAU / 4 + q * TAU / 3 + 0.12; arc(x, y, r - 7, from, from + (TAU / 3 - 0.24) * e ** (1 + q * 0.5), c.live, 1.5, e); }
        if (e && !still && !app) for (const back of [0, 90]) { const out = Math.max(0, age - back) / 1000 * 46; if (out > 1 && out < 16) arc(x, y, r + out, 0, TAU, c.live, 1.4, (1 - out / 16) * 0.8); }
      } else for (const from of [a - 1.25, a + Math.PI - 1.25]) { arc(x, y, r, from, from + 2.5, c.rest, centre ? 2.2 : 1.7); }
      if (centre && !e) { arc(x, y, r - 6, 0, TAU, c.faint); }
    }
  },
};
