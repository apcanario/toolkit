// rdr: the voices of the bloom side, with the playhead where the hand is (screen.js:62-70). No line moves; with no hand the playhead is in the middle, as in the app, and with the keys it is at their place.
const HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
export const look = {
  frame(part, fingers) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = devicePixelRatio || 1, g = canvas.getContext('2d'), top = canvas.getBoundingClientRect().top;
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const style = getComputedStyle(part), colour = n => style.getPropertyValue(`--${n}`).trim(), tx = colour('tx'), dim = +colour('future'), middle = el => { const r = el.getBoundingClientRect(); return Math.round(r.top + r.height / 2 - top); };
    const chord = [...part.querySelectorAll('[data-wide]')], last = fingers.toSorted((a, b) => b.turn - a.turn)[0], x0 = last ? last.x * W : part.dataset.focus ? part.style.getPropertyValue('--x') * W : W / 2;
    chord.forEach((el, i) => {
      const y = middle(el), sounds = fingers.some(f => f.lane === el);
      g.strokeStyle = g.fillStyle = colour(HUES[i % 6]);
      for (const [a, b, alpha, width] of [[0, x0, 0.9, 1.6], [x0, W, dim, 1.2]]) { g.globalAlpha = sounds ? 1 : alpha; g.lineWidth = sounds ? width + 1.4 : width; g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); }
      g.globalAlpha = 1;
      if (!last) g.fillRect(Math.round(x0) - 3, y - 3, 7, 7);
    });
    g.lineWidth = 1;
    for (const x of last ? fingers.map(f => f.x * W) : [x0]) { g.strokeStyle = colour('sweep'); g.beginPath(); g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, H); g.stroke(); }
    for (const f of fingers) {
      const x = f.x * W, y = f.lane ? middle(f.lane) : (1 - f.y) * H, i = chord.indexOf(f.lane), hue = i < 0 ? tx : colour(HUES[i % 6]), glow = g.createRadialGradient(x, y, 0, x, y, 30);
      glow.addColorStop(0, `color-mix(in srgb, ${hue} ${colour('halo')}, transparent)`); glow.addColorStop(1, 'transparent');
      g.fillStyle = glow; g.fillRect(x - 30, y - 30, 60, 60);
      // a note between two of the chord has its own line while it sounds
      if (i < 0) { g.strokeStyle = tx; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(34, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); g.globalAlpha = 1; }
      g.fillStyle = hue; g.fillRect(Math.round(x) - 4, y - 4, 9, 9);
      g.strokeStyle = tx; g.strokeRect(Math.round(x) - 28.5, Math.round((1 - f.y) * H) - 28.5, 57, 57);
    }
  },
};
