// tube: the shaft. Its far end is at the first finger that is down, else at the value. A second finger has its own far end, and the lines to it.
const INKS = ['beam', 'far', 'hot', 'glow', 'back'], HALF = 16;
export const look = {
  frame(part, fingers) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), s = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, s.getPropertyValue(`--${n}`).trim()]));
    if (!W || INKS.some(n => !c[n])) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    const words = [...part.querySelectorAll('.name-of, .figure-of')].map(e => [e.offsetLeft - 5, e.offsetTop - 2, e.offsetWidth + 10, e.offsetHeight + 4]);
    const dash = (s.getPropertyValue('--dash').match(/\d+/g) ?? []).map(Number); // the pen breaks a line that is far
    const put = f => [Math.min(W - HALF, Math.max(HALF, f.x * W)), Math.min(H - HALF, Math.max(HALF, (1 - f.y) * H))], line = (ink, wide, alpha = 1) => { g.strokeStyle = ink; g.lineWidth = wide; g.globalAlpha = alpha; g.stroke(); g.globalAlpha = 1; };
    const ends = fingers.length ? fingers.map(put) : [put({ x: +s.getPropertyValue('--x') || 0, y: +s.getPropertyValue('--y') || 0 })];
    for (const [n, [x, y]] of ends.entries()) {
      const near = [[0, 0], [W, 0], [W, H], [0, H]], end = [[x - HALF, y - HALF], [x + HALF, y - HALF], [x + HALF, y + HALF], [x - HALF, y + HALF]], at = f => near.map((p, i) => [p[0] + (end[i][0] - p[0]) * f, p[1] + (end[i][1] - p[1]) * f]), way = pts => { g.beginPath(); for (const [i, p] of [...pts, pts[0]].entries()) g[i ? 'lineTo' : 'moveTo'](...p); };
      // four frames on the way: equal steps into the depth, so they come closer to each other
      if (!n) { g.setLineDash(dash); for (const [i, f] of [.36, .6, .77, .9].entries()) { way(at(f)); line(c.far, 1.9 - i * .35); } g.setLineDash([]); }
      // an edge is thick where it is near, and thin where it ends
      g.fillStyle = n ? c.far : c.beam; for (let i = 0; i < 4; i++) { const [a, b] = [near[i], end[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[1] - a[1]) / l * 1.6, v = (a[0] - b[0]) / l * 1.6; g.beginPath(); g.moveTo(a[0] + u, a[1] + v); g.lineTo(b[0] + u * .25, b[1] + v * .25); g.lineTo(b[0] - u * .25, b[1] - v * .25); g.lineTo(a[0] - u, a[1] - v); g.fill(); }
      // the light at the end of it
      way(end); g.fillStyle = c.back; g.fill(); line(c.beam, 1.25); g.fillStyle = c.glow; g.fillRect(x - 13, y - 13, 26, 26); g.fillStyle = c.beam; g.fillRect(x - 10, y - 10, 20, 20);
    }
    g.globalCompositeOperation = 'destination-out'; // the lines go dim behind a word, softly from its sides
    for (const [x, y, w, h] of words) if (w > 10) for (let i = 0; i < 6; i++) { g.globalAlpha = .34; g.beginPath(); g.roundRect(x - 5 + i * 2, y - 5 + i * 2, w + 10 - i * 4, h + 10 - i * 4, 8); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  },
};
