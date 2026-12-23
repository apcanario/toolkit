// eightbit: the blind goes up at once, who lives there sings with two pictures, and the blind comes down a slat at a time. Every move is in whole dots, and no picture is shorter than a twelfth of a second.
const moves = new WeakMap(), FRAME = 1000 / 12, FRAMES = 17;
const run = (el, frames, options) => { moves.get(el)?.cancel(); moves.set(el, el.animate(frames, options)); };
export const look = {
  hit(field, note, still) {
    const roll = field.querySelector('.roll'), one = field.querySelector('.one'), two = field.querySelector('.two'), who = [...field.querySelectorAll('.w2, .w3, .w4')], tune = field.querySelector('.tune'), cat = field.querySelector('.hole > .cat'), time = { duration: FRAMES * FRAME };
    for (const el of [roll, one, two, tune, cat, ...who]) if (el) moves.get(el)?.cancel();
    if (note.by === 'app') return;
    const deep = Math.ceil(roll.offsetHeight / 8) * 8, step = (frame, value) => ({ offset: Math.min(1, frame / FRAMES), easing: 'step-end', ...value }), up = y => ({ transform: `translateY(${-y}px)` });
    const open = 5 + Math.round(5 * note.strength), down = FRAMES - open;
    if (still) run(roll, [step(0, { visibility: 'hidden' }), step(FRAMES, { visibility: 'hidden' })], time);
    else run(roll, [step(0, up(deep)), ...Array.from({ length: down }, (_, i) => step(open + i, up(Math.round(deep / 8 * (1 - (i + 1) / down)) * 8))), step(FRAMES, up(0))], time);
    // the blow: the whole window is two dots lower for one picture, and who is in it jumps
    if (!still) { run(field, [{ translate: '0 4px' }, { translate: '0 4px' }], { duration: FRAME }); for (const el of [one, two]) if (el) el.animate([step(0, { transform: 'translateY(-8px)' }), step(FRAMES, { transform: 'translateY(-8px)' })], { duration: FRAME * 2 }); }
    if (cat) run(cat, [step(0, { visibility: 'visible' }), step(FRAMES, { visibility: 'visible' })], time);
    if (!still) for (const [el, first] of [[one, 0], [two, 1]]) run(el, Array.from({ length: 9 }, (_, i) => step(i * 2, { visibility: i % 2 === first ? 'hidden' : 'visible' })), time);
    // the others have one picture: they go up by two dots with the beat
    if (!still) for (const el of who) run(el, Array.from({ length: 9 }, (_, i) => step(i * 2, { transform: `translateY(${i % 2 ? 0 : -4}px)` })), time);
    const path = still ? [[0, 0, 0], [FRAMES, 0, 0]] : [[0, 0, 4], [1, 2, 0], [2, 0, -4], [3, -2, -8], [4, 0, -12], [5, 2, -14], [6, 0, -14], [FRAMES, 0, -14]];
    run(tune, path.map(([f, x, y]) => step(f, { visibility: f > 7 && !still && f < FRAMES ? 'hidden' : 'visible', transform: `translate(${x}px, ${y}px)` })), { duration: 10 * FRAME });
  },
};
