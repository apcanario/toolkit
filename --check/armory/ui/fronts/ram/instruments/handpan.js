// ram: the thing is ticked (the box is of the style sheet), and its line is bold for a moment.
export const look = {
  hit(field, note) {
    if (note.by === 'app') return;
    // the line gets bold to the inside: the disc keeps its size
    const wide = field.offsetWidth * (0.03 + 0.04 * note.strength), line = w => `0 0 0 2px var(--line), inset 0 0 0 ${w}px var(--b)`;
    field.animate([{ boxShadow: line(wide) }, { boxShadow: line(wide), offset: 0.3 }, { boxShadow: line(0) }], { duration: 320, easing: 'ease-out' });
  },
};
