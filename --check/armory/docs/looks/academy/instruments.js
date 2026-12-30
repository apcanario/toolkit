(globalThis.switchboardLooks ??= {})["academy"] = { "handpan": (() => {
// academy: the plate has a tint, and its lines get bold one after the other, from the core out. No line leaves its place.
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
const look = {
  hit(field, note, still) {
    const hand = note.by !== 'app', tone = hand ? 'var(--c)' : 'var(--teal)', s = note.strength, bold = 1.2 + field.offsetWidth / 34 * s;
    if (hand) run(field, [{ backgroundColor: `color-mix(in srgb, var(--c) ${Math.round(10 + 16 * s)}%, var(--card))` }, { backgroundColor: 'var(--card)' }], { duration: 620, easing: 'cubic-bezier(.3, .3, .5, 1)' });
    field.querySelectorAll('.rings path').forEach((line, i) => run(line, [{ stroke: tone, strokeWidth: bold }, { stroke: tone, strokeWidth: 1.2, offset: 0.7 }, {}], { duration: 380, delay: still ? 0 : i * 60, easing: 'ease-out' }));
  },
};
return look;
})(), "touch-pad": (() => {
// academy: nothing moves by itself. The point and the lines round a finger are where they are, in its frame.
const look = {};
return look;
})(), "harmony-pad": (() => {
// academy: nothing moves by itself. The span has its tone and the lines their place in the frame of the finger.
const look = {};
return look;
})(), "radar": (() => {
// academy: contour lines, points and ticks. Two slow waves go round each line, and a point stands on the line where it is.
const TAU = Math.PI * 2, TONES = ['red', 'gold', 'teal', 'blue', 'purple', 'orange'], INKS = [...TONES, 'fg', 'card', 'muted', 'dim', 'line-2'];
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
  frame(part, view, still) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4;
    const far = (r, a) => r * (1 + 0.022 * Math.sin(3 * a + r / 60) + 0.014 * Math.sin(5 * a - r / 40)), at = (r, a) => [x0 + Math.cos(a) * far(r, a), y0 + Math.sin(a) * far(r, a)];
    const line = (p, r, from = 0, to = TAU) => { const n = Math.max(4, Math.ceil((to - from) / TAU * 96)); p.beginPath(); for (let k = 0; k <= n; k++) p[k ? 'lineTo' : 'moveTo'](...at(r, from + (to - from) * k / n)); }, gap = R / rings.length;
    stands(g, `${w} ${h} ${rings.length} ${c.fg}`, p => {
      p.strokeStyle = c['line-2']; p.lineWidth = 1; p.beginPath(); p.moveTo(x0 - R * 1.1, y0); p.lineTo(x0 + R * 1.1, y0); p.moveTo(x0, y0 - R * 1.1); p.lineTo(x0, y0 + R * 1.1); p.stroke();
      p.strokeStyle = c.muted; for (let k = 0; k < 40; k++) { const a = k / 40 * TAU, long = k % 5 ? 4 : 0; p.beginPath(); p.moveTo(x0 + Math.cos(a) * R * 1.07, y0 + Math.sin(a) * R * 1.07); p.lineTo(x0 + Math.cos(a) * (R * 1.07 + long), y0 + Math.sin(a) * (R * 1.07 + long)); p.stroke(); }
      p.globalAlpha = 0.55; p.strokeStyle = c.dim; p.lineWidth = 0.9; for (const { radius: r } of rings) { line(p, r - gap * 0.5); p.stroke(); }
    });
    g.setLineDash([3, 4]); g.strokeStyle = c.fg; g.lineWidth = 1; for (const { at: turn, on } of marks) if (on) { const a = A(turn); g.beginPath(); g.moveTo(x0 + Math.cos(a) * gap, y0 + Math.sin(a) * gap); g.lineTo(x0 + Math.cos(a) * R * 1.08, y0 + Math.sin(a) * R * 1.08); g.stroke(); } g.setLineDash([]);
    rings.forEach(({ radius: r, dots }, i) => {
      const tone = c[TONES[i % 6]];
      g.strokeStyle = tone; g.lineWidth = 1.8; line(g, r); g.stroke();
      g.lineCap = 'round';
      for (const { at: head, level: own } of dots) {
        const long = Math.min(0.28, 64 / (TAU * r)), M = 10, tip = own ? 12 / (TAU * r) : 0; // the way ends at the small relief
        g.strokeStyle = tone;
        for (let s = 0; s < M; s++) { g.lineWidth = 1.6 + 4.4 * (s + 1) / M; line(g, r, A(head - tip - (long - tip) * (1 - s / M)), A(head - tip - (long - tip) * (1 - (s + 1) / M)) + 0.01); g.stroke(); }
        const [x, y] = at(r, A(head)), d = 8.5;
        // a small relief: the inner line is bold, and the outer one goes out first
        if (own) for (const [n, wide] of [[0, 2.6], [1, 1.1]]) { const out = 11.5 + n * 4 + (still ? 0 : 2.5 * (1 - own)); g.globalAlpha = Math.max(0, Math.min(1, own * (2.4 - 0.6 * n) - 0.15)); g.lineWidth = wide; g.beginPath(); for (let k = 0; k <= 28; k++) { const a = k / 28 * TAU, e = out * (1 + 0.07 * Math.sin(3 * a + n) + 0.04 * Math.sin(2 * a - i)); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * e, y + Math.sin(a) * e); } g.stroke(); g.globalAlpha = 1; }
        g.fillStyle = tone; g.strokeStyle = c.card; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - d); g.lineTo(x + d, y); g.lineTo(x, y + d); g.lineTo(x - d, y); g.closePath(); g.fill(); g.stroke();
      }
      g.lineCap = 'butt';
    });
    g.fillStyle = c.fg; g.beginPath(); g.arc(x0, y0, 3, 0, TAU); g.fill();
  },
};
return look;
})(), "bloom": (() => {
// academy: a chart that goes on.
const TONES = ['red', 'gold', 'teal', 'blue', 'purple', 'orange'], INKS = [...TONES, 'fg', 'card', 'muted', 'line', 'line-2'];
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
    const { w, h, head, y, lines, heights, stages, past, next, chosen } = view, foot = h - 14, tone = k => c[TONES[k % 6]];
    g.fillStyle = c.line; for (let v = 14; v < foot; v += (foot - 14) / 8) g.fillRect(0, Math.round(v), w, 1);
    for (const s of stages) {
      if (s.stage === chosen?.stage) { g.fillStyle = c.fg; g.globalAlpha = 0.09; g.fillRect(s.from, 0, s.to - s.from, foot); g.globalAlpha = 1; g.fillRect(s.from, 0, 1.5, foot); g.fillRect(s.to - 1.5, 0, 1.5, foot); g.fillRect(s.from, foot - 4, s.to - s.from, 4); }
      g.fillStyle = c['line-2']; g.fillRect(Math.round(s.from), 0, 1, foot); g.fillStyle = c.muted; for (let q = 0; q < 4; q++) g.fillRect(Math.round(s.from + (s.to - s.from) * q / 4), foot, 1, q ? 4 : 9);
    }
    // the ground under a line that was measured, as far as the next one
    for (let k = 0; k < lines; k++) { way(g, past, k, y); if (k) for (let i = past.length - 1; i >= 0; i--) g.lineTo(past[i][0], y(past[i][1][k - 1])); else { g.lineTo(head, foot); g.lineTo(0, foot); } g.closePath(); g.globalAlpha = 0.11; g.fillStyle = tone(k); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = c.muted; g.fillRect(0, foot, w, 1.5);
    for (let k = 0; k < lines; k++) {
      const wide = chosen?.line === k ? 3 : 0;
      g.strokeStyle = tone(k);
      g.setLineDash([6, 5]); g.lineDashOffset = -head; way(g, next, k, y); g.lineWidth = 1.8 + wide * 0.6; g.stroke(); g.setLineDash([]);
      way(g, past, k, y); g.lineWidth = 3.4 + wide; g.stroke();
    }
    g.fillStyle = c.fg; g.fillRect(head - 0.75, 0, 1.5, foot);
    const diamond = (v, d) => { g.beginPath(); g.moveTo(head, v - d); g.lineTo(head + d, v); g.lineTo(head, v + d); g.lineTo(head - d, v); g.closePath(); };
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k;
      if (own) { diamond(v, 13); g.fillStyle = c.card; g.fill(); g.strokeStyle = c.fg; g.lineWidth = 1.5; g.stroke(); }
      g.beginPath(); g.arc(head, v, own ? 5 : 6, 0, Math.PI * 2); g.fillStyle = tone(k); g.fill(); g.strokeStyle = c.card; g.lineWidth = 2; g.stroke();
    }
  },
};
return look;
})(), "strip": (() => {
// academy: diamonds on an axis.
const TONES = ['red', 'gold', 'teal', 'blue', 'purple', 'orange'], INKS = [...TONES, 'fg', 'card', 'muted'];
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
    g.fillStyle = c.muted; g.fillRect(0, 13.25, view.w, 1.5);
    for (const { x, on } of clearOf(view, 11)) { g.fillStyle = on ? c.fg : c.muted; g.fillRect(x - (on ? 0.9 : 0.5), on ? 3 : 14, on ? 1.8 : 1, on ? 22 : 5); }
    g.lineWidth = 2; g.strokeStyle = c.card;
    for (const { i, x } of view.notes) { g.fillStyle = other[i] ? c.fg : c[TONES[i % 6]]; g.beginPath(); if (other[i]) g.rect(x - 4.5, 2, 9, 24); else { g.moveTo(x, 7); g.lineTo(x + 7, 14); g.lineTo(x, 21); g.lineTo(x - 7, 14); g.closePath(); } g.stroke(); g.fill(); }
  },
};
return look;
})(), "sphere": (() => {
// academy: a globe with a land for each group. The coast of a land and its lines of height are worked out one time; the ring and the foot stand.
const TAU = Math.PI * 2, STEPS = [1, 0.8, 0.6, 0.4, 0.2], WIDE = 0.86, lands = new Map();
const line = (n, f) => Float32Array.from({ length: 3 * (n + 1) }, (_, i) => f((i / 3 | 0) / n * TAU)[i % 3]);
const NET = [...[-60, -30, 0, 30, 60].map(d => { const y = Math.sin(d / 360 * TAU), r = Math.cos(d / 360 * TAU); return line(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), ...[0, 30, 60, 90, 120, 150].map(d => { const a = d / 360 * TAU; return line(48, t => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]); })];
// how far the coast is from the core, by the way one looks: no two lands have one form
const coast = (i, t) => 1 + 0.17 * Math.sin(2 * t + i * 1.7) + 0.1 * Math.sin(3 * t + i * 4.1) + 0.06 * Math.sin(5 * t + i * 2.3) + 0.03 * Math.sin(9 * t + i);
function globe(b) {
  const G = b.groups.length;
  if (lands.has(G)) return lands.get(G);
  const wide = WIDE * Math.min(1, Math.sqrt(5 / G)), core = b.groups.map((_, i) => { const y = 1 - 2 * (i + 0.5) / G, r = Math.sqrt(1 - y * y), t = i * 2.39996, m = [Math.cos(t) * r, y, Math.sin(t) * r], l = Math.hypot(m[0], m[2]) || 1, u = [m[2] / l, 0, -m[0] / l], v = [m[1] * u[2], m[2] * u[0] - m[0] * u[2], -m[1] * u[0]]; return { m, u, v }; });
  const heights = core.map(({ m, u, v }, i) => STEPS.map(s => line(56, t => { const a = wide * s * coast(i, t) * (1 + (1 - s) * 0.1 * Math.sin(t * 2 + i)), c = Math.cos(a), w = Math.sin(a), p = Math.cos(t) * w, q = Math.sin(t) * w; return m.map((n, k) => n * c + u[k] * p + v[k] * q); })));
  // the tint of a place: the number of the land, and how high it is there
  const tint = ((x, y, z) => { let best = 0; core.forEach(({ m, u, v }, i) => { const d = Math.acos(Math.min(1, x * m[0] + y * m[1] + z * m[2])); if (d > wide * 1.4) return; const t = Math.atan2(x * v[0] + y * v[1] + z * v[2], x * u[0] + y * u[1] + z * u[2]), h = 1 - d / (wide * coast(i, t)); if (h > 0 && h * 8 > best % 8) best = (i + 1) * 8 + Math.min(4, h * 5 | 0); }); return best; });
  lands.set(G, { heights, tint });
  return lands.get(G);
}
const look = {
  frame(part, b) {
    const { g, R } = b, fg = b.ink('--fg'), card = b.ink('--card'), brass = b.ink('--brass');
    if (!fg || !brass) return true; // the colours come with the style sheet
    const { heights, tint } = globe(b), { list, at } = b.map(`academy ${b.groups.length}`, 150, tint, Uint16Array), sea = b.rgb('--sea'), stroke = (colour, width, alpha, draw) => { g.strokeStyle = colour; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the foot, and the half ring that holds the globe at both ends of its axis
    const lean = 0.41, r = R * 1.075, foot = Math.min(b.H / 2 - 6, r + Math.max(10, R * 0.34)), dark = b.ink('--brass-dark');
    g.lineCap = 'butt'; g.globalAlpha = 1; g.fillStyle = brass; g.strokeStyle = dark; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-5, r - 2); g.lineTo(-7, foot - 7); g.lineTo(7, foot - 7); g.lineTo(5, r - 2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, foot - 4, R * 0.42, Math.max(4, R * 0.055), 0, 0, TAU); g.fill(); g.stroke();
    // each land in the tints of its colour, five steps
    const inks = b.groups.map((_, q) => { const c = b.rgb(`--r${b.role(q)}`); return STEPS.map((_, s) => { const k = 0.2 + s * 0.12; return sea.map((v, j) => v + (c[j] - v) * k); }); });
    stroke(fg, 1, 0.06 * b.hush, () => b.quiet(g, false));
    b.skin((X, Y, Z, x, y, z) => { const v = list[at(X, Y, Z)], ink = v ? inks[(v >> 3) - 1][v & 7] : sea, l = 0.86 + 0.16 * Math.max(0, -0.4 * x + 0.5 * y + 0.77 * z); return (255 << 24 | Math.min(255, ink[2] * l) << 16 | Math.min(255, ink[1] * l) << 8 | Math.min(255, ink[0] * l)) >>> 0; }, { cell: 1.9 });
    stroke(fg, 0.8, 0.2, () => { for (const l of NET) b.line(g, l, true); });
    heights.forEach((own, q) => { stroke(b.hue(q), 1.6, 0.95, () => b.line(g, own[0], true)); stroke(b.hue(q), 0.9, 0.8, () => { for (const l of own.slice(1)) b.line(g, l, true); }); });
    stroke(dark, 1.4, 1, () => g.arc(0, 0, R, 0, TAU));
    b.dust(g, { colour: () => fg, alpha: a => a * 0.85 });
    stroke(fg, 1, 0.26 * b.hush, () => b.quiet(g, true));
    if (b.links.length) { stroke(card, 3.4, 0.9, () => { for (const l of b.links) b.bow(g, l, true); }); stroke(fg, 1.3, 1, () => { for (const l of b.links) b.bow(g, l, true); }); }
    const diamond = more => (g, x, y, r) => { const s = r * 1.35 + more; g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); }, own = i => b.named[i] && i !== b.chosen, faint = a => b.dim > 0.4 && a < 0.34 ? 0.35 : 1;
    b.dots(g, { back: false, pick: own, shape: diamond(2.2), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = card; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: (g, x, y, r, i) => b.form(g, i, x, y, (r * 1.35 + 0.4 + (b.state[i] ? 1 : 0)) / 1.25, 3), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    // the ring goes in front of the edge, from end to end of the axis
    const from = -TAU / 4 + lean, X = Math.cos(from), Y = Math.sin(from);
    stroke(dark, 6.5, 1, () => g.arc(0, 0, r + 2, from - 0.06, from + TAU / 2 + 0.06)); stroke(brass, 4, 1, () => g.arc(0, 0, r + 2, from - 0.05, from + TAU / 2 + 0.05));
    for (const s of [1, -1]) { g.globalAlpha = 1; g.fillStyle = brass; g.strokeStyle = dark; g.lineWidth = 1.2; g.beginPath(); g.arc(X * s * (r + 3), Y * s * (r + 3), 5.5, 0, TAU); g.fill(); g.stroke(); }
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], hue = b.hue(b.group[b.chosen]);
      for (const ring of b.rings) stroke(fg, 1.2, Math.min(1, ring.alpha * 1.4), () => { const s = ring.r + 6; g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); });
      for (const [s, colour] of [[14, card], [11.5, fg], [7, hue]]) { g.globalAlpha = 1; g.fillStyle = colour; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); g.fill(); }
    }
    g.globalAlpha = 1;
  },
};
return look;
})(), "sphere-swap": (() => {
// academy: a globe with a land for each group. The coast of a land and its lines of height are worked out one time; the ring and the foot stand.
const TAU = Math.PI * 2, STEPS = [1, 0.8, 0.6, 0.4, 0.2], WIDE = 0.86, lands = new Map();
const line = (n, f) => Float32Array.from({ length: 3 * (n + 1) }, (_, i) => f((i / 3 | 0) / n * TAU)[i % 3]);
const NET = [...[-60, -30, 0, 30, 60].map(d => { const y = Math.sin(d / 360 * TAU), r = Math.cos(d / 360 * TAU); return line(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), ...[0, 30, 60, 90, 120, 150].map(d => { const a = d / 360 * TAU; return line(48, t => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]); })];
// how far the coast is from the core, by the way one looks: no two lands have one form
const coast = (i, t) => 1 + 0.17 * Math.sin(2 * t + i * 1.7) + 0.1 * Math.sin(3 * t + i * 4.1) + 0.06 * Math.sin(5 * t + i * 2.3) + 0.03 * Math.sin(9 * t + i);
function globe(b) {
  const G = b.groups.length;
  if (lands.has(G)) return lands.get(G);
  const wide = WIDE * Math.min(1, Math.sqrt(5 / G)), core = b.groups.map((_, i) => { const y = 1 - 2 * (i + 0.5) / G, r = Math.sqrt(1 - y * y), t = i * 2.39996, m = [Math.cos(t) * r, y, Math.sin(t) * r], l = Math.hypot(m[0], m[2]) || 1, u = [m[2] / l, 0, -m[0] / l], v = [m[1] * u[2], m[2] * u[0] - m[0] * u[2], -m[1] * u[0]]; return { m, u, v }; });
  const heights = core.map(({ m, u, v }, i) => STEPS.map(s => line(56, t => { const a = wide * s * coast(i, t) * (1 + (1 - s) * 0.1 * Math.sin(t * 2 + i)), c = Math.cos(a), w = Math.sin(a), p = Math.cos(t) * w, q = Math.sin(t) * w; return m.map((n, k) => n * c + u[k] * p + v[k] * q); })));
  // the tint of a place: the number of the land, and how high it is there
  const tint = ((x, y, z) => { let best = 0; core.forEach(({ m, u, v }, i) => { const d = Math.acos(Math.min(1, x * m[0] + y * m[1] + z * m[2])); if (d > wide * 1.4) return; const t = Math.atan2(x * v[0] + y * v[1] + z * v[2], x * u[0] + y * u[1] + z * u[2]), h = 1 - d / (wide * coast(i, t)); if (h > 0 && h * 8 > best % 8) best = (i + 1) * 8 + Math.min(4, h * 5 | 0); }); return best; });
  lands.set(G, { heights, tint });
  return lands.get(G);
}
const look = {
  frame(part, b) {
    const { g, R } = b, fg = b.ink('--fg'), card = b.ink('--card'), brass = b.ink('--brass');
    if (!fg || !brass) return true; // the colours come with the style sheet
    const { heights, tint } = globe(b), { list, at } = b.map(`academy ${b.groups.length}`, 150, tint, Uint16Array), sea = b.rgb('--sea'), stroke = (colour, width, alpha, draw) => { g.strokeStyle = colour; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the foot, and the half ring that holds the globe at both ends of its axis
    const lean = 0.41, r = R * 1.075, foot = Math.min(b.H / 2 - 6, r + Math.max(10, R * 0.34)), dark = b.ink('--brass-dark');
    g.lineCap = 'butt'; g.globalAlpha = 1; g.fillStyle = brass; g.strokeStyle = dark; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-5, r - 2); g.lineTo(-7, foot - 7); g.lineTo(7, foot - 7); g.lineTo(5, r - 2); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, foot - 4, R * 0.42, Math.max(4, R * 0.055), 0, 0, TAU); g.fill(); g.stroke();
    // each land in the tints of its colour, five steps
    const inks = b.groups.map((_, q) => { const c = b.rgb(`--r${b.role(q)}`); return STEPS.map((_, s) => { const k = 0.2 + s * 0.12; return sea.map((v, j) => v + (c[j] - v) * k); }); });
    stroke(fg, 1, 0.06 * b.hush, () => b.quiet(g, false));
    b.skin((X, Y, Z, x, y, z) => { const v = list[at(X, Y, Z)], ink = v ? inks[(v >> 3) - 1][v & 7] : sea, l = 0.86 + 0.16 * Math.max(0, -0.4 * x + 0.5 * y + 0.77 * z); return (255 << 24 | Math.min(255, ink[2] * l) << 16 | Math.min(255, ink[1] * l) << 8 | Math.min(255, ink[0] * l)) >>> 0; }, { cell: 1.9 });
    stroke(fg, 0.8, 0.2, () => { for (const l of NET) b.line(g, l, true); });
    heights.forEach((own, q) => { stroke(b.hue(q), 1.6, 0.95, () => b.line(g, own[0], true)); stroke(b.hue(q), 0.9, 0.8, () => { for (const l of own.slice(1)) b.line(g, l, true); }); });
    stroke(dark, 1.4, 1, () => g.arc(0, 0, R, 0, TAU));
    b.dust(g, { colour: () => fg, alpha: a => a * 0.85 });
    stroke(fg, 1, 0.26 * b.hush, () => b.quiet(g, true));
    if (b.links.length) { stroke(card, 3.4, 0.9, () => { for (const l of b.links) b.bow(g, l, true); }); stroke(fg, 1.3, 1, () => { for (const l of b.links) b.bow(g, l, true); }); }
    const diamond = more => (g, x, y, r) => { const s = r * 1.35 + more; g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); }, own = i => b.named[i] && i !== b.chosen, faint = a => b.dim > 0.4 && a < 0.34 ? 0.35 : 1;
    b.dots(g, { back: false, pick: own, shape: diamond(2.2), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = card; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: (g, x, y, r, i) => b.form(g, i, x, y, (r * 1.35 + 0.4 + (b.state[i] ? 1 : 0)) / 1.25, 3), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    // the ring goes in front of the edge, from end to end of the axis
    const from = -TAU / 4 + lean, X = Math.cos(from), Y = Math.sin(from);
    stroke(dark, 6.5, 1, () => g.arc(0, 0, r + 2, from - 0.06, from + TAU / 2 + 0.06)); stroke(brass, 4, 1, () => g.arc(0, 0, r + 2, from - 0.05, from + TAU / 2 + 0.05));
    for (const s of [1, -1]) { g.globalAlpha = 1; g.fillStyle = brass; g.strokeStyle = dark; g.lineWidth = 1.2; g.beginPath(); g.arc(X * s * (r + 3), Y * s * (r + 3), 5.5, 0, TAU); g.fill(); g.stroke(); }
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], hue = b.hue(b.group[b.chosen]);
      for (const ring of b.rings) stroke(fg, 1.2, Math.min(1, ring.alpha * 1.4), () => { const s = ring.r + 6; g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); });
      for (const [s, colour] of [[14, card], [11.5, fg], [7, hue]]) { g.globalAlpha = 1; g.fillStyle = colour; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); g.fill(); }
    }
    g.globalAlpha = 1;
  },
};
return look;
})() };
