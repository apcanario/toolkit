// rdr: the fingers on the plate, as drawPad() of the app draws them (screen.js:83-89), with a trail of 0.18 s and 48 px at most: that of the app has 0.7 s. The colours are those of the four fingers there: red, green, blue, purple.
const SHORT = 180, LONG = 48;
const COLOURS = ['red', 'green', 'blue', 'purple'], trails = new WeakMap();
export const look = {
  move(part, finger, detail) {
    const all = trails.get(part) ?? trails.set(part, new Map()).get(part);
    if (detail.phase === 'up') return all.delete(finger.slot);
    if (detail.phase === 'down') all.set(finger.slot, { points: [], moved: 0 });
    const t = all.get(finger.slot);
    if (!t) return;
    t.moved = performance.now();
    t.points.push([finger.x, finger.y, t.moved]);
    if (t.points.length > 24) t.points.shift();
  },
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), box = canvas.getBoundingClientRect(), k = devicePixelRatio || 1, W = box.width, H = box.height, g = canvas.getContext('2d');
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const style = getComputedStyle(part), marks = trails.get(part);
    for (const f of fingers) {
      const t = marks?.get(f.slot), x = f.x * W, y = (1 - f.y) * H, col = style.getPropertyValue(`--${COLOURS[f.slot % 4]}`).trim();
      g.strokeStyle = g.fillStyle = col;
      g.lineWidth = 2;
      let way = 0;
      if (t && !still) for (let i = t.points.length - 1; i > 0 && way < LONG; i--) {
        const a = t.points[i - 1], b = t.points[i], v = 1 - (now - b[2]) / SHORT;
        way += Math.hypot((a[0] - b[0]) * W, (a[1] - b[1]) * H);
        if (v <= 0 || way > LONG) break;
        g.globalAlpha = Math.min(1, v) * 0.5;
        g.beginPath(); g.moveTo(a[0] * W, (1 - a[1]) * H); g.lineTo(b[0] * W, (1 - b[1]) * H); g.stroke();
      }
      g.globalAlpha = 1; g.lineWidth = 1;
      // the pitch that sounds: the note, and a third of the way to the finger while it moves
      let sound = y;
      if (f.lane?.dataset.at !== undefined) { const note = (1 - f.lane.style.getPropertyValue('--at')) * H; sound = note + (y - note) * (still ? 0 : 0.34 * Math.exp(-(now - (t?.moved ?? 0)) / 350)); }
      g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke();
      g.fillRect(x - 40, Math.round(sound) - 1, 80, 3); // 44 px in the app: a thumb covers that
    }
  },
};
