// rdr: the bloom side. Time goes to the left from the playhead, 60 px in a second; a voice needs 0.35 s to glide to its note, on the curve of the app (3x² - 2x³).
const HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'], SPEED = 0.06, GLIDE = 350, FADE = 700, FAN = 90, OPEN = 180, kept = new WeakMap();
const ease = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const glide = (v, now, still) => still ? v.to : v.from + (v.to - v.from) * ease((now - v.since) / GLIDE);
const aim = (v, to, now, still) => { if (v.to !== to) Object.assign(v, { from: glide(v, now, still), to, since: now }); };
function sized(canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight, k = devicePixelRatio || 1, g = canvas.getContext('2d');
  if (canvas.width !== Math.round(w * k)) canvas.width = Math.round(w * k);
  if (canvas.height !== Math.round(h * k)) canvas.height = Math.round(h * k);
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
  return [g, w, h];
}
export const look = {
  frame(part, fingers, still, now) {
    const surface = part.querySelector('.stage'), box = surface.getBoundingClientRect(), [g, W, H] = sized(surface.querySelector('canvas')), style = getComputedStyle(part);
    if (!W) return;
    const colour = n => style.getPropertyValue(`--${n}`).trim(), hues = HUES.map(colour), tx = colour('tx'), dim = +colour('future');
    const lanes = [...part.querySelectorAll('[data-el="lane"]')].map(el => { const r = el.getBoundingClientRect(); return { el, y: r.top + r.height / 2 - box.top - surface.clientTop, wide: el.hasAttribute('data-wide') }; });
    const on = kept.get(part) ?? kept.set(part, { voices: [], hands: new Map(), size: '' }).get(part), chord = lanes.filter(l => l.wide), size = `${W} ${H}`;
    if (on.size !== size) { on.size = size; on.voices = []; } // another size is no other chord
    chord.forEach((l, i) => { const v = on.voices[i] ??= { from: l.y, to: l.y, since: 0 }; aim(v, l.y, now, still); });
    on.voices.length = chord.length;
    // the hands: each has its voice, and what it wrote
    for (const f of fingers) {
      const y = lanes.find(l => l.el === f.lane)?.y ?? (1 - f.y) * H;
      let h = on.hands.get(f.slot);
      if (!h || h.up) on.hands.set(f.slot, h = { from: y, to: y, since: 0, line: [], born: now });
      aim(h, y, now, still);
      h.x = f.x * W; h.at = (1 - f.y) * H; h.y = glide(h, now, still); h.hue = f.slot * 3 % 6;
      h.line.push([now, h.y]);
      while (h.line.length > 2 && (now - h.line[1][0]) * SPEED > W) h.line.shift();
    }
    for (const [slot, h] of on.hands) if (!fingers.some(f => f.slot === slot)) { h.up ??= now; if (still || now - h.up > FADE) on.hands.delete(slot); }
    // the playhead is where the hand is; with no hand in the middle, as in the app
    const last = fingers.toSorted((a, b) => b.turn - a.turn)[0], x0 = last ? last.x * W : W / 2, lead = last && on.hands.get(last.slot), open = !last ? 0 : still ? 1 : ease((now - lead.born) / OPEN);
    g.lineJoin = 'round';
    on.voices.forEach((v, i) => {
      const y = glide(v, now, still), sounds = fingers.some(f => f.lane === chord[i].el);
      g.strokeStyle = hues[i % 6];
      for (const [a, b, alpha, width] of [[0, x0, 0.9, 1.6], [x0, W, dim, 1.2]]) { g.globalAlpha = sounds ? 1 : last ? 0.55 : alpha; g.lineWidth = sounds ? width + 1.4 : width; g.beginPath(); 
        // the chord opens from the hand
        if (a && open) { const from = y + (lead.y - y) * open; g.moveTo(a, from); for (let n = 1; n <= 20; n++) g.lineTo(a + FAN * n / 20, from + (y - from) * ease(n / 20)); } else g.moveTo(a, y);
        g.lineTo(Math.max(b, a && open ? a + FAN : 0), y); g.stroke(); }
      if (!last) { g.globalAlpha = 1; g.fillStyle = hues[i % 6]; g.fillRect(Math.round(x0) - 3, Math.round(y) - 3, 7, 7); }
    });
    g.globalAlpha = 1; g.lineWidth = 1;
    g.strokeStyle = colour('sweep');
    for (const x of last ? fingers.map(f => f.x * W) : [x0]) { g.beginPath(); g.moveTo(Math.round(x) + 0.5, 0); g.lineTo(Math.round(x) + 0.5, H); g.stroke(); }
    const hand = colour('orange');
    for (const h of on.hands.values()) {
      const out = h.up ? 1 - (now - h.up) / FADE : 1;
      g.strokeStyle = hand; g.lineWidth = 3; g.globalAlpha = Math.max(0, out);
      g.beginPath(); g.moveTo(h.x - (h.up ? (now - h.up) * SPEED : 0), h.y);
      for (let i = h.line.length - 1; i >= 0; i--) g.lineTo(h.x - (now - h.line[i][0]) * SPEED, h.line[i][1]);
      if (!still) g.stroke();
      g.globalAlpha = 1; g.lineWidth = 1;
      if (h.up) continue;
      // the frame is on the finger, at once; the voice comes after it
      const glow = g.createRadialGradient(h.x, h.y, 0, h.x, h.y, 60);
      glow.addColorStop(0, `color-mix(in srgb, ${hand} ${colour('halo')}, transparent)`); glow.addColorStop(1, 'transparent');
      g.fillStyle = glow; g.fillRect(h.x - 60, h.y - 60, 120, 120);
      g.strokeStyle = tx; g.fillStyle = hand; g.fillRect(Math.round(h.x) - 4, Math.round(h.y) - 4, 9, 9);
      g.strokeRect(Math.round(h.x) - 28.5, Math.round(h.at) - 28.5, 57, 57);
    }
    strip(part, lanes, fingers, tx, colour);
    return on.hands.size > 0 || on.voices.some(v => now - v.since < GLIDE && !still);
  },
};
// the strip of the app: a ruler of pitches, those of the chord taller, the root a tall mark, a square for each hand
function strip(part, lanes, fingers, tx, colour) {
  const [g, w] = sized(part.querySelector('.ruler')), values = lanes.map((l, i) => Number.isFinite(+l.el.dataset.value) ? +l.el.dataset.value : i), lo = Math.min(...values) - 3, hi = Math.max(...values) + 3, X = v => 10 + (w - 20) * (v - lo) / (hi - lo);
  for (let n = Math.ceil(lo); n <= hi; n++) { const i = values.indexOf(n), wide = lanes[i]?.wide; g.fillStyle = colour(wide ? 'note-line' : 'range'); g.fillRect(Math.round(X(n)), wide ? 5 : 10, 1, wide ? 16 : 6); }
  g.fillStyle = tx; g.fillRect(Math.round(X(values[0])) - 4, 4, 9, 18);
  for (const f of fingers) { const i = lanes.findIndex(l => l.el === f.lane); if (i >= 0) { g.fillStyle = colour('orange'); g.fillRect(Math.round(X(values[i])) - 5, 8, 11, 11); } }
}
