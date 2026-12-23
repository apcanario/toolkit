// rstr: the dot screen, on a canvas. No dot moves: a dot is large or small. Flat inks, no fade.
const STEP = 11, REACH = 27, TAU = Math.PI * 2, INKS = ['disk', 'second', 'type', 'sheet'];
export const look = {
  frame(part, fingers) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), style = getComputedStyle(part), c = Object.fromEntries(INKS.map(n => [n, style.getPropertyValue(`--${n}`).trim()]));
    if (!W) return;
    if (!c.disk) return true; // the colours come with the style sheet
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const at = f => [Math.max(8, Math.min(W - 8, f.x * W)), Math.max(8, Math.min(H - 8, (1 - f.y) * H))], own = n => +part.style.getPropertyValue(n), places = fingers.length ? fingers.map(at) : [at({ x: own('--x'), y: own('--y') })];
    const nx = Math.floor(W / STEP), ny = Math.floor(H / STEP), x0 = (W - (nx - 1) * STEP) / 2, y0 = (H - (ny - 1) * STEP) / 2;
    const plates = [...part.querySelectorAll('.set-of')].map(e => [e.offsetLeft - 2, e.offsetTop - 2, e.offsetLeft + e.offsetWidth + 2, e.offsetTop + e.offsetHeight + 2]);
    /** The screen in one ink: how large a dot is comes from the nearest focus. off: the slip of the print, small: the dots that are far from it. */
    const screen = (ink, off, small) => {
      g.fillStyle = ink; g.beginPath();
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = x0 + i * STEP, y = y0 + j * STEP, far = Math.min(...places.map(([px, py]) => Math.hypot(x - px, y - py))), r = far < REACH ? STEP * 0.62 * (1 - far / REACH) ** 0.45 : small;
        if (r > 0.4 && !(r === small && plates.some(([l, t, a, b]) => x > l && x < a && y > t && y < b))) { g.moveTo(x + off + r, y + off); g.arc(x + off, y + off, r, 0, TAU); }
      }
      g.fill();
    };
    if (fingers.length) screen(c.second, 2.5, 0);
    screen(c.disk, 0, 1.1);
    if (fingers.length) screen(c.second, 0, 0);
    // the mark of the printer: a cross in its ring where the value stays, and the ring alone round a finger
    g.lineWidth = 1.2;
    for (const [px, py] of places) {
      const x = Math.round(px) + 0.5, y = Math.round(py) + 0.5, cross = (arm, ink) => { g.strokeStyle = ink; g.beginPath(); g.moveTo(x - arm, y); g.lineTo(x + arm, y); g.moveTo(x, y - arm); g.lineTo(x, y + arm); g.stroke(); };
      if (!fingers.length) { cross(30, c.type); g.lineWidth = 2; cross(17, c.sheet); g.lineWidth = 1.2; }
      g.strokeStyle = c.type; g.beginPath(); g.arc(x, y, fingers.length ? 31 : 21, 0, TAU); g.stroke();
    }
  },
};
