// Wake lock: the screen stays on while the app wants it, also after the page was hidden and came back (the browser takes the lock away then).

let wanted = false, listens = false;
/** @type {WakeLockSentinel | null} */
let lock = null;

const held = () => lock?.released === false;
async function ask() {
  if (held()) return true;
  try {
    const got = await navigator.wakeLock.request('screen');
    if (!wanted) { got.release().catch(() => {}); return false; }        // off came before the browser's answer
    lock?.release().catch(() => {});                                     // on, off, on: two answers, one lock. Before Chrome 87 a lock does not say if it is released
    lock = got;
    return true;
  } catch { return false; }                                              // no wake lock here, a low battery, a hidden page
}

/**
 * @param {boolean} on
 * @param {{ name: string, method: string }} [plugin] for the phone app: see wake-lock-native.js. Not used here
 * @returns {Promise<boolean>} true when the screen stays on
 */
export async function awake(on, plugin) {
  wanted = on;
  if (on) {
    if (!listens && globalThis.document) { listens = true; document.addEventListener('visibilitychange', () => { if (wanted && document.visibilityState === 'visible') ask(); }); }
    return ask();
  }
  const had = lock;
  lock = null;
  try { await had?.release(); } catch { /* it is gone already */ }
  return false;
}
