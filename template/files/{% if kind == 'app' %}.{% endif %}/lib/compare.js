// Compare: two states of one thing lie on each other, and a line between them that a person slides: what is before the line is the first one, what is after it the second.
// The line is a native range, so the keys, the value and a screen reader are the browser's. A finger, the mouse and a press on the picture write that range. How it comes nearer is zoom.js, the same as in large-picture.
// One finger never takes the scroll of the page: to the side it moves the line, up and down it scrolls. The rule: parts/compare.json.
import { all, define, give, isControlled, isOff, named, partOf, set } from './core.js';
import { withSets } from './entry.js';
import { noThrow } from './strokes.js';
import { fresh, hands, lay, STEPS, stepOf, zoomed } from './zoom.js';

const PART = 'compare', STILL = 5, NEAR = 24; // px that a press may tremble; px beside the line where the mouse takes the line, and not the picture that is nearer
const views = new WeakMap(); // part -> its view (zoom.js), back: where the line stood before all of one was shown
const viewOf = el => views.get(el) ?? views.set(el, { ...fresh(), back: null }).get(el);
const inputOf = el => named(el, 'line'), stageOf = el => named(el, 'stage');
const picturesOf = el => ['first', 'second'].map(name => named(el, name)?.firstElementChild).filter(Boolean);
const can = input => input && !input.matches(':disabled'); // a fieldset round it can be off too
const isRtl = el => getComputedStyle(el).direction === 'rtl';
const partOfLine = input => { const min = +(input.min || 0), max = +(input.max || 100); return max > min ? (input.value - min) / (max - min) : 0; };
const wordsOf = el => (el?.textContent ?? '').trim();

/** The line, the names and the words of the range. */
function drawLine(el) {
  const input = inputOf(el);
  if (!input) return;
  const at = partOfLine(input), whole = { first: at === 1, second: at === 0 }, n = Math.round(at * 100);
  if (el.style.getPropertyValue('--compare-at') !== String(at)) el.style.setProperty('--compare-at', at);
  const words = (el.dataset.text ?? '{first} {n} %, {second} {m} %').replace(/\{(\w+)\}/g, (all, name) => ({ first: wordsOf(named(el, 'first-name')), second: wordsOf(named(el, 'second-name')), n, m: 100 - n })[name] ?? all);
  set(input, 'aria-valuetext', words);
  for (const [name, is] of Object.entries(whole)) { const button = named(el, `${name}-name`); if (button?.localName === 'button') { set(button, 'aria-pressed', is); set(button, 'aria-disabled', !can(input)); } }
}
/** The pictures at their size and in their place, and what the buttons can still do. The room is no state, so it runs with data-controlled too. */
function draw(el) {
  const v = viewOf(el), stage = stageOf(el), size = named(el, 'size'), moves = named(el, 'moves');
  if (!stage) return;
  // both fill the stage, whatever their size is
  const { farX, farY } = lay(v, stage, stage.clientWidth, stage.clientHeight, picturesOf(el)), text = (size?.dataset.text ?? '{n} %').replace('{n}', Math.round(v.zoom * 100));
  if (size && size.textContent !== text) size.textContent = text;
  if (moves && moves.hidden !== !(farX || farY)) {
    // the focus does not go with a button that goes
    if (!moves.hidden && moves.contains(el.getRootNode().activeElement)) (named(el, 'more') ?? inputOf(el)).focus({ preventScroll: true });
    moves.hidden = !(farX || farY);
  }
  for (const [name, off] of [['less', v.zoom <= 1], ['more', v.zoom >= STEPS.at(-1)], ['left', v.x >= farX - .5], ['right', v.x <= .5 - farX], ['up', v.y >= farY - .5], ['down', v.y <= .5 - farY]]) { const button = named(el, name); if (button) set(button, 'aria-disabled', off); }
}
function zoomTo(el, zoom, x, y) { if (zoomed(viewOf(el), zoom, x, y)) draw(el); }
function move(el, x, y) { const v = viewOf(el); v.x += x; v.y += y; draw(el); }

const show = el => { if (!isControlled(el)) drawLine(el); };
/** Writes the range as a key does: the browser holds it to min, max and step, and the app hears input, and change at the end. */
function put(el, part, ends) {
  const input = inputOf(el), min = +(input.min || 0), max = +(input.max || 100), was = input.value;
  input.value = String(min + Math.min(1, Math.max(0, part)) * (max - min));
  if (input.value !== was) { show(el); input.dispatchEvent(new Event('input', { bubbles: true, composed: true })); }
  if (ends) input.dispatchEvent(new Event('change', { bubbles: true }));
}
/** All of one is seen; the next press brings the line back to where it was. */
function whole(el, name) {
  const v = viewOf(el), to = name === 'first-name' ? 1 : 0, at = partOfLine(inputOf(el));
  if (at === to) return put(el, v.back ?? .5, true);
  if (at > 0 && at < 1) v.back = at;
  put(el, to, true);
}
/** The app puts the line there, 0 to 100 as the range says. No event comes. */
export function place(el, value) { inputOf(el).value = value; drawLine(el); }

const heard = new WeakSet(), sizes = globalThis.ResizeObserver && new ResizeObserver(list => { for (const { target } of list) { const el = target.closest(`[data-part="${PART}"]`); if (el) draw(el); } });
function listen(el, stage) {
  if (heard.has(stage)) return;
  heard.add(stage);
  sizes.observe(stage);
  // two fingers are for the picture: then the page does not scroll and the browser does not come nearer
  stage.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  let what = null, was = ''; // line or picture, once it is more than a press; the value when the finger came
  const partAt = at => { const part = at.x / stage.clientWidth + .5; return isRtl(stage) ? 1 - part : part; };
  const off = () => !can(inputOf(el));
  hands(stage, {
    wheel: e => e.ctrlKey || e.metaKey, // the wheel alone scrolls the page
    to: (by, x, y) => zoomTo(el, viewOf(el).zoom * by, x, y),
    by(x, y) { if (what === 'line') { el.removeAttribute('data-held'); put(el, partOfLine(inputOf(el)), true); } what = null; move(el, x, y); }, // a second finger ends the drag of the line, and the app hears so
    down() { what = null; was = inputOf(el)?.value; },
    one(e, now, last, from) {
      const x = now.x - from.x, y = now.y - from.y;
      if (!from.alone) return;
      if (!what && Math.hypot(x, y) > STILL) {
        const line = (partOfLine(inputOf(el)) - .5) * stage.clientWidth * (isRtl(stage) ? -1 : 1);
        if (e.pointerType === 'mouse' && 'moves' in stage.dataset && Math.abs(from.x - line) > NEAR) what = 'picture';
        else if (e.pointerType === 'mouse' || Math.abs(x) > Math.abs(y)) what = 'line';
      }
      if (what === 'picture') move(el, now.x - last.x, now.y - last.y);
      if (what === 'line' && !off()) { set(el, 'data-held', ''); put(el, partAt(now)); }
    },
    // a press brings the line there. A finger that went up or down wanted the page
    up(e, at, from) { if (!off() && (what === 'line' || !what && Math.hypot(at.x - from.x, at.y - from.y) <= STILL)) put(el, partAt(at), true); },
    gone(took) { el.removeAttribute('data-held'); if (took && what === 'line') { const input = inputOf(el); if (input.value !== was) { input.value = was; show(el); input.dispatchEvent(new Event('input', { bubbles: true, composed: true })); } } what = null; },
  });
}

const inSets = withSets(`[data-part="${PART}"]`, el => { if (!isControlled(el)) drawLine(el); });
const by = (x, y) => el => { const stage = stageOf(el); move(el, x * stage.clientWidth / 4, y * stage.clientHeight / 4); };
const ACTS = { less: el => zoomTo(el, stepOf(viewOf(el).zoom, false)), more: el => zoomTo(el, stepOf(viewOf(el).zoom, true)), left: by(1, 0), right: by(-1, 0), up: by(0, 1), down: by(0, -1) };
const KEYS = { '+': ACTS.more, '=': ACTS.more, '-': ACTS.less, 0: el => zoomTo(el, 1) };

define(PART, {
  strokes(el) { noThrow(el, '[data-el="stage"]', true); },
  opens(root) { for (const el of [...root.matches?.(`[data-part="${PART}"]`) ? [root] : [], ...all(root, `[data-part="${PART}"]`)]) { const stage = stageOf(el); if (stage) { listen(el, stage); draw(el); } } },
  sync(el) { give(el, 'role', 'group'); inSets(el); drawLine(el); draw(el); },
  on: {
    input(e) { const el = partOf(e, PART); if (el && e.target === inputOf(el)) show(el); },
    click(e) {
      const el = partOf(e, PART), button = el && e.target.closest('button');
      if (!button || e.defaultPrevented || isOff(button)) return;
      const { el: name } = button.dataset;
      if (name === 'first-name' || name === 'second-name') { if (can(inputOf(el))) whole(el, name); } else ACTS[name]?.(el);
    },
    // only while the focus is in it, and never in a field of the app: www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts
    keydown(e) {
      const el = partOf(e, PART), does = el && (e.target === inputOf(el) || e.target.closest('button')) && KEYS[e.key];
      if (!does || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); does(el);
    },
  },
});
