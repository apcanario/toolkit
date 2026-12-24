// eightbit: cabins, rings and windows on whole dots. Lit or not lit, and nothing between. A cabin that sounds is open, with a ray over it and under it for the half of its note.
const DOT = 2, TAU = Math.PI * 2, INKS = ['ink', 'bone', 'lamp', 'lilac'];
/** The canvas in whole dots, empty, and the inks of the look: a dot of it is DOT px of the page. Nothing while the tile is out of the page, or an ink is not there yet. */
function pen(part, { w, h }) {
  const canvas = part.querySelector('canvas'), W = Math.ceil(w / DOT), H = Math.ceil(h / DOT), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
  if (W < 5 || H < 5 || INKS.some(n => !c[n])) return [];
  if (canvas.width !== W) { canvas.width = W; canvas.style.width = `${W * DOT}px`; }
  if (canvas.height !== H) { canvas.height = H; canvas.style.height = `${H * DOT}px`; }
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, W, H);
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
/** A picture of letters: k ink, o bone, y lamp. */
function put(g, c, rows, x, y) { rows.forEach((row, v) => [...row].forEach((dot, u) => { const ink = { k: c.ink, o: c.bone, y: c.lamp }[dot]; if (ink) { g.fillStyle = ink; g.fillRect(x + u, y + v, 1, 1); } })); }
const CABIN = ['..kkkkk..', '.koooook.', 'koooooook', 'koooooook', 'kkkkkkkkk', 'koooooook', 'koooooook', '.koooook.', '..kkkkk..'], LIT = CABIN.map(r => r.replaceAll('o', 'y'));
const PANE = ['..kkkkkkk..', '.koooooook.', 'kookkkkkook', 'kokkkkkkkok', 'kokkkkkkkok', 'kokkkkkkkok', 'kokkkkkkkok', 'kokkkkkkkok', 'kokkkkkkkok', 'koooooooook', 'kkkkkkkkkkk'], SHINE = ['..kkkkkkk..', '.koooooook.', 'kooyyyyyook', 'koyyykyyyok', 'koyyykyyyok', 'koyyykyyyok', 'koykkkkkyok', 'koyyykyyyok', 'koyyykyyyok', 'koooooooook', 'kkkkkkkkkkk'];
export const look = {
  frame(part, view) {
    const [g, c] = pen(part, view);
    if (!g) return;
    const { rings, marks, side } = view, x0 = Math.floor((view.left + view.centre) / DOT), y0 = Math.floor((view.top + view.centre) / DOT), at = (t, r) => [Math.round(x0 + Math.sin(t * TAU) * r / DOT), Math.round(y0 - Math.cos(t * TAU) * r / DOT)];
    stands(g, `${view.w} ${view.h} ${rings.length} ${c.ink}`, p => {
      p.fillStyle = c.ink; for (const { radius: r } of rings) { const n = Math.round(TAU * r / DOT / 4); for (let i = 0; i < n; i++) p.fillRect(...at(i / n, r), 1, 1); }
      p.fillRect(x0 - 3, y0 - 3, 7, 7); p.fillStyle = c.bone; p.fillRect(x0 - 1, y0 - 1, 3, 3);
    });
    for (const { at: t, on } of marks) { const [x, y] = at(t, side * 0.465); put(g, c, on ? SHINE : PANE, x - 5, y - 5); }
    for (const { radius: r, dots } of rings) for (const { at: t, level } of dots) {
      const step = DOT / (TAU * r), many = Math.min(26, Math.floor(0.3 / step)), [x, y] = at(t, r), lit = level > 0.2;
      g.fillStyle = c.ink; for (let n = 0; n <= many; n++) { const [a, b] = at(t - n * step, r); g.fillRect(a - 1, b - 1, 2, 2); }
      if (!lit) { put(g, c, CABIN, x - 4, y - 4); continue; }
      const open = level > 0.5 ? 2 : 1;
      g.fillStyle = c.ink; g.fillRect(x - 3, y - open, 7, 2 * open + 1); put(g, c, LIT.slice(0, 5), x - 4, y - 4 - open); put(g, c, LIT.slice(4), x - 4, y + open); g.fillStyle = c.bone; g.fillRect(x - 1, y - open + 1, 3, 2 * open - 1);
      if (level > 0.5) { for (const [ink, by] of [[c.ink, 1], [c.lamp, 0]]) { g.fillStyle = ink; for (const [a, b, w, h] of [[-1, -10, 3, 2], [-1, 9, 3, 2]]) g.fillRect(x + a - by, y + b - by, w + 2 * by, h + 2 * by); } }
    }
  },
};
