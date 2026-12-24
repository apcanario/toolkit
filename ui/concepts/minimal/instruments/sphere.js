// minimal: a black disc, and holes in it. The holes lie on the ball, so they get narrow at the edge.
const TAU = Math.PI * 2;
export const look = {
  frame(part, b) {
    const { g, R } = b, ink = b.ink('--ink'), paper = b.ink('--paper'), hand = b.ink('--hand');
    if (!ink || !hand) return true; // the colours come with the style sheet
    const thread = (front, colour, alpha) => { g.strokeStyle = colour; g.lineWidth = 1; g.globalAlpha = alpha * b.hush; g.beginPath(); b.quiet(g, front); g.stroke(); g.globalAlpha = 1; };
    thread(false, ink, 0.12);
    g.globalAlpha = 1; g.fillStyle = ink; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
    // the one step of shade, with a hard edge
    g.globalAlpha = 0.42; g.fillStyle = b.ink('--thin'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(-R * 0.24, -R * 0.26, R * 1.06, 0, TAU, true); g.save(); g.clip('evenodd'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1;
    // a sign that lies on the ball: narrow to the edge, along the way to the middle
    const narrow = (more, k) => (g, x, y, r, i) => {
      const a = Math.atan2(y, x), l = Math.max(0.42, b.z[i]), c = Math.cos(a), s = Math.sin(a), put = (u, w) => { const p = (u * c + w * s) * l, q = -u * s + w * c; return [x + p * c - q * s, y + p * s + q * c]; };
      b.form({ moveTo: (u, w) => g.moveTo(...put(u, w)), lineTo: (u, w) => g.lineTo(...put(u, w)), closePath: () => g.closePath(), arc: (u, w, e) => { g.moveTo(x + c * e * l, y + s * e * l); g.ellipse(x, y, e * l, e, a, 0, TAU); } }, i, 0, 0, r * k + more, b.kindOf(i));
    };
    const far = i => b.dim > 0.5 && !b.near[i];
    b.dust(g, { colour: () => paper, size: 1.1, alpha: (a, i) => a < 0.05 ? 0 : far(i) ? 0.42 : 0.35 + 0.65 * b.z[i] });
    // over the edge of the black the lines are black
    thread(true, paper, 0.48); g.save(); g.beginPath(); g.rect(-b.W, -b.H, 2 * b.W, 2 * b.H); g.arc(0, 0, R, 0, TAU, true); g.clip('evenodd'); thread(true, ink, 0.4); g.restore();
    if (b.links.length) { g.beginPath(); for (const l of b.links) b.bow(g, l, true); g.lineWidth = 4; g.strokeStyle = ink; g.stroke(); g.lineWidth = 1.8; g.strokeStyle = paper; g.stroke(); }
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen && b.alpha[i] > 0.05 && !far(i), shape: narrow(1.2, 1.7), paint(g, q, alpha) { g.globalAlpha = Math.min(1, 0.1 + alpha); // what looks away from the eye is less bright
      g.fillStyle = paper; g.fill(); } });
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen && far(i), shape: narrow(0.4, 1), paint(g) { g.globalAlpha = 1; g.fillStyle = b.ink('--thin'); g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen];
      g.strokeStyle = hand; g.lineWidth = 3; for (const r of b.rings) { g.globalAlpha = r.alpha > 0.12 ? 1 : r.alpha * 8; g.lineWidth = Math.max(0.6, r.alpha * 4.5); g.beginPath(); g.arc(x, y, r.r + 9, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = hand; g.beginPath(); b.sign(g, b.group[b.chosen], x, y, 12); g.fill(); // its group keeps its sign
    }
    g.globalAlpha = 1;
  },
};
