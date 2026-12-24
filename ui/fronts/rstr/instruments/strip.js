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
export const look = {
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
