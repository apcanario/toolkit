// Doors: panels side by side of which one is open. The others stay in view as strips with their names, and a press on a name opens that one while the one before closes.
// The names are the buttons of an accordion where one is always open: https://www.w3.org/WAI/ARIA/apg/patterns/accordion/ . The slide is CSS (doors.css). The rule: parts/doors.json.
import { all, define, give, idOf, partOf, redrawn, send, set } from './core.js';

const PART = 'doors', LEAST = 220; // px: with less for the open one they lie under each other
const child = (el, name) => [...el.children].find(one => one.dataset.el === name);
const doorsOf = el => [...el.children].filter(one => one.dataset.el === 'door' && !one.hidden);
const nameOf = door => child(door, 'head')?.querySelector('[data-el="name"]');
const isOpen = door => nameOf(door)?.getAttribute('aria-expanded') === 'true';
const valueOf = door => door.dataset.value ?? (door.id || nameOf(door)?.textContent.trim());

/** Beside each other or under each other, and how many: the style sheet needs both. With data-controlled too, for it is the room and no state. */
function fit(el) {
  const doors = doorsOf(el), wide = el.clientWidth, strip = doors[0] ? parseFloat(getComputedStyle(doors[0]).flexBasis) || 0 : 0; // the strip is the flex-basis of each door, also where they lie under each other
  if (!wide) return;
  const many = String(doors.length), under = wide - (doors.length - 1) * strip < (+(el.dataset.least ?? '') || LEAST);
  if (el.style.getPropertyValue('--doors-many') !== many) el.style.setProperty('--doors-many', many);
  if (el.hasAttribute('data-under') === under) return;
  el.toggleAttribute('data-under', under);
  // nobody pressed: other room is no slide
  for (const one of el.getAnimations({ subtree: true })) if (one instanceof CSSTransition && one.effect.target.closest('[data-part]') === el) one.finish();
}
let sizes, frame = 0;
const heard = new WeakSet(), waits = new Set();
/** The room changes: in the next frame, for a new size inside this answer would be a second one. A door is watched for its strip, which is another one in the dense size. */
function watch(el) {
  sizes ??= new ResizeObserver(list => {
    for (const { target } of list) waits.add(target.closest(`[data-part="${PART}"]`));
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) fit(one); waits.clear(); });
  });
  for (const one of [el, ...doorsOf(el)]) if (!heard.has(one)) { heard.add(one); sizes.observe(one); }
}

/** One is open, and what is in the others cannot be reached. */
function draw(el, root, to) {
  const doors = doorsOf(el), open = to ?? doors.find(isOpen) ?? doors[0];
  for (const door of doors) {
    const name = nameOf(door), body = child(door, 'body'), on = door === open;
    if (!name || !body) continue;
    set(name, 'aria-expanded', on);
    set(name, 'aria-controls', idOf(body, root));
    // one is always open, so a press on its own name does nothing, and it says so
    if (on) set(name, 'aria-disabled', true); else name.removeAttribute('aria-disabled');
    give(body, 'role', 'region');
    if (!body.hasAttribute('aria-label')) give(body, 'aria-labelledby', idOf(name, root));
    // the focus does not stay in what closes
    if (!on && body.contains(root.activeElement)) name.focus({ preventScroll: true });
    if (body.inert === on) body.inert = !on;
  }
}
/** Under each other the one that closes can stand over the one that opens, and pulls its name up and out of the window. When the slide is over the name is brought back; one that is in view stays where it is. */
function keep(el, name) {
  if (!el.hasAttribute('data-under')) return;
  const slides = doorsOf(el).flatMap(door => [door, child(door, 'body')]).flatMap(one => one?.getAnimations() ?? []), over = new AbortController(), left = new AbortController();
  // a person who goes on in the meantime is not pulled back
  for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(type, () => left.abort(), { capture: true, passive: true, signal: over.signal });
  Promise.allSettled(slides.map(one => one.finished)).then(() => { over.abort(); if (!left.signal.aborted && name.isConnected && name.getAttribute('aria-expanded') === 'true') name.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
}
/** Open this door: for your own code, and no event comes. */
export function show(el, door) { draw(el, el.getRootNode(), door); }

define(PART, {
  sync(el, root) { draw(el, root); },
  opens(root) { for (const el of [...root.matches?.(`[data-part="${PART}"]`) ? [root] : [], ...all(root, `[data-part="${PART}"]`)]) { fit(el); watch(el); } },
  on: {
    click(e, root) {
      const el = partOf(e, PART), door = el && doorsOf(el).find(one => nameOf(one)?.contains(e.target));
      if (!door || e.defaultPrevented || isOpen(door)) return;
      const name = nameOf(door), value = valueOf(door), { id } = el, focused = name === root.activeElement, yes = send(el, { value, item: door });
      if (redrawn(el, name, id, root, focused, now => { const same = doorsOf(now).find(one => valueOf(one) === value); return same && nameOf(same); }) || !yes) return;
      show(el, door);
      keep(el, name);
    },
    // Tab goes to each name, as in each accordion. The arrows go from name to name on the way that the doors stand, and the other two scroll the page
    keydown(e, root) {
      const el = partOf(e, PART), names = el ? doorsOf(el).map(nameOf).filter(Boolean) : [], at = names.indexOf(root.activeElement);
      if (at < 0 || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const next = getComputedStyle(el).direction === 'rtl' ? -1 : 1, under = el.hasAttribute('data-under');
      const to = { Home: 0, End: names.length - 1, ...under ? { ArrowDown: at + 1, ArrowUp: at - 1 } : { ArrowRight: at + next, ArrowLeft: at - next } }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      names[(to + names.length) % names.length].focus();
    },
  },
});
