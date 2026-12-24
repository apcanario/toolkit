// What front-check.mjs and front-check-instruments.mjs share: the numbers, the reading of a file, the rectangles, the pictures of the faults.
import { existsSync, readFileSync } from 'node:fs';
import { cutInk, ink } from './front-check-pixels.mjs';

export const TEXT = 4.5, LARGE = 3, SHAPE = 3, ROUND = .05; // contrast; a colour in 8 bits is off by up to .05
export const DRAWN = 12;       // pixels that must change, or nobody sees the state
export const FOCUS_AREA = 64;  // pixels of a focus mark at 3:1: a dot of 8 by 8
// where the part stands on the page of the check, and the screen of it
export const AT = { x: 24, y: 24 }, SCREEN = { width: 390, height: 600 };

export const noComments = text => text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
export const lineOf = (text, at) => text.slice(0, at).split('\n').length;
export const read = path => existsSync(path) ? readFileSync(path, 'utf8') : null;
export const places = html => { const count = {}; for (const m of html.matchAll(/data-el="([^"]+)"/g)) count[m[1]] = (count[m[1]] ?? 0) + 1; return count; };

export const grow = (r, by) => { const x = Math.max(0, Math.floor(r.x - by)), y = Math.max(0, Math.floor(r.y - by)); return { x, y, width: Math.min(SCREEN.width, Math.ceil(r.x + r.w + by)) - x, height: Math.min(SCREEN.height, Math.ceil(r.y + r.h + by)) - y }; };
export const inClip = (r, clip) => ({ x: r.x - clip.x, y: r.y - clip.y, w: r.w, h: r.h });
export const whole = clip => ({ x: 0, y: 0, w: clip.width, h: clip.height });
export const said = n => n.toFixed(n < 10 ? 1 : 0);

const BLIND = 1.6;             // under this, words are not there
/** The contrast of words with what is behind them: those that are too weak, as { t, reason, r }. */
export async function weak(tab, texts, clip) {
  const live = texts.filter(t => !t.off && t.rect.w > 2 && t.rect.h > 2), out = [];
  if (!live.length) return out;
  // WebKit draws no line through the words of a button, so there is no bar to measure. Chromium measures them; here only a line that nobody can read is told
  if (!tab.cdp) {
    const now = await tab.view('look', clip), none = await tab.view('bare', clip), uncut = live.some(t => t.cut) && await tab.view('uncut', clip);
    for (const t of live) { const r = cutInk(now, t.cut ? uncut : none, inClip(t.ink, clip), Infinity); if (r < BLIND) out.push({ t, r, reason: `"${t.text}" cannot be read: ${said(r)}:1` }); }
    return out;
  }
  const bare = await tab.view('bare', clip), bars = await tab.view('bars', clip), cut = live.some(t => t.cut) && [await tab.view('look', clip), await tab.view('uncut', clip)];
  for (const t of live) {
    const r = t.cut ? cutInk(...cut, inClip(t.ink, clip), t.size) : ink(bars, bare, inClip(t.ink, clip)), need = t.large ? LARGE : TEXT;
    if (r !== null && r < need - ROUND) out.push({ t, r, reason: `"${t.text}"${t.on ? ` (${t.on})` : ''} has ${said(r)}:1, not ${need}:1` });
  }
  return out;
}

/** With a page of pictures: each fault that came since the last call gets a picture of what is on the screen now. */
export function snapper(tab, job, faults, layer) {
  let done = 0;
  return async () => {
    const fresh = faults.slice(done);
    done = faults.length;
    if (!job.page || !fresh.length) return;
    const { x, y, w, h } = await tab.do('cell'), size = tab.page.viewportSize(), clip = layer ? { x: 0, y: 0, ...size } : grow({ x, y, w, h }, 14);
    if (!layer) Object.assign(clip, { width: Math.min(size.width - clip.x, Math.ceil(w) + 28), height: Math.min(size.height - clip.y, Math.ceil(h) + 28) });
    const png = (await tab.png(clip, layer ? 1 : 2)).toString('base64');
    for (const f of fresh) f.picture = { png, clip };
  };
}
