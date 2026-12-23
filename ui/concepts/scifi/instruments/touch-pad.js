// scifi: the cloth. Each finger is a weight on a net of lines; a weight that is let go is on a spring to the place of the value.
const STEP = 26, STIFF = 190, LOSS = 11, cloths = new WeakMap();
const colours = part => { const s = getComputedStyle(part); return n => s.getPropertyValue(`--${n}`).trim(); };
export const look = {
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d');
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    const on = cloths.get(part) ?? cloths.set(part, { weights: new Map(), then: now }).get(part), dt = Math.min(0.034, (now - on.then) / 1000), surface = canvas.parentElement;
    on.then = now;
    for (const f of fingers) {
      const w = on.weights.get(f.slot) ?? on.weights.set(f.slot, { deep: 0 }).get(f.slot);
      Object.assign(w, { x: f.x, y: 1 - f.y, vx: 0, vy: 0, held: true, deep: still ? 1 : w.deep + (1 - w.deep) * Math.min(1, dt * 22) });
    }
    const home = { x: +part.style.getPropertyValue('--x'), y: 1 - part.style.getPropertyValue('--y') };
    for (const [slot, w] of on.weights) {
      if (fingers.some(f => f.slot === slot)) continue;
      if (still) { on.weights.delete(slot); continue; }
      // two steps for each frame: the spring does not run away on a slow machine
      for (let i = 0; i < 2; i++) for (const a of ['x', 'y']) { const v = `v${a}`; w[v] += ((home[a] - w[a]) * STIFF - w[v] * LOSS) * dt / 2; w[a] += w[v] * dt / 2; }
      w.held = false; w.deep *= Math.exp(-dt * 3.4);
      if (w.deep < 0.03) on.weights.delete(slot);
    }
    const last = fingers.toSorted((a, b) => b.turn - a.turn)[0], lead = last ? on.weights.get(last.slot) : [...on.weights.values()].at(-1);
    // the hands on the scales go with the weight, also on its way back
    if (lead) { surface.style.setProperty('--px', Math.min(1, Math.max(0, lead.x))); surface.style.setProperty('--py', Math.min(1, Math.max(0, 1 - lead.y))); } else { surface.style.removeProperty('--px'); surface.style.removeProperty('--py'); }
    const near = fingers.some(f => f.x < 0.5 && f.y > 0.6) ? 'top' : fingers.some(f => f.x > 0.5 && f.y < 0.4) ? 'foot' : '';
    if (surface.dataset.near !== near) surface.dataset.near = near;
    const c = colours(part), weights = [...on.weights.values()].map(w => ({ ...w, x: w.x * W, y: w.y * H })), wide = Math.min(W, H) * 0.24, two = 2 * wide * wide;
    if (!weights.length) weights.push({ x: home.x * W, y: home.y * H, deep: 0.16 });
    // the frame holds the edges of the cloth
    const hem = (v, all) => Math.min(1, Math.min(v, all - v) / (all * 0.16));
    const pull = (x, y) => { let dx = 0, dy = 0; for (const w of weights) { const ax = w.x - x, ay = w.y - y, s = w.deep * 0.62 * Math.exp(-(ax * ax + ay * ay) / two); dx += ax * s; dy += ay * s; } return [x + dx * hem(x, W), y + dy * hem(y, H)]; };
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const nx = Math.round(W / STEP), ny = Math.round(H / STEP), net = new Path2D();
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny * 3; j++) net[j ? 'lineTo' : 'moveTo'](...pull(i / nx * W, j / ny / 3 * H));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx * 3; i++) net[i ? 'lineTo' : 'moveTo'](...pull(i / nx / 3 * W, j / ny * H));
    g.lineWidth = 1; g.globalAlpha = 0.55; g.strokeStyle = c('trace'); g.stroke(net);
    // the same net again, in the full light, near each weight
    for (const w of weights) {
      const near = g.createRadialGradient(w.x, w.y, 0, w.x, w.y, wide * 1.9), beam = c('beam');
      near.addColorStop(0, beam); near.addColorStop(0.35, `color-mix(in srgb, ${beam} 70%, transparent)`); near.addColorStop(1, 'transparent');
      g.globalAlpha = Math.min(1, w.deep * 1.1); g.strokeStyle = near; g.lineWidth = 1.5; g.stroke(net);
    }
    g.globalAlpha = 1;
    return on.weights.size > 0;
  },
};
