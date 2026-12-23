// scifi: the beams. A beam that is held goes from post to hand to post, and swings at the right of the hand; one that is let go swings between its posts and comes to rest.
const TURN = Math.PI * 2, REST = 1500, harps = new WeakMap();
export const look = {
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), top = canvas.getBoundingClientRect().top;
    if (!W) return;
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    const s = getComputedStyle(part), beam = s.getPropertyValue('--beam').trim(), trace = s.getPropertyValue('--trace').trim(), words = s.getPropertyValue('--words').trim();
    const beams = harps.get(part) ?? harps.set(part, new WeakMap()).get(part);
    let swings = false;
    for (const el of part.querySelectorAll('[data-el="lane"]')) {
      const r = el.getBoundingClientRect(), y = r.top + r.height / 2 - top, wide = el.hasAttribute('data-wide'), hand = fingers.filter(f => f.lane === el).sort((a, b) => a.x - b.x), b = beams.get(el) ?? beams.set(el, {}).get(el);
      if (hand.length) {
        if (!b.held) b.since = now;
        Object.assign(b, { held: true, x: hand[0].x * W, off: (1 - hand[0].y) * H - y });
      } else if (b.held) Object.assign(b, { held: false, free: now });
      const loose = !b.held && b.free ? Math.max(0, 1 - (now - b.free) / REST) ** 2 : 0;
      if (loose && !still) swings = true;
      g.strokeStyle = b.held ? words : wide || loose ? beam : trace;
      g.lineWidth = b.held ? 2.5 : wide ? 1.5 : 1;
      g.beginPath(); g.moveTo(0, y);
      if (b.held) {
        const at = [...hand.map(f => [f.x * W, (1 - f.y) * H]), [W, y]];
        g.lineTo(...at[0]);
        // each part after a hand swings: high and fast when it is short
        for (let i = 0; i + 1 < at.length; i++) {
          const [x0, y0] = at[i], [x1, y1] = at[i + 1], long = x1 - x0, big = still ? 0 : Math.min(9, long / 14) * (0.45 + 0.55 * Math.exp(-(now - b.since) / 260)) * Math.sin(now / 1000 * TURN * (5 + 9 * (1 - long / W)));
          for (let n = 1; n <= 24; n++) g.lineTo(x0 + long * n / 24, y0 + (y1 - y0) * n / 24 + big * Math.sin(Math.PI * n / 24));
        }
      } else if (loose && !still) {
        const t = (now - b.free) / 1000, big = (Math.abs(b.off) * 0.6 + 7) * loose * Math.cos(t * TURN * 6) * (Math.sign(b.off) || 1), peak = Math.min(0.9, Math.max(0.1, b.x / W));
        for (let n = 1; n <= 40; n++) { const u = n / 40, form = (u < peak ? u / peak : (1 - u) / (1 - peak)) * loose + Math.sin(Math.PI * u) * (1 - loose); g.lineTo(u * W, y + big * form); }
      } else g.lineTo(W, y);
      g.stroke();
    }
    return swings;
  },
};
