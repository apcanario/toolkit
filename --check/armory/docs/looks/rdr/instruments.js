(globalThis.switchboardLooks ??= {})["rdr"] = { "handpan": (() => {
// rdr: the radar on a canvas. A place has its own ring, and all of a hit is on that ring.
const TAU = Math.PI * 2, HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = ['tx', ...HUES, 'mut', 'lattice', 'range', 'tick', 'bg'], TURN = 700;
const ease = x => 1 - (1 - x) ** 2.2;
const look = {
  frame(part, fields, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = box.width, H = box.height, w = Math.round(W * k), h = Math.round(H * k);
    if (w < 40 || h < 40) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d'), style = getComputedStyle(canvas), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
    if (INKS.some(n => !c[n])) return false; // the colours come with the style sheet: not all there yet
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const M = W / 2;
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); g.globalAlpha = 1; };
    g.translate(M, M);
    // the furniture: the scale of the rim, the spokes, the range rings
    const R = M * 0.955;
    for (let q = 0; q < 64; q++) { const a = q / 64 * TAU, r1 = R + M * (q % 8 ? 0.018 : 0.042); line(c.tick, 1, q % 8 ? 0.6 : 1, () => { g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }); }
    line(c.lattice, 1, 1, () => { for (let q = 0; q < 24; q++) { const a = q / 24 * TAU; g.moveTo(Math.cos(a) * M * 0.32, Math.sin(a) * M * 0.32); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } });
    line(c.range, 1, 1, () => g.arc(0, 0, R, 0, TAU));
    g.setLineDash([2, 5]); for (const r of [0.41, 0.7]) line(c.range, 1, 1, () => { g.moveTo(M * r, 0); g.arc(0, 0, M * r, 0, TAU); }); g.setLineDash([]);
    for (const [i, f] of fields.entries()) {
      const b = f.el.getBoundingClientRect(), x = b.x + b.width / 2 - box.x - M, y = b.y + b.height / 2 - box.y - M, r = b.width / 2 - 3, mid = f.el.hasAttribute('data-centre'), hue = c[HUES[i % 6]];
      const age = f.note && f.level ? Math.max(0, now - f.note.time) / TURN : 1, v = age < 1 ? (1 - age) * f.note.strength : 0, app = f.note?.by === 'app', moves = v > 0 && !still && !app;
      g.save(); g.translate(x, y);
      // the place is clear of the furniture, so that its name can be read
      g.fillStyle = c.bg; g.beginPath(); g.arc(0, 0, r + 3, 0, TAU); g.fill();
      const wave = moves ? v * 2.2 : 0;
      line(hue, 1.2 + v * 0.8, 0.75 + v * 0.25, () => { if (!wave) return g.arc(0, 0, r, 0, TAU); for (let q = 0; q <= 72; q++) { const t = q / 72 * TAU, at = r + wave * Math.sin(6 * t + now / 90); g.lineTo(Math.cos(t) * at, Math.sin(t) * at); } });
      if (f.down) line(c.tx, 1, 1, () => g.arc(0, 0, r - 4, 0, TAU));
      if (mid && moves) line(c.tx, 1.2, (1 - age) * 0.8, () => g.arc(0, 0, r * (0.62 + 0.38 * ease(age)), 0, TAU));
      // the dot waits at the side of the rim
      const home = mid ? -TAU / 4 : Math.atan2(y, x), head = home + (moves ? ease(age) * TAU : 0), long = moves ? 0.9 * v + 0.15 : 0.35;
      for (let s = 0; s < 14; s++) { const k = (s + 1) / 14; line(hue, (1.5 + 2.2 * v) * (0.4 + 0.6 * k), k * k, () => g.arc(0, 0, r, head - long * (1 - s / 14), head - long * (1 - k) + 0.02)); }
      g.fillStyle = hue; g.beginPath(); g.arc(Math.cos(head) * r, Math.sin(head) * r, Math.min(mid ? 4.5 : 3.8, r * 0.13) + 1.2 * v + (v && !moves ? 1.6 : 0), 0, TAU); g.fill();
      g.restore();
    }
  },
};
return look;
})(), "touch-pad": (() => {
// rdr: the fingers on the plate, as drawPad() of the app draws them (screen.js:83-89), with a trail of 0.18 s and 48 px at most: that of the app has 0.7 s. The colours are those of the four fingers there: red, green, blue, purple.
const SHORT = 180, LONG = 48;
const COLOURS = ['red', 'green', 'blue', 'purple'], trails = new WeakMap();
const look = {
  move(part, finger, detail) {
    const all = trails.get(part) ?? trails.set(part, new Map()).get(part);
    if (detail.phase === 'up') return all.delete(finger.slot);
    if (detail.phase === 'down') all.set(finger.slot, { points: [], moved: 0 });
    const t = all.get(finger.slot);
    if (!t) return;
    t.moved = performance.now();
    t.points.push([finger.x, finger.y, t.moved]);
    if (t.points.length > 24) t.points.shift();
  },
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = devicePixelRatio || 1, W = box.width, H = box.height, g = canvas.getContext('2d');
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const style = getComputedStyle(part), marks = trails.get(part);
    for (const f of fingers) {
      const t = marks?.get(f.slot), x = f.x * W, y = (1 - f.y) * H, col = style.getPropertyValue(`--${COLOURS[f.slot % 4]}`).trim();
      g.strokeStyle = g.fillStyle = col;
      g.lineWidth = 2;
      let way = 0;
      if (t && !still) for (let i = t.points.length - 1; i > 0 && way < LONG; i--) {
        const a = t.points[i - 1], b = t.points[i], v = 1 - (now - b[2]) / SHORT;
        way += Math.hypot((a[0] - b[0]) * W, (a[1] - b[1]) * H);
        if (v <= 0 || way > LONG) break;
        g.globalAlpha = Math.min(1, v) * 0.5;
        g.beginPath(); g.moveTo(a[0] * W, (1 - a[1]) * H); g.lineTo(b[0] * W, (1 - b[1]) * H); g.stroke();
      }
      g.globalAlpha = 1; g.lineWidth = 1;
      // the pitch that sounds: the note, and a third of the way to the finger while it moves
      let sound = y;
      if (f.lane?.dataset.at !== undefined) { const note = (1 - f.lane.style.getPropertyValue('--at')) * H; sound = note + (y - note) * (still ? 0 : 0.34 * Math.exp(-(now - (t?.moved ?? 0)) / 350)); }
      g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke();
      g.fillRect(x - 40, Math.round(sound) - 1, 80, 3); // 44 px in the app: a thumb covers that
    }
  },
};
return look;
})(), "harmony-pad": (() => {
// rdr: the voices of the bloom side, with the playhead where the hand is (screen.js:62-70). No line moves; with no hand the playhead is in the middle, as in the app, and with the keys it is at their place.
const HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
const look = {
  frame(part, fingers) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = devicePixelRatio || 1, g = canvas.getContext('2d'), top = canvas.getBoundingClientRect().top;
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const style = getComputedStyle(part), colour = n => style.getPropertyValue(`--${n}`).trim(), tx = colour('tx'), dim = +colour('future'), middle = el => { const r = el.getBoundingClientRect(); return Math.round(r.top + r.height / 2 - top); };
    const chord = [...part.querySelectorAll('[data-wide]')], last = fingers.toSorted((a, b) => b.turn - a.turn)[0], x0 = last ? last.x * W : part.dataset.focus ? part.style.getPropertyValue('--x') * W : W / 2;
    chord.forEach((el, i) => {
      const y = middle(el), sounds = fingers.some(f => f.lane === el);
      g.strokeStyle = g.fillStyle = colour(HUES[i % 6]);
      for (const [a, b, alpha, width] of [[0, x0, 0.9, 1.6], [x0, W, dim, 1.2]]) { g.globalAlpha = sounds ? 1 : alpha; g.lineWidth = sounds ? width + 1.4 : width; g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); }
      g.globalAlpha = 1;
      if (!last) g.fillRect(Math.round(x0) - 3, y - 3, 7, 7);
    });
    g.lineWidth = 1;
    for (const x of last ? fingers.map(f => f.x * W) : [x0]) { g.strokeStyle = colour('sweep'); g.beginPath(); g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, H); g.stroke(); }
    for (const f of fingers) {
      const x = f.x * W, y = f.lane ? middle(f.lane) : (1 - f.y) * H, i = chord.indexOf(f.lane), hue = i < 0 ? tx : colour(HUES[i % 6]), glow = g.createRadialGradient(x, y, 0, x, y, 30);
      glow.addColorStop(0, `color-mix(in srgb, ${hue} ${colour('halo')}, transparent)`); glow.addColorStop(1, 'transparent');
      g.fillStyle = glow; g.fillRect(x - 30, y - 30, 60, 60);
      // a note between two of the chord has its own line while it sounds
      if (i < 0) { g.strokeStyle = tx; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(34, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); g.globalAlpha = 1; }
      g.fillStyle = hue; g.fillRect(Math.round(x) - 4, y - 4, 9, 9);
      g.strokeStyle = tx; g.strokeRect(Math.round(x) - 28.5, Math.round((1 - f.y) * H) - 28.5, 57, 57);
    }
  },
};
return look;
})(), "radar": (() => {
// rdr: the radar of the app, line for line (screen.js:100-135). Without its data of the chord: no cloud moves, and no ring bends. The rings breathe with a hit.
const TAU = Math.PI * 2, HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = [...HUES, 'net', 'tick', 'rim', 'cross', 'round', 'spoke', 'beam', 'glow-of', 'on-line', 'on', 'off'];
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
  frame(part, view, still, now) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, side, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, tt = still ? 0 : now / 1000 * 0.7;
    const line = (p, ink, ...points) => { p.strokeStyle = ink; p.beginPath(); for (let i = 0; i < points.length; i += 2) { p.moveTo(...points[i]); p.lineTo(...points[i + 1]); } p.stroke(); }, at = (a, r) => [x0 + Math.cos(a) * r, y0 + Math.sin(a) * r], ring = (p, r, ink) => { p.strokeStyle = ink; p.beginPath(); p.arc(x0, y0, r, 0, TAU); p.stroke(); };
    stands(g, `${w} ${h} ${c.net}${c.rim}`, p => {
      const st = side / 16, net = [];
      for (let x = (w / 2) % st; x < w; x += st) net.push([Math.round(x) + 0.5, 0], [Math.round(x) + 0.5, h]);
      for (let y = (h / 2) % st; y < h; y += st) net.push([0, Math.round(y) + 0.5], [w, Math.round(y) + 0.5]);
      line(p, c.net, ...net);
      for (let k = 0; k < 64; k++) { const a = A(k / 64), r = R + side * 0.022; line(p, k % 8 ? c.rim : c.tick, at(a, r), at(a, r + side * (k % 8 ? 0.008 : 0.02))); }
      line(p, c.cross, [x0 - R, y0], [x0 + R, y0], [x0, y0 - R], [x0, y0 + R]);
      p.setLineDash([2, 5]); for (let q = 1; q < 8; q += 2) ring(p, R * q / 8, c.round); p.setLineDash([]);
      line(p, c.spoke, ...Array.from({ length: 24 }, (_, q) => [at(q / 24 * TAU, R * 0.06), at(q / 24 * TAU, R)]).flat());
    });
    // the sweep goes round in two seconds
    if (!still) {
      const a = A(now / 2000 % 1), cone = g.createConicGradient(a - 0.7, x0, y0);
      for (const [stop, ink] of [[0, 'transparent'], [0.11, c['glow-of']], [0.112, 'transparent'], [1, 'transparent']]) cone.addColorStop(stop, ink);
      g.fillStyle = cone; g.beginPath(); g.arc(x0, y0, R, 0, TAU); g.fill();
      line(g, c.beam, [x0, y0], at(a, R));
    }
    for (const { at: turn, on } of marks) {
      const a = A(turn), [x, y] = at(a, R + side * 0.065), s = on ? 9 : 7;
      if (on) { line(g, c['on-line'], [x0, y0], at(a, R + side * 0.022)); g.fillStyle = c.on; g.fillRect(x - s / 2, y - s / 2, s, s); } else { g.strokeStyle = c.off; g.strokeRect(Math.round(x - s / 2) + 0.5, Math.round(y - s / 2) + 0.5, s, s); }
    }
    rings.forEach(({ radius: r, level }, i) => {
      const amp = level * R * 0.018;
      g.strokeStyle = c[HUES[i % 6]]; g.globalAlpha = 0.2 + level * level * 0.5; g.beginPath();
      if (amp && !still) for (let k = 0; k <= 144; k++) { const a = k / 144 * TAU; g[k ? 'lineTo' : 'moveTo'](...at(a, r + amp * Math.sin(6 * a + tt * 1.3 + i * 1.7))); } else g.arc(x0, y0, r, 0, TAU);
      g.stroke();
    });
    g.lineCap = 'round';
    rings.forEach(({ radius: r, dots }, i) => {
      g.strokeStyle = g.fillStyle = c[HUES[i % 6]];
      for (const { at: head, level } of dots) {
        const e = level * level * (3 - 2 * level), long = 0.07 + 0.05 * e, wide = 1.2 + 3.6 * e, M = 20;
        for (let s = 0; s < M; s++) { const f = (s + 1) / M; g.globalAlpha = f * f * (0.45 + 0.5 * e); g.lineWidth = wide * (0.35 + 0.65 * f); g.beginPath(); g.arc(x0, y0, r, A(head - long * (1 - s / M)), A(head - long * (1 - f)) + 0.002); g.stroke(); }
        g.globalAlpha = 1; g.beginPath(); g.arc(...at(A(head), r), 3.5 + level * 2.5, 0, TAU); g.fill();
      }
    });
  },
};
return look;
})(), "bloom": (() => {
// rdr: the bloom side of the app, line for line (screen.js:45-70), without its clouds.
const TAU = Math.PI * 2, HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = [...HUES, 'tx', 'net', 'rule-of', 'foot-of', 'head-of', 'to-come', 'near', 'pick'];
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
/** The same ink with no strength, so that a light goes out in its own tone. */
const clear = (g, ink) => { g.fillStyle = ink; const s = g.fillStyle; return s[0] === '#' ? `${s}00` : s.startsWith('rgba') ? s.replace(/[\d.]+\)$/, '0)') : s.replace(/( \/ [\d.]+)?\)$/, ' / 0)'); };
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, head, y, lines, heights, stages, past, next, chosen } = view, st = Math.min(w, h) / 16, hair = (x1, y1, x2, y2) => { g.moveTo(x1, y1); g.lineTo(x2, y2); }, x0 = Math.round(head) + 0.5;
    g.strokeStyle = c.net; g.beginPath();
    for (let x = (w / 2) % st; x < w; x += st) hair(Math.round(x) + 0.5, 0, Math.round(x) + 0.5, h);
    for (let v = (h / 2) % st; v < h; v += st) hair(0, Math.round(v) + 0.5, w, Math.round(v) + 0.5);
    g.stroke();
    if (chosen) { g.fillStyle = c.orange; g.globalAlpha = +c.pick; for (const s of stages) if (s.stage === chosen.stage) g.fillRect(s.from, 0, s.to - s.from, h); g.globalAlpha = 1; }
    g.setLineDash([2, 5]); g.strokeStyle = c['rule-of']; g.beginPath(); for (const s of stages) hair(Math.round(s.from) + 0.5, 0, Math.round(s.from) + 0.5, h); g.stroke(); g.setLineDash([]);
    g.fillStyle = c['foot-of']; for (const s of stages) g.fillRect(Math.round(s.from) - 6, h - 16, 12, 3);
    for (let k = 0; k < lines; k++) for (const [points, alpha, wide] of [[past, 0.9, 1.6], [next, +c['to-come'], 1.2]]) { g.strokeStyle = c[HUES[k % 6]]; g.globalAlpha = alpha; g.lineWidth = chosen?.line === k ? wide + 1.4 : wide; way(g, points, k, y); g.stroke(); }
    g.globalAlpha = 1; g.lineWidth = 1;
    g.strokeStyle = c['head-of']; g.beginPath(); hair(x0, 0, x0, h); g.stroke();
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), hue = c[HUES[k % 6]], glow = g.createRadialGradient(head, v, 0, head, v, 18);
      glow.addColorStop(0, hue); glow.addColorStop(1, clear(g, hue));
      g.globalAlpha = +c.near; g.fillStyle = glow; g.beginPath(); g.arc(head, v, 18, 0, TAU); g.fill();
      g.globalAlpha = 1; g.fillStyle = hue; g.fillRect(Math.round(head) - 3, Math.round(v) - 3, 7, 7);
    }
    if (chosen?.line >= 0) { g.strokeStyle = c.tx; g.strokeRect(Math.round(head) - 8.5, Math.round(y(heights[chosen.line])) - 8.5, 17, 17); }
  },
};
return look;
})(), "strip": (() => {
// rdr: the strip of the app, line for line (screen.js:141-144).
const HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], INKS = [...HUES, 'tx', 'step-of', 'note-line'];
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
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part);
    for (const { x, on } of view.ticks) { g.fillStyle = on ? c['note-line'] : c['step-of']; g.fillRect(Math.round(x), on ? 6 : 11, 1, on ? 16 : 6); }
    for (const { i, x } of view.notes) { g.fillStyle = other[i] ? c.tx : c[HUES[i % 6]]; if (other[i]) g.fillRect(Math.round(x) - 4, 5, 9, 18); else g.fillRect(Math.round(x) - 3, 10, 7, 7); }
  },
};
return look;
})(), "sphere": (() => {
// rdr: the ball in the scope. The cage turns, the rim stands; a named point has its tail, a piece of the ring that it goes on.
const TAU = Math.PI * 2, ring = (n, f) => Float32Array.from({ length: 3 * (n + 1) }, (_, i) => f((i / 3 | 0) / n * TAU)[i % 3]);
const CAGE = [...[-60, -30, 0, 30, 60].map(d => { const y = Math.sin(d / 360 * TAU), r = Math.cos(d / 360 * TAU); return ring(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), ...[0, 30, 60, 90, 120, 150].map(d => { const a = d / 360 * TAU; return ring(48, t => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]); })];
const tails = new WeakMap(), LONG = 0.62, BITS = 5;
/** The tail of a point: from where it is, back along its ring, in pieces that get thin. */
function tailOf(b, i, at) { let own = tails.get(b); if (!own) tails.set(b, own = []); return own[i] ??= Array.from({ length: BITS }, (_, k) => { const [x, y, z] = at, from = Math.atan2(z, x), r = Math.hypot(x, z); return Float32Array.from({ length: 9 }, (_, j) => { const t = from + LONG * (k + (j / 3 | 0) / 2) / BITS; return [Math.cos(t) * r, y, Math.sin(t) * r][j % 3]; }); }); }
const look = {
  frame(part, b) {
    const { g, R } = b, tx = b.ink('--tx'), bg = b.ink('--bg');
    if (!tx) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the furniture: the rim, its ticks, and the line of the hour. It stands
    line(b.ink('--range'), 1, 1, () => { g.arc(0, 0, R * 1.05, 0, TAU); });
    line(b.ink('--tick'), 1, 1, () => { for (let q = 0; q < 72; q++) { const a = q / 72 * TAU, r = R * (q % 6 ? 1.075 : 1.11); g.moveTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } });
    line(b.ink('--range'), 1, 0.55, () => { for (const l of CAGE) b.line(g, l, false); });
    line(tx, 1, 0.08 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(tx, 1, 0.2, () => { for (const l of b.links) b.bow(g, l, false); });
    const square = k => (g, x, y, r) => { const s = r * k; g.rect(x - s, y - s, 2 * s, 2 * s); };
    b.dots(g, { front: false, pick: i => b.named[i], shape: square(0.9), paint(g, q, alpha) { g.globalAlpha = Math.min(1, alpha * 1.5); g.fillStyle = tx; g.fill(); } });
    line(b.ink('--trigger'), 1, 1, () => { for (const l of CAGE) b.line(g, l, true); });
    line(tx, 1.6, 0.9, () => g.arc(0, 0, R, 0, TAU)); // the edge of the ball itself
    line(b.ink('--trigger'), 1, 0.9, () => { g.moveTo(0, -R * 1.11); g.lineTo(0, -R * 0.97); g.moveTo(0, R * 1.11); g.lineTo(0, R * 0.97); g.moveTo(-R * 1.11, 0); g.lineTo(-R * 0.97, 0); g.moveTo(R * 1.11, 0); g.lineTo(R * 0.97, 0); });
    b.dust(g, { sides: 'both', colour: () => tx, alpha: (a, i) => b.z[i] < 0 ? Math.min(1, a * 1.5) : a * 0.8 });
    line(tx, 1, 0.3 * b.hush, () => b.quiet(g, true));
    // the tails, a piece of all of one group at a time
    const G = b.groups.length, own = Array.from({ length: G }, () => []);
    for (let j = b.first; j < b.count; j++) { const i = b.order[j]; if (b.named[i] && b.r[i] > 1.2 && b.alpha[i] > 0.12) own[b.group[i]].push(i); }
    g.lineCap = 'round';
    for (let q = 0; q < G; q++) for (let k = BITS - 1; k >= 0; k--) if (own[q].length) line(b.hue(q), 2.6 - k * 0.4, 0.85 - k * 0.16, () => { for (const i of own[q]) b.line(g, tailOf(b, i, b.placeOf(i))[k], true); });
    for (const front of [0, 1]) if (b.links.length && front) for (let q = 0; q < G; q++) { const some = b.links.filter(l => l.group === q); if (some.length) line(b.hue(q), 1.1, 0.9, () => { for (const l of some) b.bow(g, l, true); }); }
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.15 + (b.state[i] ? 1.4 : 0)), paint(g, q, alpha) { g.globalAlpha = Math.min(1, alpha * 1.2); g.fillStyle = b.hue(q); g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], hue = b.hue(b.group[b.chosen]);
      g.globalAlpha = 1; g.fillStyle = bg; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill();
      line(hue, 2, 1, () => g.arc(x, y, 11, 0, TAU)); g.fillStyle = tx; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill();
      for (const r of b.rings) line(hue, 1.2, Math.min(1, r.alpha * 1.4), () => { for (let s = 0; s <= 60; s++) { const t = s / 60 * TAU, l = r.r + 6 + 1.6 * Math.sin(6 * t); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); } });
    }
    g.globalAlpha = 1;
  },
};
return look;
})(), "sphere-swap": (() => {
// rdr: the ball in the scope. The cage turns, the rim stands; a named point has its tail, a piece of the ring that it goes on.
const TAU = Math.PI * 2, ring = (n, f) => Float32Array.from({ length: 3 * (n + 1) }, (_, i) => f((i / 3 | 0) / n * TAU)[i % 3]);
const CAGE = [...[-60, -30, 0, 30, 60].map(d => { const y = Math.sin(d / 360 * TAU), r = Math.cos(d / 360 * TAU); return ring(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), ...[0, 30, 60, 90, 120, 150].map(d => { const a = d / 360 * TAU; return ring(48, t => [Math.cos(t) * Math.cos(a), Math.sin(t), Math.cos(t) * Math.sin(a)]); })];
const tails = new WeakMap(), LONG = 0.62, BITS = 5;
/** The tail of a point: from where it is, back along its ring, in pieces that get thin. */
function tailOf(b, i, at) { let own = tails.get(b); if (!own) tails.set(b, own = []); return own[i] ??= Array.from({ length: BITS }, (_, k) => { const [x, y, z] = at, from = Math.atan2(z, x), r = Math.hypot(x, z); return Float32Array.from({ length: 9 }, (_, j) => { const t = from + LONG * (k + (j / 3 | 0) / 2) / BITS; return [Math.cos(t) * r, y, Math.sin(t) * r][j % 3]; }); }); }
const look = {
  frame(part, b) {
    const { g, R } = b, tx = b.ink('--tx'), bg = b.ink('--bg');
    if (!tx) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the furniture: the rim, its ticks, and the line of the hour. It stands
    line(b.ink('--range'), 1, 1, () => { g.arc(0, 0, R * 1.05, 0, TAU); });
    line(b.ink('--tick'), 1, 1, () => { for (let q = 0; q < 72; q++) { const a = q / 72 * TAU, r = R * (q % 6 ? 1.075 : 1.11); g.moveTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } });
    line(b.ink('--range'), 1, 0.55, () => { for (const l of CAGE) b.line(g, l, false); });
    line(tx, 1, 0.08 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(tx, 1, 0.2, () => { for (const l of b.links) b.bow(g, l, false); });
    const square = k => (g, x, y, r) => { const s = r * k; g.rect(x - s, y - s, 2 * s, 2 * s); };
    b.dots(g, { front: false, pick: i => b.named[i], shape: square(0.9), paint(g, q, alpha) { g.globalAlpha = Math.min(1, alpha * 1.5); g.fillStyle = tx; g.fill(); } });
    line(b.ink('--trigger'), 1, 1, () => { for (const l of CAGE) b.line(g, l, true); });
    line(tx, 1.6, 0.9, () => g.arc(0, 0, R, 0, TAU)); // the edge of the ball itself
    line(b.ink('--trigger'), 1, 0.9, () => { g.moveTo(0, -R * 1.11); g.lineTo(0, -R * 0.97); g.moveTo(0, R * 1.11); g.lineTo(0, R * 0.97); g.moveTo(-R * 1.11, 0); g.lineTo(-R * 0.97, 0); g.moveTo(R * 1.11, 0); g.lineTo(R * 0.97, 0); });
    b.dust(g, { sides: 'both', colour: () => tx, alpha: (a, i) => b.z[i] < 0 ? Math.min(1, a * 1.5) : a * 0.8 });
    line(tx, 1, 0.3 * b.hush, () => b.quiet(g, true));
    // the tails, a piece of all of one group at a time
    const G = b.groups.length, own = Array.from({ length: G }, () => []);
    for (let j = b.first; j < b.count; j++) { const i = b.order[j]; if (b.named[i] && b.r[i] > 1.2 && b.alpha[i] > 0.12) own[b.group[i]].push(i); }
    g.lineCap = 'round';
    for (let q = 0; q < G; q++) for (let k = BITS - 1; k >= 0; k--) if (own[q].length) line(b.hue(q), 2.6 - k * 0.4, 0.85 - k * 0.16, () => { for (const i of own[q]) b.line(g, tailOf(b, i, b.placeOf(i))[k], true); });
    for (const front of [0, 1]) if (b.links.length && front) for (let q = 0; q < G; q++) { const some = b.links.filter(l => l.group === q); if (some.length) line(b.hue(q), 1.1, 0.9, () => { for (const l of some) b.bow(g, l, true); }); }
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.15 + (b.state[i] ? 1.4 : 0)), paint(g, q, alpha) { g.globalAlpha = Math.min(1, alpha * 1.2); g.fillStyle = b.hue(q); g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], hue = b.hue(b.group[b.chosen]);
      g.globalAlpha = 1; g.fillStyle = bg; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill();
      line(hue, 2, 1, () => g.arc(x, y, 11, 0, TAU)); g.fillStyle = tx; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill();
      for (const r of b.rings) line(hue, 1.2, Math.min(1, r.alpha * 1.4), () => { for (let s = 0; s <= 60; s++) { const t = s / 60 * TAU, l = r.r + 6 + 1.6 * Math.sin(6 * t); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); } });
    }
    g.globalAlpha = 1;
  },
};
return look;
})() };
