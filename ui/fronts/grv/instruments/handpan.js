// grv: the colour runs out of a pad while the note rings, the dial turns to it, and the window writes the note. One turn of the playhead is a bar.
const BAR = 4000, RING = 1400, playing = new WeakMap(), words = new WeakMap(), rolls = new WeakMap();

function point(hub, field) {
  if (field === hub) return;
  const a = hub.getBoundingClientRect(), b = field.getBoundingClientRect();
  const want = Math.atan2(b.x + b.width / 2 - a.x - a.width / 2, a.y + a.height / 2 - b.y - b.height / 2) * 180 / Math.PI, now = parseFloat(hub.style.getPropertyValue('--to')) || 0;
  // the short way round
  hub.style.setProperty('--to', `${now + ((want - now) % 360 + 540) % 360 - 180}deg`);
}
function write(part, field, note, still) {
  const roll = part.querySelector('.roll'), head = roll.querySelector('.head'), fields = [...part.querySelectorAll('[data-el="field"]')];
  let on = rolls.get(part);
  if (!on) {
    on = { start: performance.now(), left: 0, head: still ? null : head.animate([{ left: '0%' }, { left: '100%' }], { duration: BAR, iterations: Infinity }) };
    rolls.set(part, on);
    head.style.opacity = 1;
  }
  const at = (performance.now() - on.start) % BAR / BAR * 100, n = roll.appendChild(document.createElement('i'));
  if (still) head.style.left = `${at}%`;
  n.className = 'n';
  Object.assign(n.style, { left: `${at}%`, width: `${RING / BAR * 100 * note.strength}%`, top: `${(1 - fields.indexOf(field) / Math.max(1, fields.length - 1)) * 88}%` });
  if (!still) n.animate([{ transform: 'scaleX(.06)' }, { transform: 'none' }], { duration: RING * note.strength });
  on.left++;
  // the playhead comes round again and takes it
  setTimeout(() => { n.remove(); if (--on.left) return; on.head?.cancel(); head.style.opacity = 0; rolls.delete(part); }, BAR * 0.97);
}
export const look = {
  hit(field, note, still) {
    const part = field.closest('[data-part]'), fill = field.querySelector('.tone'), s = note.strength;
    playing.get(field)?.cancel();
    // the full pad for one beat of light, then it runs out. Less motion: the same colour, and it fades
    if (fill) playing.set(field, fill.animate(still ? [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 0 }]
      : [{ transform: 'none', filter: 'brightness(1.25)' }, { transform: 'none', filter: 'none', offset: 0.07 }, { transform: 'scaleX(0)', filter: 'none' }], { duration: RING * (0.4 + 0.75 * s), easing: 'linear' }));
    // the word is dark on the colour and has the ink of the key beside it: its own edge goes with that of the colour
    if (fill && note.by !== 'app') { words.get(field)?.cancel(); words.set(field, field.querySelector('.cap').animate(still ? [{ backgroundPosition: '0 0' }, { backgroundPosition: '0 0', offset: 0.6 }, { backgroundPosition: '100% 0', offset: 0.6 }, { backgroundPosition: '100% 0' }]
      : [{ backgroundPosition: '0 0' }, { backgroundPosition: '0 0', offset: 0.07 }, { backgroundPosition: '100% 0' }], { duration: RING * (0.4 + 0.75 * s), easing: 'linear' })); }
    // the pad goes down under the hand, and its lamp is lit
    if (note.by !== 'app') { const dent = fill ? 1 : 0; field.animate([{ boxShadow: `inset 0 0 0 0 rgba(0, 0, 0, .55), inset 0 ${9 * dent}px 7px -3px rgba(0, 0, 0, ${0.7 * dent})`, ...(still ? {} : { translate: '0 3px' }) }, { boxShadow: 'inset 0 0 0 0 rgba(0, 0, 0, .55), inset 0 0 7px -3px rgba(0, 0, 0, 0)', ...(still ? {} : { translate: '0 0' }) }], { duration: 170, easing: 'cubic-bezier(.5, 0, .8, .4)' }); field.querySelector('.led')?.animate([{ backgroundColor: 'var(--orange)', boxShadow: '0 0 0 3px var(--orange)' }, { backgroundColor: 'var(--orange)', boxShadow: '0 0 0 3px var(--orange)', offset: 0.6 }, {}], { duration: 260 }); }
    point(part.querySelector('.hub'), field);
    write(part, field, note, still);
  },
  // the ticks round the dial: the level of all that sounds
  frame(part, fields) {
    const level = Math.min(1, Math.max(0, ...fields.map(f => f.level)) / 0.8), lit = part.querySelector('.lit');
    lit.style.opacity = level ? 1 : 0;
    const want = String(Math.round(level * 40));
    if (lit.dataset.of !== want) { lit.dataset.of = want; lit.setAttribute('d', (lit.all ??= lit.getAttribute('d').split(/(?=M)/)).slice(0, want).join('')); }
  },
};
