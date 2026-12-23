// scifi: the dish on a canvas. The live fields say where the ring is; the pieces of the rim, the panes and the waves are drawn in the plane that goes through them.
const TAU = Math.PI * 2, INKS = ['beam', 'trace', 'glass', 'lit', 'breath', 'signal', 'words', 'haze', 'faint', 'full'];
export const look = {
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, H = box.height, w = Math.round(W * k), h = Math.round(H * k);
    if (w < 40 || h < 80) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d'), style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()])), S = Math.min(W, H * 1.16);
    if (!c.lit || !c.beam) return false;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.56, count = Math.max(1, fields.filter(f => !f.el.hasAttribute('data-centre')).length), high = Math.min(S * 0.17, cy - S * 0.2);
    // a place on the dish: r in parts of the ring where the fields are, a in turns from the near edge to the right, up in px
    const at = (r, a, up = 0) => { const near = Math.cos(a * TAU) * r; return [cx + (0.375 + 0.03 * near) * S * Math.sin(a * TAU) * r, cy + 0.275 * S * near - up]; };
    const trail = (r, from, to, up = 0) => { const n = Math.max(3, Math.ceil(Math.abs(to - from) * 64)); return Array.from({ length: n + 1 }, (_, i) => at(r, from + (to - from) * i / n, up)); };
    const draw = (points, { stroke, fill, wide = 1, alpha = 1, close = false }) => { g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); g.globalAlpha = alpha; if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = wide; g.stroke(); } g.globalAlpha = 1; };
    // the floor and its rings
    const pool = g.createRadialGradient(cx, cy / 0.72, 0, cx, cy / 0.72, S * 0.5);
    pool.addColorStop(0, c.lit); pool.addColorStop(1, 'transparent');
    g.save(); g.scale(1, 0.72); g.fillStyle = pool; g.fillRect(0, 0, W, H / 0.72); g.restore();
    for (const [r, alpha] of [[0.36, 1], [0.7, 0.55], [1.3, 1]]) draw(trail(r, 0, 1), { stroke: c.trace, alpha });
    for (let i = 0; i < 96; i++) draw([at(1.33, i / 96), at(i % 12 ? 1.36 : 1.41, i / 96)], { stroke: c.trace, alpha: i % 12 ? 0.7 : 1 });
    const all = fields.map((f, i) => {
      const mid = f.el.hasAttribute('data-centre'), turn = +f.el.style.getPropertyValue('--turn') || 0, age = f.note ? Math.max(0, now - f.note.time) / 1000 : 9, v = f.level ? f.level / f.note.strength : 0;
      // it stands up past its height and comes back to it, then it folds down
      const open = still ? Math.min(1, v * 2) : v ? (age < 0.09 ? age / 0.09 * 1.14 : age < 0.2 ? 1.14 - 0.14 * (age - 0.09) / 0.11 : 1) * Math.min(1, v * 1.9) ** 1.5 : 0;
      return { ...f, i, mid, turn, age, v, open, app: f.note?.by === 'app', near: mid ? 0 : Math.cos(turn * TAU) };
    });
    // a wave over the dish from each that is struck
    if (!still) for (const q of [...all].sort((a, b) => a.age - b.age).slice(0, 3)) if (q.v && !q.app && q.age < 0.9) {
      const [x, y] = q.mid ? at(0, 0) : at(1, q.turn), r = S * (0.06 + 0.42 * (1 - (1 - q.age / 0.9) ** 2));
      g.save(); g.beginPath(); g.ellipse(cx, cy, S * 0.5, S * 0.36, 0, 0, TAU); g.clip();
      for (const [off, wide] of [[0, 2], [S * 0.03, 1]]) if (r > off) { g.beginPath(); g.ellipse(x, y, r - off, (r - off) * 0.72, 0, 0, TAU); g.strokeStyle = c.beam; g.lineWidth = wide; g.globalAlpha = (1 - q.age / 0.9) ** 1.5; g.stroke(); }
      g.globalAlpha = 1; g.restore();
    }
    // many at once: the lock is on the last one
    const last = Math.max(...all.map(q => q.v ? q.note.time : 0));
    const half = 0.5 / count - 0.008;
    // what is far is drawn first
    for (const q of [...all].sort((a, b) => a.near - b.near)) {
      const inner = q.mid ? 0 : 0.76, outer = q.mid ? 0.3 : 1.24, a0 = q.mid ? 0 : q.turn - half, a1 = q.mid ? 1 : q.turn + half;
      const key = q.mid ? trail(outer, 0, 1) : [...trail(outer, a0, a1), ...trail(inner, a1, a0)];
      draw(key, { fill: q.down || q.v > 0.55 && !q.app ? c.full : q.v ? c.lit : c.glass, stroke: q.v || q.down ? c.beam : c.trace, wide: q.v || q.down ? 1.75 : 1, close: true });
      draw(trail(outer, a0, a1), { stroke: c.beam, wide: q.down ? 4 : 2, alpha: q.v || q.down ? 1 : 0.75 });
      if (!q.open) continue;
      const up = high * (0.55 + 0.45 * q.note.strength) * (q.mid ? 1.05 : 0.68) * (still ? 0.5 : q.open);
      // the pane faces the person: it is as wide as its piece and stops under the name behind it
      const r = q.el.getBoundingClientRect(), wide = r.width * (q.mid ? 0.62 : 0.56), bx = r.x + r.width / 2 - box.x, by = r.y + r.height / 2 - box.y - r.height * (q.mid ? 0.1 : 0.16), foot = Array.from({ length: 9 }, (_, i) => [bx - wide + wide * i / 4, by + 5 * (1 - ((i - 4) / 4) ** 2)]), head = foot.map(([x, y]) => [bx + (x - bx) * (1 + 0.12 * q.open), y - up]), low = Math.max(...foot.map(p => p[1])), light = g.createLinearGradient(0, low, 0, low - up);
      if (q.app) { for (let i = 0; i <= 8; i++) { const p = foot[Math.round(i / 8 * (foot.length - 1))]; draw([p, [p[0], p[1] - up * (0.5 + 0.3 * (i % 3) / 2)]], { stroke: c.beam, alpha: q.v }); } continue; }
      light.addColorStop(0, c.full); light.addColorStop(0.5, c.lit); light.addColorStop(1, c.full);
      const alpha = still ? q.open : Math.min(1, q.open + 0.25);
      draw([...foot, ...[...head].reverse()], { fill: light, stroke: c.trace, close: true, alpha });
      draw(head, { stroke: c.beam, wide: 2.5, alpha });
      for (const t of [0.25, 0.5, 0.75]) draw(foot.map(([x, y], i) => [x + (head[i][0] - x) * t, y + (head[i][1] - y) * t]), { stroke: c.trace, alpha: alpha * 0.8 });
      // the lock: four corners round the pane, in the signal colour, while the hit is new
      const lock = q.note.time < last - 60 ? 0 : still ? q.open : Math.max(0, 1 - q.age / 0.5);
      if (lock > 0.02) {
        const xs = [...foot, ...head].map(p => p[0]), ys = [...foot, ...head].map(p => p[1]), off = still ? 4 : 4 + 12 * Math.max(0, 1 - q.age / 0.12), l = Math.min(...xs) - off, r = Math.max(...xs) + off, t = Math.min(...ys) - off, b = Math.max(...ys) + off, m = Math.min(13, (r - l) / 3);
        for (const [x, y, dx, dy] of [[l, t, m, m], [r, t, -m, m], [r, b, -m, -m], [l, b, m, -m]]) draw([[x + dx, y], [x, y], [x, y + dy]], { stroke: c.signal, wide: 2, alpha: Math.min(1, lock * 2) });
      }
    }
  },
};
