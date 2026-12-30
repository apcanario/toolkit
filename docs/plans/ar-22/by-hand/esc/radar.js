// esc: the grooves, the light in them and the pearls. A hit: a ring of light leaves its pearl, thin, and is gone at three times its size.
const TAU = Math.PI * 2, INKS = ['cut', 'edge-of', 'light-of', 'ring', 'pearl-a', 'pearl-b', 'pearl-c'];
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
const kept = new WeakMap();
/** What stands still is drawn one time for each size and each set of inks. */
function stands(g, key, paint) {
  let one = kept.get(g);
  key += ` ${g.canvas.width} ${g.canvas.height}`; // a page that is made larger has more dots in the same size
  if (one?.key !== key) { one = { key, on: Object.assign(document.createElement('canvas'), { width: g.canvas.width, height: g.canvas.height }) }; const p = one.on.getContext('2d'); p.setTransform(g.getTransform()); paint(p); kept.set(g, one); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(one.on, 0, 0); g.restore();
}
/** The same ink with no strength, so that a light goes out in its own tone. */
const clear = (g, ink) => { g.fillStyle = ink; const s = g.fillStyle; return s[0] === '#' ? `${s}00` : s.startsWith('rgba') ? s.replace(/[\d.]+\)$/, '0)') : s.replace(/( \/ [\d.]+)?\)$/, ' / 0)'); };
export const look = {
  frame(part, view, still) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, arc = (p, r, a, b) => { p.beginPath(); p.arc(x0, y0, r, a, b); p.stroke(); };
    stands(g, `${w} ${h} ${rings.length} ${c.cut}`, p => {
      for (const { radius: r } of rings) { p.lineWidth = 5; p.strokeStyle = c.cut; arc(p, r, 0, TAU); p.lineWidth = 1; p.strokeStyle = c['edge-of']; arc(p, r + 2.5, 0, TAU); arc(p, Math.max(0, r - 2.5), TAU * 0.1, TAU * 0.4); }
      p.fillStyle = c['edge-of']; p.beginPath(); p.arc(x0, y0, 4, 0, TAU); p.fill();
    });
    for (const { radius: r, dots } of rings) for (const { at, level } of dots) {
      // the light in the groove: as long as a finger is wide, on each ring
      const long = Math.min(0.36, 78 / (TAU * r)), light = g.createConicGradient(A(at - long), x0, y0);
      light.addColorStop(0, clear(g, c['light-of'])); light.addColorStop(long * 0.96, c['light-of']); light.addColorStop(1, c['light-of']);
      g.strokeStyle = light; g.lineWidth = 4 + 1.5 * level; arc(g, r, A(at - long + 0.004), A(at)); // the two ends of a round gradient meet at its beginning
      const x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r;
      if (level) { g.globalAlpha = level; g.strokeStyle = c.ring; g.lineWidth = 2 + 2 * level; g.beginPath(); g.arc(x, y, still ? 13 : 9 + 13 * (1 - level), 0, TAU); g.stroke(); }
      g.globalAlpha = 1;
      const pearl = g.createRadialGradient(x - 2.5, y - 3, 0, x, y, 7.5);
      pearl.addColorStop(0, c['pearl-a']); pearl.addColorStop(0.45, c['pearl-a']); pearl.addColorStop(1, c['pearl-b']);
      g.fillStyle = pearl; g.strokeStyle = c['pearl-c']; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); g.stroke();
    }
  },
};
