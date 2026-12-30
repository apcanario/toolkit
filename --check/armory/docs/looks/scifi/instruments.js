(globalThis.switchboardLooks ??= {})["scifi"] = { "handpan": (() => {
// scifi: the rim, the lines and the rings on a canvas. All of a hit is at its note and on its piece of the rim.
const TAU = Math.PI * 2, INKS = ['rest', 'soft', 'faint', 'hi', 'live', 'ember', 'veil', 'val', 'halo'], LIT = 760;
const look = {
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
return look;
})(), "touch-pad": (() => {
// scifi: the ground, the cross and the rings round the finger are in the markup and the style sheet, so nothing is drawn in a frame.
const look = {};
return look;
})(), "harmony-pad": (() => {
// scifi: the lines of the notes. One that is held swings at the right of the hand, fast when that part is short; one that is let go swings out in 0.5 s. 3 px at most, inside its lane.
const TURN = Math.PI * 2, REST = 500, WIDEST = 3, harps = new WeakMap();
const look = {
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), top = canvas.getBoundingClientRect().top;
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const s = getComputedStyle(part), [rest, soft, live, glow] = ['--rest', '--soft', '--live', '--halo'].map(n => s.getPropertyValue(n).trim()), beams = harps.get(part) ?? harps.set(part, new WeakMap()).get(part);
    let swings = false;
    for (const el of part.querySelectorAll('[data-el="lane"]')) {
      const r = el.getBoundingClientRect(), y = r.top + r.height / 2 - top, wide = el.hasAttribute('data-wide'), xs = fingers.filter(f => f.lane === el).map(f => f.x * W), b = beams.get(el) ?? beams.set(el, {}).get(el);
      if (xs.length) Object.assign(b, { held: true, x: Math.max(...xs) }); else if (b.held) Object.assign(b, { held: false, free: now });
      const loose = !still && !b.held && b.free ? Math.max(0, 1 - (now - b.free) / REST) : 0, big = still ? 0 : b.held ? WIDEST : WIDEST * loose, from = b.held ? b.x : 0, long = W - from;
      if (loose) swings = true;
      g.strokeStyle = b.held ? live : wide ? rest : soft;
      g.lineWidth = b.held ? 2.5 : wide ? 2 : 1;
      const name = el.firstElementChild?.getBoundingClientRect(), first = name ? name.right - r.left + 10 : 1; // the name of a note between stands before its beam
      g.beginPath(); g.moveTo(first, y); g.lineTo(Math.max(from, first), y);
      const swing = big * Math.min(1, long / 60) * Math.sin(now / 1000 * TURN * (5 + 9 * (1 - long / W)));
      for (let n = 1; n <= 24; n++) if (from + long * n / 24 > first) g.lineTo(from + long * n / 24, y + swing * Math.sin(Math.PI * n / 24));
      if (b.held) { g.strokeStyle = glow; for (const [w, a] of [[14, 0.2], [8, 0.35]]) { g.lineWidth = w; g.globalAlpha = a; g.stroke(); } g.globalAlpha = 1; g.strokeStyle = live; g.lineWidth = 2.5; }
      g.stroke();
    }
    return swings;
  },
};
return look;
})(), "radar": (() => {
// scifi: rings, a hand and the ring that closes on what sounds.
const TAU = Math.PI * 2, INKS = ['rest', 'soft', 'faint', 'val', 'hi', 'live', 'ember', 'air', 'halo'];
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
/** The same ink with no strength, so that a light goes out in its own tone. */
const clear = (g, ink) => { g.fillStyle = ink; const s = g.fillStyle; return s[0] === '#' ? `${s}00` : s.startsWith('rgba') ? s.replace(/[\d.]+\)$/, '0)') : s.replace(/( \/ [\d.]+)?\)$/, ' / 0)'); };
const look = {
  frame(part, view, still, now) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, at = (t, r) => [x0 + Math.cos(A(t)) * r, y0 + Math.sin(A(t)) * r], round = (p, r, from = 0, to = 1) => { p.beginPath(); p.arc(x0, y0, r, A(from), A(to)); p.stroke(); };
    stands(g, `${w} ${h} ${rings.length} ${c.rest} ${c.air}`, p => {
      p.strokeStyle = c.soft; for (const { radius: r } of rings) { round(p, r); }
      const tick = (each, from, to, ink, wide) => { p.strokeStyle = ink; p.lineWidth = wide; p.beginPath(); for (let k = 0; k < 96; k++) if (each(k)) { p.moveTo(...at(k / 96, R * from)); p.lineTo(...at(k / 96, R * to)); } p.stroke(); };
      tick(k => k % 6, 1.045, 1.065, c.soft, 1); tick(k => k % 6 === 0, 1.04, 1.075, c.hi, 1.6);
    });
    // the light of what is on, round the line that is there: wide strokes, and by day they are clear
    const shine = strong => { g.strokeStyle = c.halo; for (const [wide, a] of [[16, 0.14], [11, 0.22], [7, 0.34]]) { g.lineWidth = wide; g.globalAlpha = a * strong; g.stroke(); } g.globalAlpha = strong; };
    if (!still) { // the hand of the clock, and the light that it leaves
      const t = now / 6000 % 1, a = A(t), cone = g.createConicGradient(a - 1.1, x0, y0); for (const [stop, ink] of [[0, clear(g, c.live)], [0.175, c.ember], [0.1755, clear(g, c.live)], [1, clear(g, c.live)]]) cone.addColorStop(stop, ink);
      g.fillStyle = cone; g.beginPath(); g.arc(x0, y0, R, 0, TAU); g.fill(); g.strokeStyle = c.live; g.lineWidth = 2; g.beginPath(); g.moveTo(...at(t, R * 0.07)); g.lineTo(...at(t, R * 1.03)); g.stroke(); shine(1);
    }
    g.setLineDash([3, 4]); g.strokeStyle = c.hi; g.lineWidth = 1.6; for (const { at: t, on } of marks) if (on) { g.beginPath(); g.moveTo(...at(t, R * 0.09)); g.lineTo(...at(t, R * 1.1)); g.stroke(); } g.setLineDash([]);
    g.strokeStyle = c.rest; g.lineWidth = 1.5; g.beginPath(); g.arc(x0, y0, R * 0.06, 0, TAU); g.stroke();
    for (const { radius: r, dots } of rings) for (const { at: t, level } of dots) {
      const long = Math.min(0.36, 86 / (TAU * r)), [x, y] = at(t, r), light = g.createConicGradient(A(t - long), x0, y0);
      light.addColorStop(0, clear(g, c.val)); light.addColorStop(long * 0.96, c.val); light.addColorStop(1, c.val);
      g.setLineDash([4, 1.8]); g.strokeStyle = light; g.lineWidth = 6; round(g, r, t - long + 0.004, t - 13 / (TAU * r)); g.setLineDash([]); // the two ends of a round gradient meet at its beginning
      g.fillStyle = c.air; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill(); g.fillStyle = c.hi; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill();
      if (level) {
        const off = still ? 9.5 : 9.5 + 7 * Math.max(0, (level - 0.85) / 0.15);
        g.globalAlpha = Math.min(1, level * 1.8); g.beginPath(); g.arc(x, y, off, 0, TAU); shine(g.globalAlpha); g.strokeStyle = c.live; g.lineWidth = 3.5; g.stroke(); g.globalAlpha = 1;
      } else { g.strokeStyle = c.hi; g.lineWidth = 1.8; for (const from of [0.4, 0.4 + Math.PI]) { g.beginPath(); g.arc(x, y, 9.5, A(t) + from, A(t) + from + 2.3); g.stroke(); } }
    }
  },
};
return look;
})(), "bloom": (() => {
// scifi: voices that go through the scale of now.
const TAU = Math.PI * 2, INKS = ['rest', 'soft', 'faint', 'val', 'hi', 'live', 'ember', 'air', 'veil', 'halo'];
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
      const own = s.stage === chosen?.stage, x = s.from + 3, wide = s.to - s.from - 6;
      if (own) { g.fillStyle = c.ember; g.fillRect(x, 8, wide, h - 34); g.fillStyle = c.live; g.fillRect(x, 8, 2.5, h - 34); g.fillRect(x + wide - 2.5, 8, 2.5, h - 34); }
      g.fillStyle = own ? c.live : c.soft; g.fillRect(x, 8, wide, own ? 9 : 1); g.fillRect(x, h - 9, wide, 1); g.fillRect(x, h - 26, wide, 1);
      if (own) for (let v = x; v + 3.5 <= x + wide + 0.5; v += 5.5) g.fillRect(v, h - 23.5, 3.8, 13);
    }
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      way(g, next, k, y); g.strokeStyle = own ? c.live : c.rest; g.lineWidth = own ? 2 : 1.2; g.setLineDash([2, 4]); g.stroke(); g.setLineDash([]);
      way(g, past, k, y); if (own) { g.strokeStyle = c.halo; for (const [w, a] of [[20, 0.14], [14, 0.22], [9, 0.34]]) { g.lineWidth = w; g.globalAlpha = a; g.stroke(); } g.globalAlpha = 1; } g.strokeStyle = own ? c.live : c.val; g.lineWidth = own ? 5 : 2.8; g.stroke();
    }
    g.fillStyle = c.hi; g.fillRect(head - 0.75, 0, 1.5, h - 28); for (let v = 8, n = 0; v < h - 30; v += 8, n++) g.fillRect(head - (n % 5 ? 4 : 8), v, n % 5 ? 8 : 16, n % 5 ? 1 : 1.5);
    for (let k = 0; k < lines; k++) {
      const v = y(heights[k]), own = chosen?.line === k;
      g.fillStyle = c.air; g.beginPath(); g.arc(head, v, 13, 0, TAU); g.fill(); g.fillStyle = c.hi; g.beginPath(); g.arc(head, v, 3.2, 0, TAU); g.fill();
      if (own) { g.strokeStyle = c.live; g.lineWidth = 4; g.beginPath(); g.arc(head, v, 10, 0, TAU); g.stroke(); } else { g.strokeStyle = c.hi; g.lineWidth = 2; for (const from of [0.35, 0.35 + Math.PI]) { g.beginPath(); g.arc(head, v, 9, from, from + 2.45); g.stroke(); } }
    }
  },
};
return look;
})(), "strip": (() => {
// scifi: small rings on a ruler.
const TAU = Math.PI * 2, INKS = ['soft', 'val', 'hi'];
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
    for (const { x, on } of view.ticks) { g.fillStyle = on ? c.val : c.soft; g.fillRect(x - (on ? 2 : 0.5), on ? 19 : 23, on ? 4 : 1, on ? 9 : 5); }
    for (const { i, x } of view.notes) {
      if (other[i]) { g.fillStyle = c.hi; g.fillRect(x - 4.5, 0, 9, 17); g.beginPath(); g.moveTo(x - 4.5, 17); g.lineTo(x + 4.5, 17); g.lineTo(x, 22); g.fill(); } else { g.fillStyle = c.hi; g.beginPath(); g.arc(x, 8.5, 2.6, 0, TAU); g.fill(); g.strokeStyle = c.hi; g.lineWidth = 2; for (const from of [0.35, 0.35 + Math.PI]) { g.beginPath(); g.arc(x, 8.5, 7, from, from + 2.45); g.stroke(); } g.fillRect(x - 0.75, 17, 1.5, 4); }
    }
  },
};
return look;
})(), "sphere": (() => {
// scifi: a ball of rings, eleven round and nine from pole to pole, and a scale round it.
const TAU = Math.PI * 2, ring = (n, point) => Float32Array.from(Array.from({ length: n + 1 }, (_, i) => point(i / n * TAU)).flat());
const ROUND = [-60, -40, -20, 20, 40, 60].map(d => { const a = d * Math.PI / 180, r = Math.cos(a), y = Math.sin(a); return ring(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), EVEN = ring(60, t => [Math.cos(t), 0, Math.sin(t)]), POLES = Array.from({ length: 6 }, (_, k) => { const a = k / 6 * Math.PI, x = Math.cos(a), z = Math.sin(a); return ring(48, t => [Math.cos(t) * x, Math.sin(t), Math.cos(t) * z]); });
const look = {
  frame(part, b) {
    const { g, R } = b, [rest, soft, faint, val, hi, words, live, air] = ['--rest', '--soft', '--faint', '--val', '--hi', '--words', '--live', '--air'].map(b.ink);
    if (!rest || !live) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the scale: a flat ring that leans, half of it behind the ball
    const lean = -0.32, wide = R * 1.27, low = wide * 0.27, at = (t, r) => { const x = Math.cos(t) * wide * r, y = Math.sin(t) * low * r; return [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)]; };
    const scale = front => {
      const from = front ? 0 : Math.PI, piece = (r, ink, w) => line(ink, w, 1, () => { for (let i = 0; i <= 40; i++) g[i ? 'lineTo' : 'moveTo'](...at(from + i / 40 * Math.PI, r)); });
      piece(1, soft, 1); piece(1.12, soft, 1); line(front ? rest : soft, front ? 1.3 : 1, 1, () => { for (let i = 0; i < 48; i++) { const t = from + (i + 0.5) / 48 * Math.PI; g.moveTo(...at(t, 1.03)); g.lineTo(...at(t, i % 4 ? 1.07 : 1.1)); } });
    };
    scale(false);
    const glow = g.createRadialGradient(0, 0, R * 0.5, 0, 0, R); glow.addColorStop(0, 'rgba(0,0,0,0)'); glow.addColorStop(1, b.ink('--lit'));
    g.globalAlpha = 1; g.fillStyle = air; g.globalAlpha = 0.55; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = glow; g.fill();
    line(faint, 1, 0.9, () => { for (const r of [...ROUND, EVEN, ...POLES]) b.line(g, r, false); });
    if (b.hush > 0) line(val, 1, 0.3 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(live, 1, 0.3, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dots(g, { front: false, pick: i => b.named[i], shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.5, b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = Math.min(0.45, alpha * 1.4); g.fillStyle = val; g.fill(); } });
    line(soft, 1, 1, () => { for (const r of [...ROUND, ...POLES]) b.line(g, r, true); }); line(rest, 1.6, 1, () => b.line(g, EVEN, true));
    line(rest, 1.8, 1, () => { for (const from of [0.35, 0.35 + Math.PI]) { g.moveTo(Math.cos(from) * R, Math.sin(from) * R); g.arc(0, 0, R, from, from + 2.45); } }); line(soft, 1, 1, () => { g.moveTo(R + 5, 0); g.arc(0, 0, R + 5, 0, TAU); });
    b.dust(g, { colour: () => val });
    // a quiet arc has the colour of the words, not of the rings of the ball, and it lies on a line of the ground, so it is not one of them
    if (b.hush > 0) { line(air, 2.2, 0.65 * b.hush, () => b.quiet(g, true)); line(words, 1.1, 0.6 * b.hush, () => b.quiet(g, true)); }
    if (b.links.length) { if (b.slow < 2) line(b.ink('--halo'), 6, 0.35, () => { for (const l of b.links) b.bow(g, l, true); }); line(live, 1.6, 1, () => { for (const l of b.links) b.bow(g, l, true); }); }
    const own = i => b.named[i] && i !== b.chosen, sign = (k, more) => (g, x, y, r, i) => b.form(g, i, x, y, r * k + more, b.kindOf(i)), quiet = a => b.dim > 0.4 && a < 0.34 ? 0.3 : 1;
    b.dots(g, { back: false, pick: own, shape: sign(1.7, 3.4), paint(g, q, alpha) { g.globalAlpha = quiet(alpha); g.fillStyle = air; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: sign(1.7, 1.2), paint(g, q, alpha) { g.globalAlpha = quiet(alpha); g.fillStyle = val; g.fill(); } });
    scale(true);
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const r of b.rings) line(live, 1.4, Math.min(1, r.alpha * 1.4), () => { g.moveTo(x + r.r + 9, y); g.arc(x, y, r.r + 9, 0, TAU); });
      g.globalAlpha = 1; g.fillStyle = air; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); g.fillStyle = hi; g.beginPath(); b.form(g, b.chosen, x, y, 7, b.kindOf(b.chosen)); g.fill();
      const s = 15 + 8 * (1 - b.dim); for (const [wide, a] of [[18, 0.16], [11, 0.3]]) line(b.ink('--halo'), wide, a, () => { g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); }); line(live, 4, 1, () => { g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); });
    }
    g.globalAlpha = 1;
  },
};
return look;
})(), "sphere-swap": (() => {
// scifi: a ball of rings, eleven round and nine from pole to pole, and a scale round it.
const TAU = Math.PI * 2, ring = (n, point) => Float32Array.from(Array.from({ length: n + 1 }, (_, i) => point(i / n * TAU)).flat());
const ROUND = [-60, -40, -20, 20, 40, 60].map(d => { const a = d * Math.PI / 180, r = Math.cos(a), y = Math.sin(a); return ring(48, t => [Math.cos(t) * r, y, Math.sin(t) * r]); }), EVEN = ring(60, t => [Math.cos(t), 0, Math.sin(t)]), POLES = Array.from({ length: 6 }, (_, k) => { const a = k / 6 * Math.PI, x = Math.cos(a), z = Math.sin(a); return ring(48, t => [Math.cos(t) * x, Math.sin(t), Math.cos(t) * z]); });
const look = {
  frame(part, b) {
    const { g, R } = b, [rest, soft, faint, val, hi, words, live, air] = ['--rest', '--soft', '--faint', '--val', '--hi', '--words', '--live', '--air'].map(b.ink);
    if (!rest || !live) return true; // the colours come with the style sheet
    const line = (stroke, width, alpha, draw) => { g.strokeStyle = stroke; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the scale: a flat ring that leans, half of it behind the ball
    const lean = -0.32, wide = R * 1.27, low = wide * 0.27, at = (t, r) => { const x = Math.cos(t) * wide * r, y = Math.sin(t) * low * r; return [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)]; };
    const scale = front => {
      const from = front ? 0 : Math.PI, piece = (r, ink, w) => line(ink, w, 1, () => { for (let i = 0; i <= 40; i++) g[i ? 'lineTo' : 'moveTo'](...at(from + i / 40 * Math.PI, r)); });
      piece(1, soft, 1); piece(1.12, soft, 1); line(front ? rest : soft, front ? 1.3 : 1, 1, () => { for (let i = 0; i < 48; i++) { const t = from + (i + 0.5) / 48 * Math.PI; g.moveTo(...at(t, 1.03)); g.lineTo(...at(t, i % 4 ? 1.07 : 1.1)); } });
    };
    scale(false);
    const glow = g.createRadialGradient(0, 0, R * 0.5, 0, 0, R); glow.addColorStop(0, 'rgba(0,0,0,0)'); glow.addColorStop(1, b.ink('--lit'));
    g.globalAlpha = 1; g.fillStyle = air; g.globalAlpha = 0.55; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = glow; g.fill();
    line(faint, 1, 0.9, () => { for (const r of [...ROUND, EVEN, ...POLES]) b.line(g, r, false); });
    if (b.hush > 0) line(val, 1, 0.3 * b.hush, () => b.quiet(g, false));
    if (b.links.length) line(live, 1, 0.3, () => { for (const l of b.links) b.bow(g, l, false); });
    b.dots(g, { front: false, pick: i => b.named[i], shape: (g, x, y, r, i) => b.form(g, i, x, y, r * 1.5, b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = Math.min(0.45, alpha * 1.4); g.fillStyle = val; g.fill(); } });
    line(soft, 1, 1, () => { for (const r of [...ROUND, ...POLES]) b.line(g, r, true); }); line(rest, 1.6, 1, () => b.line(g, EVEN, true));
    line(rest, 1.8, 1, () => { for (const from of [0.35, 0.35 + Math.PI]) { g.moveTo(Math.cos(from) * R, Math.sin(from) * R); g.arc(0, 0, R, from, from + 2.45); } }); line(soft, 1, 1, () => { g.moveTo(R + 5, 0); g.arc(0, 0, R + 5, 0, TAU); });
    b.dust(g, { colour: () => val });
    // a quiet arc has the colour of the words, not of the rings of the ball, and it lies on a line of the ground, so it is not one of them
    if (b.hush > 0) { line(air, 2.2, 0.65 * b.hush, () => b.quiet(g, true)); line(words, 1.1, 0.6 * b.hush, () => b.quiet(g, true)); }
    if (b.links.length) { if (b.slow < 2) line(b.ink('--halo'), 6, 0.35, () => { for (const l of b.links) b.bow(g, l, true); }); line(live, 1.6, 1, () => { for (const l of b.links) b.bow(g, l, true); }); }
    const own = i => b.named[i] && i !== b.chosen, sign = (k, more) => (g, x, y, r, i) => b.form(g, i, x, y, r * k + more, b.kindOf(i)), quiet = a => b.dim > 0.4 && a < 0.34 ? 0.3 : 1;
    b.dots(g, { back: false, pick: own, shape: sign(1.7, 3.4), paint(g, q, alpha) { g.globalAlpha = quiet(alpha); g.fillStyle = air; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: sign(1.7, 1.2), paint(g, q, alpha) { g.globalAlpha = quiet(alpha); g.fillStyle = val; g.fill(); } });
    scale(true);
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const r of b.rings) line(live, 1.4, Math.min(1, r.alpha * 1.4), () => { g.moveTo(x + r.r + 9, y); g.arc(x, y, r.r + 9, 0, TAU); });
      g.globalAlpha = 1; g.fillStyle = air; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.fill(); g.fillStyle = hi; g.beginPath(); b.form(g, b.chosen, x, y, 7, b.kindOf(b.chosen)); g.fill();
      const s = 15 + 8 * (1 - b.dim); for (const [wide, a] of [[18, 0.16], [11, 0.3]]) line(b.ink('--halo'), wide, a, () => { g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); }); line(live, 4, 1, () => { g.moveTo(x + s, y); g.arc(x, y, s, 0, TAU); });
    }
    g.globalAlpha = 1;
  },
};
return look;
})() };
