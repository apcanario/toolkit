// eightbit: a round house in dots of 2 px. The windows are rows of latitude: a floor near the top has fewer of them.
const TAU = Math.PI * 2, U = 2, on = v => Math.round(v / U) * U, FLOOR = 0.44, SIGNS = ['.###.|#####|#####|#####|.###.', '#####|#####|#####|#####|#####', '..#..|..#..|.###.|.###.|#####', '..#..|.###.|#####|.###.|..#..', '.###.|.###.|#####|.###.|.###.', '.###.|#####|#####|.###.|..#..'], CAT = '#....#..|######..|#.##.#..|######..|.####..#|.#####.#|.######.|.#.##.#.';
const sprite = (g, rows, x, y, u) => rows.split('|').forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') g.rect(x + i * u, y + j * u, u, u); });
/** What the house shows at a place: 0 wall, 1 the line of a floor or a sill, 3 the glass of a window, 4 the bar in it. */
const wall = (x, y, z) => {
  const up = Math.asin(Math.max(-1, Math.min(1, y))) / FLOOR + 0.5, row = Math.floor(up), v = up - row; if (Math.abs(row * FLOOR) > 1.35) return 1;
  if (v < 0.055) return 1;
  const many = Math.max(5, Math.round(15 * Math.cos(row * FLOOR))), a = (Math.atan2(z, x) / TAU + 1.5 + (row & 1) * 0.5 / many) * many, u = a - Math.floor(a);
  if (v > 0.17 && v < 0.225 && u > 0.18 && u < 0.82) return 1; // the sill
  if (u < 0.26 || u > 0.74 || v < 0.225 || v > 0.86) return 0;
  if (v > 0.79 && (u < 0.33 || u > 0.67)) return 0;
  return Math.abs(u - 0.5) < 0.04 || Math.abs(v - 0.56) < 0.03 ? 4 : 3;
};
let house;
export const look = {
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--ink'), bone = b.ink('--bone'), lamp = b.ink('--lamp');
    if (!ink || !lamp) return true; // the colours come with the style sheet
    house ??= b.wrap(256, wall, Uint8Array);
    const word = n => { const [r, q, s] = b.rgb(n); return (255 << 24 | s << 16 | q << 8 | r) >>> 0; }, I = word('--ink'), B = word('--bone'), H = word('--verdigris'), { list, at } = house, r = Math.round(R / U) * U, night = b.dim > 0.5;
    // the shade side of the wall is a row of every second dot, in the colour of the street
    g.globalAlpha = 1; g.fillStyle = ink; for (let k = 0; k < 6; k++) { const w = on(R * (0.86 - k * k * 0.012)); g.fillRect(-w + 8, r + 6 + k * U, 2 * w, U); }
    b.skin((X, Y, Z, x, y, z) => {
      if (x * x + y * y > (1 - 2.2 * U / R) ** 2) return I;
      const t = list[at(X, Y, Z)], i = Math.round(x * R / U), j = Math.round(y * R / U), dark = 0.55 * z - 0.5 * x + 0.45 * y;
      if (night) return t === 1 || t === 3 ? H : I; // one is chosen: the house is dark, and only the lamps of its links are lit
      if (t === 1) return I; if (t === 3) return H; if (t === 4) return B;
      return dark < -0.02 ? (i + j & 1 ? H : B) : dark < 0.2 ? ((i & 1) + (j & 1) === 2 ? H : B) : B;
    }, { cell: U, smooth: false });
    b.dust(g, { colour: () => night ? lamp : b.ink('--verdigris'), cell: 2 * U, alpha: (a, i) => b.z[i] > 0.1 && a > 0.08 && (!night || b.near[i]) ? 1 : 0 });
    // the way from the open window: a dot of 4 px, then a gap
    if (b.links.length) for (const [s, colour] of [[2, lamp]]) {
      g.fillStyle = colour; let X = 0, Y = 0, left = 0;
      const p = { moveTo(x, y) { X = x; Y = y; left = 0; }, lineTo(x, y) { const d = Math.hypot(x - X, y - Y); for (; left < d; left += 8) g.fillRect(on(X + (x - X) * left / d) - s, on(Y + (y - Y) * left / d) - s, 2 * s, 2 * s); left -= d; X = x; Y = y; } };
      for (const l of b.links) b.bow(p, l, true);
    }
    const own = i => b.named[i] && i !== b.chosen, far = i => b.dim > 0.5 && !b.near[i], unit = (i, r) => r > 3.4 ? 4 : 2, put = (dx, dy) => (g, x, y, r, i) => { const u = far(i) ? 2 : unit(i, r); sprite(g, SIGNS[(b.role(b.group[i]) - 1) % 6], on(x - 2.5 * u) + dx, on(y - 2.5 * u) + dy, u); };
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
