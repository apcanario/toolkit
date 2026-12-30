// grv: a ring runs out in the cap while the note rings, and the dial turns to the cap.
const RING = 600;
const moves = new WeakMap();
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };

function point(hub, field) {
  if (field === hub) return;
  const a = hub.getBoundingClientRect(), b = field.getBoundingClientRect();
  const want = Math.atan2(b.x + b.width / 2 - a.x - a.width / 2, a.y + a.height / 2 - b.y - b.height / 2) * 180 / Math.PI, now = parseFloat(hub.style.getPropertyValue('--to')) || 0;
  // the short way round
  hub.style.setProperty('--to', `${now + ((want - now) % 360 + 540) % 360 - 180}deg`);
}
export const look = {
  hit(field, note, still) {
    const s = note.strength, from = { opacity: note.by === 'app' ? 0.55 : 1, strokeDashoffset: 0 };
    run(field.querySelector('.ring'), still ? [from, { opacity: 0, strokeDashoffset: 0 }] : [from, { ...from, strokeDashoffset: 100 }], { duration: RING * (0.5 + 0.6 * s), easing: still ? 'ease-in' : 'linear' });
    const lamp = field.querySelector('.led'), lit = { backgroundColor: 'var(--orange)', boxShadow: '0 0 0 2px color-mix(in srgb, var(--orange) 45%, transparent)' };
    if (lamp && note.by !== 'app') run(lamp, [lit, { ...lit, offset: 0.6 }, {}], { duration: 420 });
    point(field.closest('[data-part]').querySelector('[data-centre]'), field);
  },
  // the ticks round the dial: the level of all that sounds
  frame(part, fields) {
    const level = Math.min(1, Math.max(0, ...fields.map(f => f.level)) / 0.8), lit = part.querySelector('.lit');
    lit.style.opacity = level ? 1 : 0;
    const want = String(Math.round(level * 40));
    if (lit.dataset.of !== want) { lit.dataset.of = want; lit.setAttribute('d', (lit.all ??= lit.getAttribute('d').split(/(?=M)/)).slice(0, want).join('')); }
  },
};
