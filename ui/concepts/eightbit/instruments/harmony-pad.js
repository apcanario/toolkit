// eightbit: a lane is where the library has it, and that is not on a whole dot. What is drawn in it begins and ends on the nearest dots of the tile. Nothing moves by itself.
const DOT = 2, put = (el, name, value) => { if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value); };
export const look = {
  frame(part) {
    const home = part.getBoundingClientRect().top, even = v => Math.round((v - home) / DOT) * DOT + home;
    const lanes = [...part.querySelectorAll('[data-el="lane"]')].map(lane => [lane, lane.getBoundingClientRect()]); // all are read before the first is written
    for (const [lane, r] of lanes) { const top = even(r.top); if (r.height) { put(lane, '--up', `${+(top - r.top).toFixed(3)}px`); put(lane, '--high', `${even(r.bottom) - top}px`); } }
  },
};
