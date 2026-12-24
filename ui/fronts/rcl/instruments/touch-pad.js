// rcl: the sphere, on a canvas, turned by the two values. It goes to its place softly and then nothing runs; with less motion it is there at once.
const TAU = Math.PI * 2, COUNT = 150, turned = new WeakMap();
const POINTS = Array.from({ length: COUNT }, (_, i) => { const y = 1 - 2 * (i + 0.5) / COUNT, a = i * Math.PI * (3 - Math.sqrt(5)), w = Math.sqrt(1 - y * y); return [w * Math.cos(a), y, w * Math.sin(a), [0.8, 1.5, 1, 2.1, 1.2][i * 7 % 5]]; });
export const look = {
  frame(part, fingers, still) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), style = getComputedStyle(canvas), [ink, back] = ['--fg', '--back'].map(n => style.getPropertyValue(n).trim());
    if (!W) return false;
    if (!ink) return true; // the colours come with the style sheet
    const own = n => +part.style.getPropertyValue(n) || 0, to = [(own('--x') - 0.5) * 3.4, (own('--y') - 0.5) * 2.2], was = still ? to : turned.get(part) ?? to, now = was.map((v, i) => Math.abs(to[i] - v) < 0.004 ? to[i] : v + (to[i] - v) * 0.22);
    turned.set(part, now);
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    const g = canvas.getContext('2d'), R = Math.min(W, H) * 0.36, [ya, xa] = now, [cy, sy, cx, sx] = [Math.cos(ya), Math.sin(ya), Math.cos(xa), Math.sin(xa)];
    const turn = ([x, y, z]) => { const a = x * cy + z * sy, b = z * cy - x * sy; return [a, y * cx + b * sx, b * cx - y * sx]; };
    g.setTransform(k, 0, 0, k, W / 2 * k, H / 2 * k); g.clearRect(-W, -H, 2 * W, 2 * H);
    g.fillStyle = g.strokeStyle = ink; g.lineWidth = 1;
    g.globalAlpha = 0.55; g.beginPath(); g.arc(0, 0, R * 1.1, 0, TAU); g.stroke();
    g.globalAlpha = 1;
    const ring = behind => { g.strokeStyle = behind ? back : ink; g.beginPath(); let on = false; for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, v = turn([Math.cos(a) * 1.1, Math.sin(a) * 0.42, Math.sin(a) * 1.016]); if (v[2] < 0 === behind) { g[on ? 'lineTo' : 'moveTo'](v[0] * R, v[1] * R); on = true; } else on = false; } g.stroke(); };
    ring(true);
    for (const [[x, y, z], r] of POINTS.map(p => [turn(p), p[3]]).sort((a, b) => a[0][2] - b[0][2])) { g.fillStyle = z < 0 ? back : ink; g.beginPath(); g.arc(x * R, y * R, r * R / 62 * (z < 0 ? 0.6 : 0.6 + 0.6 * z), 0, TAU); g.fill(); }
    ring(false);
    return now.some((v, i) => v !== to[i]);
  },
};
