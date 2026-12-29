// Large picture: a press on a small picture shows the whole file over the page. There a person comes nearer, turns it, and goes to the next one, all of it by key, by mouse and by finger.
// The place over the page is the part sheet: it opens, keeps the focus in it and closes with Escape. Each small picture is a link to its file, so with no script it opens as a page.
// The keys + and -, 0, R and the arrows work while it is open, and the focus is in it then: www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts . The rule: parts/large-picture.json.
import { all, define, give, isControlled, isOff, named, partOf, send, set } from './core.js';
import { hideIt, say } from './said.js';
import { begin, drawnAgain } from './sheet.js';
import { noThrow } from './strokes.js';
import { between, fresh, hands, lay, STEPS, stepOf, zoomed } from './zoom.js';

const PART = 'large-picture', TWICE = 2.5, SHORT = 400; // TWICE: the size that two taps give; ms: a file that comes quicker is not told as one that is on its way
const views = new WeakMap(); // part -> { item: the small one, its view (zoom.js), small: the small file stands in the place of the large one }
const viewOf = el => views.get(el) ?? views.set(el, { item: null, ...fresh(), small: false }).get(el);
const itemsOf = el => all(el, '[data-el="enlarge"]').filter(one => !one.closest('[hidden]'));
const pictureIn = item => item.querySelector('img');
const nameOf = item => item.dataset.name ?? pictureIn(item)?.alt ?? '';
const fill = (text, words) => (text ?? '').replace(/\{(\w+)\}/g, (all, name) => words[name] ?? all);
/** The small one of now. An app that drew the list again has another one with its id, or with its file. */
function itemOf(el) { const v = viewOf(el), was = v.item; if (was && !was.isConnected) v.item = itemsOf(el).find(one => was.id ? one.id === was.id : one.href === was.href) ?? was; return v.item; }
/** What is said of the file. With data-controlled too: the app opens and closes, and the file is the library's. */
function speak(el) {
  if (!isControlled(el)) return say(el, SHORT);
  const said = named(el, 'said'), show = () => { for (const [name, is] of [['start', 'work'], ['failed', 'failed']]) hideIt(named(said, name), el.dataset.is !== is); };
  clearTimeout(waits.get(el));
  if (said && el.dataset.is === 'work') waits.set(el, setTimeout(show, SHORT)); else if (said) show();
}
const waits = new WeakMap(); // a part with data-controlled -> the time until it is said
const isRtl = el => getComputedStyle(el).direction === 'rtl';
/** A screen reader hears it; the eye has the picture. */
const tell = (el, which, words) => { const told = named(el, 'told'); if (told) told.textContent = fill(told.dataset[which], words); };

/** The picture at its size and in its place, and what the buttons can still do. */
function draw(el) {
  const v = viewOf(el), stage = named(el, 'stage'), picture = named(el, 'picture'), map = named(el, 'map');
  if (!stage || !picture) return;
  const side = v.turn % 180 !== 0;
  if (side) set(stage, 'data-side', ''); else stage.removeAttribute('data-side'); // before it is measured: then it fits the other way
  const high = side ? picture.offsetWidth : picture.offsetHeight, wide = side ? picture.offsetHeight : picture.offsetWidth;
  const { farX, farY } = lay(v, stage, wide, high, [picture]);
  if (map) {
    hideIt(map, !farX && !farY);
    if (wide && high) for (const [name, value] of [['--picture-shape', wide / high], ['--picture-wide', Math.min(1, stage.clientWidth / (wide * v.zoom))], ['--picture-high', Math.min(1, stage.clientHeight / (high * v.zoom))], ['--picture-left', (farX - v.x) / (wide * v.zoom)], ['--picture-top', (farY - v.y) / (high * v.zoom)]]) map.style.setProperty(name, value);
  }
  const size = named(el, 'size'), text = fill(size?.dataset.text ?? '{n} %', { n: Math.round(v.zoom * 100) });
  if (size && size.textContent !== text) size.textContent = text;
  const items = itemsOf(el), at = items.indexOf(itemOf(el)), place = named(el, 'at'), words = fill(place?.dataset.text, { n: at + 1, all: items.length });
  if (place && at >= 0 && place.textContent !== words) place.textContent = words;
  for (const name of ['at', 'before', 'after']) hideIt(named(el, name), items.length < 2);
  for (const [name, off] of [['less', v.zoom <= 1], ['more', v.zoom >= STEPS.at(-1)], ['before', at <= 0], ['after', at === items.length - 1]]) { const button = named(el, name); if (button) set(button, 'aria-disabled', off); }
}
/** Nearer or further away. x, y: the point that stays where it is, from the middle of the stage. */
function zoomTo(el, zoom, x = 0, y = 0, says = true) {
  const v = viewOf(el);
  if (!zoomed(v, zoom, x, y)) return;
  draw(el);
  if (says) tell(el, 'size', { n: Math.round(v.zoom * 100) });
}
const nearer = (el, on) => zoomTo(el, stepOf(viewOf(el).zoom, on));
function turn(el, by) {
  const v = viewOf(el), to = (v.turn + by + 360) % 360;
  // what was in the middle stays there
  Object.assign(v, { turn: to, x: by > 0 ? -v.y : v.y, y: by > 0 ? v.x : -v.x });
  draw(el);
  tell(el, 'turned', { n: to });
}
function move(el, x, y) { const v = viewOf(el); v.x += x; v.y += y; draw(el); }

/** Its file, its words, and all of it in view. */
function bring(el, item) {
  const v = viewOf(el), picture = named(el, 'picture'), heading = named(el, 'heading');
  Object.assign(v, { item, ...fresh(), small: false });
  if (heading) heading.textContent = nameOf(item);
  hideIt(picture, false);
  picture.alt = pictureIn(item)?.alt ?? '';
  set(el, 'data-is', 'work');
  speak(el);
  picture.src = item.href;
  draw(el);
}
/** Open it with this small one, or go to it: for your own code too, and then no event comes. */
export function show(el, item) {
  const view = named(el, 'view');
  if (!view.open) { begin(view, item); view.showModal(); }
  bring(el, item);
}
function goTo(el, n) {
  const items = itemsOf(el), to = items[between(0, n, items.length - 1)];
  if (!to || to === itemOf(el) || !send(el, { open: true, value: to.href, item: to })) return;
  bring(el, to);
  tell(el, 'picture', { name: nameOf(to), n: items.indexOf(to) + 1, all: items.length });
}
const step = (el, by) => goTo(el, itemsOf(el).indexOf(itemOf(el)) + by);

const heard = new WeakSet(), sizes = new ResizeObserver(list => { for (const { target } of list) { const el = target.closest(`[data-part="${PART}"]`); if (el && named(el, 'view')?.open) draw(el); } });
/** Fingers and the mouse on the stage. */
function listen(el, stage) {
  if (heard.has(stage)) return;
  heard.add(stage);
  sizes.observe(stage);
  let last = null; // the last tap
  hands(stage, {
    to: (by, x, y) => zoomTo(el, viewOf(el).zoom * by, x, y, false),
    by: (x, y) => move(el, x, y),
    one: (e, now, was) => move(el, now.x - was.x, now.y - was.y),
    up(e, at, from) {
      const x = at.x - from.x, y = at.y - from.y, still = Math.hypot(x, y) < 8;
      // a finger that wipes over a whole picture goes to the next one
      if (!still) { last = null; if (!('moves' in stage.dataset) && e.pointerType !== 'mouse' && Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) step(el, x < 0 !== isRtl(stage) ? 1 : -1); return; }
      // two taps at one place: nearer there, or all of it again
      if (last && e.timeStamp - last.time < 350 && Math.hypot(at.x - last.x, at.y - last.y) < 30) { last = null; zoomTo(el, viewOf(el).zoom > 1 ? 1 : TWICE, at.x, at.y); } else last = { ...at, time: e.timeStamp };
    },
  });
}

const ACTS = { less: el => nearer(el, false), more: el => nearer(el, true), turn: el => turn(el, 90), before: el => step(el, -1), after: el => step(el, 1) };
/** What a key does while it is open. The arrows go to the next picture, or over this one when it is larger than its place. */
function byKey(el, e) {
  const stage = named(el, 'stage'), next = isRtl(stage) ? -1 : 1, way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
  if (way) {
    if ('moves' in stage.dataset) return () => move(el, -way[0] * stage.clientWidth / 6, -way[1] * stage.clientHeight / 6);
    return way[0] ? () => step(el, way[0] * next) : null;
  }
  return { '+': () => nearer(el, true), '=': () => nearer(el, true), '-': () => nearer(el, false), 0: () => zoomTo(el, 1), r: () => turn(el, e.shiftKey ? -90 : 90), R: () => turn(el, e.shiftKey ? -90 : 90), PageDown: () => step(el, 1), PageUp: () => step(el, -1), Home: () => goTo(el, 0), End: () => goTo(el, Infinity) }[e.key];
}
/** The file is there, or it is not: then the small one stands in its place, and words say so. */
function ends(e) {
  const el = e.target.dataset?.el === 'picture' && partOf(e, PART);
  if (!el || !named(el, 'view')?.open) return;
  const v = viewOf(el), good = e.type === 'load', small = pictureIn(itemOf(el));
  if (good) set(el, 'data-is', v.small ? 'failed' : 'done');
  else if (!v.small && small) { v.small = true; e.target.src = small.currentSrc || small.src; } else { set(el, 'data-is', 'failed'); hideIt(e.target, true); }
  speak(el);
  draw(el);
}

define(PART, {
  strokes(el) { noThrow(el, '[data-el="stage"]'); },
  opens(root) { for (const el of [...root.matches?.(`[data-part="${PART}"]`) ? [root] : [], ...all(root, `[data-part="${PART}"]`)]) { const stage = named(el, 'stage'); if (stage) listen(el, stage); for (const one of itemsOf(el)) give(one, 'aria-haspopup', 'dialog'); } },
  sync(el) { speak(el); if (named(el, 'view')?.open) draw(el); },
  on: {
    load: ends, error: ends,
    click(e, root) {
      const el = partOf(e, PART), item = el && e.target.closest('[data-el="enlarge"]'), button = el && e.target.closest('button');
      if (!el || e.defaultPrevented) return;
      if (item) {
        // a key with it is the browser's: a new tab, a new window, the file on the disk
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (!send(el, { open: true, value: item.href, item })) return;
        // the app may have drawn all of it again in its listener
        const now = drawnAgain(el, root), to = now && (item.isConnected ? item : itemsOf(now).find(one => one.href === item.href));
        if (to) show(now, to);
      } else if (button && !isOff(button)) ACTS[button.dataset.el]?.(el);
    },
    // a press beside the buttons leaves the focus where it is, or the keys would go to the page
    mousedown(e) { if (partOf(e, PART) && e.target.closest('[data-el="view"]') && !e.target.closest('button')) e.preventDefault(); },
    keydown(e) {
      const el = partOf(e, PART);
      if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      // a key that is held since it opened would close it again
      if (e.repeat && e.key === 'Enter') return e.preventDefault();
      const does = e.target.closest('[data-el="view"]') && byKey(el, e);
      if (does) { e.preventDefault(); does(); }
    },
    // the focus goes to the small one of the picture that was seen last
    close(e, root) {
      const el = e.target.dataset?.el === 'view' && partOf(e, PART), at = root.activeElement;
      if (!el) return;
      const item = itemOf(el);
      if (item?.isConnected && (!at || at === document.body || el.contains(at))) item.focus();
      send(el, { open: false });
    },
  },
});
