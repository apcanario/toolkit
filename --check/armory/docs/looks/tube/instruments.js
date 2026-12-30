(globalThis.switchboardLooks ??= {})["tube"] = { "handpan": (() => {
// tube: a hull of wire and the plates on it. What stands still is drawn one time for each size and each set of inks.
const TAU = Math.PI * 2, INKS = ['beam', 'far', 'deep', 'back', 'lit', 'hot', 'signal', 'alert', 'glow', 'plate'], LIT = 700, SIDES = 8, kept = new WeakMap();
const ring = (g, x, y, r, n = 64, turn = 0) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i + turn) / n * TAU; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } };
const look = {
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
      const thick = parseFloat(style.getPropertyValue('--thick')) / 2 || 1, line = (ink, wide) => { p.strokeStyle = ink; p.lineWidth = ink === c.beam ? wide * thick : wide; p.stroke(); }, R = M * .965, up = M * .035, ribs = Math.max(1, fields.length - 1) * 4;
      // the hull: its ribs go from the rim to the plate in the middle
      p.beginPath(); for (let i = 0; i < ribs; i++) { const a = (i + .5) / ribs * TAU, from = M * .3; p.moveTo(Math.cos(a) * from, Math.sin(a) * from - up * .2); p.quadraticCurveTo(Math.cos(a) * M * .7, Math.sin(a) * M * .7 - up * .9, Math.cos(a) * R, Math.sin(a) * R - up * .4); } line(c.far, 1);
      ring(p, 0, -up * .4, R); line(c.glow, 8); line(c.beam, 2.2);
      for (const { x, y, r } of all) { ring(p, x, y, r, SIDES, .5); p.fillStyle = c.plate; p.fill(); line(c.glow, 6); line(c.beam, 1.8); }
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
return look;
})(), "touch-pad": (() => {
// tube: the shaft. Its far end is at the first finger that is down, else at the value. Each finger has its own square (touch-pad.css), so the shaft is one and the pad stays quiet.
const INKS = ['beam', 'far', 'hot', 'glow', 'back'], HALF = 16;
const look = {
  frame(part, fingers) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), s = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, s.getPropertyValue(`--${n}`).trim()]));
    if (!W || INKS.some(n => !c[n])) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    const put = f => [Math.min(W - HALF, Math.max(HALF, f.x * W)), Math.min(H - HALF, Math.max(HALF, (1 - f.y) * H))], line = (ink, wide, alpha = 1) => { g.strokeStyle = ink; g.lineWidth = wide; g.globalAlpha = alpha; g.stroke(); g.globalAlpha = 1; };
    const [x, y] = fingers.length ? put(fingers[0]) : put({ x: +s.getPropertyValue('--x') || 0, y: +s.getPropertyValue('--y') || 0 });
    const near = [[0, 0], [W, 0], [W, H], [0, H]], end = [[x - HALF, y - HALF], [x + HALF, y - HALF], [x + HALF, y + HALF], [x - HALF, y + HALF]], at = f => near.map((p, i) => [p[0] + (end[i][0] - p[0]) * f, p[1] + (end[i][1] - p[1]) * f]), way = pts => { g.beginPath(); for (const [i, p] of [...pts, pts[0]].entries()) g[i ? 'lineTo' : 'moveTo'](...p); };
    // three frames on the way: equal steps into the depth, so they come closer to each other
    for (const [i, f] of [.4, .67, .85].entries()) { way(at(f)); line(c.far, 1.4 - i * .2); }
    // an edge is thick where it is near, and thin where it ends
    g.fillStyle = c.beam; for (let i = 0; i < 4; i++) { const [a, b] = [near[i], end[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[1] - a[1]) / l * 1.05, v = (a[0] - b[0]) / l * 1.05; g.beginPath(); g.moveTo(a[0] + u, a[1] + v); g.lineTo(b[0] + u * .25, b[1] + v * .25); g.lineTo(b[0] - u * .25, b[1] - v * .25); g.lineTo(a[0] - u, a[1] - v); g.fill(); }
    // the light at the end of it
    way(end); g.fillStyle = c.back; g.fill(); line(c.beam, 1.25); g.fillStyle = c.glow; g.fillRect(x - 13, y - 13, 26, 26); g.fillStyle = c.beam; g.fillRect(x - 10, y - 10, 20, 20);
  },
};
return look;
})(), "harmony-pad": (() => {
// tube: the traces. One that is held swings on the right of the hand, and after the hand its swing goes out in 0.5 s. 4 px at most, inside its lane.
const TURN = Math.PI * 2, REST = 500, WIDEST = 4, all = new WeakMap();
const look = {
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), top = canvas.getBoundingClientRect().top;
    if (!W) return;
    const lanes = [...part.querySelectorAll('[data-el="lane"]')].map(el => { const r = el.getBoundingClientRect(); return { el, y: r.top + r.height / 2 - top, wide: el.hasAttribute('data-wide'), xs: fingers.filter(f => f.lane === el).map(f => f.x * W) }; });
    const s = getComputedStyle(part), [beam, far, hot, glow, signal] = ['beam', 'far', 'hot', 'glow', 'signal'].map(n => s.getPropertyValue(`--${n}`).trim()), thick = parseFloat(s.getPropertyValue('--thick')) || 2, mine = all.get(part) ?? all.set(part, new WeakMap()).get(part);
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    let swings = false;
    for (const { el, y, wide, xs } of lanes) {
      const b = mine.get(el) ?? mine.set(el, {}).get(el);
      if (xs.length) Object.assign(b, { held: true, x: Math.max(...xs) }); else if (b.held) Object.assign(b, { held: false, free: now });
      const loose = !still && !b.held && b.free ? Math.max(0, 1 - (now - b.free) / REST) : 0, big = still ? 0 : b.held ? WIDEST : WIDEST * loose, from = b.held ? b.x : 0, long = W - from, first = wide ? 0 : 40; // the name of a note between stands before its trace
      if (loose) swings = true;
      g.beginPath(); g.moveTo(b.held ? Math.min(from, first) : first, y); g.lineTo(Math.max(from, b.held ? 0 : first), y);
      const swing = big * Math.min(1, long / 60) * Math.sin(now / 1000 * TURN * (5 + 9 * (1 - long / W)));
      for (let n = 1; n <= 48; n++) if (from + long * n / 48 > first) g.lineTo(from + long * n / 48, y + swing * Math.sin(Math.PI * n / 48) * Math.cos(n * .8));
      if (wide || b.held) { g.strokeStyle = glow; g.lineWidth = 8; g.stroke(); }
      g.strokeStyle = b.held ? signal : wide ? beam : far; g.lineWidth = b.held ? 3 : wide ? thick : 1; g.stroke();
      if (wide) { g.fillStyle = hot; for (const x of [2, W - 2]) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } }
    }
    return swings;
  },
};
return look;
})(), "radar": (() => {
// tube: rings, points with a tail, and the beam that goes round.
const TAU = Math.PI * 2, INKS = ['beam', 'far', 'deep', 'back', 'hot', 'signal', 'lit', 'glow'], kept = new WeakMap();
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
  c.thick = parseFloat(style.getPropertyValue('--thick')) / 2 || 1; // by day a near line is thicker
  return [g, c];
}
/** What stands still is drawn one time for each size and each set of inks. */
function stands(g, key, paint) {
  let one = kept.get(g);
  key += ` ${g.canvas.width} ${g.canvas.height}`; // a page that is made larger has more dots in the same size
  if (one?.key !== key) { one = { key, on: Object.assign(document.createElement('canvas'), { width: g.canvas.width, height: g.canvas.height }) }; const p = one.on.getContext('2d'); p.setTransform(g.getTransform()); paint(p); kept.set(g, one); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(one.on, 0, 0); g.restore();
}
/** The same ink with no strength, so that a light goes out in its own tone. */
const clear = (g, ink) => { g.fillStyle = ink; const s = g.fillStyle; return s[0] === '#' ? `${s}00` : s.startsWith('rgba') ? s.replace(/[\d.]+\)$/, '0)') : s.replace(/( \/ [\d.]+)?\)$/, ' / 0)'); };
const look = {
  frame(part, view, still, now) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, at = (t, r) => [x0 + Math.cos(A(t)) * r, y0 + Math.sin(A(t)) * r];
    stands(g, `${w} ${h} ${rings.length} ${marks.length} ${c.beam}`, p => {
      const line = (ink, wide) => { p.strokeStyle = ink; p.lineWidth = ink === c.beam ? wide * c.thick : wide; p.stroke(); };
      for (const [i, { radius: r }] of rings.entries()) { p.beginPath(); p.arc(x0, y0, r, 0, TAU); if (i === rings.length - 1) line(c.glow, 8); line(i === rings.length - 1 ? c.beam : c.far, i === rings.length - 1 ? 2 : 1.25); }
      p.beginPath(); for (let k = 0; k < marks.length; k++) { p.moveTo(...at(marks[k].at, R)); p.lineTo(...at(marks[k].at, R * 1.1)); } line(c.far, 1.25);
    });
    if (!still) {
      const t = now / 6000 % 1, light = g.createConicGradient(A(t - .16), x0, y0);
      light.addColorStop(0, clear(g, c.lit)); light.addColorStop(.158, c.lit); light.addColorStop(.16, c.lit); light.addColorStop(.1605, clear(g, c.lit)); light.addColorStop(1, clear(g, c.lit));
      g.fillStyle = light; g.beginPath(); g.arc(x0, y0, R, 0, TAU); g.fill(); g.strokeStyle = c.far; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(...at(t, R)); g.stroke();
    }
    g.strokeStyle = c.beam; g.lineWidth = 2; g.beginPath(); for (const { at: t, on } of marks) if (on) { g.moveTo(...at(t, R * .06)); g.lineTo(...at(t, R * 1.1)); } g.stroke();
    g.fillStyle = c.hot; g.beginPath(); g.arc(x0, y0, 3, 0, TAU); g.fill();
    for (const { radius: r, dots } of rings) for (const { at: t, level } of dots) {
      const long = Math.min(.36, 90 / (TAU * r)), [x, y] = at(t, r), tail = g.createConicGradient(A(t - long), x0, y0);
      tail.addColorStop(0, clear(g, c.beam)); tail.addColorStop(long * .96, c.beam); tail.addColorStop(1, c.beam);
      g.strokeStyle = tail; g.lineWidth = 4; g.beginPath(); g.arc(x0, y0, r, A(t - long + .004), A(t)); g.stroke(); // the two ends of a round gradient meet at its beginning
      g.fillStyle = c.glow; g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill(); g.fillStyle = c.back; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); g.fillStyle = c.hot; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill();
      if (level) { g.globalAlpha = Math.min(1, level * 1.6); g.strokeStyle = c.signal; g.lineWidth = 2.25; g.beginPath(); g.arc(x, y, still ? 12 : 11 + 7 * (1 - level), 0, TAU); g.stroke(); g.globalAlpha = 1; }
    }
  },
};
return look;
})(), "bloom": (() => {
// tube: traces, the posts of the stages and the hand of now.
const INKS = ['beam', 'far', 'deep', 'back', 'lit', 'hot', 'signal', 'glow'];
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
  c.thick = parseFloat(style.getPropertyValue('--thick')) / 2 || 1; // by day a near line is thicker
  return [g, c];
}
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); };
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { h, w, head, y, lines, heights, stages, past, next, chosen } = view, line = (ink, wide) => { g.strokeStyle = ink; g.lineWidth = ink === c.beam ? wide * c.thick : wide; g.stroke(); }, point = (x, v, r) => { g.beginPath(); g.arc(x, v, r, 0, 7); g.fill(); };
    // a stage begins at each post; the one that is picked is a plate
    for (const s of stages) {
      if (s.stage === chosen?.stage) { g.fillStyle = c.lit; g.fillRect(s.from + 2, 9, s.to - s.from - 4, h - 18); g.beginPath(); g.rect(s.from + 2, 9, s.to - s.from - 4, h - 18); line(c.beam, 2.5); g.fillStyle = c.beam; g.fillRect(s.from + 2, h - 15, s.to - s.from - 4, 6); }
      g.beginPath(); g.moveTo(s.from, h - 9); g.lineTo(s.from, h - 26); line(c.beam, 1.75); g.beginPath(); g.moveTo(s.from, h - 26); g.lineTo(s.from, 9); line(c.deep, 1);
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      way(g, next, k, y); line(own ? c.beam : c.far, own ? 2 : 1.25);
      way(g, past, k, y); line(c.glow, own ? 12 : 8); line(own ? c.signal : c.beam, own ? 4.5 : 2.25);
    }
    g.beginPath(); g.moveTo(head, 9); g.lineTo(head, h - 9); line(c.hot, 1.75);
    g.fillStyle = c.hot; g.beginPath(); g.moveTo(head - 8, 6); g.lineTo(head + 8, 6); g.lineTo(head, 17); g.closePath(); g.fill();
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), own = chosen?.line === k; g.fillStyle = c.back; point(head, v, 9); g.fillStyle = own ? c.signal : c.hot; point(head, v, own ? 7 : 5.5); if (own) { g.beginPath(); g.arc(head, v, 13, 0, 7); line(c.signal, 2.25); } }
  },
};
return look;
})(), "strip": (() => {
// tube: one trace, and a peak for each note.
const INKS = ['beam', 'far', 'hot', 'back', 'glow'];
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
  c.thick = parseFloat(style.getPropertyValue('--thick')) / 2 || 1; // by day a near line is thicker
  return [g, c];
}
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part), { w, ticks, notes } = view, low = 21, line = (ink, wide) => { g.strokeStyle = ink; g.lineWidth = ink === c.beam ? wide * c.thick : wide; g.stroke(); };
    // the height of the trace is the highest of the peaks at each place, so two notes side by side make two heads
    const peaks = notes.filter(n => !other[n.i]).map(n => n.x);
    g.beginPath(); for (let x = 0; x <= w; x++) { let up = 0; for (const p of peaks) up = Math.max(up, Math.exp(-(((x - p) / 4.2) ** 2))); g[x ? 'lineTo' : 'moveTo'](x, low - 17 * up); }
    line(c.glow, 7);
    for (const { x, on } of ticks) { g.fillStyle = on ? c.beam : c.far; g.fillRect(x - (on ? 1.25 : .5), low, on ? 2.5 : 1, on ? 7 : 4); }
    line(c.beam, 2);
    g.fillStyle = c.hot; for (const { i, x } of notes) if (other[i]) { g.fillStyle = c.back; g.fillRect(x - 6.5, 1, 13, low); g.fillStyle = c.hot; g.fillRect(x - 4.5, 2, 9, low - 1); } else { g.fillStyle = c.hot; g.beginPath(); g.arc(x, low - 17, 3, 0, 7); g.fill(); }
  },
};
return look;
})(), "sphere": (() => {
// tube: a globe of wire, twelve lines from pole to pole and five round it, each in short pieces, so that a piece is near or far.
const TAU = Math.PI * 2, NET = (() => {
  const at = (lo, la) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], out = [], add = (a, b) => out.push(Float32Array.from([...a, ...b]));
  for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) add(at(i / 12 * TAU, (j / 14 - .5) * Math.PI), at(i / 12 * TAU, ((j + 1) / 14 - .5) * Math.PI));
  for (const la of [-60, -30, 0, 30, 60]) for (let i = 0; i < 36; i++) add(at(i / 36 * TAU, la / 180 * Math.PI), at((i + 1) / 36 * TAU, la / 180 * Math.PI));
  return out;
})();
const look = {
  frame(part, b) {
    const { g, R } = b, beam = b.ink('--beam'), hot = b.ink('--hot'), signal = b.ink('--signal'), far = b.ink('--far'), deep = b.ink('--deep'), back = b.ink('--back');
    if (!beam || !signal || !back) return true; // the colours come with the style sheet
    const arcs = part.hasAttribute('data-arcs'), line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    line(deep, 1, arcs ? .4 : .7, () => { for (const e of NET) b.line(g, e, false); });
    line(beam, 1, .17 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(far, 1, .4, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dots(g, { front: false, pick: i => b.named[i], shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.4, b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = Math.min(.45, alpha * 1.3); g.fillStyle = beam; g.fill(); } });
    line(far, 1.2, arcs ? .42 : 1, () => { for (const e of NET) b.line(g, e, true); });
    line(b.ink('--glow'), 9, 1, () => g.arc(0, 0, R, 0, TAU)); line(beam, parseFloat(getComputedStyle(part).getPropertyValue('--thick')) || 2, 1, () => g.arc(0, 0, R, 0, TAU));
    // the quiet arcs stand over the wire, which goes back for them
    line(beam, 1, .36 * b.hush, () => b.quiet(g, true));
    b.dust(g, { colour: () => beam });
    if (b.links.length) line(beam, 1.6, 1, () => { for (const l of b.links) b.bow(g, l, true); });
    const own = i => b.named[i] && i !== b.chosen, form = (more, state) => (g, x, y, r, i) => b.form(g, i, x, y, r + more, b.kindOf(i), state), faint = a => b.dim > .4 && a < .34 ? .3 : 1;
    b.dots(g, { back: false, pick: own, shape: form(2.2, 0), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = back; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: form(.5), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = hot; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], s = 17 + 9 * (1 - b.dim);
      for (const r of b.rings) line(beam, 1.3, Math.min(1, r.alpha * 1.4), () => g.arc(x, y, r.r + 7, 0, TAU));
      g.globalAlpha = 1; g.fillStyle = back; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 12); g.fill(); g.fillStyle = signal; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 8.5); g.fill();
      line(signal, 2.25, 1, () => g.rect(x - s, y - s, s * 2, s * 2));
    }
    g.globalAlpha = 1;
  },
};
return look;
})(), "sphere-swap": (() => {
// tube: a globe of wire, twelve lines from pole to pole and five round it, each in short pieces, so that a piece is near or far.
const TAU = Math.PI * 2, NET = (() => {
  const at = (lo, la) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], out = [], add = (a, b) => out.push(Float32Array.from([...a, ...b]));
  for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) add(at(i / 12 * TAU, (j / 14 - .5) * Math.PI), at(i / 12 * TAU, ((j + 1) / 14 - .5) * Math.PI));
  for (const la of [-60, -30, 0, 30, 60]) for (let i = 0; i < 36; i++) add(at(i / 36 * TAU, la / 180 * Math.PI), at((i + 1) / 36 * TAU, la / 180 * Math.PI));
  return out;
})();
const look = {
  frame(part, b) {
    const { g, R } = b, beam = b.ink('--beam'), hot = b.ink('--hot'), signal = b.ink('--signal'), far = b.ink('--far'), deep = b.ink('--deep'), back = b.ink('--back');
    if (!beam || !signal || !back) return true; // the colours come with the style sheet
    const arcs = part.hasAttribute('data-arcs'), line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    line(deep, 1, arcs ? .4 : .7, () => { for (const e of NET) b.line(g, e, false); });
    line(beam, 1, .17 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(far, 1, .4, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dots(g, { front: false, pick: i => b.named[i], shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.4, b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = Math.min(.45, alpha * 1.3); g.fillStyle = beam; g.fill(); } });
    line(far, 1.2, arcs ? .42 : 1, () => { for (const e of NET) b.line(g, e, true); });
    line(b.ink('--glow'), 9, 1, () => g.arc(0, 0, R, 0, TAU)); line(beam, parseFloat(getComputedStyle(part).getPropertyValue('--thick')) || 2, 1, () => g.arc(0, 0, R, 0, TAU));
    // the quiet arcs stand over the wire, which goes back for them
    line(beam, 1, .36 * b.hush, () => b.quiet(g, true));
    b.dust(g, { colour: () => beam });
    if (b.links.length) line(beam, 1.6, 1, () => { for (const l of b.links) b.bow(g, l, true); });
    const own = i => b.named[i] && i !== b.chosen, form = (more, state) => (g, x, y, r, i) => b.form(g, i, x, y, r + more, b.kindOf(i), state), faint = a => b.dim > .4 && a < .34 ? .3 : 1;
    b.dots(g, { back: false, pick: own, shape: form(2.2, 0), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = back; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: form(.5), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = hot; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], s = 17 + 9 * (1 - b.dim);
      for (const r of b.rings) line(beam, 1.3, Math.min(1, r.alpha * 1.4), () => g.arc(x, y, r.r + 7, 0, TAU));
      g.globalAlpha = 1; g.fillStyle = back; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 12); g.fill(); g.fillStyle = signal; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 8.5); g.fill();
      line(signal, 2.25, 1, () => g.rect(x - s, y - s, s * 2, s * 2));
    }
    g.globalAlpha = 1;
  },
};
return look;
})() };
