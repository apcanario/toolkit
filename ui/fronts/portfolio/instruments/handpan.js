// portfolio: the land, on a canvas. It is one sum of hills, one for each field, and the lines are its contours: the squares of a grid are walked and each side that a level crosses gives an end of a line.
// So a peak that comes up takes the lines of its neighbours with it. The place of a peak is that of its live field.
const TAU = Math.PI * 2, CELL = 5, STEP = 0.115, kept = new Map();
const INKS = ['ink', 'orange', 'ground', 'topo-a', 'topo-ai'];
/** The edge of a hill is not a circle: two slow waves go round it. */
const lobe = (i, angle) => 1 + 0.13 * Math.sin(2 * angle + i * 2.4) + 0.08 * Math.sin(3 * angle - i * 1.7);

export const look = {
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, H = box.height, w = Math.round(W * k), h = Math.round(H * k);
    if (w < 40 || h < 80) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d'), style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()])), S = Math.min(W, H);
    if (!c.ink) return false;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const last = Math.max(1, fields.length - 1);
    const hills = fields.map((f, i) => {
      const r = f.el.getBoundingClientRect(), level = f.note ? f.level : 0, age = level ? Math.max(0, now - f.note.time) / 1000 : 0, high = i / last;
      // low is broad and flat, high is narrow and steep. A finger that stays keeps the land up a little
      return { f, level, age, x: r.x - box.x + r.width / 2, y: r.y - box.y + r.height / 2, wide: S * (0.105 - 0.032 * high), tall: (i ? 0.66 : 0.84) + 0.24 * high + (f.down ? 0.14 : 0) + (still ? 0 : level * 0.95 * Math.min(1, age / 0.05 + 0.4)), i };
    });
    const waves = still ? [] : hills.filter(q => q.level > 0.004).sort((a, b) => a.age - b.age).slice(0, 4);
    const nx = Math.ceil(W / CELL) + 1, ny = Math.ceil(H / CELL) + 1, land = new Float32Array(nx * ny);
    // the form of each hill and of the ground stays while the tile has its size: it is worked out one time, and a frame only adds them up
    const key = [nx, ny, ...hills.flatMap(q => [q.x, q.y].map(Math.round))].join();
    let forms = kept.get(key);
    if (!forms) {
      const ground = new Float32Array(nx * ny);
      for (let j = 0, n = 0; j < ny; j++) for (let i = 0; i < nx; i++, n++) ground[n] = 0.05 * Math.sin(i * CELL * 0.021 + 1) + 0.05 * Math.cos(j * CELL * 0.018 - i * CELL * 0.008);
      forms = { ground, hills: hills.map(q => {
        const form = new Float32Array(nx * ny), far = q.wide * 3.9, i0 = Math.max(0, Math.floor((q.x - far) / CELL)), i1 = Math.min(nx, Math.ceil((q.x + far) / CELL)), j0 = Math.max(0, Math.floor((q.y - far) / CELL)), j1 = Math.min(ny, Math.ceil((q.y + far) / CELL));
        for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const dx = i * CELL - q.x, dy = j * CELL - q.y, reach = q.wide * lobe(q.i, Math.atan2(dy, dx)); form[j * nx + i] = Math.exp(-(dx * dx + dy * dy) / (2 * reach * reach)); }
        return form;
      }) };
      if (kept.size > 20) kept.clear(); // a window that a person draws larger has many sizes
      kept.set(key, forms);
    }
    land.set(forms.ground);
    for (const [q, form] of forms.hills.entries()) { const tall = hills[q].tall; for (let n = 0; n < land.length; n++) land[n] += tall * form[n]; }
    for (const q of waves) for (let j = 0, n = 0; j < ny; j++) for (let i = 0; i < nx; i++, n++) {
      const off = (Math.hypot(i * CELL - q.x, j * CELL - q.y) - q.age * S * 1.05) / (S * 0.075);
      if (off > -3.2 && off < 1.6) land[n] += 0.24 * q.level * Math.sin(off * 2.6) * Math.exp(-off * off * 0.5);
    }
    // the orange lies on the top of a peak that a hand struck: it comes at once and goes back to the cross
    for (const { f, level, x, y, wide, i } of hills) {
      if (!level) continue;
      const out = wide * 1.6 * (still ? 0.8 : 1) * Math.sqrt(level);
      g.fillStyle = c.orange; g.globalAlpha = still ? Math.min(1, level * 1.6) : 1;
      g.beginPath();
      for (let a = 0; a <= 48; a++) { const t = a / 48 * TAU, r = out * lobe(i, t); g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); }
      if (f.note.by === 'app') { g.closePath(); g.strokeStyle = c.orange; g.lineWidth = 5; g.stroke(); } else g.fill();
      g.globalAlpha = 1;
    }
    // each square of the grid gives its piece of each level that goes through it
    const lines = [];
    for (let j = 0; j < ny - 1; j++) for (let i = 0, n = j * nx; i < nx - 1; i++, n++) {
      const a = land[n], b = land[n + 1], d = land[n + nx], e = land[n + nx + 1], low = Math.min(a, b, d, e), high = Math.max(a, b, d, e), x = i * CELL, y = j * CELL;
      for (let l = Math.max(1, Math.floor(low / STEP) + 1); l * STEP < high; l++) {
        const level = l * STEP, line = lines[l] ??= [], ends = [];
        if ((a > level) !== (b > level)) ends.push(x + CELL * (level - a) / (b - a), y);
        if ((b > level) !== (e > level)) ends.push(x + CELL, y + CELL * (level - b) / (e - b));
        if ((d > level) !== (e > level)) ends.push(x + CELL * (level - d) / (e - d), y + CELL);
        if ((a > level) !== (d > level)) ends.push(x, y + CELL * (level - a) / (d - a));
        line.push(...ends);
      }
    }
    g.strokeStyle = c.ink;
    lines.forEach((line, l) => {
      const idx = l % 4 === 0;
      g.beginPath();
      for (let n = 0; n < line.length; n += 4) { g.moveTo(line[n], line[n + 1]); g.lineTo(line[n + 2], line[n + 3]); }
      g.lineWidth = idx ? 1.7 : 0.9; g.globalAlpha = +(idx ? c['topo-ai'] : c['topo-a']);
      g.stroke();
    });
    // less motion: the land stands, and the peak that sounds has one bold line round it
    if (still) for (const { level, x, y, wide, i } of hills) if (level) { g.globalAlpha = Math.min(1, level * 1.6); g.lineWidth = 4; g.beginPath(); for (let a = 0; a <= 48; a++) { const t = a / 48 * TAU, r = wide * 1.25 * lobe(i, t); g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.stroke(); }
    g.globalAlpha = 1;
  },
};
