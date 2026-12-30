// Pitch: from the number of a note to its frequency.

/**
 * @param {number} midi 69 is the A over middle C. A part of a number is a part of a semitone
 * @returns {number} hertz, equal temperament, with that A at 440
 */
export const hz = midi => 440 * 2 ** ((midi - 69) / 12);
