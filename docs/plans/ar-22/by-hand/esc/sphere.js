// esc: a ball of glass, half full of the lagoon. The light is at the top left, as on the pan; the water is level at each turn.
const TAU = Math.PI * 2;
export const look = {
  frame(part, b, still, now) {
    const { g, R } = b, fg = b.ink('--fg'), deep = b.ink('--deep'), lit = b.ink('--lit');
    if (!fg || !deep) return true; // the colours come with the style sheet
    const light = part.getRootNode().host?.dataset.mode === 'light', glow = (x, y, r, from, to, stops) => { const c = g.createRadialGradient(x, y, 0, from ?? x, to ?? y, r); for (const [at, colour] of stops) c.addColorStop(at, colour); return c; };
    const white = a => `rgba(255,255,255,${a})`, dark = a => `rgba(${light ? '8,72,98' : '3,30,45'},${a})`;
    const round = r => { g.beginPath(); g.arc(0, 0, r, 0, TAU); };
    // its shade on the page, and the light that goes through it to the foot
    g.save(); g.scale(1, 0.16); g.fillStyle = glow(R * 0.14, R * 6.9, R * 0.95, R * 0.14, R * 6.9, [[0, dark(light ? 0.34 : 0.55)], [1, dark(0)]]); g.fillRect(-R * 1.2, R * 5.6, R * 2.6, R * 2.4); g.restore();
    round(R); g.fillStyle = glow(-R * 0.35, -R * 0.45, R * 1.45, 0, 0, light ? [[0, white(0.92)], [0.55, white(0.42)], [1, white(0.18)]] : [[0, white(0.3)], [0.55, white(0.1)], [1, dark(0.3)]]); g.fill();
    // the water: a level, and what is under it
    g.save(); round(R * 0.965); g.clip();
    const at = R * 0.02, wide = Math.sqrt(0.965 ** 2 - 0.02 ** 2) * R, wave = still ? 0 : now * 0.0009, rise = R * 0.17, sea = () => { for (let i = 0; i <= 24; i++) { const x = -wide + i / 12 * wide; g.lineTo(x, at + Math.sin(i * 0.8 + wave) * R * 0.012 * Math.sin(i / 24 * Math.PI)); } };
    g.beginPath(); sea(); g.lineTo(wide * 1.1, R); g.lineTo(-wide * 1.1, R); g.closePath(); g.fillStyle = deep; g.globalAlpha = 0.6; g.fill();
    g.beginPath(); g.ellipse(0, at, wide, rise, 0, 0, TAU); g.fillStyle = white(light ? 0.42 : 0.2); g.globalAlpha = 1; g.fill();
    g.fillStyle = glow(R * 0.25, R * 0.75, R * 0.95, 0, R * 0.9, [[0, white(light ? 0.55 : 0.26)], [1, white(0)]]); g.fillRect(-R, 0, 2 * R, R);
    g.restore();
    const thread = (front, alpha) => { if (!b.links.length) return; g.strokeStyle = light ? 'white' : fg; g.lineCap = 'round'; g.beginPath(); for (const l of b.links) b.bow(g, l, front); if (b.slow < 2) { g.globalAlpha = alpha * (light ? 0.8 : 0.4); g.lineWidth = 4; g.stroke(); } g.strokeStyle = light ? lit : fg; g.globalAlpha = alpha * 0.85; g.lineWidth = 1.2; g.stroke(); };
    // the quiet arcs: hairs of light, drowned behind
    const hair = (front, alpha) => { g.strokeStyle = fg; g.lineWidth = 1; g.globalAlpha = alpha * b.hush; g.beginPath(); b.quiet(g, front); g.stroke(); };
    hair(false, 0.06); thread(false, 0.24);
    b.dots(g, { front: false, pick: i => b.named[i], paint(g, q, alpha) { g.globalAlpha = Math.min(0.5, alpha * 1.5); g.fillStyle = fg; g.fill(); } });
    hair(true, light ? 0.2 : 0.24); thread(true, 0.85);
    b.dust(g, { sides: 'both', colour: () => fg, alpha: (a, i) => b.z[i] < 0 ? Math.min(0.5, a * 1.5) : a * 0.8 });
    // the pearls: the body, then the light on all of them
    const pearls = i => b.named[i] && i !== b.chosen, big = k => (g, x, y, r, i) => { const R = r * 1.5 + 0.8, X = x - k * R * 0.3, Y = y - k * R * 0.34; if (!k) b.form(g, i, X, Y, R); else if (!b.state[i]) { g.moveTo(X + R * 0.42, Y); g.arc(X, Y, R * 0.42, 0, TAU); } };
    b.dots(g, { back: false, pick: pearls, shape: big(0), paint(g, q, alpha) { g.globalAlpha = Math.min(1, alpha * 1.25); g.fillStyle = b.hue(q); g.fill(); } });
    b.dots(g, { back: false, pick: pearls, shape: big(1), paint(g, q, alpha) { g.globalAlpha = Math.min(1, alpha * 1.1); g.fillStyle = white(0.8); g.fill(); } });
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], r = b.r[b.chosen] * 1.5 + 4;
      g.strokeStyle = b.ink('--ring'); g.lineWidth = 1.5; for (const ring of b.rings) { g.globalAlpha = Math.min(1, ring.alpha * 1.3); g.beginPath(); g.arc(x, y, ring.r + 4, 0, TAU); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = lit; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = white(0.85); g.beginPath(); g.arc(x - r * 0.3, y - r * 0.34, r * 0.3, 0, TAU); g.fill();
    }
    // the front of the glass: its edge, the window at the top left, a light that comes back at the foot right
    g.globalAlpha = 1;
    round(R); g.fillStyle = glow(0, 0, R, 0, 0, [[0.8, white(0)], [0.95, white(light ? 0.3 : 0.1)], [1, white(light ? 0.8 : 0.36)]]); g.fill();
    g.strokeStyle = white(light ? 0.95 : 0.55); g.lineWidth = 1.2; round(R); g.stroke();
    g.save(); g.rotate(-0.72); g.beginPath(); g.ellipse(0, -R * 0.79, R * 0.36, R * 0.1, 0, 0, TAU); g.fillStyle = white(light ? 0.95 : 0.5); g.fill(); g.restore();
    g.lineCap = 'round'; g.lineWidth = R * 0.035; g.strokeStyle = white(light ? 0.9 : 0.34); g.beginPath(); g.arc(0, 0, R * 0.9, 0.42, 1.12); g.stroke();
    return !still && b.R > 0 && part.dataset.rest === undefined && part.dataset.turn !== 'off';
  },
};
