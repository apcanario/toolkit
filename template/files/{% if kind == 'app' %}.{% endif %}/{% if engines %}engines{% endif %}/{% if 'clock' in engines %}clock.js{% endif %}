// Clock: gives the app windows of audio time, a little ahead of the ear, one after the other with no hole and no overlap.
// The app puts into each window what falls in it: steps of a cycle, turns of a wheel. A late timer gives a longer window, and nothing is lost.

/**
 * @typedef {{ start: (at?: number) => void, fill: () => void, stop: () => void }} Clock
 */

/**
 * @param {{ readonly currentTime: number }} ctx an AudioContext, or what has its time in seconds
 * @param {{ ahead: number, every: number }} pace seconds: how far a window reaches past now, and how often the clock looks. `ahead` is some times `every`, so that a late timer does not reach the sound
 * @param {(from: number, to: number) => void} tick the next window, in seconds of ctx. What is at `from` is in it, what is at `to` is in the next one
 * @returns {Clock}
 */
export function clock(ctx, { ahead, every }, tick) {
  /** @type {ReturnType<typeof setInterval> | undefined} */
  let timer;
  let next = 0;
  const fill = () => {
    const from = next, to = ctx.currentTime + ahead;
    if (timer === undefined || to <= from) return;
    next = to;                       // before the call: tick may start the clock again from another place
    tick(from, to);
  };
  return {
    start(at = ctx.currentTime) { next = at; if (timer === undefined) timer = setInterval(fill, Math.round(every * 1000)); },
    fill,
    stop() { clearInterval(timer); timer = undefined; },
  };
}
