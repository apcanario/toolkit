// portfolio: the land, on a canvas. It is one sum of hills, one for each field, and the lines are its contours: the squares of a grid are walked and each side that a level crosses gives an end of a line.
// The hill of a field stands in the field. A hit makes it a little higher, so that its own lines draw nearer; the land of the others stays.
const TAU = Math.PI * 2, CELL = 4, STEP = 0.125, kept = new Map();
const INKS = ['ink', 'orange', 'ground', 'topo-a', 'topo-ai'];
/** The edge of a hill is not a circle: two slow waves go round it. */
const lobe = (i, angle) => 1 + 0.07 * Math.sin(2 * angle + i * 2.4) + 0.05 * Math.sin(3 * angle - i * 1.7);

export const look = {
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, H = box.height, w = Math.round(W * k), h = Math.round(H * k);
    if (w < 40 || h < 40) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d'), style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
    if (INKS.some(n => !c[n])) return false; // the colours come with the style sheet: not all there yet
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const last = Math.max(1, fields.length - 1), R = W / 2;
    const hills = fields.map((f, i) => {
      const r = f.el.getBoundingClientRect(), level = f.note ? f.level : 0, age = level ? Math.max(0, now - f.note.time) / 1000 : 0, high = i / last;
      // low is broad and flat, high is narrow and steep
      return { f, i, level, age, x: r.x - box.x + r.width / 2, y: r.y - box.y + r.height / 2, half: r.width / 2, wide: r.width * (0.4 - 0.05 * high), tall: 0.8 + 0.2 * high + (still ? 0 : level * 0.22 * Math.min(1, age / 0.06)) };
    });
    const nx = Math.ceil(W / CELL) + 1, ny = Math.ceil(H / CELL) + 1, land = new Float32Array(nx * ny);
    // the form of each hill and of the ground stays while the tile has its size: it is worked out one time, and a frame only adds them up
    const key = [nx, ny, ...hills.flatMap(q => [q.x, q.y].map(Math.round))].join();
    let forms = kept.get(key);
    if (!forms) {
      const ground = new Float32Array(nx * ny);
      for (let j = 0, n = 0; j < ny; j++) for (let i = 0; i < nx; i++, n++) ground[n] = 0.05 * Math.sin(i * CELL * 0.021 + 1) + 0.05 * Math.cos(j * CELL * 0.018 - i * CELL * 0.008);
      forms = { ground, hills: hills.map(q => {
        const form = new Float32Array(nx * ny), far = q.wide * 3.6, i0 = Math.max(0, Math.floor((q.x - far) / CELL)), i1 = Math.min(nx, Math.ceil((q.x + far) / CELL)), j0 = Math.max(0, Math.floor((q.y - far) / CELL)), j1 = Math.min(ny, Math.ceil((q.y + far) / CELL));
        for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const dx = i * CELL - q.x, dy = j * CELL - q.y, reach = q.wide * lobe(q.i, Math.atan2(dy, dx)); form[j * nx + i] = Math.exp(-(dx * dx + dy * dy) / (2 * reach * reach)); }
        return form;
      }) };
      if (kept.size > 20) kept.clear(); // a window that a person draws larger has many sizes
      kept.set(key, forms);
    }
    land.set(forms.ground);
    for (const [q, form] of forms.hills.entries()) { const tall = hills[q].tall; for (let n = 0; n < land.length; n++) land[n] += tall * form[n]; }
    g.save();
    g.beginPath(); g.arc(R, R, R - 1.5, 0, TAU); g.clip();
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
    const draw = (ink, wide, alpha, each = 1) => lines.forEach((line, l) => {
      if (l % each) return;
      const idx = l % 4 === 0;
      g.beginPath();
      for (let n = 0; n < line.length; n += 4) { g.moveTo(line[n], line[n + 1]); g.lineTo(line[n + 2], line[n + 3]); }
      g.strokeStyle = ink; g.lineWidth = (idx ? 1.3 : 0.9) + wide; g.globalAlpha = alpha ?? +(idx ? c['topo-ai'] : c['topo-a']);
      g.stroke();
    });
    draw(c.ink, 0);
    // a peak that is struck: its own lines are orange, on a little of the same light, and it is gone soon
    for (const { f, level, age, x, y, half } of hills) {
      const v = f.down ? 1 : level ? Math.max(0, 1 - age / 0.45) : 0, app = f.note?.by === 'app' && !f.down;
      if (v) { g.save(); g.beginPath(); g.arc(x, y, half, 0, TAU); g.clip(); if (!app) { g.globalAlpha = 0.12 * v; g.fillStyle = c.orange; g.fillRect(x - half, y - half, half * 2, half * 2); } draw(c.orange, app ? 0.2 : 0.5, v, half < 24 ? 2 : 1); g.restore(); }
    }
    // the edge of each field, on the land
    g.globalAlpha = 1; g.lineWidth = 1.8;
    for (const { x, y, half, level, age, f } of hills) { g.strokeStyle = f.down || level && age < 0.32 ? c.orange : c.ink; g.beginPath(); g.arc(x, y, half - 0.8, 0, TAU); g.stroke(); }
    g.restore();
    // the edge of the map
    g.globalAlpha = 1; g.strokeStyle = c.ink; g.lineWidth = 3; g.beginPath(); g.arc(R, R, R - 1.5, 0, TAU); g.stroke();
  },
};
