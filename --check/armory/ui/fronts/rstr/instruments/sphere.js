// rstr: a ball in three strips. The strips stand, and the figure of the ball goes round under them: two leaves from pole to pole and the lines between them.
// A ball with arcs has no lines of its own: its arcs are the lines then, in the ink of the strip that they are over, and outside the ball in that of the machine.
const TAU = Math.PI * 2, STEPS = 18, LINES = 12, LEAF = 4; // the pieces of a line, the lines, the slices of a leaf
/** A line from pole to pole, x y z x y z …, at an angle round the ball. */
const pole = turn => Array.from({ length: STEPS + 1 }, (_, i) => { const a = i / STEPS * Math.PI, r = Math.sin(a); return [Math.cos(turn) * r, Math.cos(a), Math.sin(turn) * r]; }).flat();
const WAYS = Array.from({ length: LINES }, (_, i) => pole(i / LINES * TAU)), LEAVES = [0, LINES / 2].map(at => Array.from({ length: LEAF + 1 }, (_, v) => pole((at + 2 * v / LEAF) / LINES * TAU)));
export const look = {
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
