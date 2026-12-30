(globalThis.switchboardLooks ??= {})["rstr"] = { "handpan": (() => {
// rstr: a hit takes the three strips of a window out of line, the more the harder it is, and away from the hand. They come back before the next beat.
const look = {
  hit(field, note, still) {
    if (still || note.by === 'app') return; // the ring says it (handpan.css)
    const far = (10 + 16 * note.strength) * (note.at.x > 0 ? -1 : 1);
    field.querySelectorAll('.sheet > svg').forEach((s, i) => s.animate([{ transform: `translateX(${far * [1, -0.7, 0.5][i]}%)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2, .7, .3, 1)' }));
  },
};
return look;
})(), "touch-pad": (() => {
// rstr: nothing moves by itself. The window under the finger is CSS on --x and --y, and the posters are of ../front.js.
const look = {};
return look;
})(), "harmony-pad": (() => {
// rstr: nothing moves by itself. The plate and the line of a lane are CSS on data-hit, and the figure is of ../front.js.
const look = {};
return look;
})(), "radar": (() => {
// rstr: a target in three strips. Nothing fades: what gets weaker gets thinner. A hit is a ring of the machine round its disc, until the note is over.
const TAU = Math.PI * 2;
/** The canvas in the size of the view, empty; the colours of the machine; and the poster of the part: for each of its three strips [paper, ink, second, third]. The seed of the page deals them (../front.js). Nothing while the tile is out of the page. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(['main', 'on-main', 'plate', 'inner', 'edge', 'hair'].map(n => [n, style.getPropertyValue(`--${n}`).trim()])), dealt = part.querySelector('[data-print]'), strips = [...dealt.children].map(s => [s.getAttribute('color'), ...[...s.children].map(p => p.getAttribute('fill'))]);
  if (W < 9 || H < 9 || !c.main) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c, strips, dealt.dataset.drawn];
}
/** Chance for the patterns, from the seed that is nearest: on the part, or that of the poster. */
function deal(part, list) {
  let a = parseInt(String(part.dataset.seed ?? '').replace('-', ''), 16) || +part.querySelector('[data-print]').dataset.drawn.split('|')[0];
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(next() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
/** Draws three times, each time only inside one of the three strips of a box. A line of the machine stays free between two. */
function cut(g, x, y, w, h, paint) {
  for (let i = 0; i < 3; i++) { g.save(); g.beginPath(); g.rect(x, y + (h + 2) * i / 3, w, (h + 2) / 3 - 2); g.clip(); paint(i); g.restore(); }
}
const kept = new WeakMap();
/** What stands still is drawn one time for each size and each poster. */
function stands(g, key, paint) {
  let one = kept.get(g);
  key += ` ${g.canvas.width} ${g.canvas.height}`; // a page that is made larger has more dots in the same size
  if (one?.key !== key) { one = { key, on: Object.assign(document.createElement('canvas'), { width: g.canvas.width, height: g.canvas.height }) }; const p = one.on.getContext('2d'); p.setTransform(g.getTransform()); paint(p); kept.set(g, one); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(one.on, 0, 0); g.restore();
}
const look = {
  frame(part, view) {
    const [g, c, strips, dealt] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, disc = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
    // a wide ring, a double one, a ruled one, one with cuts, a line: how wide, and what of it is printed
    const own = deal(part, [[.52, []], [.46, [], .4], [.5, [3, 4]], [.4, [22, 8]], [.16, []]]), gap = R / Math.max(1, rings.length), all = R + Math.min(8, R * .06);
    stands(g, `${w} ${h} ${rings.length} ${c.main} ${dealt} ${part.dataset.seed}`, p => cut(p, x0 - all, y0 - all, 2 * all, 2 * all, i => {
      const [paper, ink, second] = strips[i];
      p.fillStyle = paper; p.beginPath(); p.arc(x0, y0, all, 0, TAU); p.fill();
      rings.forEach(({ radius: r }, n) => {
        const [part, holes, open] = own[n % 5], wide = Math.max(1.5, part * gap), whole = holes.length && TAU * r / Math.max(1, Math.round(TAU * r / (holes[0] + holes[1]))); // a whole number of pieces goes round
        const ring = (colour, by) => { p.strokeStyle = colour; p.lineWidth = by; p.beginPath(); p.arc(x0, y0, r - (n === rings.length - 1 ? wide / 4 : 0), 0, TAU); p.stroke(); };
        p.setLineDash(holes.length ? [holes[0], Math.max(.5, whole - holes[0])] : []); ring(n % 2 ? second : ink, wide); p.setLineDash([]);
        if (open) ring(paper, wide * open);
      });
    }));
    for (const { radius: r, dots } of rings) for (const { at, level } of dots) {
      const long = Math.min(.3, 66 / (TAU * r)), x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r, from = A(at - long), to = A(at);
      // a wedge: its two sides meet where it ends. A line of the machine goes round all that moves, so it stands clear on each paper
      for (const [ink, more] of [[c.plate, 2.5], [c.main, 0]]) {
        g.fillStyle = ink; g.beginPath();
        for (const side of [1, -1]) for (let k = 0; k <= 16; k++) { const q = side > 0 ? k : 16 - k, a = from + (to - from) * q / 16, by = Math.max(0, r + side * (6 + more) * q / 16); g[k || side < 0 ? 'lineTo' : 'moveTo'](x0 + Math.cos(a) * by, y0 + Math.sin(a) * by); }
        g.fill(); g.beginPath(); disc(x, y, 9 + more); g.fill();
      }
      g.fillStyle = c['on-main']; g.beginPath(); disc(x, y, 3); g.fill();
      if (level > 0) for (const [ink, wide] of [[c.plate, 2 + 4 * level], [c.main, .6 + 2.8 * level]]) { g.strokeStyle = ink; g.lineWidth = wide; g.beginPath(); disc(x, y, 14.5); g.stroke(); }
    }
  },
};
return look;
})(), "bloom": (() => {
// rstr: printed up to now, an outline after it.
/** The canvas in the size of the view, empty; the colours of the machine; and the poster of the part: for each of its three strips [paper, ink, second, third]. The seed of the page deals them (../front.js). Nothing while the tile is out of the page. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(['main', 'on-main', 'plate', 'inner', 'edge', 'hair'].map(n => [n, style.getPropertyValue(`--${n}`).trim()])), dealt = part.querySelector('[data-print]'), strips = [...dealt.children].map(s => [s.getAttribute('color'), ...[...s.children].map(p => p.getAttribute('fill'))]);
  if (W < 9 || H < 9 || !c.main) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c, strips, dealt.dataset.drawn];
}
/** Chance for the patterns, from the seed that is nearest: on the part, or that of the poster. */
function deal(part, list) {
  let a = parseInt(String(part.dataset.seed ?? '').replace('-', ''), 16) || +part.querySelector('[data-print]').dataset.drawn.split('|')[0];
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(next() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
/** Draws three times, each time only inside one of the three strips of a box. A line of the machine stays free between two. */
function cut(g, x, y, w, h, paint) {
  for (let i = 0; i < 3; i++) { g.save(); g.beginPath(); g.rect(x, y + (h + 2) * i / 3, w, (h + 2) / 3 - 2); g.clip(); paint(i); g.restore(); }
}
/** A line of the bloom: voice k through the points. */
const way = (g, points, k, y) => { g.beginPath(); for (const [i, [x, values]] of points.entries()) g[i ? 'lineTo' : 'moveTo'](x, y(values[k])); };
const look = {
  frame(part, view) {
    const [g, c, strips] = pen(part, view);
    if (!g) return;
    const { w, h, head, y, lines, heights, stages, past, next, chosen } = view, thick = Math.max(4, Math.min(11, h / 5 / Math.max(1, lines))), patterns = deal(part, [[], [14, 5], [3, 3], [26, 4], [8, 3, 2, 3]]);
    const stroke = (points, k, colour, wide, on = g) => { way(on, points, k, y); on.strokeStyle = colour; on.lineWidth = wide; on.stroke(); };
    cut(g, 0, 0, head, h, i => {
      const [paper, ink] = strips[i], open = chosen && chosen.line >= 0;
      g.fillStyle = paper; g.fillRect(0, 0, head, h);
      // one ink in a strip: a voice is known by its pattern, and that goes on through the cuts. With one picked the others get thin
      for (let k = 0; k < lines; k++) { const own = chosen?.line === k; if (own) { stroke(past, k, ink, thick + 13); stroke(past, k, paper, thick + 8); } g.setLineDash(own ? [] : patterns[k % 5]); stroke(past, k, ink, own ? thick + 2 : open ? thick * .5 : thick + 1); g.setLineDash([]); }
    });
    for (let k = 0; k < lines; k++) { const own = chosen?.line === k; if (own) stroke(next, k, c.main, thick + 5); else { stroke(next, k, c.main, thick + 3); stroke(next, k, c.inner, thick); } }
    for (const s of stages) {
      const picked = s.stage === chosen?.stage;
      // the perforation, on ink and on the blank sheet. Not where the frame of the picked stage stands
      if (!picked && s.stage !== chosen?.stage + 1) for (const [colour, wide] of [[c.plate, 4], [c.main, 1.5]]) { g.strokeStyle = colour; g.lineWidth = wide; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(s.from, 0); g.lineTo(s.from, h); g.stroke(); g.setLineDash([]); }
    }
    for (const s of stages) if (s.stage === chosen?.stage) for (const [colour, wide] of [[c.plate, 9], [c.main, 5]]) { g.strokeStyle = colour; g.lineWidth = wide; g.strokeRect(s.from, 4, s.to - s.from, h - 8); }
    g.fillStyle = c.plate; g.fillRect(head - 5, 0, 10, h); g.fillStyle = c.main; g.fillRect(head - 3, 0, 6, h);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), [a, b] = chosen?.line === k ? [13, 10] : [9, 6]; g.fillStyle = c.plate; g.fillRect(head - a - 2, v - b - 2, 2 * a + 4, 2 * b + 4); g.fillStyle = c.main; g.fillRect(head - a, v - b, 2 * a, 2 * b); }
  },
};
return look;
})(), "strip": (() => {
// rstr: slips on a rule. Each voice has a sign of its own, one shape in the three inks of its slip.
/** The canvas in the size of the view, empty; the colours of the machine; and the poster of the part: for each of its three strips [paper, ink, second, third]. The seed of the page deals them (../front.js). Nothing while the tile is out of the page. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(['main', 'on-main', 'plate', 'inner', 'edge', 'hair'].map(n => [n, style.getPropertyValue(`--${n}`).trim()])), dealt = part.querySelector('[data-print]'), strips = [...dealt.children].map(s => [s.getAttribute('color'), ...[...s.children].map(p => p.getAttribute('fill'))]);
  if (W < 9 || H < 9 || !c.main) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c, strips, dealt.dataset.drawn];
}
/** Chance for the patterns, from the seed that is nearest: on the part, or that of the poster. */
function deal(part, list) {
  let a = parseInt(String(part.dataset.seed ?? '').replace('-', ''), 16) || +part.querySelector('[data-print]').dataset.drawn.split('|')[0];
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(next() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
/** Draws three times, each time only inside one of the three strips of a box. A line of the machine stays free between two. */
function cut(g, x, y, w, h, paint) {
  for (let i = 0; i < 3; i++) { g.save(); g.beginPath(); g.rect(x, y + (h + 2) * i / 3, w, (h + 2) / 3 - 2); g.clip(); paint(i); g.restore(); }
}
/** A disc, a square, a triangle, a diamond, in 14 px round a middle. */
const SIGNS = [(g, x, y) => g.arc(x, y, 8, 0, Math.PI * 2), (g, x, y) => g.rect(x - 7, y - 7, 14, 14), (g, x, y) => { g.moveTo(x, y - 9); g.lineTo(x + 9, y + 8); g.lineTo(x - 9, y + 8); g.closePath(); }, (g, x, y) => { g.moveTo(x, y - 10); g.lineTo(x + 9, y); g.lineTo(x, y + 10); g.lineTo(x - 9, y); g.closePath(); }];
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
const look = {
  frame(part, view) {
    const [g, c, strips] = pen(part, view);
    if (!g) return;
    const other = others(part), order = deal(part, [0, 1, 2, 3]), box = (x, y, w, h, colour) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
    // the short steps that touch a slip go: they would be read as a part of it
    for (const { x, on } of view.ticks.filter(t => t.on || view.notes.every(n => Math.abs(n.x - t.x) > 15))) if (on) box(x - 2, 0, 4, 28, c.main); else box(x - .75, 19, 1.5, 9, c.edge);
    for (const { i, x } of view.notes) {
      box(x - 14, 0, 28, 28, c.plate); box(x - 12, 0, 24, 28, c.main);
      if (other[i]) continue;
      // three strips of paper, and the sign goes through all of them
      for (let n = 0; n < 3; n++) { const [paper, ink] = strips[(n + i) % 3]; g.save(); g.beginPath(); g.rect(x - 11, 1 + n * 9, 22, 8); g.clip(); box(x - 11, 1, 22, 26, paper); g.fillStyle = ink; g.beginPath(); SIGNS[order[i % 4]](g, x, 14); g.fill(); g.restore(); }
    }
  },
};
return look;
})(), "sphere": (() => {
// rstr: a ball in three strips. The strips stand, and the figure of the ball goes round under them: two leaves from pole to pole and the lines between them.
// A ball with arcs has no lines of its own: its arcs are the lines then, in the ink of the strip that they are over, and outside the ball in that of the machine.
const TAU = Math.PI * 2, STEPS = 18, LINES = 12, LEAF = 4; // the pieces of a line, the lines, the slices of a leaf
/** A line from pole to pole, x y z x y z …, at an angle round the ball. */
const pole = turn => Array.from({ length: STEPS + 1 }, (_, i) => { const a = i / STEPS * Math.PI, r = Math.sin(a); return [Math.cos(turn) * r, Math.cos(a), Math.sin(turn) * r]; }).flat();
const WAYS = Array.from({ length: LINES }, (_, i) => pole(i / LINES * TAU)), LEAVES = [0, LINES / 2].map(at => Array.from({ length: LEAF + 1 }, (_, v) => pole((at + 2 * v / LEAF) / LINES * TAU)));
const look = {
  frame(part, b) {
    const { g, R } = b, main = b.ink('--main'), plate = b.ink('--plate'), dealt = part.querySelector('[data-print]');
    if (!main || !dealt.children.length) return true; // the colours come with the style sheet
    const strips = [...dealt.children].map(s => [s.getAttribute('color'), ...[...s.children].map(p => p.getAttribute('fill'))]), high = 2 * R / 3, stripOf = y => Math.max(0, Math.min(2, Math.floor((y + R) / high)));
    const ball = () => { g.beginPath(); g.arc(0, 0, R, 0, TAU); };
    // two leaves of the second ink, a sixth of the ball each: the pieces of them that are in front, in one path. And the lines
    const leaves = new Path2D(), lines = new Path2D();
    for (const leaf of LEAVES) {
      const at = leaf.map(l => { const out = []; for (let j = 0; j < l.length; j += 3) { const [x, y, z] = b.turn(l[j], l[j + 1], l[j + 2]), k = z < 0 ? 1 / Math.hypot(x, y) : 1; out.push([x * k * R, -y * k * R, z]); } return out; });
      for (let v = 0; v < LEAF; v++) for (let j = 0; j < STEPS; j++) { const p = [at[v][j], at[v][j + 1], at[v + 1][j + 1], at[v + 1][j]]; if (p.every(q => q[2] < 0)) continue; p.forEach(([x, y], i) => leaves[i ? 'lineTo' : 'moveTo'](x, y)); leaves.closePath(); }
    }
    // arcs or lines: both are thin, and one would not know which is a link. A small ball has neither
    const arcs = part.hasAttribute('data-arcs'), far = b.small > .5;
    if (!arcs && !far) for (const line of WAYS) b.line(lines, line, true);
    if (arcs && b.hush > 0) { // the ball lies over all of them that is not beyond its edge; the path of the front ones stays, and each strip strokes it again
      g.strokeStyle = b.ink('--ink'); g.lineWidth = 1.2;
      g.globalAlpha = .12 * b.hush; g.beginPath(); b.quiet(g, false); g.stroke();
      g.globalAlpha = .42 * b.hush; g.beginPath(); b.quiet(g, true); g.stroke(); g.globalAlpha = 1;
    }
    // the ink of a strip is that of the place: the same paths three times, each time inside one strip
    const disc = new Path2D(); disc.arc(0, 0, R, 0, TAU); g.save(); g.clip(disc); g.lineWidth = 1;
    strips.forEach(([paper, ink, second], n) => { const band = new Path2D(); band.rect(-R - 2, -R + high * n - 1, 2 * R + 4, high + 2); g.save(); g.clip(band); g.fillStyle = paper; g.fill(band); g.fillStyle = second; g.fill(leaves); g.strokeStyle = ink; if (arcs) { if (b.hush > 0) { g.lineWidth = 1.3; g.globalAlpha = .7 * b.hush; g.stroke(); } } else { g.globalAlpha = .55; g.stroke(lines); } g.restore(); });
    g.restore();
    // a state of a point is its form: whole, a ring, a dashed ring, a hole. Under it lies the whole sign, in the paper of the strip
    const sign = (by, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * by + more), form = (g, x, y, r, i) => b.form(g, i, x, y, r * (b.bright(i) ? 1.7 : 1) + 2, b.kindOf(i)), faint = a => b.dim > .4 && a < .34 ? .3 : 1, inks = strips.map(s => b.word(s[1]));
    b.write(g, 'points', put => { for (let j = b.first; j < b.count; j++) { const i = b.order[j], a = b.alpha[i]; if (!b.named[i] && a >= .1) put(b.x[i], b.y[i], b.r[i] * 1.5, inks[stripOf(b.y[i])], faint(a)); } });
    // the two cuts, and the line round the ball
    g.beginPath(); g.globalAlpha = 1; g.fillStyle = plate; for (const y of [-high / 2, high / 2]) { const x = Math.sqrt(R * R - y * y) + 1; g.fillRect(-x, y - 1, 2 * x, 2); }
    g.strokeStyle = b.ink('--edge'); g.lineWidth = 1.5; ball(); g.stroke();
    // a point with a name: its sign is whole, in the ink of the strip that its middle is in, with a line of that paper round it
    for (let n = 0; n < 3; n++) {
      const pick = i => b.named[i] && i !== b.chosen && stripOf(b.y[i]) === n;
      b.dots(g, { back: false, pick, shape: sign(1.7, 4.4), paint(g, q, a) { if (faint(a) < 1) return; g.globalAlpha = 1; g.fillStyle = strips[n][0]; g.fill(); } });
      b.dots(g, { back: false, pick, shape: form, paint(g, q, a) { g.globalAlpha = faint(a); g.fillStyle = strips[n][1]; g.fill(); } });
    }
    g.globalAlpha = 1;
    if (b.links.length) for (const [colour, wide] of [[plate, 3.6], [main, 1.3]]) { if (colour === plate && b.slow > 1) continue; g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.stroke(); }
    if (b.chosen >= 0 && b.z[b.chosen] > -.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const [colour, r] of [[plate, 19], [main, 16]]) { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      for (const ring of b.rings) for (const [colour, wide] of [[plate, 4], [main, 1.8]]) { g.globalAlpha = Math.min(1, ring.alpha * 1.4); g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); g.arc(x, y, ring.r + 11, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = b.ink('--on-main'); g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 7.5); g.fill();
    }
  },
};
return look;
})(), "sphere-swap": (() => {
// rstr: a ball in three strips. The strips stand, and the figure of the ball goes round under them: two leaves from pole to pole and the lines between them.
// A ball with arcs has no lines of its own: its arcs are the lines then, in the ink of the strip that they are over, and outside the ball in that of the machine.
const TAU = Math.PI * 2, STEPS = 18, LINES = 12, LEAF = 4; // the pieces of a line, the lines, the slices of a leaf
/** A line from pole to pole, x y z x y z …, at an angle round the ball. */
const pole = turn => Array.from({ length: STEPS + 1 }, (_, i) => { const a = i / STEPS * Math.PI, r = Math.sin(a); return [Math.cos(turn) * r, Math.cos(a), Math.sin(turn) * r]; }).flat();
const WAYS = Array.from({ length: LINES }, (_, i) => pole(i / LINES * TAU)), LEAVES = [0, LINES / 2].map(at => Array.from({ length: LEAF + 1 }, (_, v) => pole((at + 2 * v / LEAF) / LINES * TAU)));
const look = {
  frame(part, b) {
    const { g, R } = b, main = b.ink('--main'), plate = b.ink('--plate'), dealt = part.querySelector('[data-print]');
    if (!main || !dealt.children.length) return true; // the colours come with the style sheet
    const strips = [...dealt.children].map(s => [s.getAttribute('color'), ...[...s.children].map(p => p.getAttribute('fill'))]), high = 2 * R / 3, stripOf = y => Math.max(0, Math.min(2, Math.floor((y + R) / high)));
    const ball = () => { g.beginPath(); g.arc(0, 0, R, 0, TAU); };
    // two leaves of the second ink, a sixth of the ball each: the pieces of them that are in front, in one path. And the lines
    const leaves = new Path2D(), lines = new Path2D();
    for (const leaf of LEAVES) {
      const at = leaf.map(l => { const out = []; for (let j = 0; j < l.length; j += 3) { const [x, y, z] = b.turn(l[j], l[j + 1], l[j + 2]), k = z < 0 ? 1 / Math.hypot(x, y) : 1; out.push([x * k * R, -y * k * R, z]); } return out; });
      for (let v = 0; v < LEAF; v++) for (let j = 0; j < STEPS; j++) { const p = [at[v][j], at[v][j + 1], at[v + 1][j + 1], at[v + 1][j]]; if (p.every(q => q[2] < 0)) continue; p.forEach(([x, y], i) => leaves[i ? 'lineTo' : 'moveTo'](x, y)); leaves.closePath(); }
    }
    // arcs or lines: both are thin, and one would not know which is a link. A small ball has neither
    const arcs = part.hasAttribute('data-arcs'), far = b.small > .5;
    if (!arcs && !far) for (const line of WAYS) b.line(lines, line, true);
    if (arcs && b.hush > 0) { // the ball lies over all of them that is not beyond its edge; the path of the front ones stays, and each strip strokes it again
      g.strokeStyle = b.ink('--ink'); g.lineWidth = 1.2;
      g.globalAlpha = .12 * b.hush; g.beginPath(); b.quiet(g, false); g.stroke();
      g.globalAlpha = .42 * b.hush; g.beginPath(); b.quiet(g, true); g.stroke(); g.globalAlpha = 1;
    }
    // the ink of a strip is that of the place: the same paths three times, each time inside one strip
    const disc = new Path2D(); disc.arc(0, 0, R, 0, TAU); g.save(); g.clip(disc); g.lineWidth = 1;
    strips.forEach(([paper, ink, second], n) => { const band = new Path2D(); band.rect(-R - 2, -R + high * n - 1, 2 * R + 4, high + 2); g.save(); g.clip(band); g.fillStyle = paper; g.fill(band); g.fillStyle = second; g.fill(leaves); g.strokeStyle = ink; if (arcs) { if (b.hush > 0) { g.lineWidth = 1.3; g.globalAlpha = .7 * b.hush; g.stroke(); } } else { g.globalAlpha = .55; g.stroke(lines); } g.restore(); });
    g.restore();
    // a state of a point is its form: whole, a ring, a dashed ring, a hole. Under it lies the whole sign, in the paper of the strip
    const sign = (by, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * by + more), form = (g, x, y, r, i) => b.form(g, i, x, y, r * (b.bright(i) ? 1.7 : 1) + 2, b.kindOf(i)), faint = a => b.dim > .4 && a < .34 ? .3 : 1, inks = strips.map(s => b.word(s[1]));
    b.write(g, 'points', put => { for (let j = b.first; j < b.count; j++) { const i = b.order[j], a = b.alpha[i]; if (!b.named[i] && a >= .1) put(b.x[i], b.y[i], b.r[i] * 1.5, inks[stripOf(b.y[i])], faint(a)); } });
    // the two cuts, and the line round the ball
    g.beginPath(); g.globalAlpha = 1; g.fillStyle = plate; for (const y of [-high / 2, high / 2]) { const x = Math.sqrt(R * R - y * y) + 1; g.fillRect(-x, y - 1, 2 * x, 2); }
    g.strokeStyle = b.ink('--edge'); g.lineWidth = 1.5; ball(); g.stroke();
    // a point with a name: its sign is whole, in the ink of the strip that its middle is in, with a line of that paper round it
    for (let n = 0; n < 3; n++) {
      const pick = i => b.named[i] && i !== b.chosen && stripOf(b.y[i]) === n;
      b.dots(g, { back: false, pick, shape: sign(1.7, 4.4), paint(g, q, a) { if (faint(a) < 1) return; g.globalAlpha = 1; g.fillStyle = strips[n][0]; g.fill(); } });
      b.dots(g, { back: false, pick, shape: form, paint(g, q, a) { g.globalAlpha = faint(a); g.fillStyle = strips[n][1]; g.fill(); } });
    }
    g.globalAlpha = 1;
    if (b.links.length) for (const [colour, wide] of [[plate, 3.6], [main, 1.3]]) { if (colour === plate && b.slow > 1) continue; g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.stroke(); }
    if (b.chosen >= 0 && b.z[b.chosen] > -.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      for (const [colour, r] of [[plate, 19], [main, 16]]) { g.fillStyle = colour; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      for (const ring of b.rings) for (const [colour, wide] of [[plate, 4], [main, 1.8]]) { g.globalAlpha = Math.min(1, ring.alpha * 1.4); g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); g.arc(x, y, ring.r + 11, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = b.ink('--on-main'); g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 7.5); g.fill();
    }
  },
};
return look;
})() };
