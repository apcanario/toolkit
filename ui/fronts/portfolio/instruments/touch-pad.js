// portfolio: the land is drawn one time, by the markup. Here its lines are drawn again in orange, only inside the contour of each finger. No line of it moves.
const lines = new WeakMap();
export const look = {
  frame(part, fingers) {
    const canvas = part.querySelector('.glow-of'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), land = part.querySelector('.land');
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    if (!fingers.length) return;
    // the land fills the sheet as an svg with `slice` does
    const box = land.viewBox.baseVal, by = Math.max(W / box.width, H / box.height), key = `${W} ${H}`;
    let way = lines.get(land);
    if (way?.key !== key) {
      way = { key, path: new Path2D() };
      const into = new DOMMatrix([by, 0, 0, by, (W - box.width * by) / 2, (H - box.height * by) / 2]);
      for (const p of land.querySelectorAll('path:not(.x, .xo)')) way.path.addPath(new Path2D(p.getAttribute('d')), into);
      lines.set(land, way);
    }
    g.strokeStyle = getComputedStyle(part).getPropertyValue('--orange').trim(); g.lineWidth = 2.2;
    for (const f of fingers) { g.save(); g.beginPath(); g.arc(f.x * W, (1 - f.y) * H, 33, 0, 7); g.clip(); g.stroke(way.path); g.restore(); }
  },
};
