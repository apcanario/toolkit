// rlx: the balls and the table are made of dots of 2 px for the size that the part gives them. A hit is at the rim of its ball, in steps.
const DOT = 2, sized = new WeakMap();
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
/** A disc of whole dots, as a path in dots: the rows of it from the top, each one box. */
const disc = (n, r, cx = n / 2, cy = n / 2, test = () => true) => { let d = ''; for (let y = 0; y < n; y++) { let a = -1, b = -1; for (let x = 0; x < n; x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r && test(x, y)) { if (a < 0) a = x; b = x; } if (a >= 0) d += `M${a} ${y}H${b + 1}V${y + 1}H${a}z`; } return d; };
const dress = (svg, box, parts) => {
  const n = Math.floor(box / DOT / 2) * 2, off = (box - n * DOT) / 2;
  svg.setAttribute('viewBox', `${-off / DOT} ${-off / DOT} ${box / DOT} ${box / DOT}`);
  for (const [name, d] of Object.entries(parts(n))) svg.querySelector(`.${name}`).setAttribute('d', d);
};
export const look = {
  frame(part, fields) {
    const pan = part.querySelector('.round'), wide = pan.clientWidth || pan.getBoundingClientRect().width;
    if (!wide || sized.get(part) === wide && part.querySelector('.skin').hasAttribute('d')) return;
    sized.set(part, wide);
    const sizes = fields.map(f => f.el.offsetWidth); // all sizes are read before the first drawing is written: else the browser works out the page again for each ball
    dress(pan, wide, n => ({ wall: disc(n, n / 2), felt: disc(n, n / 2 - 5) }));
    for (const [i, { el }] of fields.entries()) dress(el.querySelector('.orb'), sizes[i], n => {
      const r = n / 2 - 1, m = n / 2, g = Math.round(m * 0.42);
      return { shade: disc(n + 4, r, m + 1.5, m + 2), rim: disc(n, r), skin: disc(n, r - 1), low: disc(n, r - 1, m, m, (x, y) => Math.hypot(x + 0.5 - m + 1, y + 0.5 - m + 2) > r - 2.2), hi: `M${m - g} ${m - g - 2}h4v1h-1v1h-3v3h-2v-3h1v-1h1z`, 'white-of': disc(n, r * 0.62),
        glint: n < 24 ? '' : [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => `M${Math.round(m + x * r * 0.78) - 1} ${Math.round(m + y * r * 0.78) - 1}h2v2h-2z`).join('') };
    });
  },
  hit(field, note, still) {
    const step = (offset, value) => ({ offset, easing: 'step-end', ...value }), low = { fill: 'color-mix(in srgb, var(--f) 45%, var(--spark))' }, lit = note.by === 'app' ? low : { fill: 'var(--spark)' };
    run(field.querySelector('.rim'), [step(0, lit), step(0.72, low), step(1, low)], { duration: 400 });
    if (note.by === 'app') return;
    const glint = field.querySelector('.glint');
    if (still) return run(glint, [step(0, { visibility: 'visible' }), step(1, { visibility: 'visible' })], { duration: 340 });
    // they stand off by one dot, by two, and are gone
    run(glint, [step(0, { visibility: 'visible' }), step(0.35, { visibility: 'hidden' }), step(0.5, { visibility: 'visible' }), step(1, { visibility: 'visible' })], { duration: 340 });
  },
};
