// fantasy: grooves, flames and brass. The light comes from the top left, as on all stone of this look.
const TAU = Math.PI * 2, INKS = ['stone-deep', 'scribe', 'shine', 'shade', 'edge', 'flame', 'heart', 'rim', 'brass', 'ember'];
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
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { w, h, radius: R, rings } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, A = t => t * TAU - TAU / 4, arc = (p, x, y, r, a = 0, b = TAU) => { p.beginPath(); p.arc(x, y, r, a, b); p.stroke(); };
    stands(g, `${w} ${h} ${rings.length} ${c['stone-deep']}${c.shine}`, p => {
      // the collar of cuts
      for (let k = 0; k < 72; k++) { const a = k / 72 * TAU, to = r => [x0 + Math.cos(a) * r, y0 + Math.sin(a) * r], cut = (ink, by) => { p.strokeStyle = ink; p.beginPath(); const [x, y] = to(R * 1.045), [u, v] = to(R * 1.07); p.moveTo(x + by, y + by); p.lineTo(u + by, v + by); p.stroke(); }; p.lineWidth = 1.5; cut(c.shine, 1); cut(c.scribe, 0); }
      for (const { radius: r } of rings) { p.lineWidth = 9; p.strokeStyle = c.shine; arc(p, x0 + 1, y0 + 1, r); p.strokeStyle = c['stone-deep']; arc(p, x0, y0, r); const no = clear(p, c.shade); for (const [by, from, to] of [[3.2, -1, 0.35], [-3.2, 1, -0.35]]) { const dark = p.createLinearGradient(0, y0 + from * r, 0, y0 + to * r); dark.addColorStop(0, c.shade); dark.addColorStop(1, no); p.lineWidth = 2.5; p.strokeStyle = dark; arc(p, x0, y0, Math.max(0, r + by)); } }
      const hub = p.createRadialGradient(x0 - 3, y0 - 4, 1, x0, y0, 10); hub.addColorStop(0, c.shine); hub.addColorStop(1, c.scribe); p.fillStyle = hub; p.beginPath(); p.arc(x0, y0, 7, 0, TAU); p.fill();
    });
    for (const { radius: r, dots } of rings) for (const { at, level } of dots) {
      const long = Math.min(0.36, 90 / (TAU * r)), x = x0 + Math.cos(A(at)) * r, y = y0 + Math.sin(A(at)) * r;
      // the flame: red where it goes out, and white at the boss
      for (const [wide, back, stops] of [[7.5, long, [[0, clear(g, c.rim)], [0.45, c.rim], [0.8, c.flame], [1, c.flame]]], [3, long * 0.55, [[0, clear(g, c.heart)], [1, c.heart]]]]) {
        const fire = g.createConicGradient(A(at - back), x0, y0);
        for (const [stop, ink] of stops) fire.addColorStop(stop * back * 0.98, ink);
        g.strokeStyle = fire; g.lineWidth = wide; arc(g, x0, y0, r, A(at - back + 0.004), A(at)); // the two ends of a round gradient meet at its beginning
      }
      if (level) { const fire = g.createRadialGradient(x, y, 7, x, y, 21); fire.addColorStop(0, c.heart); fire.addColorStop(0.35, c.flame); fire.addColorStop(1, clear(g, c.flame)); g.globalAlpha = Math.min(1, level * 1.3); g.fillStyle = fire; g.beginPath(); g.arc(x, y, 21, 0, TAU); g.fill(); g.globalAlpha = 1; }
      g.fillStyle = c.shade; g.beginPath(); g.arc(x + 1.5, y + 2.5, 10, 0, TAU); g.fill();
      const boss = g.createRadialGradient(x - 3.5, y - 4, 0, x, y, 10); boss.addColorStop(0, c.heart); boss.addColorStop(0.45, c.brass); boss.addColorStop(1, `color-mix(in srgb, ${c.brass} 58%, #000)`);
      g.fillStyle = boss; g.beginPath(); g.arc(x, y, 9.5, 0, TAU); g.fill(); g.strokeStyle = c.shade; g.lineWidth = 1; arc(g, x, y, 5);
    }
  },
};
