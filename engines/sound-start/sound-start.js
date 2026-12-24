// Sound start: opens the audio of the page, wakes it on a touch, and lets it sleep.

/**
 * `wake` and `sleep` give true when the browser did it. Call `wake` in the event of a touch: a browser starts no sound before one.
 * @typedef {{ ctx: AudioContext, wake: () => Promise<boolean>, sleep: () => Promise<boolean> }} Sound
 */

/**
 * @param {AudioContextLatencyCategory | number} hint 'playback' for a steady sound, 'interactive' for a short way from the finger to the ear, or seconds
 * @returns {Sound | null} null where the browser has no audio
 */
export function openSound(hint) {
  const Context = globalThis.AudioContext ?? /** @type {any} */ (globalThis).webkitAudioContext;
  try {
    /** @type {AudioContext} */
    const ctx = new Context({ latencyHint: hint });
    return {
      ctx,
      async wake() { try { await ctx.resume(); return true; } catch { return false; } },
      async sleep() { try { await ctx.suspend(); return true; } catch { return false; } },
    };
  } catch { return null; }
}
