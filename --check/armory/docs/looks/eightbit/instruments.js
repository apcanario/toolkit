(globalThis.switchboardLooks ??= {})["eightbit"] = { "handpan": (() => {
// eightbit: the windows are discs of whole dots for the size that the part gives them. The blind is up for some pictures, and comes down a slat at a time. Twelve pictures a second.
const DOT = 2, FRAME = 1000 / 12, sized = new WeakMap();
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
/** A disc of whole dots as a polygon in px: down the right side and up the left one. cut: dots less on each side. */
function round(n, cut = 0) {
  const r = n / 2 - cut, right = [], left = [];
  for (let y = 0; y < n; y++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - (y + 0.5 - n / 2) ** 2)) + 0.5); if (!w) continue; for (const e of [y, y + 1]) { right.push([(n / 2 + w) * DOT, e * DOT]); left.unshift([(n / 2 - w) * DOT, e * DOT]); } }
  return `polygon(${[...right, ...left].map(([x, y]) => `${x}px ${y}px`).join(', ')})`;
}
const put = (el, box, place) => { const n = Math.floor(box / DOT / 2) * 2, gap = Math.round((box - n * DOT) / 2 / DOT) * DOT; el.style.setProperty('--n', `${n * DOT}px`); el.style.setProperty('--left', `${gap + place[0]}px`); el.style.setProperty('--up', `${gap + place[1]}px`); el.style.setProperty('--round', round(n)); el.style.setProperty('--round-hole', round(n, 2)); el.style.setProperty('--round-in', round(n - 4)); };
const look = {
  frame(part, fields) {
    const pan = part.querySelector('.wall-of'), wide = pan.clientWidth;
    if (!wide || sized.get(pan) === wide) return;
    sized.set(pan, wide);
    put(pan, wide, [0, 0]);
    // the dots of a window stand on the dots of the tile
    const home = part.getBoundingClientRect(), even = v => Math.round(v / DOT) * DOT - v;
    for (const { el } of fields) { const r = el.getBoundingClientRect(); put(el, r.width, [even(r.x - home.x), even(r.y - home.y)]); }
  },
  hit(field, note, still) {
    if (note.by === 'app') return;
    // it does not go up all the way: the light is a band under it. The large window keeps a third, a small one a slat
    const roll = field.querySelector('.roll'), up = Math.round(roll.offsetHeight / 8 * (roll.offsetHeight > 80 ? 0.66 : 0.86)) * 8, open = 2 + Math.round(note.strength), down = 3, all = open + down, step = (f, y) => ({ offset: Math.min(1, f / all), easing: 'step-end', ...(still ? { clipPath: 'inset(0 0 66% 0)' } : { transform: `translateY(${-y}px)` }) });
    run(roll, [step(0, up), ...Array.from({ length: down }, (_, i) => step(open + i, Math.round(up / 8 * (1 - (i + 1) / (down + 1))) * 8)), step(all, 0)], { duration: all * FRAME });
  },
};
return look;
})(), "touch-pad": (() => {
// eightbit: nothing moves by itself. A window is lit or it is not, and the corners stand on whole dots, in the frame of the finger.
const look = {};
return look;
})(), "harmony-pad": (() => {
// eightbit: a lane is where the library has it, and that is not on a whole dot. What is drawn in it begins and ends on the nearest dots of the tile. Nothing moves by itself.
const DOT = 2, put = (el, name, value) => { if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value); };
const look = {
  frame(part) {
    const home = part.getBoundingClientRect().top, even = v => Math.round((v - home) / DOT) * DOT + home;
    const lanes = [...part.querySelectorAll('[data-el="lane"]')].map(lane => [lane, lane.getBoundingClientRect()]); // all are read before the first is written
    for (const [lane, r] of lanes) { const top = even(r.top); if (r.height) { put(lane, '--up', `${+(top - r.top).toFixed(3)}px`); put(lane, '--high', `${even(r.bottom) - top}px`); } }
  },
};
return look;
})(), "radar": (() => {
// eightbit: cabins, rings and windows on whole dots. Lit or not lit, and nothing between. A cabin that sounds is open, with a line round it for the half of its note.
const DOT = 2, TAU = Math.PI * 2, INKS = ['ink', 'bone', 'lamp', 'lilac'];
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
/** A picture of letters: k ink, o bone, y lamp. */
function put(g, c, rows, x, y) { rows.forEach((row, v) => [...row].forEach((dot, u) => { const ink = { k: c.ink, o: c.bone, y: c.lamp }[dot]; if (ink) { g.fillStyle = ink; g.fillRect(x + u, y + v, 1, 1); } })); }
const CABIN = ['..kkkkk..', '.koooook.', 'koooooook', 'koooooook', 'kkkkkkkkk', 'koooooook', 'koooooook', '.koooook.', '..kkkkk..'], LIT = CABIN.map(r => r.replaceAll('o', 'y'));
const PANE = ['kkkkkkkkk', 'koooooook', 'kokkkkkok', 'kokkkkkok', 'kokkkkkok', 'kokkkkkok', 'kokkkkkok', 'koooooook', 'kkkkkkkkk'], SHINE = ['kkkkkkkkk', 'koooooook', 'koyyyyyok', 'koyykyyok', 'koykkkyok', 'koyykyyok', 'koyyyyyok', 'koooooook', 'kkkkkkkkk'];
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { rings, marks, side } = view, x0 = Math.floor((view.left + view.centre) / DOT), y0 = Math.floor((view.top + view.centre) / DOT), at = (t, r) => [Math.round(x0 + Math.sin(t * TAU) * r / DOT), Math.round(y0 - Math.cos(t * TAU) * r / DOT)];
    stands(g, `${view.w} ${view.h} ${rings.length} ${c.ink}`, p => {
      p.fillStyle = c.ink; for (const { radius: r } of rings) { const n = Math.ceil(TAU * r / DOT * 1.3), cut = Math.max(1, Math.round(n / 9)); for (let i = 0; i < n; i++) if (i * cut / n % 1 < 0.62) p.fillRect(...at(i / n, r), 1, 1); }
      p.fillRect(x0 - 3, y0 - 3, 7, 7); p.fillStyle = c.bone; p.fillRect(x0 - 1, y0 - 1, 3, 3);
    });
    for (const { at: t, on } of marks) { const [x, y] = at(t, side * 0.465); put(g, c, on ? SHINE : PANE, x - 4, y - 4); }
    for (const { radius: r, dots } of rings) for (const { at: t, level } of dots) {
      const step = DOT / (TAU * r), many = Math.min(26, Math.floor(0.3 / step)), [x, y] = at(t, r), lit = level > 0.2;
      g.fillStyle = c.ink; for (let n = 0; n <= many; n++) { const [a, b] = at(t - n * step, r); g.fillRect(a - 1, b - 1, 3, 3); }
      if (!lit) { put(g, c, CABIN, x - 4, y - 4); continue; }
      const open = level > 0.5 ? 2 : 1;
      g.fillStyle = c.ink; g.fillRect(x - 3, y - open, 7, 2 * open + 1); put(g, c, LIT.slice(0, 5), x - 4, y - 4 - open); put(g, c, LIT.slice(4), x - 4, y + open); g.fillStyle = c.bone; g.fillRect(x - 1, y - open + 1, 3, 2 * open - 1);
      if (level > 0.5) { g.fillStyle = c.bone; for (const [a, b, w, h] of [[-6, -8, 13, 1], [-6, 8, 13, 1], [-8, -6, 1, 13], [8, -6, 1, 13], [-7, -7, 1, 1], [7, -7, 1, 1], [-7, 7, 1, 1], [7, 7, 1, 1]]) g.fillRect(x + a, y + b, w, h); }
    }
  },
};
return look;
})(), "bloom": (() => {
// eightbit: wires, gulls, a pole and houses, on whole dots.
const DOT = 2, INKS = ['ink', 'bone', 'lamp', 'verdigris'];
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
/** A picture of letters: k ink, o bone, y lamp. */
function put(g, c, rows, x, y) { rows.forEach((row, v) => [...row].forEach((dot, u) => { const ink = { k: c.ink, o: c.bone, y: c.lamp }[dot]; if (ink) { g.fillStyle = ink; g.fillRect(x + u, y + v, 1, 1); } })); }
const GULL = ['.......kkkk...', '......koooook.', '......kookookk', 'kk....koooyyyk', 'kookkkkooookk.', '.koooooooook..', '..kkkoooook...', '....kkkkkk....', '.....k..k.....'];
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { lines, heights, stages, past, next, chosen } = view, d = v => Math.round(v / DOT), H = g.canvas.height, head = d(view.head), y = v => d(view.y(v)), roof = H - 17;
    for (const s of stages) {
      const a = d(s.from), b = d(s.to), own = s.stage === chosen?.stage;
      // a house as wide as its chord: a step in the roof, and three windows
      g.fillStyle = c.ink; g.fillRect(a + 1, roof, b - a - 2, H - roof); g.fillRect(a + 4, roof - 2, b - a - 8, 2);
      g.fillStyle = own ? c.lamp : c.verdigris; const n = Math.max(1, Math.floor((b - a - 6) / 7)), from = a + Math.round((b - a - (n * 7 - 3)) / 2); for (let i = 0; i < n; i++) { g.fillRect(from + i * 7, roof + 5, 4, 7); g.fillRect(from + i * 7 + 1, roof + 4, 2, 1); }
      if (own) { g.fillStyle = c.lamp; g.fillRect(a + 1, roof - 5, b - a - 2, 2); g.fillRect(a + 1, 0, b - a - 2, 3); for (let v = 6; v < roof - 8; v += 6) { g.fillRect(a + 1, v, 1, 3); g.fillRect(b - 2, v, 1, 3); } }
    }
    const walk = (points, k, a, b, dot) => { let i = 0; for (let x = Math.max(0, a); x <= b; x++) { while (i < points.length - 2 && points[i + 1][0] < x * DOT) i++; const [[x1, v1], [x2, v2]] = [points[i], points[i + 1]], f = Math.min(1, Math.max(0, (x * DOT - x1) / (x2 - x1 || 1))); dot(x, y(v1[k] + (v2[k] - v1[k]) * f)); } };
    for (let k = 0; k < lines; k++) {
      const own = chosen?.line === k;
      let was = null;
      for (const [ink, wide] of own ? [[c.ink, 6], [c.lamp, 4]] : [[c.ink, 4], [c.bone, 2]]) { was = null; g.fillStyle = ink; walk(past, k, 0, head, (x, v) => { const top = Math.min(v, was ?? v), foot = Math.max(v, was ?? v); g.fillRect(x, top - wide / 2, 1, foot - top + wide); was = v; }); }
      g.fillStyle = own ? c.lamp : c.ink; walk(next, k, head, d(view.w), (x, v) => { if (x % 4 < 1 + own) g.fillRect(x, v - 1, 1 + +own, 2); });
    }
    g.fillStyle = c.ink; g.fillRect(head - 1, 0, 3, H);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]); if (chosen?.line === k) { g.fillRect(head - 7, v - 2, 15, 6); g.fillStyle = c.lamp; g.fillRect(head - 6, v - 1, 13, 4); g.fillStyle = c.ink; } else g.fillRect(head - 6, v - 1, 13, 3); }
    for (let k = 0; k < lines; k++) put(g, c, GULL, head - 6, y(heights[k]) - 10 - +(chosen?.line === k));
  },
};
return look;
})(), "strip": (() => {
// eightbit: chimneys on a roof, on whole dots.
const DOT = 2, INKS = ['ink', 'bone', 'lamp', 'lilac'];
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
/** A picture of letters: k ink, o bone, y lamp. */
function put(g, c, rows, x, y) { rows.forEach((row, v) => [...row].forEach((dot, u) => { const ink = { k: c.ink, o: c.bone, y: c.lamp }[dot]; if (ink) { g.fillStyle = ink; g.fillRect(x + u, y + v, 1, 1); } })); }
const CHIMNEY = ['kkkkkkk', 'koooook', 'kkkkkkk', '.koook.', '.koook.', '.koook.', '.koook.', '.koook.', '.koook.', '.koook.'], DOOR = ['..kkkkk..', '.kyyyyyk.', 'kyyyyyyyk', 'kyykkkyyk', 'kyyyyyyyk', 'kyykkkyyk', 'kyyyyyyyk', 'kyyyyyykk', 'kyyyyyyyk', 'kyykkkyyk', 'kyyyyyyyk', 'kyykkkyyk', 'kyyyyyyyk', 'kkkkkkkkk'];
const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part), d = v => Math.round(v / DOT);
    g.fillStyle = c.ink; g.fillRect(0, 10, g.canvas.width, 2);
    for (const { x, on } of clearOf(view, 12)) g.fillRect(d(x), on ? 2 : 8, 1, on ? 8 : 2);
    for (const { i, x } of view.notes) put(g, c, other[i] ? DOOR : CHIMNEY, d(x) - (other[i] ? 4 : 3), 0);
  },
};
return look;
})(), "sphere": (() => {
// eightbit: a round house in dots of 2 px. The windows are rows of latitude: a floor near the top has fewer of them.
const TAU = Math.PI * 2, U = 2, on = v => Math.round(v / U) * U, FLOOR = 0.44, SIGNS = ['.###.|#####|#####|#####|.###.', '#####|#####|#####|#####|#####', '..#..|..#..|.###.|.###.|#####', '..#..|.###.|#####|.###.|..#..', '.###.|.###.|#####|.###.|.###.', '.###.|#####|#####|.###.|..#..'], CAT = '#....#..|######..|#.##.#..|######..|.####..#|.#####.#|.######.|.#.##.#.';
// a state in dots: the edge alone, every second dot of the edge, the whole with its middle out
const dotOf = keep => SIGNS.map(s => { const rows = s.split('|'), at = (i, j) => rows[j]?.[i] === '#', edge = (i, j) => !(at(i - 1, j) && at(i + 1, j) && at(i, j - 1) && at(i, j + 1)); return rows.map((row, j) => [...row].map((c, i) => c === '#' && keep(i, j, edge(i, j)) ? '#' : '.').join('')).join('|'); });
const STATES = [SIGNS, dotOf((i, j, edge) => edge), dotOf((i, j, edge) => edge && !(i + j & 1)), dotOf((i, j) => i !== 2 || j !== 2)];
const sprite = (g, rows, x, y, u) => rows.split('|').forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') g.rect(x + i * u, y + j * u, u, u); });
/** What the house shows at a place: 0 wall, 1 the line of a floor or a sill, 3 the glass of a window, 4 the bar in it. */
const wall = (x, y, z) => {
  const up = Math.asin(Math.max(-1, Math.min(1, y))) / FLOOR + 0.5, row = Math.floor(up), v = up - row; if (Math.abs(row * FLOOR) > 1.35) return 1;
  if (v < 0.055) return 1;
  const many = Math.max(4, Math.round(10 * Math.cos(row * FLOOR))), a = (Math.atan2(z, x) / TAU + 1.5 + (row & 1) * 0.5 / many) * many, u = a - Math.floor(a);
  // few windows, and wall between them: the points and their names stand on it
  if (v > 0.17 && v < 0.225 && u > 0.28 && u < 0.72) return 1; // the sill
  if (u < 0.34 || u > 0.66 || v < 0.225 || v > 0.86) return 0;
  if (v > 0.79 && (u < 0.39 || u > 0.61)) return 0;
  return Math.abs(u - 0.5) < 0.04 || Math.abs(v - 0.56) < 0.03 ? 4 : 3;
};
const look = {
  whole: true, // each dot has 2 px, also on a small ball
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--ink'), bone = b.ink('--bone'), lamp = b.ink('--lamp');
    if (!ink || !lamp) return true; // the colours come with the style sheet
    const word = n => { const [r, q, s] = b.rgb(n); return (255 << 24 | s << 16 | q << 8 | r) >>> 0; }, I = word('--ink'), B = word('--bone'), H = word('--verdigris'), { list, at } = b.map('eightbit', 256, wall, Uint8Array), r = Math.round(R / U) * U, night = b.dim > 0.5;
    // the shade side of the wall is a row of every second dot, in the colour of the street
    // the shadow is of the street: a house on its way has none
    g.globalAlpha = 1; g.fillStyle = ink; if (!b.cx && !b.cy) for (let k = 0; k < 6; k++) { const w = on(R * (0.86 - k * k * 0.012)); g.fillRect(-w + 8, r + 6 + k * U, 2 * w, U); }
    // the quiet arcs: the washing lines of the street, a dot of 2 px and a gap
    const rope = (front, gap, colour) => { if (b.hush < 0.35) return; g.fillStyle = colour; let X = 0, Y = 0, left = 0; b.quiet({ moveTo(x, y) { X = x; Y = y; left = 0; }, lineTo(x, y) { const d = Math.hypot(x - X, y - Y); if (d) for (; left < d; left += gap) g.fillRect(on(X + (x - X) * left / d), on(Y + (y - Y) * left / d), U, U); left -= d; X = x; Y = y; } }, front); };
    rope(false, 20, ink);
    b.skin((X, Y, Z, x, y, z) => {
      if (x * x + y * y > (1 - 2.2 * U / R) ** 2) return I;
      const t = list[at(X, Y, Z)], i = Math.round(x * R / U), j = Math.round(y * R / U), dark = 0.55 * z - 0.5 * x + 0.45 * y;
      if (night) return t === 1 ? H : I; // one is chosen: the house is dark, and only the lamps of its links are lit. A dark window is as dark as the wall
      if (t === 1) return I; if (t === 3) return H; if (t === 4) return B;
      return dark < -0.02 ? (i + j & 1 ? H : B) : dark < 0.2 ? ((i & 1) + (j & 1) === 2 ? H : B) : B;
    }, { cell: U, smooth: false });
    b.dust(g, { colour: () => night ? lamp : b.ink('--verdigris'), cell: 2 * U, alpha: (a, i) => b.z[i] > 0.1 && a > 0.08 && (!night || b.near[i]) ? 1 : 0 });
    rope(true, 8, night ? b.ink('--verdigris') : ink);
    // the way from the open window: a dot of 4 px, then a gap
    if (b.links.length) for (const [s, colour] of [[2, lamp]]) {
      g.fillStyle = colour; let X = 0, Y = 0, left = 0;
      const p = { moveTo(x, y) { X = x; Y = y; left = 0; }, lineTo(x, y) { const d = Math.hypot(x - X, y - Y); for (; left < d; left += 8) g.fillRect(on(X + (x - X) * left / d) - s, on(Y + (y - Y) * left / d) - s, 2 * s, 2 * s); left -= d; X = x; Y = y; } };
      for (const l of b.links) b.bow(p, l, true);
    }
    const small = b.small > 0.5; if (small) { g.fillStyle = lamp; for (let j = b.first; j < b.count; j++) { const i = b.order[j]; if (b.named[i] && b.z[i] > 0.3 && i % 3 === 0) g.fillRect(on(b.x[i]) - U, on(b.y[i]) - U, 2 * U, 2 * U); } }
    const own = i => !small && b.named[i] && i !== b.chosen, far = i => b.dim > 0.5 && !b.near[i], unit = (i, r) => r > 3.4 ? 4 : 2, put = (dx, dy) => (g, x, y, r, i) => { const u = far(i) ? 2 : unit(i, r); sprite(g, STATES[dx || dy || far(i) ? 0 : b.state[i]][(b.role(b.group[i]) - 1) % 6], on(x - 2.5 * u) + dx, on(y - 2.5 * u) + dy, u); };
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) b.dots(g, { back: false, pick: own, shape: put(dx, dy), paint(g) { g.globalAlpha = 1; g.fillStyle = ink; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: put(0, 0), paint(g, q, alpha) { g.globalAlpha = 1; g.fillStyle = b.dim > 0.4 && alpha < 0.34 ? b.ink('--verdigris') : lamp; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = on(b.x[b.chosen]), y = on(b.y[b.chosen]);
      g.fillStyle = lamp; for (const ring of b.rings) if (ring.alpha > 0.12) for (let i = 0; i < 20; i++) { const t = i / 20 * TAU, s = ring.r + 14; g.fillRect(on(x + Math.cos(t) * s) - 2, on(y + Math.sin(t) * s) - 2, 4, 4); }
      g.fillStyle = ink; g.fillRect(x - 14, y - 14, 28, 30); g.fillRect(x - 10, y - 18, 20, 4); g.fillStyle = lamp; g.fillRect(x - 10, y - 12, 20, 24); g.fillRect(x - 6, y - 14, 12, 2); g.fillStyle = bone; g.fillRect(x - 16, y + 12, 32, 4);
      g.beginPath(); sprite(g, CAT, x - 8, y - 4, 2); g.fillStyle = ink; g.fill();
    }
  },
};
return look;
})(), "sphere-swap": (() => {
// eightbit: a round house in dots of 2 px. The windows are rows of latitude: a floor near the top has fewer of them.
const TAU = Math.PI * 2, U = 2, on = v => Math.round(v / U) * U, FLOOR = 0.44, SIGNS = ['.###.|#####|#####|#####|.###.', '#####|#####|#####|#####|#####', '..#..|..#..|.###.|.###.|#####', '..#..|.###.|#####|.###.|..#..', '.###.|.###.|#####|.###.|.###.', '.###.|#####|#####|.###.|..#..'], CAT = '#....#..|######..|#.##.#..|######..|.####..#|.#####.#|.######.|.#.##.#.';
// a state in dots: the edge alone, every second dot of the edge, the whole with its middle out
const dotOf = keep => SIGNS.map(s => { const rows = s.split('|'), at = (i, j) => rows[j]?.[i] === '#', edge = (i, j) => !(at(i - 1, j) && at(i + 1, j) && at(i, j - 1) && at(i, j + 1)); return rows.map((row, j) => [...row].map((c, i) => c === '#' && keep(i, j, edge(i, j)) ? '#' : '.').join('')).join('|'); });
const STATES = [SIGNS, dotOf((i, j, edge) => edge), dotOf((i, j, edge) => edge && !(i + j & 1)), dotOf((i, j) => i !== 2 || j !== 2)];
const sprite = (g, rows, x, y, u) => rows.split('|').forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') g.rect(x + i * u, y + j * u, u, u); });
/** What the house shows at a place: 0 wall, 1 the line of a floor or a sill, 3 the glass of a window, 4 the bar in it. */
const wall = (x, y, z) => {
  const up = Math.asin(Math.max(-1, Math.min(1, y))) / FLOOR + 0.5, row = Math.floor(up), v = up - row; if (Math.abs(row * FLOOR) > 1.35) return 1;
  if (v < 0.055) return 1;
  const many = Math.max(4, Math.round(10 * Math.cos(row * FLOOR))), a = (Math.atan2(z, x) / TAU + 1.5 + (row & 1) * 0.5 / many) * many, u = a - Math.floor(a);
  // few windows, and wall between them: the points and their names stand on it
  if (v > 0.17 && v < 0.225 && u > 0.28 && u < 0.72) return 1; // the sill
  if (u < 0.34 || u > 0.66 || v < 0.225 || v > 0.86) return 0;
  if (v > 0.79 && (u < 0.39 || u > 0.61)) return 0;
  return Math.abs(u - 0.5) < 0.04 || Math.abs(v - 0.56) < 0.03 ? 4 : 3;
};
const look = {
  whole: true, // each dot has 2 px, also on a small ball
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--ink'), bone = b.ink('--bone'), lamp = b.ink('--lamp');
    if (!ink || !lamp) return true; // the colours come with the style sheet
    const word = n => { const [r, q, s] = b.rgb(n); return (255 << 24 | s << 16 | q << 8 | r) >>> 0; }, I = word('--ink'), B = word('--bone'), H = word('--verdigris'), { list, at } = b.map('eightbit', 256, wall, Uint8Array), r = Math.round(R / U) * U, night = b.dim > 0.5;
    // the shade side of the wall is a row of every second dot, in the colour of the street
    // the shadow is of the street: a house on its way has none
    g.globalAlpha = 1; g.fillStyle = ink; if (!b.cx && !b.cy) for (let k = 0; k < 6; k++) { const w = on(R * (0.86 - k * k * 0.012)); g.fillRect(-w + 8, r + 6 + k * U, 2 * w, U); }
    // the quiet arcs: the washing lines of the street, a dot of 2 px and a gap
    const rope = (front, gap, colour) => { if (b.hush < 0.35) return; g.fillStyle = colour; let X = 0, Y = 0, left = 0; b.quiet({ moveTo(x, y) { X = x; Y = y; left = 0; }, lineTo(x, y) { const d = Math.hypot(x - X, y - Y); if (d) for (; left < d; left += gap) g.fillRect(on(X + (x - X) * left / d), on(Y + (y - Y) * left / d), U, U); left -= d; X = x; Y = y; } }, front); };
    rope(false, 20, ink);
    b.skin((X, Y, Z, x, y, z) => {
      if (x * x + y * y > (1 - 2.2 * U / R) ** 2) return I;
      const t = list[at(X, Y, Z)], i = Math.round(x * R / U), j = Math.round(y * R / U), dark = 0.55 * z - 0.5 * x + 0.45 * y;
      if (night) return t === 1 ? H : I; // one is chosen: the house is dark, and only the lamps of its links are lit. A dark window is as dark as the wall
      if (t === 1) return I; if (t === 3) return H; if (t === 4) return B;
      return dark < -0.02 ? (i + j & 1 ? H : B) : dark < 0.2 ? ((i & 1) + (j & 1) === 2 ? H : B) : B;
    }, { cell: U, smooth: false });
    b.dust(g, { colour: () => night ? lamp : b.ink('--verdigris'), cell: 2 * U, alpha: (a, i) => b.z[i] > 0.1 && a > 0.08 && (!night || b.near[i]) ? 1 : 0 });
    rope(true, 8, night ? b.ink('--verdigris') : ink);
    // the way from the open window: a dot of 4 px, then a gap
    if (b.links.length) for (const [s, colour] of [[2, lamp]]) {
      g.fillStyle = colour; let X = 0, Y = 0, left = 0;
      const p = { moveTo(x, y) { X = x; Y = y; left = 0; }, lineTo(x, y) { const d = Math.hypot(x - X, y - Y); for (; left < d; left += 8) g.fillRect(on(X + (x - X) * left / d) - s, on(Y + (y - Y) * left / d) - s, 2 * s, 2 * s); left -= d; X = x; Y = y; } };
      for (const l of b.links) b.bow(p, l, true);
    }
    const small = b.small > 0.5; if (small) { g.fillStyle = lamp; for (let j = b.first; j < b.count; j++) { const i = b.order[j]; if (b.named[i] && b.z[i] > 0.3 && i % 3 === 0) g.fillRect(on(b.x[i]) - U, on(b.y[i]) - U, 2 * U, 2 * U); } }
    const own = i => !small && b.named[i] && i !== b.chosen, far = i => b.dim > 0.5 && !b.near[i], unit = (i, r) => r > 3.4 ? 4 : 2, put = (dx, dy) => (g, x, y, r, i) => { const u = far(i) ? 2 : unit(i, r); sprite(g, STATES[dx || dy || far(i) ? 0 : b.state[i]][(b.role(b.group[i]) - 1) % 6], on(x - 2.5 * u) + dx, on(y - 2.5 * u) + dy, u); };
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) b.dots(g, { back: false, pick: own, shape: put(dx, dy), paint(g) { g.globalAlpha = 1; g.fillStyle = ink; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: put(0, 0), paint(g, q, alpha) { g.globalAlpha = 1; g.fillStyle = b.dim > 0.4 && alpha < 0.34 ? b.ink('--verdigris') : lamp; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = on(b.x[b.chosen]), y = on(b.y[b.chosen]);
      g.fillStyle = lamp; for (const ring of b.rings) if (ring.alpha > 0.12) for (let i = 0; i < 20; i++) { const t = i / 20 * TAU, s = ring.r + 14; g.fillRect(on(x + Math.cos(t) * s) - 2, on(y + Math.sin(t) * s) - 2, 4, 4); }
      g.fillStyle = ink; g.fillRect(x - 14, y - 14, 28, 30); g.fillRect(x - 10, y - 18, 20, 4); g.fillStyle = lamp; g.fillRect(x - 10, y - 12, 20, 24); g.fillRect(x - 6, y - 14, 12, 2); g.fillStyle = bone; g.fillRect(x - 16, y + 12, 32, 4);
      g.beginPath(); sprite(g, CAT, x - 8, y - 4, 2); g.fillStyle = ink; g.fill();
    }
  },
};
return look;
})() };
