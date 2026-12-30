(globalThis.switchboardLooks ??= {})["wado"] = { "handpan": (() => {
// wado: a step. The foot is pale and stands behind the name; the line from the middle to the place has the red, and both are gone in half a second.
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
const look = {
  hit(field, note, still) {
    const part = field.closest('[data-part]'), all = [...part.querySelectorAll('[data-el="field"]')], line = !field.hasAttribute('data-centre') && part.querySelectorAll('.yard path')[all.indexOf(field) - 1], s = note.strength;
    if (line) run(line, [{ stroke: 'var(--accent-ink)', strokeWidth: 1.4 + 2.2 * s }, { stroke: 'var(--accent-ink)', strokeWidth: 2, offset: 0.5 }, {}], { duration: 520 });
    else field.animate([{ boxShadow: 'inset 0 0 0 3px var(--on-accent)' }, { boxShadow: 'inset 0 0 0 0 var(--on-accent)' }], { duration: 420 });
    if (note.by === 'app') return;
    run(field.querySelector('.tread'), [{ opacity: 'var(--step-of)', ...(still ? {} : { transform: 'scale(1.12)' }) }, { opacity: 'var(--step-of)', ...(still ? {} : { transform: 'none' }), offset: 0.1 }, { opacity: 'var(--step-of)', ...(still ? {} : { transform: 'none' }), offset: 0.3 }, { opacity: 0, ...(still ? {} : { transform: 'none' }) }], { duration: 480 });
  },
};
return look;
})(), "touch-pad": (() => {
// wado: nothing moves by itself. The sun and the step are where the value is, in the frame of the finger.
const look = {};
return look;
})(), "harmony-pad": (() => {
// wado: nothing moves by itself. The belt has its edge and the ring its place in the frame of the finger.
const look = {};
return look;
})(), "radar": (() => {
// wado: ways, belts and places. A hit: one red ring round the place, for a moment.
const TAU = Math.PI * 2, BELTS = ['belt-white', 'accent-gold', 'accent-orange', 'accent-teal', 'belt-blue', 'belt-brown'], INKS = [...BELTS, 'surface-bg', 'text-dim', 'text-primary', 'accent-ink'];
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
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, ring = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
    g.strokeStyle = c['text-dim']; g.lineWidth = 1.4; for (const { at, on } of marks) if (on) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(A(at)) * R * 1.09, y0 + Math.sin(A(at)) * R * 1.09); g.stroke(); }
    g.strokeStyle = c['text-dim']; g.lineWidth = 1.4; g.globalAlpha = 0.75; for (const { radius: r } of rings) { ring(x0, y0, r); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = c['surface-bg']; g.lineWidth = 2; ring(x0, y0, 5); g.fill(); g.stroke();
    rings.forEach(({ radius: r, dots }, i) => {
      for (const { at, level } of dots) {
        const long = Math.min(0.3, 66 / (TAU * r)), x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r, belt = (ink, wide, to) => { g.strokeStyle = ink; g.lineWidth = wide; g.beginPath(); g.arc(x0, y0, to, A(at - long), A(at)); g.stroke(); };
        belt(c['text-primary'], 11, r); belt(c[BELTS[i % 6]], 8.6, r);
        // the two seams of a belt
        g.globalAlpha = 0.34; belt('#000', 1, r - 1.6); belt('#000', 1, r + 1.6); g.globalAlpha = 1;
        if (level > 0) { g.globalAlpha = Math.min(1, level * 1.6); g.strokeStyle = c['accent-ink']; g.lineWidth = 3.5; ring(x, y, 15); g.stroke(); g.globalAlpha = 1; }
        g.fillStyle = c['surface-bg']; g.strokeStyle = c['text-primary']; g.lineWidth = 2.4; ring(x, y, 7.5); g.fill(); g.stroke();
      }
    });
  },
};
return look;
})(), "bloom": (() => {
// wado: lines, thin lines and places.
const TAU = Math.PI * 2, BELTS = ['belt-white', 'accent-gold', 'accent-teal', 'belt-blue', 'accent-orange', 'belt-brown'], INKS = [...BELTS, 'surface-bg', 'text-dim', 'text-primary', 'accent', 'accent-ink'];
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
    for (const s of stages) {
      if (s.stage === chosen?.stage) { g.globalAlpha = 0.13; g.fillStyle = c.accent; g.fillRect(s.from, 0, s.to - s.from, h); g.globalAlpha = 1; for (const [x, y, a, b] of [[s.from, h - 6, s.to - s.from, 6], [s.from, 0, 2.5, h], [s.to - 2.5, 0, 2.5, h]]) g.fillRect(x, y, a, b); }
      // a place on the floor where a stage begins
      g.strokeStyle = c['text-dim']; g.lineWidth = 1; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(s.from, 14); g.lineTo(s.from, h - 24); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = c['surface-bg']; g.lineWidth = 2; g.beginPath(); g.arc(s.from, h - 18, 4.5, 0, TAU); g.fill(); g.stroke();
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, belt = c[BELTS[k % 6]];
      way(g, next, k, y); g.strokeStyle = own ? c['accent-ink'] : c['text-dim']; g.lineWidth = own ? 3 : 1.6; g.stroke();
      way(g, past, k, y); g.strokeStyle = own ? c['accent-ink'] : c['text-primary']; g.lineWidth = own ? 11 : 7; g.stroke(); g.strokeStyle = belt; g.lineWidth = own ? 6 : 4.6; g.stroke();
    }
    g.fillStyle = c['accent-ink']; g.fillRect(head - 1.25, 0, 2.5, h);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k;
      if (own) { g.fillStyle = c['surface-bg']; g.beginPath(); g.arc(head, v, 14, 0, TAU); g.fill(); g.strokeStyle = c['accent-ink']; g.lineWidth = 3; g.stroke(); }
      g.fillStyle = c['surface-bg']; g.strokeStyle = c['text-primary']; g.lineWidth = 2.4; g.beginPath(); g.arc(head, v, 7, 0, TAU); g.fill(); g.stroke();
    }
  },
};
return look;
})(), "strip": (() => {
// wado: places on a way.
const TAU = Math.PI * 2, BELTS = ['belt-white', 'accent-gold', 'accent-teal', 'belt-blue', 'accent-orange', 'belt-brown'], INKS = [...BELTS, 'surface-bg', 'text-dim', 'text-primary', 'accent-ink'];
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
    const other = others(part), disc = (x, r, ink) => { g.fillStyle = ink; g.beginPath(); g.arc(x, 14, r, 0, TAU); g.fill(); };
    g.fillStyle = c['text-dim']; g.fillRect(4, 13.2, view.w - 8, 1.6);
    for (const { x, on } of clearOf(view, 11)) { g.fillStyle = on ? c['accent-ink'] : c['text-dim']; g.fillRect(x - (on ? 1.25 : 0.5), on ? 4 : 10, on ? 2.5 : 1, on ? 20 : 8); }
    for (const { i, x } of view.notes) if (other[i]) { for (const [a, b, ink] of [[12.5, 14, c['surface-bg']], [10.5, 12.5, c['text-primary']]]) { g.fillStyle = ink; g.beginPath(); g.roundRect(x - a, 14 - b, 2 * a, 2 * b, 8); g.fill(); } g.strokeStyle = c['surface-bg']; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 5, 21); g.lineTo(x, 7); g.moveTo(x, 21); g.lineTo(x + 5, 7); g.stroke(); } else { disc(x, 10, c['surface-bg']); disc(x, 8.5, c['text-primary']); disc(x, 6.3, c[BELTS[i % 6]]); }
  },
};
return look;
})(), "sphere": (() => {
// wado: a ball wound of cloth. Each belt is a band round the ball; one lies over the other, with a shade at its edge and the rows of its stitches.
const TAU = Math.PI * 2, BELTS = ['belt-blue', 'belt-brown', 'accent-teal', 'accent-gold', 'wound'], TILT = [[0.18, 0.96, 0.2], [0.82, -0.3, 0.5], [-0.42, 0.35, 0.84], [0.62, 0.62, -0.48], [-0.75, 0.6, 0.28]].map(v => { const l = Math.hypot(...v); return v.map(c => c / l); }), WIDE = 0.1;
// what lies on top at a place: the belt, 0 is the cloth, and how light it is, 0 to 31
const winding = (x, y, z) => {
  for (let k = 0; k < BELTS.length; k++) { const [a, b, c] = TILT[k], d = a * x + b * y + c * z; if (Math.abs(d) < WIDE) { const row = Math.abs(d) / WIDE; return (k + 1) * 32 + Math.round(26 * (row > 0.86 ? 0.72 : 1) * (Math.abs((row * 4) % 1 - 0.5) < 0.12 ? 0.84 : 1)); } if (Math.abs(d) < WIDE + 0.035) return 17; }
  // the cloth: threads in three ways
  let best = 0, way = 0; for (let k = 0; k < 3; k++) { const d = Math.abs(TILT[k][0] * x + TILT[k][1] * y + TILT[k][2] * z); if (d > best) { best = d; way = k; } }
  const [a, b, c] = TILT[(way + 1) % 3], thread = Math.abs(((a * x + b * y + c * z) * 13 + 40) % 1 - 0.5) * 2;
  return Math.round(24 + 7 * Math.min(1, thread * 2.4));
};
const look = {
  frame(part, b) {
    const { g, R } = b, red = b.ink('--accent-red'), white = b.ink('--cloth'), knot = b.ink('--knot');
    if (!red || !white) return true; // the colours come with the style sheet
    const { list, at } = b.map('wado', 340, winding, Uint8Array), inks = [b.rgb('--cloth'), ...BELTS.map(n => b.rgb(`--${n}`))], round = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
    // it lies on the floor: its shade
    g.save(); g.scale(1, 0.14); const shade = g.createRadialGradient(0, R * 7.7, 0, 0, R * 7.7, R * 0.9); shade.addColorStop(0, 'rgba(0,0,0,.42)'); shade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = shade; g.fillRect(-R, R * 6.7, 2 * R, R * 2); g.restore();
    const cord = (front, colour, alpha) => { g.beginPath(); b.quiet(g, front); g.lineWidth = 1.2; g.globalAlpha = alpha * b.hush; g.strokeStyle = colour; g.stroke(); g.globalAlpha = 1; };
    cord(false, b.ink('--text-dim'), 0.12);
    b.skin((X, Y, Z, x, y, z) => { const v = list[at(X, Y, Z)], ink = inks[v >> 5], l = (v & 31) / 31 * Math.min(1.04, 0.5 + 0.6 * Math.max(0, -0.42 * x + 0.55 * y + 0.72 * z)); return (255 << 24 | Math.min(255, ink[2] * l) << 16 | Math.min(255, ink[1] * l) << 8 | Math.min(255, ink[0] * l)) >>> 0; }, { cell: 1.8 });
    const steps = i => { g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.lineCap = 'round'; g.lineWidth = i ? 2 : 5; g.strokeStyle = i ? red : white; g.stroke(); };
    b.dust(g, { colour: () => knot, size: 1.1 });
    g.globalAlpha = 1;
    cord(true, knot, 0.34);
    if (b.links.length) { steps(0); steps(1); }
    const places = i => b.named[i] && i !== b.chosen, disc = k => (g, x, y, r) => { const s = (r * 1.35 + 1.4) * k; g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); }, faint = alpha => b.dim > 0.4 && alpha < 0.34 ? 0.3 : 1;
    b.dots(g, { back: false, pick: places, shape: disc(1), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = white; g.fill(); g.lineWidth = 1.4; g.strokeStyle = knot; g.stroke(); } });
    b.dots(g, { back: false, pick: places, shape: (g, x, y, r, i) => b.form(g, i, x, y, (r * 1.35 + 1.4) * (b.state[i] ? 0.8 : 0.58)), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    g.globalAlpha = 1;
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.lineWidth = 1.6; g.strokeStyle = red; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); round(x, y, r.r + 5); g.stroke(); }
      g.globalAlpha = 1; round(x, y, 12); g.fillStyle = white; g.fill(); round(x, y, 9.5); g.fillStyle = red; g.fill();
    }
  },
};
return look;
})(), "sphere-swap": (() => {
// wado: a ball wound of cloth. Each belt is a band round the ball; one lies over the other, with a shade at its edge and the rows of its stitches.
const TAU = Math.PI * 2, BELTS = ['belt-blue', 'belt-brown', 'accent-teal', 'accent-gold', 'wound'], TILT = [[0.18, 0.96, 0.2], [0.82, -0.3, 0.5], [-0.42, 0.35, 0.84], [0.62, 0.62, -0.48], [-0.75, 0.6, 0.28]].map(v => { const l = Math.hypot(...v); return v.map(c => c / l); }), WIDE = 0.1;
// what lies on top at a place: the belt, 0 is the cloth, and how light it is, 0 to 31
const winding = (x, y, z) => {
  for (let k = 0; k < BELTS.length; k++) { const [a, b, c] = TILT[k], d = a * x + b * y + c * z; if (Math.abs(d) < WIDE) { const row = Math.abs(d) / WIDE; return (k + 1) * 32 + Math.round(26 * (row > 0.86 ? 0.72 : 1) * (Math.abs((row * 4) % 1 - 0.5) < 0.12 ? 0.84 : 1)); } if (Math.abs(d) < WIDE + 0.035) return 17; }
  // the cloth: threads in three ways
  let best = 0, way = 0; for (let k = 0; k < 3; k++) { const d = Math.abs(TILT[k][0] * x + TILT[k][1] * y + TILT[k][2] * z); if (d > best) { best = d; way = k; } }
  const [a, b, c] = TILT[(way + 1) % 3], thread = Math.abs(((a * x + b * y + c * z) * 13 + 40) % 1 - 0.5) * 2;
  return Math.round(24 + 7 * Math.min(1, thread * 2.4));
};
const look = {
  frame(part, b) {
    const { g, R } = b, red = b.ink('--accent-red'), white = b.ink('--cloth'), knot = b.ink('--knot');
    if (!red || !white) return true; // the colours come with the style sheet
    const { list, at } = b.map('wado', 340, winding, Uint8Array), inks = [b.rgb('--cloth'), ...BELTS.map(n => b.rgb(`--${n}`))], round = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
    // it lies on the floor: its shade
    g.save(); g.scale(1, 0.14); const shade = g.createRadialGradient(0, R * 7.7, 0, 0, R * 7.7, R * 0.9); shade.addColorStop(0, 'rgba(0,0,0,.42)'); shade.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = shade; g.fillRect(-R, R * 6.7, 2 * R, R * 2); g.restore();
    const cord = (front, colour, alpha) => { g.beginPath(); b.quiet(g, front); g.lineWidth = 1.2; g.globalAlpha = alpha * b.hush; g.strokeStyle = colour; g.stroke(); g.globalAlpha = 1; };
    cord(false, b.ink('--text-dim'), 0.12);
    b.skin((X, Y, Z, x, y, z) => { const v = list[at(X, Y, Z)], ink = inks[v >> 5], l = (v & 31) / 31 * Math.min(1.04, 0.5 + 0.6 * Math.max(0, -0.42 * x + 0.55 * y + 0.72 * z)); return (255 << 24 | Math.min(255, ink[2] * l) << 16 | Math.min(255, ink[1] * l) << 8 | Math.min(255, ink[0] * l)) >>> 0; }, { cell: 1.8 });
    const steps = i => { g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.lineCap = 'round'; g.lineWidth = i ? 2 : 5; g.strokeStyle = i ? red : white; g.stroke(); };
    b.dust(g, { colour: () => knot, size: 1.1 });
    g.globalAlpha = 1;
    cord(true, knot, 0.34);
    if (b.links.length) { steps(0); steps(1); }
    const places = i => b.named[i] && i !== b.chosen, disc = k => (g, x, y, r) => { const s = (r * 1.35 + 1.4) * k; g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); }, faint = alpha => b.dim > 0.4 && alpha < 0.34 ? 0.3 : 1;
    b.dots(g, { back: false, pick: places, shape: disc(1), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = white; g.fill(); g.lineWidth = 1.4; g.strokeStyle = knot; g.stroke(); } });
    b.dots(g, { back: false, pick: places, shape: (g, x, y, r, i) => b.form(g, i, x, y, (r * 1.35 + 1.4) * (b.state[i] ? 0.8 : 0.58)), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = b.hue(q); g.fill(); } });
    g.globalAlpha = 1;
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.lineWidth = 1.6; g.strokeStyle = red; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); round(x, y, r.r + 5); g.stroke(); }
      g.globalAlpha = 1; round(x, y, 12); g.fillStyle = white; g.fill(); round(x, y, 9.5); g.fillStyle = red; g.fill();
    }
  },
};
return look;
})() };
