// scifi: the net. No line of it moves; the light of a finger is on it, and fades in 0.2 s when the finger goes.
const STEP = 26, FADE = 200, nets = new WeakMap();
export const look = {
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d');
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    const lights = nets.get(part) ?? nets.set(part, new Map()).get(part), s = getComputedStyle(part), beam = s.getPropertyValue('--beam').trim(), nx = Math.round(W / STEP), ny = Math.round(H / STEP), net = new Path2D();
    for (const f of fingers) lights.set(f.slot, { x: f.x * W, y: (1 - f.y) * H });
    for (const [slot, l] of lights) if (!fingers.some(f => f.slot === slot)) { l.gone ??= now; if (still || now - l.gone > FADE) lights.delete(slot); }
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    for (let i = 1; i < nx; i++) { const x = Math.round(i / nx * W) + 0.5; net.moveTo(x, 0); net.lineTo(x, H); }
    for (let j = 1; j < ny; j++) { const y = Math.round(j / ny * H) + 0.5; net.moveTo(0, y); net.lineTo(W, y); }
    g.lineWidth = 1; g.globalAlpha = 0.45; g.strokeStyle = s.getPropertyValue('--trace').trim(); g.stroke(net);
    for (const l of lights.values()) {
      const near = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, 76);
      near.addColorStop(0, beam); near.addColorStop(0.4, `color-mix(in srgb, ${beam} 55%, transparent)`); near.addColorStop(1, 'transparent');
      g.globalAlpha = l.gone ? 0.85 * (1 - (now - l.gone) / FADE) : 0.85; g.strokeStyle = near; g.lineWidth = 1.5; g.stroke(net);
    }
    g.globalAlpha = 1;
    return [...lights.values()].some(l => l.gone);
  },
};
