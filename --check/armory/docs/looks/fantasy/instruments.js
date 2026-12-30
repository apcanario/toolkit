(globalThis.switchboardLooks ??= {})["fantasy"] = { "handpan": (() => {
// fantasy: the lamp stands behind the note at once, stays for a moment, and goes out evenly. Nothing moves, so it is the same when a person wants less motion.
const LONG = 560;
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
const look = {
  hit(field, note) {
    const lamp = field.querySelector('.lamp-of');
    if (note.by === 'app') { run(lamp, [{ opacity: 0.9 }, { opacity: 0 }], { duration: LONG }); return; }
    // between lit and dark no ink can be read on it: it goes through that in 40 ms, and the name turns with it
    run(lamp, [{ opacity: 1 }, { opacity: 0.86, offset: 0.7 }, { opacity: 0.12, offset: 0.77 }, { opacity: 0 }], { duration: LONG });
    run(field.querySelector('.name-of'), [{ color: 'var(--on-lit)' }, { color: 'var(--on-lit)' }], { duration: LONG * 0.735 });
  },
};
return look;
})(), "touch-pad": (() => {
// fantasy: nothing moves by itself. The cuts and the plug are where the value is, in the frame of the finger.
const look = {};
return look;
})(), "harmony-pad": (() => {
// fantasy: nothing moves by itself. The cut of a note is open as long as the finger is on it.
const look = {};
return look;
})(), "radar": (() => {
// fantasy: rings that are cut in the sheet. A ring is open where it sounds, and the light stays in the cut.
const TAU = Math.PI * 2, INKS = ['line', 'shine', 'shade', 'slot', 'lit', 'lit-high', 'brass', 'raised'];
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
/** A plug of the paper with a thin ring of old brass, between two dark lines. */
function plug(g, c, x, y, r) { const disc = (ink, r, dx = 0, dy = 0) => { g.fillStyle = ink; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }; disc(c.shade, r + 0.5, 1, 1.5); disc(c.slot, r); disc(c.brass, r - 1); disc(c.slot, r - 4); disc(c.raised, r - 5); }
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, arc = (r, a = 0, b = TAU) => { g.beginPath(); g.arc(x0, y0, r, a, b); g.stroke(); };
    // the scale of the wheel: a line for each five degrees, as the dial has it
    g.strokeStyle = c.line; g.lineWidth = 1; g.beginPath();
    for (let k = 0; k < 72; k++) { const a = k / 72 * TAU, x = Math.cos(a), y = Math.sin(a), to = R * (k % 6 ? 1.055 : 1.075); g.moveTo(x0 + x * R * 1.035, y0 + y * R * 1.035); g.lineTo(x0 + x * to, y0 + y * to); }
    g.stroke();
    for (const { radius: r } of rings) { g.lineWidth = 1; g.strokeStyle = c.shine; arc(r - 1.2); g.lineWidth = 1.5; g.strokeStyle = c.line; arc(r); }
    g.fillStyle = c.line; g.beginPath(); g.arc(x0, y0, 2.5, 0, TAU); g.fill();
    // where a note sounds the ring opens to both sides, and it shuts as the note goes
    for (const { radius: r, dots } of rings) for (const { at, level } of dots) if (level) {
      const a = at * TAU - TAU / 4, half = Math.min(TAU / 7, 44 / r) * Math.sqrt(level);
      g.strokeStyle = c.slot; g.lineWidth = 8; arc(r, a - half - 1.5 / r, a + half + 1.5 / r);
      g.strokeStyle = c.lit; g.lineWidth = 5; arc(r, a - half, a + half); g.strokeStyle = c['lit-high']; g.lineWidth = 2.5; arc(r, a - half * 0.7, a + half * 0.7);
    }
    for (const { radius: r, dots } of rings) for (const { at } of dots) { const a = at * TAU - TAU / 4; plug(g, c, x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, 9); }
  },
};
return look;
})(), "bloom": (() => {
// fantasy: one cut for each voice, open as far as the playhead.
const TAU = Math.PI * 2, INKS = ['line', 'shine', 'shade', 'slot', 'lit', 'lit-high', 'lit-low', 'brass', 'raised', 'text'];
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
/** A plug of the paper with a thin ring of old brass, between two dark lines. */
function plug(g, c, x, y, r) { const disc = (ink, r, dx = 0, dy = 0) => { g.fillStyle = ink; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }; disc(c.shade, r + 0.5, 1, 1.5); disc(c.slot, r); disc(c.brass, r - 1); disc(c.slot, r - 4); disc(c.raised, r - 5); }
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); g.stroke(); };
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view, light = g.createLinearGradient(0, 0, head, 0);
    [c['lit-low'], c.lit, c['lit-high']].forEach((ink, i) => light.addColorStop([0, 0.45, 1][i], ink));
    for (const s of stages) {
      g.fillStyle = c.line; g.fillRect(Math.round(s.from) - 0.5, 9, 1, h - 18); g.fillStyle = c.shine; g.fillRect(Math.round(s.from) + 0.5, 9, 1, h - 18);
      if (s.stage !== chosen?.stage) continue;
      const x = Math.round(s.from), wide = Math.round(s.to) - x;
      g.fillStyle = c.raised; g.fillRect(x, 9, wide, h - 18); g.strokeStyle = c.line; g.lineWidth = 1.5; g.strokeRect(x, 9, wide, h - 18);
      g.fillStyle = c.slot; g.fillRect(x + 8.5, h - 21.5, wide - 17, 8); g.fillStyle = c.lit; g.fillRect(x + 10, h - 20, wide - 20, 5);
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      g.strokeStyle = own ? c.text : c.line; g.lineWidth = own ? 3 : 1.5; way(g, next, k, y);
      g.strokeStyle = c.slot; g.lineWidth = own ? 11 : 7; way(g, past, k, y); g.strokeStyle = light; g.lineWidth = own ? 8 : 4; way(g, past, k, y);
    }
    g.fillStyle = c.text; g.fillRect(Math.round(head) - 1, 0, 2, h);
    for (let k = 0; k < lines; k++) plug(g, c, head, y(heights[k]), chosen?.line === k ? 14 : 10);
  },
};
return look;
})(), "strip": (() => {
// fantasy: a rule with its lines, open cuts for the chord, and a plug for each voice.
const TAU = Math.PI * 2, INKS = ['line', 'shade', 'slot', 'lit', 'brass', 'raised'];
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
/** A plug of the paper with a thin ring of old brass, between two dark lines. */
function plug(g, c, x, y, r) { const disc = (ink, r, dx = 0, dy = 0) => { g.fillStyle = ink; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }; disc(c.shade, r + 0.5, 1, 1.5); disc(c.slot, r); disc(c.brass, r - 1); disc(c.slot, r - 4); disc(c.raised, r - 5); }
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
const look = {
  // the voices are over the steps, so that no step is hidden
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part), box = (ink, x, y, w, h) => { g.fillStyle = ink; g.fillRect(x, y, w, h); };
    for (const { x, on } of view.ticks) if (on) { box(c.slot, x - 3.5, 18, 7, 9.5); box(c.lit, x - 2, 19.5, 4, 6.5); } else box(c.line, Math.round(x) - 0.5, 22, 1, 5);
    for (const { i, x } of view.notes) {
      if (!other[i]) { plug(g, c, x, 9.5, 8); continue; }
      box(c.shade, x - 6, 3, 14, 15); box(c.slot, x - 7, 1.5, 14, 16); box(c.raised, x - 6, 2.5, 12, 14); box(c.brass, x - 1.5, 4.5, 3, 10);
    }
  },
};
return look;
})(), "sphere": (() => {
// fantasy: an engraved globe. The circles turn with the globe; the light stands still, at the top left, and where it does not come the lines get wide and more of them come between.
const TAU = Math.PI * 2;
/** The circles, each one as x y z x y z …: the main ones, 15 degrees apart, and the fine ones between the parallels, for the shade. */
const ring = f => Float32Array.from({ length: 219 }, (_, i) => f(Math.floor(i / 3) / 72 * TAU)[i % 3]);
const parallel = d => { const y = Math.sin(d * TAU / 360), r = Math.cos(d * TAU / 360); return ring(t => [r * Math.cos(t), y, r * Math.sin(t)]); };
const MAIN = [...Array.from({ length: 11 }, (_, k) => parallel(k * 15 - 75)), ...Array.from({ length: 12 }, (_, k) => { const a = k * TAU / 24, c = Math.cos(a), s = Math.sin(a); return ring(t => [Math.cos(t) * c, Math.sin(t), Math.cos(t) * s]); })];
const FINE = Array.from({ length: 67 }, (_, k) => k * 2.5 - 82.5).filter(d => d % 15).map(parallel);
const HALF = FINE.filter((_, i) => i % 2);
const look = {
  frame(part, b) {
    const { g, R } = b, [paper, raised, line, text, slot, lit, high, shade] = ['paper', 'raised', 'line', 'text', 'slot', 'lit', 'lit-high', 'shade'].map(n => b.ink(`--${n}`));
    if (!paper || !slot || !high) return true; // the colours come with the style sheet
    const round = (r, x = 0, y = 0) => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, disc = (ink, r, x, y) => { g.fillStyle = ink; round(r, x, y); g.fill(); };
    // a quiet arc is one line of the pen; before the globe it has a little paper round it, so that it is not one of the circles
    const thread = (front, ink, wide, alpha) => { g.beginPath(); b.quiet(g, front); g.strokeStyle = ink; g.lineWidth = wide; g.globalAlpha = alpha * b.hush; g.stroke(); g.globalAlpha = 1; };
    g.globalAlpha = 1; disc(shade, R + 1, 2, 4); thread(false, line, 1, 0.5); disc(raised, R);
    const [red, green, blue] = b.rgb('--line'), to = a => `rgba(${red},${green},${blue},${a})`, dark = (...stops) => { const s = g.createRadialGradient(-R * 0.38, -R * 0.42, R * 0.2, -R * 0.38, -R * 0.42, R * 1.56); for (const [at, a] of stops) s.addColorStop(at, to(a)); return s; };
    const all = (list, ink, wide) => { g.beginPath(); for (const l of list) b.line(g, l, true); g.strokeStyle = ink; g.lineWidth = wide; g.stroke(); };
    g.lineCap = 'butt'; all(MAIN, dark([0, 0.3], [1, 0.75]), 1);
    const fine = b.slow < 2 && b.small < 0.5 ? FINE : HALF; // a slow computer and a globe that is far off have half of the fine lines, and the shade stays
    all(fine, dark([0.42, 0], [0.8, 0.6], [1, 0.8]), 1); all(fine, dark([0.72, 0], [1, 0.8]), 1.8);
    g.strokeStyle = line; g.lineWidth = 1.5; round(R - 0.7); g.stroke();
    const far = i => b.dim > 0.5 && !b.near[i], own = i => b.named[i] && i !== b.chosen && b.alpha[i] > 0.05, sign = (k, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * k + more), form = (k, more) => (g, x, y, r, i) => b.form(g, i, x, y, r * k + more, b.kindOf(i)), fill = (ink, a = () => 1) => (g, q, alpha) => { g.globalAlpha = a(alpha); g.fillStyle = ink; g.fill(); };
    b.dust(g, { colour: () => text, size: 1.1, alpha: (a, i) => a < 0.05 ? 0 : far(i) ? 0.3 : 0.35 + 0.65 * b.z[i] });
    thread(true, raised, 3, 0.7); thread(true, text, 1.1, 0.5);
    // a link is a cut from the chosen point, open as far as it has grown
    if (b.links.length) { g.lineCap = 'round'; g.globalAlpha = 1; g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.strokeStyle = slot; g.lineWidth = 5; g.stroke(); g.strokeStyle = lit; g.lineWidth = 2.4; g.stroke(); }
    b.dots(g, { back: false, pick: i => own(i) && !far(i), shape: sign(1.6, 3), paint: fill(raised) });
    b.dots(g, { back: false, pick: i => own(i) && !far(i), shape: form(1.6, 1.2), paint: fill(text, a => Math.min(1, 0.25 + a)) });
    b.dots(g, { back: false, pick: i => own(i) && far(i), shape: form(1, 0.4), paint: fill(line) });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.strokeStyle = text; g.lineWidth = 1.5; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); round(r.r + 11, x, y); g.stroke(); }
      g.globalAlpha = 1; disc(slot, 14, x, y); disc(lit, 12, x, y); disc(high, 7.5, x, y); disc(slot, 5, x, y); disc(raised, 3.5, x, y);
    }
    g.globalAlpha = 1;
  },
};
return look;
})(), "sphere-swap": (() => {
// fantasy: an engraved globe. The circles turn with the globe; the light stands still, at the top left, and where it does not come the lines get wide and more of them come between.
const TAU = Math.PI * 2;
/** The circles, each one as x y z x y z …: the main ones, 15 degrees apart, and the fine ones between the parallels, for the shade. */
const ring = f => Float32Array.from({ length: 219 }, (_, i) => f(Math.floor(i / 3) / 72 * TAU)[i % 3]);
const parallel = d => { const y = Math.sin(d * TAU / 360), r = Math.cos(d * TAU / 360); return ring(t => [r * Math.cos(t), y, r * Math.sin(t)]); };
const MAIN = [...Array.from({ length: 11 }, (_, k) => parallel(k * 15 - 75)), ...Array.from({ length: 12 }, (_, k) => { const a = k * TAU / 24, c = Math.cos(a), s = Math.sin(a); return ring(t => [Math.cos(t) * c, Math.sin(t), Math.cos(t) * s]); })];
const FINE = Array.from({ length: 67 }, (_, k) => k * 2.5 - 82.5).filter(d => d % 15).map(parallel);
const HALF = FINE.filter((_, i) => i % 2);
const look = {
  frame(part, b) {
    const { g, R } = b, [paper, raised, line, text, slot, lit, high, shade] = ['paper', 'raised', 'line', 'text', 'slot', 'lit', 'lit-high', 'shade'].map(n => b.ink(`--${n}`));
    if (!paper || !slot || !high) return true; // the colours come with the style sheet
    const round = (r, x = 0, y = 0) => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, disc = (ink, r, x, y) => { g.fillStyle = ink; round(r, x, y); g.fill(); };
    // a quiet arc is one line of the pen; before the globe it has a little paper round it, so that it is not one of the circles
    const thread = (front, ink, wide, alpha) => { g.beginPath(); b.quiet(g, front); g.strokeStyle = ink; g.lineWidth = wide; g.globalAlpha = alpha * b.hush; g.stroke(); g.globalAlpha = 1; };
    g.globalAlpha = 1; disc(shade, R + 1, 2, 4); thread(false, line, 1, 0.5); disc(raised, R);
    const [red, green, blue] = b.rgb('--line'), to = a => `rgba(${red},${green},${blue},${a})`, dark = (...stops) => { const s = g.createRadialGradient(-R * 0.38, -R * 0.42, R * 0.2, -R * 0.38, -R * 0.42, R * 1.56); for (const [at, a] of stops) s.addColorStop(at, to(a)); return s; };
    const all = (list, ink, wide) => { g.beginPath(); for (const l of list) b.line(g, l, true); g.strokeStyle = ink; g.lineWidth = wide; g.stroke(); };
    g.lineCap = 'butt'; all(MAIN, dark([0, 0.3], [1, 0.75]), 1);
    const fine = b.slow < 2 && b.small < 0.5 ? FINE : HALF; // a slow computer and a globe that is far off have half of the fine lines, and the shade stays
    all(fine, dark([0.42, 0], [0.8, 0.6], [1, 0.8]), 1); all(fine, dark([0.72, 0], [1, 0.8]), 1.8);
    g.strokeStyle = line; g.lineWidth = 1.5; round(R - 0.7); g.stroke();
    const far = i => b.dim > 0.5 && !b.near[i], own = i => b.named[i] && i !== b.chosen && b.alpha[i] > 0.05, sign = (k, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * k + more), form = (k, more) => (g, x, y, r, i) => b.form(g, i, x, y, r * k + more, b.kindOf(i)), fill = (ink, a = () => 1) => (g, q, alpha) => { g.globalAlpha = a(alpha); g.fillStyle = ink; g.fill(); };
    b.dust(g, { colour: () => text, size: 1.1, alpha: (a, i) => a < 0.05 ? 0 : far(i) ? 0.3 : 0.35 + 0.65 * b.z[i] });
    thread(true, raised, 3, 0.7); thread(true, text, 1.1, 0.5);
    // a link is a cut from the chosen point, open as far as it has grown
    if (b.links.length) { g.lineCap = 'round'; g.globalAlpha = 1; g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.strokeStyle = slot; g.lineWidth = 5; g.stroke(); g.strokeStyle = lit; g.lineWidth = 2.4; g.stroke(); }
    b.dots(g, { back: false, pick: i => own(i) && !far(i), shape: sign(1.6, 3), paint: fill(raised) });
    b.dots(g, { back: false, pick: i => own(i) && !far(i), shape: form(1.6, 1.2), paint: fill(text, a => Math.min(1, 0.25 + a)) });
    b.dots(g, { back: false, pick: i => own(i) && far(i), shape: form(1, 0.4), paint: fill(line) });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.strokeStyle = text; g.lineWidth = 1.5; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); round(r.r + 11, x, y); g.stroke(); }
      g.globalAlpha = 1; disc(slot, 14, x, y); disc(lit, 12, x, y); disc(high, 7.5, x, y); disc(slot, 5, x, y); disc(raised, 3.5, x, y);
    }
    g.globalAlpha = 1;
  },
};
return look;
})() };
