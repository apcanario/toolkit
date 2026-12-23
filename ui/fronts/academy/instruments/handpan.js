// academy: a plate that is struck is full of its tone, and its lines go out from the core, each to the place of the next one, slower and slower.
const RING = 1400, moves = new WeakMap(), STEP = 0.11;
const run = (el, frames, options) => { moves.get(el)?.cancel(); const a = el.animate(frames, options); moves.set(el, a); return a; };
const plateOf = field => { const part = field.closest('[data-part]'); return part.querySelectorAll('.plate')[[...part.querySelectorAll('[data-el="field"]')].indexOf(field)]; };
export const look = {
  hit(field, note, still) {
    const plate = plateOf(field), hand = note.by !== 'app', tone = hand ? 'var(--c)' : 'var(--teal)';
    if (!plate) return;
    if (hand) run(plate.querySelector('.floor'), [{ fill: tone }, { fill: tone, offset: 0.09 }, { fill: 'color-mix(in srgb, var(--c) 34%, var(--card))', offset: 0.26 }, { fill: 'var(--card)' }], { duration: RING });
    // the word stands on the tone, and then on the plate again
    if (hand) run(field.querySelector('.mark'), [{ color: 'var(--on-accent)' }, { color: 'var(--on-accent)', offset: 0.1 }, { color: 'var(--fg)', offset: 0.24 }, { color: 'var(--fg)' }], { duration: RING });
    const lines = plate.querySelectorAll('.grow path');
    lines.forEach((line, i) => {
      const from = 0.44 + STEP * i, to = (from + STEP) / from, wide = 1.1 + 3.4 * note.strength, last = i === lines.length - 1;
      // three times out, each one slower: the way of one line ends where the next line began
      const keys = still ? [{ strokeWidth: wide, stroke: tone }, { strokeWidth: 1.1, stroke: 'var(--rest)' }]
        : [0, 0.16, 0.42, 1].flatMap((at, k, all) => k === 3 ? [] : [{ offset: at, transform: 'scale(1)', strokeWidth: 1.1 + (wide - 1.1) * [1, 0.6, 0.25][k], stroke: hand && k === 0 ? 'var(--on-accent)' : tone, strokeOpacity: 1 }, { offset: all[k + 1] - (k < 2 ? 0.001 : 0), transform: `scale(${last ? 1.03 : to})`, strokeWidth: 1.1 + (wide - 1.1) * [0.6, 0.25, 0][k], stroke: k === 2 ? 'var(--rest)' : tone, strokeOpacity: last ? 0 : 1 }]);
      run(line, keys, { duration: RING, easing: still ? 'ease-out' : 'linear' });
    });
  },
  // held: the lines of the plate are bold
  frame(part, fields) { for (const f of fields) plateOf(f.el)?.toggleAttribute('data-held', f.down); },
};
