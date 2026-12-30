// Scenes: one canvas that shows one of many drawings of the app. In each frame the part asks the app which drawing, with which colours and which numbers;
// it fades from the old colours to the new ones, draws what lies under every scene, then the scene, and drops a drawing that throws: the others go on.
// It has no drawing, no colour and no clock of its own. The frames and the size of the canvas come from the engine `stage`, which the app gives.
// How it is comes from esc (github.com/apcanario/esc at 070c8f4, engine/visual.js: Visual).
//   import { scenes } from './instruments/scenes.js'; import { stage } from '../engines/stage.js';
//   const show = scenes(canvas, { stage, drawings: { tide, rings }, read: () => ({ name: 'tide', colours: [[42, 127, 208], [53, 196, 142]], t, notes }) });   show?.run(true)
import { define, give } from '../core.js';
import { hears, inksOf } from '../draw/ink.js';
import { plain } from '../draw/scenes-ink.js';

/** The colours of a canvas in the theme of now, as read() gives them: the ink, the line, what is loud and the ground, each [r, g, b]. */
export function coloursOf(canvas) {
  const { ink, line, loud, under } = inksOf(canvas), g = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  return [ink, line, loud, under].map(colour => { for (const one of [under, colour]) { g.fillStyle = one; g.fillRect(0, 0, 1, 1); } /* a line can be seen through: on its ground */ return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); });
}
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ stage: Function, read: () => any, drawings?: Record<string, (g: CanvasRenderingContext2D, frame: any) => void>, under?: ((g: CanvasRenderingContext2D, frame: any) => void)[], fade?: number, failed?: (name: string, error: unknown) => void, scale?: number, fps?: number, box?: () => [number, number] }} how
 *   stage: the engine. read(): a new object for each frame, { name, colours, ...what the drawings need }; colours: lists of numbers, as [r, g, b]. The part writes w, h (the box
 *   in CSS pixels) and c (the colours of this frame) into it, and gives it to the drawings. drawings: by name. under: drawn first in each frame, under each scene; one that
 *   throws is left out of that frame alone. fade: seconds from the old colours to the new. failed: told one time, when a drawing is dropped. scale, fps, box: for the stage.
 * @returns {{ run: (shown: boolean, live?: boolean) => void, draw: (now?: number) => void, cut: () => void, off: () => void, stats: { frames: number, ms: number, times: number[] }, failed: Set<string> } | null} null where there is no canvas to draw on
 */
export function scenes(canvas, { stage, read, drawings = {}, under = [], fade = 2.5, failed: tell, ...how }) {
  const failed = new Set(), stats = { frames: 0, ms: 0, times: [] }; // times: the script time of each drawn frame, the last 900
  let shown = false, given = null, col = null, from = null, target = null, to = '', t0 = 0;
  const frames = stage(canvas, { ...how, draw: (g, t) => draw(t) });
  if (!frames) return null;
  const g = canvas.getContext('2d');
  // an app that gives no colours has those of the theme: they are asked for one time, and again when the look changes
  let own = null;
  if (canvas instanceof HTMLCanvasElement) hears(canvas, () => { own = null; if (shown) frames.poke(); });
  // The colours of this frame. The first ones come at once. A list of another length fades each colour from the old one of the same place, counted round.
  function colours(list, now) {
    if (list !== given) {
      given = list;
      const key = list.join();
      if (key !== to) { from = col ?? list; to = key; target = list; t0 = col ? now : -1e9; }
    }
    const k = Math.min(1, (now - t0) / (fade * 1000)), e = k * k * (3 - 2 * k);
    return (col = target.map((c, i) => mix(from[i % from.length], c, e)));
  }
  function draw(now = performance.now()) {
    const s0 = performance.now();
    try {
      const { w, h, k } = frames.size(), f = read();
      f.w = w; f.h = h; f.c = colours(f.colours ?? (own ??= coloursOf(canvas)), now);
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
      for (const one of under) { try { one(g, f); } catch { /* not in this frame */ } }
      if (!failed.has(f.name)) {
        try { g.save(); (f.name === undefined ? plain : drawings[f.name])(g, f); } catch (e) { failed.add(f.name); tell?.(f.name, e); } finally { g.restore(); }
      }
    } catch { /* a frame that fails is skipped */ }
    const ms = performance.now() - s0;
    stats.frames++; stats.ms += ms; stats.times.push(ms); if (stats.times.length > 900) stats.times.shift();
  }
  // the window has another size: a scene that stands still is drawn again
  const again = () => { if (shown) frames.poke(); };
  addEventListener('resize', again);
  const show = {
    // shown: the canvas is on the screen. live: it moves. Shown and live, it draws as often as the stage allows; shown and not live, one still frame.
    // Not shown, it draws nothing, and the last frame stays for a fade of the look.
    run(now, live = true) { shown = now; if (shown && live) frames.start(); else { frames.stop(); if (shown) frames.poke(); } },
    draw,
    /** The next colours come at once, with no fade. */
    cut() { given = null; to = ''; col = null; },
    /** The canvas goes: it stops, and the window is let go of. */
    off() { show.run(false); removeEventListener('resize', again); },
    stats, failed,
  };
  return show;
}

define('scenes', {
  // a picture with no words: a screen reader passes it
  sync(part) { give(part, 'aria-hidden', true); },
});
