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
export const look = {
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
