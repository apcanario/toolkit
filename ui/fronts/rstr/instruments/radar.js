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
export const look = {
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
