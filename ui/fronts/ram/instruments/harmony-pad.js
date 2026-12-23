// ram: the square stands in the middle of its band.
export const look = {
  frame(part, fingers) {
    part.querySelector('.bands').toggleAttribute('data-left', fingers.some(f => f.x < 0.5));
    const top = part.querySelector('.bands').getBoundingClientRect().top, marks = part.querySelectorAll('[data-el="finger"]');
    for (const f of fingers) if (f.lane) { const r = f.lane.getBoundingClientRect(); marks[f.slot]?.style.setProperty('--mid', `${r.top + r.height / 2 - top}px`); }
  },
};
