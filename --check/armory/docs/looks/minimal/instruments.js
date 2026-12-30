(globalThis.switchboardLooks ??= {})["minimal"] = { "handpan": (() => {
// minimal: the ring of the hand is there at once, stands for two beats of 80 ms, and goes out at the right in four steps.
const BEAT = 80, moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
const look = {
  hit(field, note, still) {
    const out = [0, 25, 50, 75, 100].map((cut, i) => ({ clipPath: `inset(0 0 0 ${cut}%)`, offset: 0.4 + 0.6 * i / 4, easing: 'step-end' }));
    run(field.querySelector('.ring-of'), still ? [{ clipPath: 'inset(0)' }, { clipPath: 'inset(0)' }] : [{ clipPath: 'inset(0)', easing: 'step-end' }, ...out], { duration: BEAT * 5 });
  },
};
return look;
})(), "touch-pad": (() => {
// minimal: nothing moves by itself. The bars and the square are where the value is, in the frame of the finger.
const look = {};
return look;
})(), "harmony-pad": (() => {
// minimal: nothing moves by itself. The colour is at the block and round the finger in its frame.
const look = {};
return look;
})(), "radar": (() => {
// minimal: a hit goes in steps, as all that moves in this look: the disc is large and in the one red, then less large, and then it is as before.
const TAU = Math.PI * 2, INKS = ['ink', 'thin', 'hand'];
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
    const { rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4;
    for (const { radius: r, dots } of rings) {
      g.strokeStyle = c.thin; g.lineWidth = 1; g.beginPath(); g.arc(x0, y0, r, 0, TAU); g.stroke();
      for (const { at, level } of dots) {
        g.strokeStyle = c.ink; g.lineWidth = 6; g.beginPath(); g.arc(x0, y0, r, A(at - Math.min(0.3, 58 / (TAU * r))), A(at)); g.stroke();
        const x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r;
        g.fillStyle = level > 0.15 ? c.hand : c.ink; g.beginPath(); g.arc(x, y, level > 0.5 ? 12.5 : level > 0.15 ? 10.5 : 8, 0, TAU); g.fill();
      }
    }
  },
};
return look;
})(), "bloom": (() => {
// minimal: bars, lines and one place.
const TAU = Math.PI * 2, INKS = ['ink', 'paper', 'thin', 'hand'];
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
    for (const s of stages) { g.fillStyle = c.thin; g.fillRect(Math.round(s.from), h - 18, 1, 18); if (s.stage === chosen?.stage) { g.fillStyle = c.ink; g.fillRect(s.from, h - 6, s.to - s.from, 6); g.fillRect(s.from, 0, 1.5, h); g.fillRect(s.to - 1.5, 0, 1.5, h); } }
    g.strokeStyle = c.ink;
    for (let k = 0; k < lines; k++) { const own = chosen?.line === k; way(g, next, k, y); g.lineWidth = own ? 3 : 1; g.stroke(); way(g, past, k, y); g.lineWidth = [12, 8, 5, 3][k % 4]; g.stroke(); }
    g.fillStyle = c.thin; g.fillRect(Math.round(head), 0, 1, h);
    for (let k = 0; k < lines; k++) { const own = chosen?.line === k; g.fillStyle = own ? c.hand : c.ink; g.beginPath(); g.arc(head, y(heights[k]), own ? 13 : 8, 0, TAU); g.fill(); }
  },
};
return look;
})(), "strip": (() => {
// minimal: discs on a scale.
const TAU = Math.PI * 2, INKS = ['ink', 'paper', 'thin'];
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
    for (const { x, on } of clearOf(view, 12)) { g.fillStyle = on ? c.ink : c.thin; g.fillRect(x - (on ? 1 : 0.5), on ? 0 : 22, on ? 2 : 1, on ? 28 : 6); }
    for (const { i, x } of view.notes) {
      g.fillStyle = c.paper; g.beginPath(); if (other[i]) g.rect(x - 9, 0, 18, 28); else g.arc(x, 14, 11, 0, TAU); g.fill();
      g.fillStyle = c.ink; g.beginPath(); if (other[i]) g.rect(x - 6, 0, 12, 28); else g.arc(x, 14, 8.5, 0, TAU); g.fill();
    }
  },
};
return look;
})(), "sphere": (() => {
// minimal: a black disc, and holes in it. The holes lie on the ball, so they get narrow at the edge.
const TAU = Math.PI * 2;
const look = {
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--ink'), paper = b.ink('--paper'), hand = b.ink('--hand');
    if (!ink || !hand) return true; // the colours come with the style sheet
    const thread = (front, colour, alpha) => { g.strokeStyle = colour; g.lineWidth = 1; g.globalAlpha = alpha * b.hush; g.beginPath(); b.quiet(g, front); g.stroke(); g.globalAlpha = 1; };
    thread(false, ink, 0.12);
    g.globalAlpha = 1; g.fillStyle = ink; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    // the one step of shade, with a hard edge
    g.globalAlpha = 0.42; g.fillStyle = b.ink('--thin'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(-R * 0.24, -R * 0.26, R * 1.06, 0, TAU, true); g.save(); g.clip('evenodd'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1;
    // a sign that lies on the ball: narrow to the edge, along the way to the middle
    const narrow = (more, k) => (g, x, y, r, i) => {
      const a = Math.atan2(y, x), l = Math.max(0.42, b.z[i]), c = Math.cos(a), s = Math.sin(a), put = (u, w) => { const p = (u * c + w * s) * l, q = -u * s + w * c; return [x + p * c - q * s, y + p * s + q * c]; };
      b.form({ moveTo: (u, w) => g.moveTo(...put(u, w)), lineTo: (u, w) => g.lineTo(...put(u, w)), closePath: () => g.closePath(), arc: (u, w, e) => { g.moveTo(x + c * e * l, y + s * e * l); g.ellipse(x, y, e * l, e, a, 0, TAU); } }, i, 0, 0, r * k + more, b.kindOf(i));
    };
    const far = i => b.dim > 0.5 && !b.near[i];
    b.dust(g, { colour: () => paper, size: 1.1, alpha: (a, i) => a < 0.05 ? 0 : far(i) ? 0.42 : 0.35 + 0.65 * b.z[i] });
    // over the edge of the black the lines are black
    thread(true, paper, 0.48); g.save(); g.beginPath(); g.rect(-b.W, -b.H, 2 * b.W, 2 * b.H); g.arc(0, 0, R, 0, TAU, true); g.clip('evenodd'); thread(true, ink, 0.4); g.restore();
    if (b.links.length) { g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.lineWidth = 4; g.strokeStyle = ink; g.stroke(); g.lineWidth = 1.8; g.strokeStyle = paper; g.stroke(); }
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen && b.alpha[i] > 0.05 && !far(i), shape: narrow(1.2, 1.7), paint(g, q, alpha) { g.globalAlpha = Math.min(1, 0.1 + alpha); // what looks away from the eye is less bright
      g.fillStyle = paper; g.fill(); } });
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen && far(i), shape: narrow(0.4, 1), paint(g) { g.globalAlpha = 1; g.fillStyle = b.ink('--thin'); g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.strokeStyle = hand; g.lineWidth = 3; for (const r of b.rings) { g.globalAlpha = r.alpha > 0.12 ? 1 : r.alpha * 8; g.lineWidth = Math.max(0.6, r.alpha * 4.5); g.beginPath(); g.arc(x, y, r.r + 9, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = hand; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 12); g.fill(); // its group keeps its sign
    }
    g.globalAlpha = 1;
  },
};
return look;
})(), "sphere-swap": (() => {
// minimal: a black disc, and holes in it. The holes lie on the ball, so they get narrow at the edge.
const TAU = Math.PI * 2;
const look = {
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--ink'), paper = b.ink('--paper'), hand = b.ink('--hand');
    if (!ink || !hand) return true; // the colours come with the style sheet
    const thread = (front, colour, alpha) => { g.strokeStyle = colour; g.lineWidth = 1; g.globalAlpha = alpha * b.hush; g.beginPath(); b.quiet(g, front); g.stroke(); g.globalAlpha = 1; };
    thread(false, ink, 0.12);
    g.globalAlpha = 1; g.fillStyle = ink; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    // the one step of shade, with a hard edge
    g.globalAlpha = 0.42; g.fillStyle = b.ink('--thin'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(-R * 0.24, -R * 0.26, R * 1.06, 0, TAU, true); g.save(); g.clip('evenodd'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1;
    // a sign that lies on the ball: narrow to the edge, along the way to the middle
    const narrow = (more, k) => (g, x, y, r, i) => {
      const a = Math.atan2(y, x), l = Math.max(0.42, b.z[i]), c = Math.cos(a), s = Math.sin(a), put = (u, w) => { const p = (u * c + w * s) * l, q = -u * s + w * c; return [x + p * c - q * s, y + p * s + q * c]; };
      b.form({ moveTo: (u, w) => g.moveTo(...put(u, w)), lineTo: (u, w) => g.lineTo(...put(u, w)), closePath: () => g.closePath(), arc: (u, w, e) => { g.moveTo(x + c * e * l, y + s * e * l); g.ellipse(x, y, e * l, e, a, 0, TAU); } }, i, 0, 0, r * k + more, b.kindOf(i));
    };
    const far = i => b.dim > 0.5 && !b.near[i];
    b.dust(g, { colour: () => paper, size: 1.1, alpha: (a, i) => a < 0.05 ? 0 : far(i) ? 0.42 : 0.35 + 0.65 * b.z[i] });
    // over the edge of the black the lines are black
    thread(true, paper, 0.48); g.save(); g.beginPath(); g.rect(-b.W, -b.H, 2 * b.W, 2 * b.H); g.arc(0, 0, R, 0, TAU, true); g.clip('evenodd'); thread(true, ink, 0.4); g.restore();
    if (b.links.length) { g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.lineWidth = 4; g.strokeStyle = ink; g.stroke(); g.lineWidth = 1.8; g.strokeStyle = paper; g.stroke(); }
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen && b.alpha[i] > 0.05 && !far(i), shape: narrow(1.2, 1.7), paint(g, q, alpha) { g.globalAlpha = Math.min(1, 0.1 + alpha); // what looks away from the eye is less bright
      g.fillStyle = paper; g.fill(); } });
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen && far(i), shape: narrow(0.4, 1), paint(g) { g.globalAlpha = 1; g.fillStyle = b.ink('--thin'); g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.strokeStyle = hand; g.lineWidth = 3; for (const r of b.rings) { g.globalAlpha = r.alpha > 0.12 ? 1 : r.alpha * 8; g.lineWidth = Math.max(0.6, r.alpha * 4.5); g.beginPath(); g.arc(x, y, r.r + 9, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = hand; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 12); g.fill(); // its group keeps its sign
    }
    g.globalAlpha = 1;
  },
};
return look;
})() };
