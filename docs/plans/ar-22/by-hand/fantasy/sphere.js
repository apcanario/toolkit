// fantasy: an engraved globe. The circles turn with the globe; the light stands still, at the top left, and where it does not come the lines get wide and more of them come between.
const TAU = Math.PI * 2;
/** The circles, each one as x y z x y z …: the main ones, 15 degrees apart, and the fine ones between the parallels, for the shade. */
const ring = f => Float32Array.from({ length: 219 }, (_, i) => f(Math.floor(i / 3) / 72 * TAU)[i % 3]);
const parallel = d => { const y = Math.sin(d * TAU / 360), r = Math.cos(d * TAU / 360); return ring(t => [r * Math.cos(t), y, r * Math.sin(t)]); };
const MAIN = [...Array.from({ length: 11 }, (_, k) => parallel(k * 15 - 75)), ...Array.from({ length: 12 }, (_, k) => { const a = k * TAU / 24, c = Math.cos(a), s = Math.sin(a); return ring(t => [Math.cos(t) * c, Math.sin(t), Math.cos(t) * s]); })];
const FINE = Array.from({ length: 67 }, (_, k) => k * 2.5 - 82.5).filter(d => d % 15).map(parallel);
const HALF = FINE.filter((_, i) => i % 2);
export const look = {
  frame(part, b) {
    const { g, R } = b, [paper, raised, line, text, slot, lit, high, shade] = ['paper', 'raised', 'line', 'text', 'slot', 'lit', 'lit-high', 'shade'].map(n => b.ink(`--${n}`));
    if (!paper || !slot || !high) return true; // the colours come with the style sheet
    const round = (r, x = 0, y = 0) => { g.beginPath(); g.arc(x, y, r, 0, TAU); }, disc = (ink, r, x, y) => { g.fillStyle = ink; round(r, x, y); g.fill(); };
    // a quiet arc is one line of the pen; before the globe it has a little paper round it, so that it is not one of the circles
    const thread = (front, ink, wide, alpha) => { g.beginPath(); b.quiet(g, front); g.strokeStyle = ink; g.lineWidth = wide; g.globalAlpha = alpha * b.hush; g.stroke(); g.globalAlpha = 1; };
    g.globalAlpha = 1; disc(shade, R + 1, 2, 4); thread(false, line, 1, 0.5); disc(raised, R);
    const [red, green, blue] = b.rgb('--line'), to = a => `rgba(${red},${green},${blue},${a})`, dark = (...stops) => { const s = g.createRadialGradient(-R * 0.38, -R * 0.42, R * 0.2, -R * 0.38, -R * 0.42, R * 1.56); for (const [at, a] of stops) s.addColorStop(at, to(a)); return s; };
    const all = (list, ink, wide) => { g.beginPath(); for (const l of list) b.line(g, l, true); g.strokeStyle = ink; g.lineWidth = wide; g.stroke(); };
    g.lineCap = 'butt'; all(MAIN, dark([0, 0.3], [1, 0.75]), 1);
    const fine = b.slow < 2 && b.small < 0.5 ? FINE : HALF; // a slow computer and a globe that is far off have half of the fine lines, and the shade stays
    all(fine, dark([0.42, 0], [0.8, 0.6], [1, 0.8]), 1); all(fine, dark([0.72, 0], [1, 0.8]), 1.8);
    g.strokeStyle = line; g.lineWidth = 1.5; round(R - 0.7); g.stroke();
    const far = i => b.dim > 0.5 && !b.near[i], own = i => b.named[i] && i !== b.chosen && b.alpha[i] > 0.05, sign = (k, more) => (g, x, y, r, i) => b.sign(g, b.group[i], x, y, r * k + more), form = (k, more) => (g, x, y, r, i) => b.form(g, i, x, y, r * k + more, b.kindOf(i)), fill = (ink, a = () => 1) => (g, q, alpha) => { g.globalAlpha = a(alpha); g.fillStyle = ink; g.fill(); };
    b.dust(g, { colour: () => text, size: 1.1, alpha: (a, i) => a < 0.05 ? 0 : far(i) ? 0.3 : 0.35 + 0.65 * b.z[i] });
    thread(true, raised, 3, 0.7); thread(true, text, 1.1, 0.5);
    // a link is a cut from the chosen point, open as far as it has grown
    if (b.links.length) { g.lineCap = 'round'; g.globalAlpha = 1; g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.strokeStyle = slot; g.lineWidth = 5; g.stroke(); g.strokeStyle = lit; g.lineWidth = 2.4; g.stroke(); }
    b.dots(g, { back: false, pick: i => own(i) && !far(i), shape: sign(1.6, 3), paint: fill(raised) });
    b.dots(g, { back: false, pick: i => own(i) && !far(i), shape: form(1.6, 1.2), paint: fill(text, a => Math.min(1, 0.25 + a)) });
    b.dots(g, { back: false, pick: i => own(i) && far(i), shape: form(1, 0.4), paint: fill(line) });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.strokeStyle = text; g.lineWidth = 1.5; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); round(r.r + 11, x, y); g.stroke(); }
      g.globalAlpha = 1; disc(slot, 14, x, y); disc(lit, 12, x, y); disc(high, 7.5, x, y); disc(slot, 5, x, y); disc(raised, 3.5, x, y);
    }
    g.globalAlpha = 1;
  },
};
