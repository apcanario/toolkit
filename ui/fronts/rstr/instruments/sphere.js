// rstr: a ball as a dot screen. The grid stands still; what goes round under it makes the dots large and small. The points are the second ink.
const TAU = Math.PI * 2, GRID = 6.4;
/** How thick the groups are at a place of the ball, 0 to 1. */
function tone(b) { const G = b.groups.length, mid = b.groups.map((_, i) => { const y = 1 - 2 * (i + 0.5) / G, r = Math.sqrt(1 - y * y), t = i * 2.39996; return [Math.cos(t) * r, y, Math.sin(t) * r]; }); return b.map(`rstr ${G}`, 96, (x, y, z) => { let far = -1; for (const m of mid) far = Math.max(far, x * m[0] + y * m[1] + z * m[2]); return Math.max(0, Math.min(1, (far - 0.62) / 0.34)); }); }
export const look = {
  frame(part, b) {
    const { g, R, m } = b, first = b.ink('--first'), second = b.ink('--second'), type = b.ink('--type'), sheet = b.ink('--sheet');
    if (!first || !second) return true; // the colours come with the style sheet
    const { list, at } = tone(b), step = GRID * (b.slow > 1 ? 1.3 : 1), n = Math.ceil(Math.min(R, Math.hypot(b.W, b.H) / 2) * 1.5 / step), light = part.getRootNode().host?.dataset.mode !== 'dark';
    const hair = (front, alpha) => { g.strokeStyle = type; g.lineWidth = 1.2; g.globalAlpha = alpha * b.hush; g.beginPath(); b.quiet(g, front); g.stroke(); g.globalAlpha = 1; };
    hair(false, 0.1);
    // the screen is turned by 45 degrees, as a printer turns it
    const ink = b.word(first);
    b.write(g, 'screen', put => { for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const px = (i + j) * step * 0.7071, py = (i - j) * step * 0.7071, x = px / R, y = -py / R, l = x * x + y * y;
      if (l > 1 || Math.abs(px) > b.W / 2 + 6 || Math.abs(py) > b.H / 2 + 6) continue;
      const z = Math.sqrt(1 - l), thick = list[at(m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z)], lit = Math.max(0, -0.5 * x + 0.52 * y + 0.69 * z), dark = light ? 1 - lit : lit, s = step * Math.min(0.66, 0.12 + 0.44 * dark ** 1.15 + 0.19 * thick * (light ? 1 : 0.9));
      put(px, py, s, ink, 1);
    } });
    const stroke = (colour, width, alpha, draw) => { g.strokeStyle = colour; g.lineWidth = width; g.globalAlpha = alpha; g.beginPath(); draw(); g.stroke(); };
    // the crosses of the printer
    const cx = b.W / 2 - 18, cy = b.H / 2 - 18;
    // (they are of the sheet, so they stay away while the ball goes to another place)
    if (!b.cx && !b.cy) stroke(type, 1, 1, () => { for (const [x, y] of [[-cx, -cy], [cx, -cy], [-cx, cy], [cx, cy]]) { g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.moveTo(x, y - 7); g.lineTo(x, y + 7); g.moveTo(x + 4, y); g.arc(x, y, 4, 0, TAU); } });
    const over = light ? 'multiply' : 'source-over', own = i => b.named[i] && i !== b.chosen, sign = (k, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * k + more), faint = a => b.dim > 0.4 && a < 0.34 ? 0.26 : 1;
    b.dust(g, { colour: () => light ? type : second, size: 1.25, alpha: a => a < 0.1 ? 0 : faint(a) });
    hair(true, 0.45);
    if (b.links.length) { if (b.slow < 2) stroke(sheet, 4, 1, () => { for (const l of b.links) b.bow(g, l, true); }); stroke(type, 1.6, 1, () => { for (const l of b.links) b.bow(g, l, true); }); }
    b.dots(g, { back: false, pick: own, shape: sign(1.7, 3.2), paint(g, q, alpha) { if (faint(alpha) < 1) return; g.globalAlpha = 1; g.fillStyle = sheet; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: (g, x, y, r, i) => b.form(g, i, x, y, r * (b.bright(i) ? 1.7 : 1) + 1.2, b.kindOf(i)), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = second; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], r = 17;
      g.globalAlpha = 1; g.globalCompositeOperation = over; g.fillStyle = second; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
      for (const ring of b.rings) stroke(second, 1.4, Math.min(1, ring.alpha * 1.4), () => g.arc(x, y, ring.r + 11, 0, TAU));
      g.globalAlpha = 1; g.fillStyle = light ? sheet : first === second ? type : sheet; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 7); g.fill();
    }
    g.globalAlpha = 1;
  },
};
