// rlx: the ball is knocked out of the rack, and what touches it gives way. All in whole dots, twelve pictures a second at the most.
const moves = new WeakMap(), RING = 1400;
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
/** Frames that stand and then jump: [part of the time, x, y] in dots. */
const jumps = (list, dot, more = {}) => list.map(([offset, x, y]) => ({ offset, transform: `translate(${Math.round(x) * dot}px, ${Math.round(y) * dot}px)`, easing: 'step-end', ...more }));
export const look = {
  hit(field, note, still) {
    const ball = field.querySelector('.ball-of'), name = field.querySelector('.no'), skin = field.querySelector('.skin'), s = note.strength, dot = field.offsetWidth / 24;
    run(skin, [{ fill: '#fff', easing: 'step-end' }, { fill: 'color-mix(in srgb, var(--f) 55%, #fff)', offset: 0.08, easing: 'step-end' }, { fill: 'color-mix(in srgb, var(--f) 78%, #fff)', offset: 0.4, easing: 'step-end' }, { fill: 'var(--f)', offset: 0.8 }, { fill: 'var(--f)' }], { duration: RING });
    if (still || note.by === 'app') return;
    // away from the hand, and up out of the rack
    const way = note.at.x > 0.15 ? -1 : note.at.x < -0.15 ? 1 : 0, crowd = field.closest('[data-part]').querySelectorAll('[data-hit]').length > 2, high = (5 + 9 * s) * (crowd ? 0.5 : 1);
    const hop = [[0, way, -high * 0.45], [0.06, way * 2, -high * 0.8], [0.12, way * 3, -high], [0.25, way * 3, -high * 0.92], [0.33, way * 2, -high * 0.6], [0.41, way, -high * 0.2], [0.48, 0, 1], [0.54, 0, -high * 0.24], [0.66, 0, -high * 0.12], [0.74, 0, 0], [1, 0, 0]];
    for (const el of [ball, name]) run(el, jumps(hop, dot), { duration: 900 });
    field.animate([{ zIndex: 2 }, { zIndex: 2 }], { duration: 430 });
    const a = field.getBoundingClientRect();
    for (const other of field.closest('[data-part]').querySelectorAll('[data-el="field"]')) {
      const b = other.getBoundingClientRect(), x = b.x - a.x, y = b.y - a.y, far = Math.hypot(x, y);
      if (other === field || far > a.width * 1.3) continue;
      const push = [[0, 0, 0], [0.12, x / far * 3, y / far * 3], [0.4, x / far * 2, y / far * 2], [0.6, x / far, y / far], [0.8, 0, 0], [1, 0, 0]];
      for (const el of other.querySelectorAll('.ball-of, .no')) if (moves.get(el)?.playState !== 'running') run(el, jumps(push, dot), { duration: 360 });
    }
    // many at once: fewer dots, so that the names can be read
    for (let i = 0; i < 8; i += crowd ? 2 : 1) {
      const bit = field.appendChild(document.createElement('i')), t = (i + 0.5) / 8 * Math.PI * 2, r = 15 + 5 * s + i % 3 * 2, gone = () => bit.remove(), wide = i % 2 ? 2 : 3;
      bit.style.cssText = `position:absolute;left:50%;top:50%;width:${wide * dot}px;height:${wide * dot}px;background:${i % 3 ? 'var(--f)' : 'var(--foam)'};box-shadow:0 0 0 ${dot}px color-mix(in srgb, var(--f) var(--rim), var(--edge-target))`;
      bit.animate(jumps([[0, Math.cos(t) * 12, Math.sin(t) * 12], [0.2, Math.cos(t) * r * 0.8, Math.sin(t) * r * 0.8 - 2], [0.45, Math.cos(t) * r, Math.sin(t) * r - 2], [0.75, Math.cos(t) * r * 1.1, Math.sin(t) * r * 1.1 + 2], [1, Math.cos(t) * r * 1.1, Math.sin(t) * r * 1.1 + 4]], dot), { duration: 420 }).finished.then(gone, gone);
    }
  },
};
