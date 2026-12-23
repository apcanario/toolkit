// esc: what a hit does (engine/main.js:138, flash(), and :151, pulse()): the field is lit and fades in 1.4 s, and each note sends its own ring of light
// from the edge of the field to 2.4 times its size in 700 ms, so that near notes do not cut each other off. A note of the app looks the same as one of a hand, as in the app.
const lit = new WeakMap();
export const look = {
  hit(field, note, still) {
    lit.get(field)?.cancel();
    lit.set(field, field.animate([{ background: 'var(--lit)', boxShadow: 'var(--glow)' }, {}], { duration: 1400, easing: 'ease-out' }));
    // the name has the ink of what is lit, and its own again when the light is half gone
    field.animate([{ color: 'var(--on-lit)' }, { color: 'var(--on-lit)', offset: 0.18 }, { color: 'var(--fg)', offset: 0.22 }, { color: 'var(--fg)' }], { duration: 1400 });
    const ring = field.appendChild(document.createElement('i'));
    ring.className = 'pulse';
    const gone = () => ring.remove();
    ring.animate(still ? [{ opacity: 0.9 }, { opacity: 0 }] : [{ opacity: 0.9, transform: 'none' }, { opacity: 0, transform: 'scale(2.4)' }], { duration: 700, easing: 'ease-out' }).finished.then(gone, gone);
  },
};
