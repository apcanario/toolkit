// The place under a finger. Something opens or closes, and what the finger is on stays where it is: hold(). An address that names a thing opens it: address(). A page that is printed shows all that folds: printed().
// It has no colour, no word and no node. The parts that fold use it: task-cards, role-rows, ladder; and what scrolls round a list, for finder.js.
export const up = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
export const isPage = box => box === document.scrollingElement;
/** What scrolls round an element, also outside its shadow root; the page when nothing else does. */
export function scroller(el) {
  const root = document.documentElement;
  for (let at = up(el); at && at !== root; at = up(at)) {
    // the overflow of body is that of the page, but for a page that keeps html still
    if (at === document.body && getComputedStyle(root).overflowY === 'visible') break;
    if (at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return document.scrollingElement;
}
export const topOf = el => el.getBoundingClientRect().top;
// a browser cuts a scroll place to a dot of the screen, and would be off by almost one: the nearest dot is off by half of one
const whole = px => Math.round(px * devicePixelRatio) / devicePixelRatio;

// The empty room at the end of a part, --place-room: with it the page scrolls as far as before, when what is open became shorter. It goes as the person scrolls away from it, never in view
const rooms = new WeakMap(); // part -> { px, box, less, off() }
function give(part, box, px) {
  const from = isPage(box) ? document : box, on = rooms.get(part) ?? { px: 0, box, less, off() { from.removeEventListener('scroll', less); rooms.delete(part); part.style.removeProperty('--place-room'); } };
  function less() {
    const needed = box.scrollTop <= 0 ? 0 : Math.max(0, Math.ceil(box.scrollTop - (box.scrollHeight - on.px - box.clientHeight)));
    if (needed < on.px) put(needed);
  }
  function put(value) { on.px = value; if (value) part.style.setProperty('--place-room', `${value}px`); else on.off(); }
  if (!rooms.has(part)) { rooms.set(part, on); from.addEventListener('scroll', less, { passive: true }); }
  put(on.px + Math.ceil(px));
}

// Some browsers hold a place too, and choose another one: only one hand moves the page. Two changes can come in one frame: the last one to end gives it back
const still = new Map(); // element -> { was, by }
function anchorOff(box) {
  const el = isPage(box) ? document.documentElement : box, on = still.get(el) ?? { was: el.style.overflowAnchor, by: 0 };
  still.set(el, on); on.by++;
  el.style.overflowAnchor = 'none';
  return () => requestAnimationFrame(() => requestAnimationFrame(() => { if (--on.by) return; still.delete(el); el.style.overflowAnchor = on.was; }));
}

/** change() opens or closes something in `part`. After it `el` is at `top` on the screen: where it was, when nothing else is asked for. top can be a function of what scrolls. At the top of the page nothing can come down: then `el` goes up by what closed over it. */
export function hold(part, el, change, top = topOf(el)) {
  const first = scroller(el), again = anchorOff(first);
  // a head that is stuck to the top does not say where it would stand: data-holding lets it go for the time of the measure
  part.dataset.holding = '';
  try {
    change();
    // a box that had room for all of it scrolls only now
    const box = isPage(first) ? scroller(el) : first, goal = typeof top === 'function' ? top(box) : top;
    const move = () => {
      const off = topOf(el) - goal, to = box.scrollTop + off, go = top => box.scrollTo({ top, behavior: 'instant' });
      if (Math.abs(off) > 0.5) go(whole(to));
      // Safari scrolls by whole pixels and drops the rest of a number: up to one pixel too few
      if (Math.abs(topOf(el) - goal) > 0.5) go(Math.round(to));
      return topOf(el) - goal;
    };
    const low = move();
    // a box that is not full takes some of the room before it scrolls: it gets more than enough, and less() takes back what is over
    if (low > 0.5) { give(part, box, low + box.clientHeight); move(); }
    rooms.get(part)?.less();
  } finally { delete part.dataset.holding; again(); }
}
const px = value => parseFloat(value) || 0;
/** Where an element stands at the top of a box: under its scroll-margin-top, and under the scroll-padding-top of the box, where a page says how high its head is. */
const headOf = (el, box) => (isPage(box) ? 0 : topOf(box) + box.clientTop) + px(getComputedStyle(el).scrollMarginTop) + px(getComputedStyle(isPage(box) ? document.documentElement : box).scrollPaddingTop);
/** An element comes to the top of what scrolls round it, and that box comes into view too. */
export function bring(part, el, change = () => {}) {
  hold(part, el, change, box => headOf(el, box));
  for (let box = scroller(el); !isPage(box);) { box = scroller(box); if (!within(el, box)) box.scrollTo({ top: box.scrollTop + topOf(el) - headOf(el, box), behavior: 'instant' }); }
}
function within(el, box) { const r = el.getBoundingClientRect(), page = isPage(box), from = page ? 0 : topOf(box); return r.top >= from - 0.5 && r.bottom <= from + (page ? innerHeight : box.clientHeight) + 0.5; }
/** An element is all in view in what scrolls round it. */
export const inView = el => within(el, scroller(el));

// ---- the address, and print: what each part does then. A part that left the page is not asked, and nothing here keeps it ----
function asked() {
  const refs = new Set(), does = new WeakMap();
  return { set(part, run) { if (!does.has(part)) refs.add(new WeakRef(part)); does.set(part, run); }, each(go) { for (const ref of refs) { const part = ref.deref(); if (!part) refs.delete(ref); else if (part.isConnected) go(part, does.get(part)); } } };
}
const named = asked(), folds = asked(), opened = new WeakMap(); // part -> the address that it opened last
function ask(part, opens) {
  const name = `#${part.dataset.address}-`;
  let hash = location.hash;
  try { hash = decodeURIComponent(hash); } catch { /* a % that is only a % */ }
  if (opened.get(part) === hash) return;
  opened.delete(part);
  // a thing that is not there yet can come with the next data
  if (part.dataset.address && hash.startsWith(name) && opens(hash.slice(name.length))) opened.set(part, hash);
}
let hears = false;
/** data-address="recipe" on a part: the address #recipe-soup opens "soup", now, when the address changes, and when the data comes later. opens(id) gives back true when the thing is there. An app with addresses of its own form calls open() itself. */
export function address(part, opens) {
  if (!hears) { hears = true; addEventListener('hashchange', () => named.each(ask)); }
  named.set(part, opens);
  if (part.isConnected) ask(part, opens);
}
let back = [];
globalThis.addEventListener?.('beforeprint', () => { if (!back.length) folds.each((_, all) => back.push(all())); });
globalThis.addEventListener?.('afterprint', () => { for (const again of back.splice(0)) again(); });
/** all() opens what folds in the part, and gives back how to close it again. */
export const printed = (part, all) => folds.set(part, all);
/** What printed() needs for native details: they open, and after the print the ones that were closed close again. */
export const unfold = list => { const shut = list.filter(d => !d.open); for (const d of shut) d.open = true; return () => { for (const d of shut) d.open = false; }; };
