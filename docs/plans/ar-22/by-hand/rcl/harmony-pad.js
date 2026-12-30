// rcl: the circles of the sphere, one for each lane, on a canvas, at the right of the names. The first finger turns them; when all are up they go back, and then nothing runs. With less motion they are there at once.
const TAU = Math.PI * 2, turned = new WeakMap(), began = new WeakMap();
export const look = {
  frame(part, fingers, still) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), style = getComputedStyle(canvas), [ink, red, back] = ['--fg', '--red', '--back'].map(n => style.getPropertyValue(n).trim());
    if (!W) return false;
    if (!ink) return true; // the colours come with the style sheet
    if (!fingers.length) began.delete(part); else if (!began.has(part)) began.set(part, fingers[0].x);
    const to = fingers.length ? (fingers[0].x - began.get(part)) * 1.6 : 0, was = still ? to : turned.get(part) ?? 0, now = Math.abs(to - was) < 0.004 ? to : was + (to - was) * 0.22;
    turned.set(part, now);
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    const g = canvas.getContext('2d'), R = H / 2 - 4, mid = 94 + R - W / 2; // a true circle: where the pad is narrow its edge goes out of the picture
    g.setTransform(k, 0, 0, k, W / 2 * k, H / 2 * k); g.clearRect(-W, -H, 2 * W, 2 * H);
    g.strokeStyle = ink; g.lineWidth = 1; g.globalAlpha = 0.55; g.beginPath(); g.arc(mid, 0, R, 0, TAU); g.stroke(); g.globalAlpha = 1;
    for (const lane of part.querySelectorAll('[data-el="lane"]')) {
      const y = lane.offsetTop + lane.offsetHeight / 2 - H / 2, half = Math.sqrt(Math.max(0, R * R - y * y)) - 9, large = lane.hasAttribute('data-wide'), front = lane.hasAttribute('data-hit') ? red : ink, count = Math.max(5, Math.round(half * TAU / 52) * 2 + 1); // as far apart on each circle
      for (let i = 0; i < count; i++) {
        const a = (i + 0.5) / count * TAU + now, z = Math.cos(a), x = mid + Math.sin(a) * half;
        if (z < 0 && !large) continue; // the small ones behind would be dust
        g.fillStyle = z < 0 ? back : front; g.beginPath(); g.arc(x, y + z * 4, (large ? 4.4 : 1.9) * (z < 0 ? 0.5 : 0.45 + 0.6 * z), 0, TAU); g.fill();
      }
    }
    return now !== to;
  },
};
