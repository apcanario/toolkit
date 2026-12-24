// Wake lock in the phone app: the WebView of Android has none, so a small plugin of the app keeps the screen on. With no bridge or no plugin, as in a browser, the web file does it.
import { awake as web } from './wake-lock.js';

let wanted = false;

/**
 * @param {boolean} on
 * @param {{ name: string, method: string }} [plugin] the app's own plugin and its method, which takes { on }
 * @returns {Promise<boolean>} true when the screen stays on
 */
export async function awake(on, plugin) {
  const bridge = /** @type {any} */ (globalThis).Capacitor;
  wanted = on;
  if (!plugin || !bridge?.nativePromise) return web(on);
  if (!on) web(false);                                                    // the plugin may have refused before, and the web file did it
  try { await bridge.nativePromise(plugin.name, plugin.method, { on }); return on && wanted; } catch { return wanted ? web(true) : false; }
}
