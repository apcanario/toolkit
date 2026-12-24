// rlx: the striped ball in dots of 3 px. All stands on one grid of dots, also a line and a ring.
const TAU = Math.PI * 2, U = 3, on = v => Math.round(v / U) * U;
/** A path that is not drawn but kept, so that dots can be put on it. */
const walk = () => { const at = []; return { at, moveTo(x, y) { at.push([x, y, 1]); }, lineTo(x, y) { at.push([x, y, 0]); } }; };
export const look = {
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
    if (b.links.length) { const s = U / 2; g.fillStyle = dark; for (const l of b.links) { const p = walk(); b.bow(p, l, true); let left = 0; for (let i = 1; i < p.at.length; i++) { const [x0, y0] = p.at[i - 1], [x, y, up] = p.at[i], d = Math.hypot(x - x0, y - y0); if (up || !d) continue; for (; left < d; left += 6) square(x0 + (x - x0) * left / d, y0 + (y - y0) * left / d, s); left -= d; } } }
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
