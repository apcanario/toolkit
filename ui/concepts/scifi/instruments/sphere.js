// scifi: a round sheet of glass, seen through. What is in front is white, what is at the far side is dim.
const TAU = Math.PI * 2;
export const look = {
  frame(part, b) {
    const { g, R } = b, cut = b.ink('--cut'), second = b.ink('--second'), third = b.ink('--third');
    if (!cut || !second) return true; // the colours come with the style sheet
    const disc = (ink, dx, dy, r) => { g.fillStyle = ink; g.beginPath(); g.arc(dx, dy, r, 0, TAU); g.fill(); };
    g.globalAlpha = 1;
    // the two sheets behind it, and the clear one; its light is at the foot by night and over it by day, as --pool-at says
    disc(third, 11, -11, R - 1); disc(second, 6, -6, R); disc(b.ink('--air'), 0, 0, R); disc(b.ink('--clear'), 0, 0, R);
    const foot = b.ink('--pool-at') === '0deg', pool = g.createLinearGradient(0, foot ? R : -R, 0, foot ? 0 : R * 0.2); pool.addColorStop(0, b.ink('--pool')); pool.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.globalAlpha = 0.7; disc(pool, 0, 0, R); g.globalAlpha = 1;
    const sign = (k, more, dx = 0, dy = 0) => (g, x, y, r, i) => b.sign(g, b.group[i], x + dx, y + dy, r * k + more), own = i => b.named[i] && i !== b.chosen, faint = a => b.dim > 0.4 && a < 0.34 ? 0.4 : 1;
    b.dust(g, { colour: () => b.ink('--beam'), sides: 'back', alpha: a => a * 0.5 });
    b.dots(g, { front: false, pick: i => b.named[i], shape: sign(1.3, 0), paint(g) { g.globalAlpha = 1; g.fillStyle = second; g.fill(); } });
    b.dust(g, { colour: () => b.ink('--beam') });
    if (b.links.length) for (const [ink, wide] of [[second, 7], [cut, 3]]) { g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.globalAlpha = 1; g.strokeStyle = ink; g.lineWidth = wide; g.stroke(); }
    b.dots(g, { back: false, pick: own, shape: sign(1.6, 1.5, 3, -3), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = second; g.fill(); } });
    b.dots(g, { back: false, pick: own, shape: sign(1.6, 1.5), paint(g, q, alpha) { g.globalAlpha = faint(alpha); g.fillStyle = cut; g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], plate = (ink, dx, dy, half) => { g.fillStyle = ink; g.fillRect(x + dx - half, y + dy - half, 2 * half, 2 * half); };
      g.strokeStyle = cut; for (const r of b.rings) { g.globalAlpha = Math.min(1, r.alpha * 1.4); g.lineWidth = 3; g.beginPath(); g.arc(x, y, r.r + 9, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; plate(second, 6, -6, 16); plate(b.ink('--clear'), 0, 0, 18); plate(cut, 0, 0, 16);
      g.fillStyle = b.ink('--on-cut'); g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 8); g.fill();
    }
    g.globalAlpha = 1;
  },
};
