// rstr: slips on rules.
const SEED = 2, INKS = ['disk', 'second', 'type', 'sheet'];
/** The canvas in the size of the view, empty, and the inks of the look. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 9 || H < 9 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineWidth: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, c];
}
/** A note of another kind has data-other on its item. */
const others = part => [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
/** Chance from a seed, as the app has it: the same seed gives the same poster. data-seed on the part gives another one. */
function deal(part, list) {
  let a = +(part.dataset.seed ?? SEED) >>> 0;
  const next = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(next() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
/** The steps, but for the short ones that touch a note. */
const clearOf = ({ ticks, notes }, by) => ticks.filter(t => t.on || notes.every(n => Math.abs(n.x - t.x) > by));
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const other = others(part),
      // the pieces of a slip, in shares of 24 px: full, two halves, blocks, rules, thin to heavy
      cuts = deal(part, [[[0, 24]], [[0, 10.5], [13.5, 10.5]], [[0, 5], [6.4, 5], [12.7, 5], [19, 5]], [[0, 2], [4.4, 2], [8.8, 2], [13.2, 2], [17.6, 2], [22, 2]], [[0, 1.5], [4, 3], [9.5, 5], [17, 7]]]);
    for (const { x, on } of clearOf(view, 12)) { g.fillStyle = on ? c.disk : c.type; g.fillRect(x - (on ? 2 : 0.5), on ? 0 : 20, on ? 4 : 1, on ? 28 : 8); }
    for (const { i, x } of view.notes) if (other[i]) { g.fillStyle = c.sheet; g.fillRect(x - 9, 0, 18, 28); g.fillStyle = c.type; g.fillRect(x - 7, 0, 14, 28); } else { g.fillStyle = c.sheet; g.fillRect(x - 7, 0, 14, 28); g.fillStyle = c.second; for (const [top, high] of cuts[i % 5]) g.fillRect(x - 5, 2 + top, 10, high); }
  },
};
