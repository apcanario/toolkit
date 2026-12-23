// scifi: the beams. One that is held swings at the right of the hand, fast when that part is short; one that is let go swings out in 0.5 s. 3 px at most, inside its lane.
const TURN = Math.PI * 2, REST = 500, WIDEST = 3, harps = new WeakMap();
export const look = {
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), top = canvas.getBoundingClientRect().top;
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const s = getComputedStyle(part), beam = s.getPropertyValue('--beam').trim(), trace = s.getPropertyValue('--trace').trim(), words = s.getPropertyValue('--words').trim(), beams = harps.get(part) ?? harps.set(part, new WeakMap()).get(part);
    g.fillStyle = beam; g.fillRect(0, 0, 2, H); g.fillRect(W - 2, 0, 2, H);
    let swings = false;
    for (const el of part.querySelectorAll('[data-el="lane"]')) {
      const r = el.getBoundingClientRect(), y = r.top + r.height / 2 - top, wide = el.hasAttribute('data-wide'), xs = fingers.filter(f => f.lane === el).map(f => f.x * W), b = beams.get(el) ?? beams.set(el, {}).get(el);
      if (xs.length) Object.assign(b, { held: true, x: Math.max(...xs) }); else if (b.held) Object.assign(b, { held: false, free: now });
      const loose = !still && !b.held && b.free ? Math.max(0, 1 - (now - b.free) / REST) : 0, big = still ? 0 : b.held ? WIDEST : WIDEST * loose, from = b.held ? b.x : 0, long = W - from;
      if (loose) swings = true;
      g.strokeStyle = b.held ? words : wide ? beam : trace;
      g.lineWidth = b.held ? 2.5 : wide ? 1.5 : 1;
      const first = wide ? 0 : 36; // the name of a note between stands before its beam
      g.beginPath(); g.moveTo(b.held ? Math.min(from, first) : first, y); g.lineTo(Math.max(from, b.held ? 0 : first), y);
      const swing = big * Math.min(1, long / 60) * Math.sin(now / 1000 * TURN * (5 + 9 * (1 - long / W)));
      for (let n = 1; n <= 24; n++) if (from + long * n / 24 > first) g.lineTo(from + long * n / 24, y + swing * Math.sin(Math.PI * n / 24));
      g.stroke();
    }
    return swings;
  },
};
