// ram: the crossing is under the finger to the pixel; when the finger goes it stands on a whole number.
export const look = {
  move(part, finger, { phase }) {
    const board = part.querySelector('.day-of'), { style } = board, box = board.getBoundingClientRect(), near = 84; // the block and half of a number
    for (const a of ['x', 'y']) if (phase === 'up') style.removeProperty(`--held-${a}`); else style.setProperty(`--held-${a}`, finger[a]);
    board.toggleAttribute('data-low', phase !== 'up' && finger.y * box.height < near);
    board.toggleAttribute('data-left', phase !== 'up' && finger.x * box.width < near);
  },
};
