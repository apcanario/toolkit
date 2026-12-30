// Signature: a person writes their name with a finger, a pen or the mouse, or types it. What is drawn and what is typed stay apart, so to change the way loses neither.
// The app asks for the picture when it wants it: picture(part). The library stores nothing and sends nothing. The rule: parts/signature.json.
import { afterReset, define, isControlled, isOff, named, partOf, send, set } from './core.js';
import { noThrow } from './strokes.js';

const PART = 'signature', PAPER = '[data-el="paper"]', WIDE = 600, HIGH = 300, FULL = 500, SIZE = 92; // the paper in units of its own, whatever its size on the screen: so what is drawn on a phone is the same on a large screen. FULL: how wide typed words may be, SIZE: how high their letters are at the most
/** The stroke of the hand: { id, el, d: what stood there, from: the last point, mid: the last middle }. One in the whole page. */
let hand = null;
const pen = globalThis.document?.createElement('canvas').getContext('2d');
const lineOf = el => named(el, 'line'), typedOf = el => (named(el, 'input')?.value ?? '').trim().replace(/\s+/g, ' ');
const wayOf = el => el.querySelector('[data-el="way"]:checked')?.value === 'type' ? 'type' : 'draw';
const isOut = el => el.matches(':disabled') || isOff(el) || el.closest('fieldset:disabled') !== null;

/** What is there now: { is: 'drawn', 'typed' or 'empty', words: what was typed, path: what was drawn }. path is for put(), when a person comes back to a page that is not sent. */
export function signatureOf(el) {
  const path = lineOf(el)?.getAttribute('d') ?? '', words = typedOf(el), way = wayOf(el);
  return { is: way === 'type' ? words ? 'typed' : 'empty' : path ? 'drawn' : 'empty', words, path };
}
/** The app puts one there, as signatureOf() gave it. With nothing it is empty. No event. */
export function put(el, that) {
  const { is = 'drawn', words, path } = that ?? {};
  leave(el);
  const input = named(el, 'input'), way = el.querySelector(`[data-el="way"][value="${is === 'typed' ? 'type' : 'draw'}"]`);
  if (input) input.value = words ?? '';
  if (is !== 'empty' && way) way.checked = true;
  lineOf(el).setAttribute('d', /^M[\d.]+ [\d.]+[MLQ\d .-]*$/.test(path ?? '') ? path : ''); // what is no path of ours is none
  draw(el);
}
/** The letters as the look has them, as large as there is room for all of them. */
function letters(el, words) {
  const s = getComputedStyle(named(el, 'words')), face = size => `${s.fontStyle} ${s.fontWeight} ${size}px ${s.fontFamily}`;
  pen.font = face(SIZE); // a face that is on its way gives other sizes: picture() waits for it, and draw() comes again
  const size = Math.min(SIZE, Math.floor(SIZE * FULL / Math.max(1, pen.measureText(words).width)));
  return { font: face(size), size };
}
/** A picture of it, cut to its ink: a PNG with nothing behind it, or null when it is empty. The ink is black, for it goes on paper, also when the page is dark. wide: px for the whole paper; ground: a colour behind it; type: of the file. */
export async function picture(el, { wide = 1200, ink = '', ground = '', type = 'image/png', air = 12 } = {}) {
  const { is, words, path } = signatureOf(el);
  if (is === 'empty') return null;
  const line = parseFloat(getComputedStyle(lineOf(el)).strokeWidth) || 4, canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  let box, font = '';
  if (is === 'typed') {
    font = letters(el, words).font;
    try { await document.fonts.load(font, words); } catch { /* the next face of the list */ }
    g.font = font = letters(el, words).font;
    const m = g.measureText(words);
    box = [-m.actualBoundingBoxLeft, -m.actualBoundingBoxAscent, m.actualBoundingBoxRight, m.actualBoundingBoxDescent];
  } else {
    const n = path.match(/-?[\d.]+/g).map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2);
    box = [Math.min(...x) - line / 2, Math.min(...y) - line / 2, Math.max(...x) + line / 2, Math.max(...y) + line / 2];
  }
  const by = wide / WIDE;
  canvas.width = Math.ceil((box[2] - box[0] + 2 * air) * by); canvas.height = Math.ceil((box[3] - box[1] + 2 * air) * by);
  if (ground) { g.fillStyle = ground; g.fillRect(0, 0, canvas.width, canvas.height); }
  g.scale(by, by); g.translate(air - box[0], air - box[1]);
  Object.assign(g, { lineWidth: line, lineCap: 'round', lineJoin: 'round' });
  if (ink) Object.assign(g, { strokeStyle: ink, fillStyle: ink }); else g.fillStyle = g.strokeStyle; // a new canvas has black ink, and the ground can have changed one of the two
  if (font) { g.font = font; g.fillText(words, 0, 0); } else g.stroke(new Path2D(path));
  return new Promise((done, failed) => canvas.toBlob(blob => blob ? done(blob) : failed(new Error('signature: the browser gave no picture')), type));
}

// ---- what one sees and hears
function draw(el) {
  const { is, words } = signatureOf(el), way = wayOf(el), paper = named(el, 'paper'), text = named(el, 'words'), clear = named(el, 'clear');
  set(el, 'data-is', is); set(el, 'data-way', way);
  if (text) {
    const shown = way === 'type' ? words : '', size = shown ? `${letters(el, shown).size}px` : '';
    if (text.textContent !== shown) text.textContent = shown;
    if (text.style.fontSize !== size) text.style.fontSize = size;
  }
  if (paper) { set(paper, 'role', 'img'); const name = paper.dataset[is]?.replace('{words}', () => words); if (name) set(paper, 'aria-label', name); }
  if (clear) set(clear, 'aria-disabled', is === 'empty' || isOut(el));
}
/** Only what a person cannot hear in another way: that a drawing is there, and that it is gone. A field says itself what is typed. */
function say(el) { const line = named(el, 'told'), paper = named(el, 'paper'), text = paper?.dataset[signatureOf(el).is]; if (line && text !== undefined) line.textContent = text; }
const tell = el => { const { is, words } = signatureOf(el); send(el, { is, words }); };

// ---- the hand
const round = n => Math.round(n * 10) / 10;
/** A point of the screen on the paper. */
function pointOf(el, e) { const r = named(el, 'paper').getBoundingClientRect(); return [round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * WIDE), round(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * HIGH)]; }
/** From the middle of two points to the next middle, round the point between: a line with no corners. */
function goOn(e) {
  const events = e.getCoalescedEvents?.() ?? [];
  let more = '';
  for (const one of events.length ? events : [e]) {
    const [x, y] = pointOf(hand.el, one), [px, py] = hand.from;
    if (Math.hypot(x - px, y - py) < 1.5) continue;
    hand.mid = [round((x + px) / 2), round((y + py) / 2)]; hand.from = [x, y];
    more += `Q${px} ${py} ${hand.mid.join(' ')}`;
  }
  if (more) { hand.now += more; lineOf(hand.el).setAttribute('d', hand.now); }
}
/** keep: false, the browser took the finger away: as if it had not come. */
function up(e, keep) {
  if (hand?.id !== e.pointerId) return;
  const { el, d, from, now } = hand, first = !d;
  hand = null;
  el.removeAttribute('data-held');
  if (!el.isConnected) return;
  lineOf(el).setAttribute('d', keep ? `${now}L${from.join(' ')}` : d);
  draw(el);
  if (keep) { if (first) say(el); tell(el); }
}
const leave = el => { if (hand?.el === el) { hand = null; el.removeAttribute('data-held'); } };

const faces = new WeakSet(); // the roots that are heard: a face that came late has another width
const waysOf = el => [...el.querySelectorAll('[data-el="way"]')];
const apart = new WeakSet(); // the parts whose radios have a name of their own
let names = 0;
/** Two of them in one page are two groups, also when the app wrote one name: else the one that comes takes the choice of the other. */
function own(el) {
  if (apart.has(el)) return;
  apart.add(el);
  const ways = waysOf(el), on = ways.find(way => way.checked) ?? ways.find(way => way.defaultChecked);
  names += 1;
  for (const way of ways) way.name = `${way.name}-${names}`;
  if (on) on.checked = true;
}
define(PART, {
  strokes(el) { noThrow(el, `[data-part="${PART}"]:not([data-way="type"]) ${PAPER}`); },
  sync(el, root) {
    own(el);
    if (!faces.has(root)) { faces.add(root); document.fonts.addEventListener('loadingdone', () => { for (const one of root.querySelectorAll(`[data-part="${PART}"][data-is="typed"]`)) if (!isControlled(one)) draw(one); }); }
    if (hand?.el !== el) draw(el);
  },
  gone: leave,
  on: {
    pointerdown(e) {
      const el = partOf(e, PART);
      if (!el || !e.target.closest(PAPER) || e.button || !e.isPrimary || hand || wayOf(el) === 'type' || isOut(el)) return;
      const d = lineOf(el).getAttribute('d') ?? '', from = pointOf(el, e);
      hand = { id: e.pointerId, el, d, from, now: `${d}M${from.join(' ')}` };
      try { e.target.closest(PAPER).setPointerCapture(e.pointerId); } catch { /* the finger is gone already */ }
      el.setAttribute('data-held', '');
      lineOf(el).setAttribute('d', `${hand.now}L${from.join(' ')}`); // a point is there at once: that over an i
    },
    pointermove(e) { if (hand?.id === e.pointerId) if (e.buttons) goOn(e); else up(e, true); },
    pointerup: e => up(e, true),
    pointercancel: e => up(e, false),
    input(e) { const el = partOf(e, PART); if (el && e.target === named(el, 'input')) { draw(el); tell(el); } },
    change(e) { const el = partOf(e, PART); if (el && e.target.matches('[data-el="way"]')) { draw(el); tell(el); } },
    click(e) {
      const el = partOf(e, PART), button = el && e.target.closest('[data-el="clear"]');
      if (!button || e.defaultPrevented || isOff(button) || isOut(el)) return;
      leave(el); // a stroke that is on its way goes too
      const input = named(el, 'input');
      if (wayOf(el) === 'type') { if (input) input.value = ''; } else lineOf(el).setAttribute('d', ''); // that of the other way stays
      draw(el); say(el); tell(el);
    },
    reset(e) { for (const el of e.target.querySelectorAll(`[data-part="${PART}"]`)) afterReset(e, () => { leave(el); lineOf(el).setAttribute('d', ''); for (const way of waysOf(el)) way.checked = way.defaultChecked; draw(el); }); }, // the ways are of no form
  },
});
