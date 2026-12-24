// scifi: the ground is rings round one centre. Where a finger comes down one ring goes out, 0.4 s. The two rings round the finger are in touch-pad.css.
const LONG = 400, rings = new WeakMap();
export const look = {
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d');
    if (!W) return;
    const own = rings.get(part) ?? rings.set(part, new Map()).get(part), [live, faint, soft] = ['--live', '--faint', '--soft'].map(n => getComputedStyle(part).getPropertyValue(n).trim());
    if (!live || !faint) return true; // the colours come with the style sheet
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    for (const slot of own.keys()) if (!fingers.some(f => f.slot === slot)) own.delete(slot);
    for (const f of fingers) if (!own.has(f.slot)) own.set(f.slot, { x: f.x * W, y: (1 - f.y) * H, from: now });
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const x0 = W / 2, y0 = H / 2, far = Math.hypot(x0, y0);
    g.lineWidth = 1; g.strokeStyle = faint; g.beginPath(); for (let r = 48; r < far; r += 48) { g.moveTo(x0 + r, y0); g.arc(x0, y0, r, 0, Math.PI * 2); } g.stroke();
    g.strokeStyle = soft; g.beginPath(); for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r = 144, to = i % 6 ? 149 : 154; g.moveTo(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r); g.lineTo(x0 + Math.cos(a) * to, y0 + Math.sin(a) * to); } g.stroke();
    if (still) return;
    let goes = false;
    g.strokeStyle = live; g.lineWidth = 1.6;
    for (const { x, y, from } of own.values()) {
      const t = Math.max(0, now - from) / LONG;
      if (t >= 1) continue;
      goes = true; g.globalAlpha = 1 - t; g.beginPath(); g.arc(x, y, 62 + 58 * t, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;
    return goes;
  },
};
