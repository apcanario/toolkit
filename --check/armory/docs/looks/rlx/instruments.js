(globalThis.switchboardLooks ??= {})["rlx"] = { "handpan": (() => {
// rlx: the balls and the table are made of dots of 2 px for the size that the part gives them. A hit is at the rim of its ball, in steps.
const DOT = 2, sized = new WeakMap();
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
/** A disc of whole dots, as a path in dots: the rows of it from the top, each one box. */
const disc = (n, r, cx = n / 2, cy = n / 2, test = () => true) => { let d = ''; for (let y = 0; y < n; y++) { let a = -1, b = -1; for (let x = 0; x < n; x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r && test(x, y)) { if (a < 0) a = x; b = x; } if (a >= 0) d += `M${a} ${y}H${b + 1}V${y + 1}H${a}z`; } return d; };
const dress = (svg, box, parts) => {
  const n = Math.floor(box / DOT / 2) * 2, off = (box - n * DOT) / 2;
  svg.setAttribute('viewBox', `${-off / DOT} ${-off / DOT} ${box / DOT} ${box / DOT}`);
  for (const [name, d] of Object.entries(parts(n))) svg.querySelector(`.${name}`).setAttribute('d', d);
};
const look = {
  frame(part, fields) {
    const pan = part.querySelector('.round'), wide = pan.clientWidth || pan.getBoundingClientRect().width;
    if (!wide || sized.get(part) === wide && part.querySelector('.skin').hasAttribute('d')) return;
    sized.set(part, wide);
    const sizes = fields.map(f => f.el.offsetWidth); // all sizes are read before the first drawing is written: else the browser works out the page again for each ball
    dress(pan, wide, n => ({ wall: disc(n, n / 2), felt: disc(n, n / 2 - 5) }));
    for (const [i, { el }] of fields.entries()) dress(el.querySelector('.orb'), sizes[i], n => {
      const r = n / 2 - 1, m = n / 2, g = Math.round(m * 0.42);
      return { shade: disc(n + 4, r, m + 1.5, m + 2), rim: disc(n, r), skin: disc(n, r - 1), low: disc(n, r - 1, m, m, (x, y) => Math.hypot(x + 0.5 - m + 1, y + 0.5 - m + 2) > r - 2.2), hi: `M${m - g} ${m - g - 2}h4v1h-1v1h-3v3h-2v-3h1v-1h1z`, 'white-of': disc(n, r * 0.62),
        glint: n < 24 ? '' : [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => `M${Math.round(m + x * r * 0.78) - 1} ${Math.round(m + y * r * 0.78) - 1}h2v2h-2z`).join('') };
    });
  },
  hit(field, note, still) {
    const step = (offset, value) => ({ offset, easing: 'step-end', ...value }), low = { fill: 'color-mix(in srgb, var(--f) 45%, var(--spark))' }, lit = note.by === 'app' ? low : { fill: 'var(--spark)' };
    run(field.querySelector('.rim'), [step(0, lit), step(0.72, low), step(1, low)], { duration: 400 });
    if (note.by === 'app') return;
    const glint = field.querySelector('.glint');
    if (still) return run(glint, [step(0, { visibility: 'visible' }), step(1, { visibility: 'visible' })], { duration: 340 });
    // they stand off by one dot, by two, and are gone
    run(glint, [step(0, { visibility: 'visible' }), step(0.35, { visibility: 'hidden' }), step(0.5, { visibility: 'visible' }), step(1, { visibility: 'visible' })], { duration: 340 });
  },
};
return look;
})(), "touch-pad": (() => {
// rlx: nothing moves by itself. The ball, the aim and the ring of dots are where they are, on whole dots, in the frame of the finger.
const look = {};
return look;
})(), "harmony-pad": (() => {
// rlx: nothing moves by itself. The brick is pressed and the dots are round the finger in its frame.
const look = {};
return look;
})(), "radar": (() => {
// rlx: balls on whole dots. A hit: a ring of dots stands round the ball, breaks into eight pieces, then four, and is gone.
const DOT = 3, TAU = Math.PI * 2, BALLS = ['coral', 'body-blue', 'brick-6', 'blue', 'brick-3'], INKS = [...BALLS, 'ink', 'keel', 'foam', 'on-body', 'rim-of', 'sand', 'shade-target'];
/** The canvas in whole dots, empty, and the inks of the look: a dot of it is DOT px of the page. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), W = Math.ceil(w / DOT), H = Math.ceil(h / DOT), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 5 || H < 5 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) { canvas.width = W; canvas.style.width = `${W * DOT}px`; }
  if (canvas.height !== H) { canvas.height = H; canvas.style.height = `${H * DOT}px`; }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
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
const row = (r, y) => Math.floor(Math.sqrt((r + 0.4) ** 2 - y * y));
const disc = (g, x, y, r) => { for (let v = -r; v <= r; v++) g.fillRect(x - row(r, v), y + v, 2 * row(r, v) + 1, 1); };
/** A ball: its rim, its body, a dark line at the foot and a light at the top. */
function ball(g, x, y, r, ink, rim, c) {
  g.fillStyle = rim; disc(g, x, y, r);
  g.fillStyle = ink; disc(g, x, y, r - 1);
  g.fillStyle = `color-mix(in srgb, ${ink} 62%, ${c['shade-target']})`; g.fillRect(x - 1, y + r - 1, 3, 1); g.fillRect(x + r - 1, y - 1, 1, 3);
  g.fillStyle = c.foam; g.fillRect(x - 1, y - 1, 1, 1);
  if (r > 3) g.fillRect(x - 1, y - 2, 2, 1);
}
/** The dots of the ring of a hit, 5 from the middle: each with its turn in eighths. */
const HOOP = Array.from({ length: 225 }, (_, n) => [n % 15 - 7, Math.floor(n / 15) - 7]).filter(([a, b]) => Math.abs(Math.hypot(a, b) - 5.2) < 0.55).map(([a, b]) => [a, b, (Math.atan2(b, a) / TAU * 8 + 8.5) % 8]);
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { rings, marks, side } = view, x0 = Math.floor((view.left + view.centre) / DOT), y0 = Math.floor((view.top + view.centre) / DOT), at = (t, r) => [Math.round(x0 + Math.sin(t * TAU) * r / DOT), Math.round(y0 - Math.cos(t * TAU) * r / DOT)], line = `color-mix(in srgb, ${c.ink} 62%, ${c.sand})`;
    stands(g, `${view.w} ${view.h} ${rings.length} ${c.sand}${c.ink}`, p => {
      p.fillStyle = line; for (const { radius: r } of rings) { const n = Math.round(TAU * r / DOT / 3); for (let i = 0; i < n; i++) p.fillRect(...at(i / n, r), 1, 1); }
      p.fillStyle = c.ink; p.fillRect(x0 - 1, y0, 3, 1); p.fillRect(x0, y0 - 1, 1, 3);
    });
    for (const { at: t, on } of marks) {
      const [x, y] = at(t, side * 0.465);
      // the cushion is open behind a mark
      g.fillStyle = c.sand; g.fillRect(x - 5, y - 5, 11, 11);
      const button = (by, ink) => { g.fillStyle = ink; g.fillRect(x - by, y - by + 1, 2 * by + 1, 2 * by - 1); g.fillRect(x - by + 1, y - by, 2 * by - 1, 2 * by + 1); };
      button(3, on ? c['rim-of'] : line); button(2, on ? c.coral : c.sand);
      if (on) { g.fillStyle = c.foam; g.fillRect(x - 1, y - 2, 3, 1); g.fillStyle = `color-mix(in srgb, ${c.coral} 62%, ${c['shade-target']})`; g.fillRect(x - 1, y + 2, 3, 1); }
    }
    rings.forEach(({ radius: r, dots }, i) => {
      const ink = c[BALLS[i % 5]];
      for (const { at: t, level } of dots) {
        const step = DOT / (TAU * r), [x, y] = at(t, r), many = Math.min(18, Math.floor(0.3 / step));
        // its way: two dots wide, then one, then every second one
        g.fillStyle = ink; for (let n = 1; n <= many; n++) { const f = n / many; if (f > 0.66 && n % 2) continue; const [a, b] = at(t - n * step, r); if (f < 0.4) g.fillRect(a - 1, b - 1, 2, 2); else g.fillRect(a, b, 1, 1); }
        if (level > 0.12) {
          g.fillStyle = c.ink; for (const [a, b, turn] of HOOP) if (level > 0.55 || Math.abs(turn % 1 - 0.5) < 0.3 && (level > 0.33 || Math.floor(turn) % 2)) g.fillRect(x + a, y + b, 1, 1);
        }
        ball(g, x, y, 3, ink, c['on-body'], c);
      }
    });
  },
};
return look;
})(), "bloom": (() => {
// rlx: lines, balls and a post, on whole dots.
const DOT = 3, BALLS = ['coral', 'blue', 'brick-6', 'body-blue', 'brick-3'], INKS = [...BALLS, 'ink', 'keel', 'foam', 'on-body', 'light-on', 'sky-top', 'shade-target'];
/** The canvas in whole dots, empty, and the inks of the look: a dot of it is DOT px of the page. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), W = Math.ceil(w / DOT), H = Math.ceil(h / DOT), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 5 || H < 5 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) { canvas.width = W; canvas.style.width = `${W * DOT}px`; }
  if (canvas.height !== H) { canvas.height = H; canvas.style.height = `${H * DOT}px`; }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
  return [g, c];
}
const row = (r, y) => Math.floor(Math.sqrt((r + 0.4) ** 2 - y * y));
const disc = (g, x, y, r) => { for (let v = -r; v <= r; v++) g.fillRect(x - row(r, v), y + v, 2 * row(r, v) + 1, 1); };
/** A ball: its rim, its body, a dark line at the foot and a light at the top. */
function ball(g, x, y, r, ink, rim, c) {
  g.fillStyle = rim; disc(g, x, y, r);
  g.fillStyle = ink; disc(g, x, y, r - 1);
  g.fillStyle = `color-mix(in srgb, ${ink} 62%, ${c['shade-target']})`; g.fillRect(x - 1, y + r - 1, 3, 1); g.fillRect(x + r - 1, y - 1, 1, 3);
  g.fillStyle = c.foam; g.fillRect(x - 1, y - 1, 1, 1);
  if (r > 3) g.fillRect(x - 1, y - 2, 2, 1);
}
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { lines, heights, stages, past, next, chosen } = view, d = v => Math.round(v / DOT), H = g.canvas.height, head = d(view.head), y = v => d(view.y(v));
    for (const s of stages) {
      const a = d(s.from), b = d(s.to);
      if (s.stage === chosen?.stage) { g.fillStyle = c['light-on']; g.fillRect(a, 0, b - a, H); g.fillStyle = c.ink; g.fillRect(a, H - 6, b - a, 2); g.fillRect(a, 0, b - a, 2); for (let v = 4; v < H - 8; v += 4) { g.fillRect(a, v, 1, 2); g.fillRect(b, v, 1, 2); } }
      g.fillStyle = `color-mix(in srgb, ${c.ink} 45%, ${c['sky-top']})`; for (let v = 3; v < H - 8; v += 4) g.fillRect(a, v, 1, 1);
      g.fillStyle = c.ink; g.fillRect(a - 1, H - 8, 3, 4);
    }
    /** The height of a line at each dot from a to b: the points are 3 px apart, and here each dot has its own. */
    const walk = (points, k, a, b, put) => { let i = 0; for (let x = Math.max(0, a); x <= b; x++) { while (i < points.length - 2 && points[i + 1][0] < x * DOT) i++; const [[x1, v1], [x2, v2]] = [points[i], points[i + 1]], f = Math.min(1, Math.max(0, (x * DOT - x1) / (x2 - x1 || 1))); put(x, y(v1[k] + (v2[k] - v1[k]) * f)); } };
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k, wide = own ? 4 : 2, ink = c[BALLS[k % 5]];
      let was = null;
      for (const [rim, by] of [[c['on-body'], 1], [ink, 0]]) { if (by && !own) continue; was = null; g.fillStyle = rim; walk(past, k, 0, head, (x, v) => { const top = Math.min(v, was ?? v), foot = Math.max(v, was ?? v); g.fillRect(x, top - (wide >> 1) - by, 1, foot - top + wide + 2 * by); was = v; }); }
      // the dots go up and down with the line too, so that no step of it is a gap
      let n = 0; was = null; g.fillStyle = `color-mix(in srgb, ${ink} 66%, ${c.ink})`; walk(next, k, head, d(view.w), (x, v) => { const from = was ?? v, to = v < from ? -1 : 1; for (let q = was === null || v === from ? v : from + to; ; q += to) { if (own ? n % 4 < 2 : n % 3 === 0) g.fillRect(x, q - +own, 1 + +own, 1 + +own); n++; if (q === v) break; } was = v; });
    }
    g.fillStyle = c['on-body']; g.fillRect(head - 1, 0, 3, H); g.fillStyle = c.foam; g.fillRect(head, 0, 1, H);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), own = chosen?.line === k; if (own) { g.fillStyle = c.ink; disc(g, head, v, 5); g.fillStyle = c['sky-top']; disc(g, head, v, 4); } ball(g, head, v, 3, c[BALLS[k % 5]], c['on-body'], c); }
  },
};
return look;
})(), "strip": (() => {
// rlx: pegs on a shelf, on whole dots.
const DOT = 3, BALLS = ['coral', 'blue', 'brick-6', 'body-blue', 'brick-3'], INKS = [...BALLS, 'ink', 'foam', 'on-body', 'sand', 'shade-target', 'sand-wall'];
/** The canvas in whole dots, empty, and the inks of the look: a dot of it is DOT px of the page. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), W = Math.ceil(w / DOT), H = Math.ceil(h / DOT), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 5 || H < 5 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) { canvas.width = W; canvas.style.width = `${W * DOT}px`; }
  if (canvas.height !== H) { canvas.height = H; canvas.style.height = `${H * DOT}px`; }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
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
    const other = others(part), d = v => Math.round(v / DOT);
    g.fillStyle = c.ink; g.fillRect(0, 8, g.canvas.width, 1);
    for (const { x, on } of clearOf(view, 13)) g.fillRect(d(x), on ? 3 : 7, 1, on ? 5 : 1);
    for (const { i, x } of view.notes) {
      const ink = c[BALLS[i % 5]], a = d(x);
      if (other[i]) { g.fillStyle = c['on-body']; g.fillRect(a - 3, 0, 7, 9); g.fillStyle = c.foam; g.fillRect(a - 2, 1, 5, 7); g.fillStyle = c.ink; g.fillRect(a - 2, 7, 5, 1); }
      else { g.fillStyle = c.sand; g.fillRect(a - 2, 0, 5, 8); g.fillStyle = c.ink; g.fillRect(a - 1, 0, 3, 8); g.fillStyle = ink; g.fillRect(a - 1, 1, 3, 6); }
    }
  },
};
return look;
})(), "sphere": (() => {
// rlx: the striped ball in dots of 3 px. All stands on one grid of dots, also a line and a ring.
const TAU = Math.PI * 2, U = 3, on = v => Math.round(v / U) * U;
/** A path that is not drawn but kept, so that dots can be put on it. */
const walk = () => { const at = []; return { at, moveTo(x, y) { at.push([x, y, 1]); }, lineTo(x, y) { at.push([x, y, 0]); } }; };
const look = {
  whole: true, // each dot has 3 px, also on a small ball
  frame(part, b) {
    const { g, R } = b, dark = b.ink('--line-of'), ink = b.ink('--ink');
    if (!dark || !ink) return true; // the colours come with the style sheet
    const body = b.rgb('--body-of'), band = b.rgb('--band'), mix = (a, c, k) => a.map((v, i) => v + (c[i] - v) * k), word = ([r, q, s]) => (255 << 24 | s << 16 | q << 8 | r) >>> 0, night = b.rgb('--ink-cloud'), sun = [255, 255, 255];
    const steps = c => [mix(c, sun, 0.45), c, mix(c, night, 0.22), mix(c, night, 0.46)].map(word), blue = steps(body), white = steps(band), edge = word(b.rgb('--line-of')), r = Math.round(R / U) * U;
    // the drop on the table
    g.globalAlpha = 1; g.fillStyle = b.ink('--shadow'); for (let y = -r; y < r; y += U) { const w = on(Math.sqrt(Math.max(0, r * r - (y + 1.5) ** 2))); g.fillRect(-w + 9, y + 12, 2 * w, U); }
    // the quiet arcs: small dots, far from each other
    const chain = (front, gap, s, alpha) => { g.globalAlpha = alpha * b.hush; let X = 0, Y = 0, left = 0; b.quiet({ moveTo(x, y) { X = x; Y = y; left = gap / 2; }, lineTo(x, y) { const d = Math.hypot(x - X, y - Y); if (d) for (; left < d; left += gap) g.fillRect(on(X + (x - X) * left / d) - s, on(Y + (y - Y) * left / d) - s, 2 * s, 2 * s); left -= d; X = x; Y = y; } }, front); g.globalAlpha = 1; };
    g.fillStyle = ink; chain(false, 15, U / 2, 0.2);
    let n = 0;
    b.skin((X, Y, Z, x, y, z) => {
      n++;
      const l = x * x + y * y; if (l > (1 - 1.15 * U / R) ** 2) return edge;
      // four steps of light, with a row of every second dot between them
      const light = 0.62 * z - 0.45 * x + 0.5 * y, i = Math.round((x * R) / U), j = Math.round((y * R) / U), k = light + ((i + j) & 1 ? 0.045 : -0.045), s = k > 0.93 ? 0 : k > 0.42 ? 1 : k > 0.04 ? 2 : 3, line = Math.abs(Math.abs(Y) - 0.47);
      return line < 0.03 ? edge : (Math.abs(Y) < 0.47 ? white : blue)[s];
    }, { cell: U, smooth: false });
    const square = (x, y, s) => g.fillRect(on(x) - s, on(y) - s, 2 * s, 2 * s);
    b.dust(g, { colour: () => dark, cell: U, alpha: (a, i) => b.near[i] || (b.z[i] > 0.25 && a > 0.3) ? 1 : 0 });
    g.globalAlpha = 1;
    g.fillStyle = dark; chain(true, 12, U / 2, 0.5);
    // the aim: a dot at each 9 px
    if (b.links.length) { const s = U; g.fillStyle = dark; for (const l of b.links) { const p = walk(); b.bow(p, l, true); let left = 0; for (let i = 1; i < p.at.length; i++) { const [x0, y0] = p.at[i - 1], [x, y, up] = p.at[i], d = Math.hypot(x - x0, y - y0); if (up || !d) continue; for (; left < d; left += 12) square(x0 + (x - x0) * left / d, y0 + (y - y0) * left / d, s); left -= d; } } }
    const far = b.small > 0.5; if (far) { g.globalAlpha = 1; for (let j = b.first; j < b.count; j++) { const i = b.order[j]; if (!b.named[i] || b.z[i] < 0.3 || i % 2) continue; g.fillStyle = b.hue(b.group[i]); square(b.x[i], b.y[i], U / 2); } }
    const own = i => !far && b.named[i] && i !== b.chosen, size = (i, r) => (b.dim > 0.5 && !b.near[i] ? 1 : r < 1.9 ? 1 : r < 3.6 ? 2 : 3) * U + U / 2, pip = more => (g, x, y, r, i) => { const s = size(i, r) - U / 2 + more, X = on(x), Y = on(y), state = b.state[i];
      // a state in dots: a frame, the four corners, a frame with its middle out
      if (state && !more && s > U) { const t = state === 3 ? U / 2 : s - U; if (state === 2) for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.rect(X + a * (s - U) - U, Y + c * (s - U) - U, 2 * U, 2 * U); else { g.rect(X - s, Y - s, 2 * s, 2 * s); g.rect(X + t, Y - t, -2 * t, 2 * t); } return; }
      if (s > 4) { g.rect(X - s, Y - s + U, 2 * s, 2 * s - 2 * U); g.rect(X - s + U, Y - s, 2 * s - 2 * U, 2 * s); } else g.rect(X - s, Y - s, 2 * s, 2 * s); };
    b.dots(g, { back: false, pick: own, shape: pip(U), paint(g) { g.globalAlpha = 1; g.fillStyle = dark; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: pip(0), paint(g, q) { g.fillStyle = b.hue(q); g.fill(); } });
    // the light on the ball: two spots, as each ball of this look has them
    g.fillStyle = 'white'; const hx = on(-R * 0.46), hy = on(-R * 0.52); g.fillRect(hx, hy, 5 * U, 2 * U); g.fillRect(hx - U, hy + 2 * U, 4 * U, 2 * U); g.fillRect(hx - U, hy + 5 * U, U, U);
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = on(b.x[b.chosen]), y = on(b.y[b.chosen]);
      g.fillStyle = dark; for (const ring of b.rings) { g.globalAlpha = ring.alpha > 0.15 ? 1 : 0; for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; square(x + Math.cos(t) * (ring.r + 6), y + Math.sin(t) * (ring.r + 6), U / 2); } }
      g.globalAlpha = 1; for (const [s, colour] of [[13.5, dark], [10.5, b.ink('--coral')]]) { g.fillStyle = colour; g.fillRect(x - s, y - s + U, 2 * s, 2 * s - 2 * U); g.fillRect(x - s + U, y - s, 2 * s - 2 * U, 2 * s); }
      g.fillStyle = 'white'; g.fillRect(x - 6, y - 6, 2 * U, U);
    }
  },
};
return look;
})(), "sphere-swap": (() => {
// rlx: the striped ball in dots of 3 px. All stands on one grid of dots, also a line and a ring.
const TAU = Math.PI * 2, U = 3, on = v => Math.round(v / U) * U;
/** A path that is not drawn but kept, so that dots can be put on it. */
const walk = () => { const at = []; return { at, moveTo(x, y) { at.push([x, y, 1]); }, lineTo(x, y) { at.push([x, y, 0]); } }; };
const look = {
  whole: true, // each dot has 3 px, also on a small ball
  frame(part, b) {
    const { g, R } = b, dark = b.ink('--line-of'), ink = b.ink('--ink');
    if (!dark || !ink) return true; // the colours come with the style sheet
    const body = b.rgb('--body-of'), band = b.rgb('--band'), mix = (a, c, k) => a.map((v, i) => v + (c[i] - v) * k), word = ([r, q, s]) => (255 << 24 | s << 16 | q << 8 | r) >>> 0, night = b.rgb('--ink-cloud'), sun = [255, 255, 255];
    const steps = c => [mix(c, sun, 0.45), c, mix(c, night, 0.22), mix(c, night, 0.46)].map(word), blue = steps(body), white = steps(band), edge = word(b.rgb('--line-of')), r = Math.round(R / U) * U;
    // the drop on the table
    g.globalAlpha = 1; g.fillStyle = b.ink('--shadow'); for (let y = -r; y < r; y += U) { const w = on(Math.sqrt(Math.max(0, r * r - (y + 1.5) ** 2))); g.fillRect(-w + 9, y + 12, 2 * w, U); }
    // the quiet arcs: small dots, far from each other
    const chain = (front, gap, s, alpha) => { g.globalAlpha = alpha * b.hush; let X = 0, Y = 0, left = 0; b.quiet({ moveTo(x, y) { X = x; Y = y; left = gap / 2; }, lineTo(x, y) { const d = Math.hypot(x - X, y - Y); if (d) for (; left < d; left += gap) g.fillRect(on(X + (x - X) * left / d) - s, on(Y + (y - Y) * left / d) - s, 2 * s, 2 * s); left -= d; X = x; Y = y; } }, front); g.globalAlpha = 1; };
    g.fillStyle = ink; chain(false, 15, U / 2, 0.2);
    let n = 0;
    b.skin((X, Y, Z, x, y, z) => {
      n++;
      const l = x * x + y * y; if (l > (1 - 1.15 * U / R) ** 2) return edge;
      // four steps of light, with a row of every second dot between them
      const light = 0.62 * z - 0.45 * x + 0.5 * y, i = Math.round((x * R) / U), j = Math.round((y * R) / U), k = light + ((i + j) & 1 ? 0.045 : -0.045), s = k > 0.93 ? 0 : k > 0.42 ? 1 : k > 0.04 ? 2 : 3, line = Math.abs(Math.abs(Y) - 0.47);
      return line < 0.03 ? edge : (Math.abs(Y) < 0.47 ? white : blue)[s];
    }, { cell: U, smooth: false });
    const square = (x, y, s) => g.fillRect(on(x) - s, on(y) - s, 2 * s, 2 * s);
    b.dust(g, { colour: () => dark, cell: U, alpha: (a, i) => b.near[i] || (b.z[i] > 0.25 && a > 0.3) ? 1 : 0 });
    g.globalAlpha = 1;
    g.fillStyle = dark; chain(true, 12, U / 2, 0.5);
    // the aim: a dot at each 9 px
    if (b.links.length) { const s = U; g.fillStyle = dark; for (const l of b.links) { const p = walk(); b.bow(p, l, true); let left = 0; for (let i = 1; i < p.at.length; i++) { const [x0, y0] = p.at[i - 1], [x, y, up] = p.at[i], d = Math.hypot(x - x0, y - y0); if (up || !d) continue; for (; left < d; left += 12) square(x0 + (x - x0) * left / d, y0 + (y - y0) * left / d, s); left -= d; } } }
    const far = b.small > 0.5; if (far) { g.globalAlpha = 1; for (let j = b.first; j < b.count; j++) { const i = b.order[j]; if (!b.named[i] || b.z[i] < 0.3 || i % 2) continue; g.fillStyle = b.hue(b.group[i]); square(b.x[i], b.y[i], U / 2); } }
    const own = i => !far && b.named[i] && i !== b.chosen, size = (i, r) => (b.dim > 0.5 && !b.near[i] ? 1 : r < 1.9 ? 1 : r < 3.6 ? 2 : 3) * U + U / 2, pip = more => (g, x, y, r, i) => { const s = size(i, r) - U / 2 + more, X = on(x), Y = on(y), state = b.state[i];
      // a state in dots: a frame, the four corners, a frame with its middle out
      if (state && !more && s > U) { const t = state === 3 ? U / 2 : s - U; if (state === 2) for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.rect(X + a * (s - U) - U, Y + c * (s - U) - U, 2 * U, 2 * U); else { g.rect(X - s, Y - s, 2 * s, 2 * s); g.rect(X + t, Y - t, -2 * t, 2 * t); } return; }
      if (s > 4) { g.rect(X - s, Y - s + U, 2 * s, 2 * s - 2 * U); g.rect(X - s + U, Y - s, 2 * s - 2 * U, 2 * s); } else g.rect(X - s, Y - s, 2 * s, 2 * s); };
    b.dots(g, { back: false, pick: own, shape: pip(U), paint(g) { g.globalAlpha = 1; g.fillStyle = dark; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: pip(0), paint(g, q) { g.fillStyle = b.hue(q); g.fill(); } });
    // the light on the ball: two spots, as each ball of this look has them
    g.fillStyle = 'white'; const hx = on(-R * 0.46), hy = on(-R * 0.52); g.fillRect(hx, hy, 5 * U, 2 * U); g.fillRect(hx - U, hy + 2 * U, 4 * U, 2 * U); g.fillRect(hx - U, hy + 5 * U, U, U);
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = on(b.x[b.chosen]), y = on(b.y[b.chosen]);
      g.fillStyle = dark; for (const ring of b.rings) { g.globalAlpha = ring.alpha > 0.15 ? 1 : 0; for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; square(x + Math.cos(t) * (ring.r + 6), y + Math.sin(t) * (ring.r + 6), U / 2); } }
      g.globalAlpha = 1; for (const [s, colour] of [[13.5, dark], [10.5, b.ink('--coral')]]) { g.fillStyle = colour; g.fillRect(x - s, y - s + U, 2 * s, 2 * s - 2 * U); g.fillRect(x - s + U, y - s, 2 * s - 2 * U, 2 * s); }
      g.fillStyle = 'white'; g.fillRect(x - 6, y - 6, 2 * U, U);
    }
  },
};
return look;
})() };
