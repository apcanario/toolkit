// tube: the shaft. Its far end is at the first finger that is down, else at the value. A second finger has its own far end, and the lines to it.
const INKS = ['beam', 'far', 'hot', 'glow', 'back', 'lit'], HALF = 16;
export const look = {
  frame(part, fingers) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), s = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, s.getPropertyValue(`--${n}`).trim()]));
    if (!W || INKS.some(n => !c[n])) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    const put = f => [Math.min(W - HALF, Math.max(HALF, f.x * W)), Math.min(H - HALF, Math.max(HALF, (1 - f.y) * H))], line = (ink, wide, alpha = 1) => { g.strokeStyle = ink; g.lineWidth = wide; g.globalAlpha = alpha; g.stroke(); g.globalAlpha = 1; };
    const ends = fingers.length ? fingers.map(put) : [put({ x: +s.getPropertyValue('--x') || 0, y: +s.getPropertyValue('--y') || 0 })];
    for (const [n, [x, y]] of ends.entries()) {
      const near = [[0, 0], [W, 0], [W, H], [0, H]], end = [[x - HALF, y - HALF], [x + HALF, y - HALF], [x + HALF, y + HALF], [x - HALF, y + HALF]], at = f => near.map((p, i) => [p[0] + (end[i][0] - p[0]) * f, p[1] + (end[i][1] - p[1]) * f]), way = pts => { g.beginPath(); for (const [i, p] of [...pts, pts[0]].entries()) g[i ? 'lineTo' : 'moveTo'](...p); };
      // four frames on the way: equal steps into the depth, so they come closer to each other
      if (!n) for (const [i, f] of [.36, .6, .77, .9].entries()) { way(at(f)); line(c.far, 1.5 - i * .15); }
      g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(...near[i]); g.lineTo(...end[i]); } line(n ? c.far : c.beam, 1.25);
      way(end); g.fillStyle = c.back; g.fill(); g.fillStyle = c.lit; g.fill(); line(c.glow, 9); line(c.beam, 2.5); g.fillStyle = c.hot; for (const p of end) { g.beginPath(); g.arc(...p, 2.6, 0, 7); g.fill(); }
    }
  },
};
