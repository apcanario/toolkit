(globalThis.switchboardLooks ??= {})["ram"] = { "handpan": (() => {
// ram: the thing is ticked (the box is of the style sheet), and its line is bold for a moment.
const look = {
  hit(field, note) {
    if (note.by === 'app') return;
    // the line gets bold to the inside: the disc keeps its size
    const wide = field.offsetWidth * (0.03 + 0.04 * note.strength), line = w => `0 0 0 2px var(--line), inset 0 0 0 ${w}px var(--b)`;
    field.animate([{ boxShadow: line(wide) }, { boxShadow: line(wide), offset: 0.3 }, { boxShadow: line(0) }], { duration: 320, easing: 'ease-out' });
  },
};
return look;
})(), "touch-pad": (() => {
// ram: nothing moves by itself. The box and the ink are where the value is, in the frame of the finger.
const look = {};
return look;
})(), "harmony-pad": (() => {
// ram: nothing moves by itself. The box has its tick and the row its rule in the frame of the finger.
const look = {};
return look;
})(), "radar": (() => {
// ram: five hues, black rules, and boxes. A box that sounds is large, with paper round its middle; then it is smaller, and then a black box again.
const TAU = Math.PI * 2, HUES = ['sports', 'coaching', 'family', 'work', 'personal'], INKS = [...HUES, 'press', 'stock', 'line'];
/** The canvas in the size of the view, empty, and the inks of the look. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 9 || H < 9 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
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
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4;
    stands(g, `${w} ${h} ${rings.length} ${c.line}`, p => {
      for (let i = rings.length - 1; i >= 0; i--) { p.fillStyle = c[HUES[i % 5]]; p.strokeStyle = i === rings.length - 1 ? c.line : c.press; p.lineWidth = 2; p.beginPath(); p.arc(x0, y0, rings[i].radius, 0, TAU); p.fill(); p.stroke(); }
      p.strokeStyle = c.press; p.lineWidth = 2; p.beginPath(); p.moveTo(x0 - 7, y0); p.lineTo(x0 + 7, y0); p.moveTo(x0, y0 - 7); p.lineTo(x0, y0 + 7); p.stroke();
    });
    rings.forEach(({ radius: r, dots }, i) => {
      for (const { at, level } of dots) {
        const long = Math.min(0.3, 56 / (TAU * r)), x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r, lit = level > 0.15, s = level > 0.55 ? 9 : lit ? 8 : 6;
        g.strokeStyle = i === rings.length - 1 ? c.line : c.press; g.lineWidth = 7; g.beginPath(); g.arc(x0, y0, r, A(at - long), A(at)); g.stroke();
        // paper round the box, so that it stands clear of its rule in each hue
        g.fillStyle = c.stock; g.fillRect(x - s - 2, y - s - 2, 2 * s + 4, 2 * s + 4);
        g.fillStyle = c.press; g.fillRect(x - s, y - s, 2 * s, 2 * s);
        if (lit) { g.fillStyle = c.stock; g.fillRect(x - s + 2.5, y - s + 2.5, 2 * s - 5, 2 * s - 5); g.fillStyle = c.press; g.fillRect(x - s + 5.5, y - s + 5.5, 2 * s - 11, 2 * s - 11); }
      }
    });
  },
};
return look;
})(), "bloom": (() => {
// ram: bands with a hue, thin rules, and boxes on the rule of now.
const HUES = ['sports', 'coaching', 'work', 'personal', 'family'], INKS = [...HUES, 'line', 'ground'];
/** The canvas in the size of the view, empty, and the inks of the look. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 9 || H < 9 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c];
}
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); };
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view;
    for (const s of stages) if (s.stage === chosen?.stage) { g.fillStyle = c.line; g.globalAlpha = 0.14; g.fillRect(s.from, 0, s.to - s.from, h); g.globalAlpha = 1; g.fillRect(s.to - 1, 0, 2, h); }
    g.fillStyle = c.line; for (const s of stages) g.fillRect(Math.round(s.from) - (s.stage === chosen?.stage ? 1 : 0.5), 0, s.stage === chosen?.stage ? 2 : 1, h);
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, wide = own ? 14 : 9;
      way(g, next, k, y); g.strokeStyle = c.line; g.lineWidth = own ? 4 : 2; g.stroke();
      way(g, past, k, y); g.strokeStyle = c.ground; g.lineWidth = wide + 3; g.stroke();
      g.strokeStyle = c.line; g.lineWidth = wide; g.stroke();
      g.strokeStyle = c[HUES[k % 5]]; g.lineWidth = wide - 4; g.stroke();
    }
    g.fillStyle = c.ground; g.fillRect(head - 5, 0, 10, h); g.fillStyle = c.line; g.fillRect(head - 3.5, 0, 7, h);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k, s = own ? 11 : 7;
      g.fillStyle = c.ground; g.fillRect(head - s - 1.5, v - s - 1.5, 2 * s + 3, 2 * s + 3); g.fillStyle = c.line; g.fillRect(head - s, v - s, 2 * s, 2 * s); g.fillStyle = own ? c.line : c[HUES[k % 5]]; g.fillRect(head - s + 2, v - s + 2, 2 * s - 4, 2 * s - 4);
      if (own) { g.strokeStyle = c.ground; g.lineWidth = 4; g.beginPath(); g.moveTo(head - 7, v); g.lineTo(head - 2, v + 5); g.lineTo(head + 8, v - 6); g.stroke(); }
    }
  },
};
return look;
})(), "strip": (() => {
// ram: boxes under a rule.
const HUES = ['sports', 'coaching', 'work', 'personal', 'family'], INKS = [...HUES, 'press', 'line', 'ground'];
/** The canvas in the size of the view, empty, and the inks of the look. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 9 || H < 9 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c];
}
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
/** The steps, but for the short ones that touch a note. */
const clearOf = ({ ticks, notes }, by) => ticks.filter(t => t.on || notes.every(n => Math.abs(n.x - t.x) > by));
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part);
    g.fillStyle = c.line; g.fillRect(0, 0, view.w, 3);
    for (const { x, on } of clearOf(view, 11)) g.fillRect(Math.round(x) - (on ? 1.5 : 0.5), 3, on ? 3 : 1, on ? 16 : 5);
    for (const { i, x } of view.notes) {
      const [a, top, foot] = other[i] ? [6, 0, 28] : [6, 9, 23];
      g.fillStyle = c.ground; g.fillRect(x - a - 2, top - 2, 2 * a + 4, foot - top + 4); g.fillStyle = c.line; g.fillRect(x - a, top, 2 * a, foot - top);
      if (!other[i]) { g.fillStyle = c[HUES[i % 5]]; g.fillRect(x - a + 2, top + 2, 2 * a - 4, foot - top - 4); }
    }
  },
};
return look;
})(), "sphere": (() => {
// ram: a ball of flat patches with thick seams. The patches are the places that are nearest to the middle of a group; they are worked out one time for each number of groups.
const TAU = Math.PI * 2, balls = new Map();
function sewn(b) {
  const G = b.groups.length;
  if (balls.has(G)) return balls.get(G);
  const mid = b.groups.map((_, i) => { const y = 1 - 2 * (i + 0.5) / G, r = Math.sqrt(1 - y * y), t = i * 2.39996; return [Math.cos(t) * r, y, Math.sin(t) * r]; }), near = (x, y, z) => { let best = 0, far = -2; for (let i = 0; i < G; i++) { const d = x * mid[i][0] + y * mid[i][1] + z * mid[i][2]; if (d > far) { far = d; best = i; } } return best; };
  // a seam lies halfway between two middles, where no third one is nearer
  const seams = [];
  for (let i = 0; i < G; i++) for (let j = i + 1; j < G; j++) {
    const n = mid[i].map((v, k) => v - mid[j][k]), l = Math.hypot(...n), [a, c, d] = n.map(v => v / l), u = Math.hypot(a, d) > 0.1 ? [d, 0, -a] : [1, 0, 0], ul = Math.hypot(...u), [ux, uy, uz] = u.map(v => v / ul), [vx, vy, vz] = [c * uz - d * uy, d * ux - a * uz, a * uy - c * ux];
    let run = [];
    for (let s = 0; s <= 120; s++) { const t = s / 120 * TAU, p = [ux * Math.cos(t) + vx * Math.sin(t), uy * Math.cos(t) + vy * Math.sin(t), uz * Math.cos(t) + vz * Math.sin(t)], own = p.reduce((q, v, k) => q + v * mid[i][k], 0); if (mid.every((m, k) => k === i || k === j || m[0] * p[0] + m[1] * p[1] + m[2] * p[2] <= own + 0.015)) run.push(...p); else { if (run.length > 3) seams.push(Float32Array.from(run)); run = []; } }
    if (run.length > 3) seams.push(Float32Array.from(run));
  }
  balls.set(G, { seams, near });
  return balls.get(G);
}
const look = {
  frame(part, b) {
    const { g, R } = b, dark = b.ink('--dark'), pale = b.ink('--pale'), line = b.ink('--line');
    if (!dark) return true; // the colours come with the style sheet
    const { seams, near } = sewn(b), patch = b.map(`ram ${b.groups.length}`, 128, near, Uint8Array), off = b.groups.map((_, q) => part.querySelectorAll('button[data-group]')[q]?.getAttribute('aria-pressed') === 'false'), word = ([r, q, s]) => (255 << 24 | s << 16 | q << 8 | r) >>> 0, stock = b.rgb('--pale'), hues = b.groups.map((_, q) => word(off[q] ? stock : b.rgb(`--r${b.role(q)}`))), { list, at } = patch;
    g.strokeStyle = line; g.lineWidth = 1.5; g.globalAlpha = 0.1 * b.hush; g.beginPath(); b.quiet(g, false); g.stroke(); g.globalAlpha = 1;
    b.skin((x, y, z) => hues[list[at(x, y, z)]], { cell: 2.5, smooth: false, round: true });
    const seam = (w, colour) => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = colour; g.stroke(); };
    g.beginPath(); for (const s of seams) b.line(g, s, true); seam(5, dark);
    const box = (k, less = 0) => (g, x, y, r) => { const s = r * k - less; g.rect(x - s, y - s, 2 * s, 2 * s); };
    g.globalAlpha = 0.2; g.fillStyle = dark; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(-R * 0.2, -R * 0.22, R * 1.04, 0, TAU, true); g.save(); g.clip('evenodd'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore();
    g.globalAlpha = 1; g.strokeStyle = pale; g.lineCap = 'butt'; g.lineWidth = R * 0.055; g.beginPath(); g.arc(0, 0, R * 0.84, TAU * 0.55, TAU * 0.63); g.moveTo(Math.cos(TAU * 0.645) * R * 0.84, Math.sin(TAU * 0.645) * R * 0.84); g.arc(0, 0, R * 0.84, TAU * 0.645, TAU * 0.665); g.stroke();
    b.dust(g, { colour: () => dark, size: 1.15, alpha: (a, i) => b.bright(i) && a > 0.1 ? 1 : 0.2 });
    g.globalAlpha = 1;
    g.globalAlpha = 0.36 * b.hush; g.beginPath(); b.quiet(g, true); seam(1.5, dark); g.globalAlpha = 1;
    if (b.links.length) { g.beginPath(); for (const l of b.links) b.bow(g, l, true); seam(4.5, pale); seam(2, dark); }
    // the boxes: ink round their hue. With one chosen, those it does not know are small
    const known = i => b.named[i] && i !== b.chosen, size = i => b.dim && !b.near[i] ? 1 - 0.55 * b.dim : 1;
    b.dots(g, { back: false, pick: known, shape: (g, x, y, r, i) => box(1.5 * size(i), -2.2)(g, x, y, r), paint(g) { g.fillStyle = dark; g.fill(); } });
    b.dots(g, { back: false, pick: known, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.5 * size(i) / 0.88, 1), paint(g, q) { g.fillStyle = b.hue(q); g.fill(); } });
    g.beginPath(); g.arc(0, 0, R, 0, TAU); g.lineWidth = 6; g.strokeStyle = dark; g.stroke();
    g.beginPath(); g.arc(0, 0, R + 4, 0, TAU); g.lineWidth = 2; g.strokeStyle = line; g.stroke();
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], s = 11;
      for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); g.strokeStyle = dark; g.lineWidth = 2; g.strokeRect(x - r.r - 3, y - r.r - 3, 2 * r.r + 6, 2 * r.r + 6); }
      g.globalAlpha = 1; g.fillStyle = pale; g.fillRect(x - s - 2, y - s - 2, 2 * s + 4, 2 * s + 4); g.fillStyle = dark; g.fillRect(x - s, y - s, 2 * s, 2 * s);
      g.beginPath(); g.moveTo(x - 5.5, y); g.lineTo(x - 1.5, y + 4.5); g.lineTo(x + 6, y - 5); g.lineCap = 'butt'; g.lineJoin = 'miter'; g.lineWidth = 3; g.strokeStyle = pale; g.stroke();
    }
  },
};
return look;
})(), "sphere-swap": (() => {
// ram: a ball of flat patches with thick seams. The patches are the places that are nearest to the middle of a group; they are worked out one time for each number of groups.
const TAU = Math.PI * 2, balls = new Map();
function sewn(b) {
  const G = b.groups.length;
  if (balls.has(G)) return balls.get(G);
  const mid = b.groups.map((_, i) => { const y = 1 - 2 * (i + 0.5) / G, r = Math.sqrt(1 - y * y), t = i * 2.39996; return [Math.cos(t) * r, y, Math.sin(t) * r]; }), near = (x, y, z) => { let best = 0, far = -2; for (let i = 0; i < G; i++) { const d = x * mid[i][0] + y * mid[i][1] + z * mid[i][2]; if (d > far) { far = d; best = i; } } return best; };
  // a seam lies halfway between two middles, where no third one is nearer
  const seams = [];
  for (let i = 0; i < G; i++) for (let j = i + 1; j < G; j++) {
    const n = mid[i].map((v, k) => v - mid[j][k]), l = Math.hypot(...n), [a, c, d] = n.map(v => v / l), u = Math.hypot(a, d) > 0.1 ? [d, 0, -a] : [1, 0, 0], ul = Math.hypot(...u), [ux, uy, uz] = u.map(v => v / ul), [vx, vy, vz] = [c * uz - d * uy, d * ux - a * uz, a * uy - c * ux];
    let run = [];
    for (let s = 0; s <= 120; s++) { const t = s / 120 * TAU, p = [ux * Math.cos(t) + vx * Math.sin(t), uy * Math.cos(t) + vy * Math.sin(t), uz * Math.cos(t) + vz * Math.sin(t)], own = p.reduce((q, v, k) => q + v * mid[i][k], 0); if (mid.every((m, k) => k === i || k === j || m[0] * p[0] + m[1] * p[1] + m[2] * p[2] <= own + 0.015)) run.push(...p); else { if (run.length > 3) seams.push(Float32Array.from(run)); run = []; } }
    if (run.length > 3) seams.push(Float32Array.from(run));
  }
  balls.set(G, { seams, near });
  return balls.get(G);
}
const look = {
  frame(part, b) {
    const { g, R } = b, dark = b.ink('--dark'), pale = b.ink('--pale'), line = b.ink('--line');
    if (!dark) return true; // the colours come with the style sheet
    const { seams, near } = sewn(b), patch = b.map(`ram ${b.groups.length}`, 128, near, Uint8Array), off = b.groups.map((_, q) => part.querySelectorAll('button[data-group]')[q]?.getAttribute('aria-pressed') === 'false'), word = ([r, q, s]) => (255 << 24 | s << 16 | q << 8 | r) >>> 0, stock = b.rgb('--pale'), hues = b.groups.map((_, q) => word(off[q] ? stock : b.rgb(`--r${b.role(q)}`))), { list, at } = patch;
    g.strokeStyle = line; g.lineWidth = 1.5; g.globalAlpha = 0.1 * b.hush; g.beginPath(); b.quiet(g, false); g.stroke(); g.globalAlpha = 1;
    b.skin((x, y, z) => hues[list[at(x, y, z)]], { cell: 2.5, smooth: false, round: true });
    const seam = (w, colour) => { g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = colour; g.stroke(); };
    g.beginPath(); for (const s of seams) b.line(g, s, true); seam(5, dark);
    const box = (k, less = 0) => (g, x, y, r) => { const s = r * k - less; g.rect(x - s, y - s, 2 * s, 2 * s); };
    g.globalAlpha = 0.2; g.fillStyle = dark; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(-R * 0.2, -R * 0.22, R * 1.04, 0, TAU, true); g.save(); g.clip('evenodd'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore();
    g.globalAlpha = 1; g.strokeStyle = pale; g.lineCap = 'butt'; g.lineWidth = R * 0.055; g.beginPath(); g.arc(0, 0, R * 0.84, TAU * 0.55, TAU * 0.63); g.moveTo(Math.cos(TAU * 0.645) * R * 0.84, Math.sin(TAU * 0.645) * R * 0.84); g.arc(0, 0, R * 0.84, TAU * 0.645, TAU * 0.665); g.stroke();
    b.dust(g, { colour: () => dark, size: 1.15, alpha: (a, i) => b.bright(i) && a > 0.1 ? 1 : 0.2 });
    g.globalAlpha = 1;
    g.globalAlpha = 0.36 * b.hush; g.beginPath(); b.quiet(g, true); seam(1.5, dark); g.globalAlpha = 1;
    if (b.links.length) { g.beginPath(); for (const l of b.links) b.bow(g, l, true); seam(4.5, pale); seam(2, dark); }
    // the boxes: ink round their hue. With one chosen, those it does not know are small
    const known = i => b.named[i] && i !== b.chosen, size = i => b.dim && !b.near[i] ? 1 - 0.55 * b.dim : 1;
    b.dots(g, { back: false, pick: known, shape: (g, x, y, r, i) => box(1.5 * size(i), -2.2)(g, x, y, r), paint(g) { g.fillStyle = dark; g.fill(); } });
    b.dots(g, { back: false, pick: known, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.5 * size(i) / 0.88, 1), paint(g, q) { g.fillStyle = b.hue(q); g.fill(); } });
    g.beginPath(); g.arc(0, 0, R, 0, TAU); g.lineWidth = 6; g.strokeStyle = dark; g.stroke();
    g.beginPath(); g.arc(0, 0, R + 4, 0, TAU); g.lineWidth = 2; g.strokeStyle = line; g.stroke();
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], s = 11;
      for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); g.strokeStyle = dark; g.lineWidth = 2; g.strokeRect(x - r.r - 3, y - r.r - 3, 2 * r.r + 6, 2 * r.r + 6); }
      g.globalAlpha = 1; g.fillStyle = pale; g.fillRect(x - s - 2, y - s - 2, 2 * s + 4, 2 * s + 4); g.fillStyle = dark; g.fillRect(x - s, y - s, 2 * s, 2 * s);
      g.beginPath(); g.moveTo(x - 5.5, y); g.lineTo(x - 1.5, y + 4.5); g.lineTo(x + 6, y - 5); g.lineCap = 'butt'; g.lineJoin = 'miter'; g.lineWidth = 3; g.strokeStyle = pale; g.stroke();
    }
  },
};
return look;
})() };
