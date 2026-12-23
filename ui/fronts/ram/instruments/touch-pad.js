// ram: the crossing is under the finger to the pixel; when the finger goes it stands on a whole number. A word is never cut by a rule: when its slot is too small it is in the one beside it, at once.
const NEAR = 84, NUMBER = 44, EDGE = 12; // the black block and half of a number; the square of a number; --space-edge
export const look = {
  move(part, finger, { phase }) {
    const { style } = part.querySelector('.day-of');
    for (const a of ['x', 'y']) if (phase === 'up') style.removeProperty(`--held-${a}`); else style.setProperty(`--held-${a}`, finger[a]);
  },
  frame(part, fingers) {
    const board = part.querySelector('.day-of'), W = board.clientWidth, H = board.clientHeight, held = fingers.toSorted((a, b) => b.turn - a.turn)[0], value = a => +part.style.getPropertyValue(`--${a}`), x = (held?.x ?? value('x')) * W, y = (1 - (held?.y ?? value('y'))) * H, half = (held ? 38 : 18) + EDGE, beside = 11; // over and under the block; beside a rule
    board.toggleAttribute('data-low', !!held && H - y < NEAR);
    board.toggleAttribute('data-left', !!held && x < NEAR);
    const [up, along] = board.querySelectorAll('.axis'), low = board.hasAttribute('data-low'), left = board.hasAttribute('data-left'), set = (el, name, v) => { const to = `${Math.round(v)}px`; if (el.style[name] !== to) el.style[name] = to; };
    // the free part of a side: between the edge, or the number that is there, and the rule
    const start = left ? EDGE : NUMBER + EDGE, end = W - (left ? NUMBER + EDGE : EDGE), top = low ? NUMBER + EDGE : EDGE, foot = H - (low ? EDGE : NUMBER + EDGE);
    set(up, 'left', x - beside - start >= up.offsetWidth ? start : Math.max(start, Math.min(x + beside, end - up.offsetWidth)));
    set(up, 'top', y - half - top >= up.offsetHeight ? top : y + half);
    set(along, 'left', end - x - beside >= along.offsetWidth ? end - along.offsetWidth : Math.min(end - along.offsetWidth, Math.max(x - beside - along.offsetWidth, start)));
    along.style.bottom = 'auto';
    set(along, 'top', foot - y - half >= along.offsetHeight ? foot - along.offsetHeight : y - half - along.offsetHeight);
  },
};
