// tube: the traces. One that is held swings on the right of the hand, and after the hand its swing goes out in 0.5 s. 4 px at most, inside its lane.
const TURN = Math.PI * 2, REST = 500, WIDEST = 4, all = new WeakMap();
export const look = {
  frame(part, fingers, still, now) {
    const canvas = part.querySelector('canvas'), W = canvas.clientWidth, H = canvas.clientHeight, k = Math.min(2, devicePixelRatio || 1), g = canvas.getContext('2d'), top = canvas.getBoundingClientRect().top;
    if (!W) return;
    const lanes = [...part.querySelectorAll('[data-el="lane"]')].map(el => { const r = el.getBoundingClientRect(); return { el, y: r.top + r.height / 2 - top, wide: el.hasAttribute('data-wide'), xs: fingers.filter(f => f.lane === el).map(f => f.x * W) }; });
    const s = getComputedStyle(part), [beam, far, hot, glow, signal] = ['beam', 'far', 'hot', 'glow', 'signal'].map(n => s.getPropertyValue(`--${n}`).trim()), lip = parseFloat(s.getPropertyValue('--lip')) || 0, mine = all.get(part) ?? all.set(part, new WeakMap()).get(part);
    if (canvas.width !== Math.round(W * k)) canvas.width = Math.round(W * k);
    if (canvas.height !== Math.round(H * k)) canvas.height = Math.round(H * k);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    let swings = false;
    for (const { el, y, wide, xs } of lanes) {
      const b = mine.get(el) ?? mine.set(el, {}).get(el);
      if (xs.length) Object.assign(b, { held: true, x: Math.max(...xs) }); else if (b.held) Object.assign(b, { held: false, free: now });
      const loose = !still && !b.held && b.free ? Math.max(0, 1 - (now - b.free) / REST) : 0, big = still ? 0 : b.held ? WIDEST : WIDEST * loose, from = b.held ? b.x : 0, long = W - from, first = wide ? 0 : 40; // the name of a note between stands before its trace
      if (loose) swings = true;
      g.beginPath(); g.moveTo(b.held ? Math.min(from, first) : first, y); g.lineTo(Math.max(from, b.held ? 0 : first), y);
      const swing = big * Math.min(1, long / 60) * Math.sin(now / 1000 * TURN * (5 + 9 * (1 - long / W)));
      for (let n = 1; n <= 48; n++) if (from + long * n / 48 > first) g.lineTo(from + long * n / 48, y + swing * Math.sin(Math.PI * n / 48) * Math.cos(n * .8));
      if (wide || b.held) { g.strokeStyle = glow; if (lip) { g.save(); g.translate(0, lip); g.lineWidth = 2; g.stroke(); g.restore(); } else { g.lineWidth = 8; g.stroke(); } }
      g.strokeStyle = b.held ? signal : wide ? beam : far; g.lineWidth = b.held ? 3 : wide ? 2 : 1; g.stroke();
      if (wide) { g.fillStyle = hot; for (const x of [2, W - 2]) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } }
    }
    return swings;
  },
};
