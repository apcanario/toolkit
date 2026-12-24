// The place under a finger. Something opens or closes, and what the finger is on stays where it is: hold(). An address that names a thing opens it: address(). A page that is printed shows all that folds: printed().
// It has no colour, no word and no node. The parts that fold use it: task-cards, role-rows, ladder.
const up = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
const isPage = el => el === document.body || el === document.documentElement;
/** What scrolls round an element, also outside its shadow root; the page when nothing else does. */
export function scroller(el) {
  for (let at = up(el); at && !isPage(at); at = up(at)) if (at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  return document.scrollingElement;
}
// what left the page is held no longer; what comes back is given again by the sync of its part
const gone = parts => { for (const part of parts.keys()) if (!part.isConnected) parts.delete(part); };
const topOf = el => el.getBoundingClientRect().top;

// The empty room at the end of a part, --place-room: with it the page scrolls as far as before, when what is open became shorter. It goes as the person scrolls away from it, never in view
const rooms = new WeakMap(); // part -> { px, box, less, off() }
function give(part, box, px) {
  const from = box === document.scrollingElement ? document : box, on = rooms.get(part) ?? { px: 0, box, less, off() { from.removeEventListener('scroll', less); rooms.delete(part); part.style.removeProperty('--place-room'); } };
  function less() {
    const needed = Math.max(0, Math.ceil(box.scrollTop - (box.scrollHeight - on.px - box.clientHeight)));
    if (needed < on.px) put(needed);
  }
  function put(value) { on.px = value; if (value) part.style.setProperty('--place-room', `${value}px`); else on.off(); }
  if (!rooms.has(part)) { rooms.set(part, on); from.addEventListener('scroll', less, { passive: true }); }
  put(on.px + Math.ceil(px));
}

/** change() opens or closes something in `part`. After it `el` is at `top` on the screen: where it was, when nothing else is asked for. top can be a function of what scrolls. */
export function hold(part, el, change, top = topOf(el)) {
  const first = scroller(el), anchor = isPage(first) ? document.documentElement : first, was = anchor.style.overflowAnchor;
  // some browsers hold a place too, and choose another one: only one hand moves the page
  anchor.style.overflowAnchor = 'none';
  change();
  // a box that had room for all of it scrolls only now
  const box = isPage(first) ? scroller(el) : first, goal = typeof top === 'function' ? top(box) : top;
  const move = () => { const off = topOf(el) - goal; if (Math.abs(off) > 0.5) box.scrollTo({ top: box.scrollTop + off, behavior: 'instant' }); return topOf(el) - goal; };
  const low = move();
  if (low > 0.5) { give(part, box, low); move(); }
  rooms.get(part)?.less();
  requestAnimationFrame(() => requestAnimationFrame(() => { anchor.style.overflowAnchor = was; }));
}
/** An element comes to the top of what scrolls round it, under `clear` px. */
export function bring(part, el, change = () => {}, clear = 12) {
  hold(part, el, change, box => (isPage(box) ? 0 : topOf(box) + box.clientTop) + (parseFloat(getComputedStyle(el).scrollMarginTop) || clear));
}
/** An element is all in view: nothing moves. */
export function inView(el) { const box = scroller(el), r = el.getBoundingClientRect(), page = isPage(box), from = page ? 0 : topOf(box), to = page ? innerHeight : from + box.clientHeight; return r.top >= from - 0.5 && r.bottom <= to + 0.5; }

// ---- the address ----
const named = new Map(); // part -> the function that opens a thing by its id
const askEach = () => { gone(named); for (const [part, opens] of named) ask(part, opens); };
function ask(part, opens) {
  const name = `#${part.dataset.address}-`;
  let hash = location.hash;
  try { hash = decodeURIComponent(hash); } catch { /* a % that is only a % */ }
  if (part.dataset.address && hash.startsWith(name)) opens(hash.slice(name.length));
}
/** data-address="recipe" on a part: the address #recipe-soup opens "soup", now and when the address changes. An app with addresses of its own form calls open() itself. */
export function address(part, opens) {
  if (!named.size) addEventListener('hashchange', askEach);
  gone(named);
  if (!named.has(part)) { named.set(part, opens); ask(part, opens); }
}

// ---- print ----
const folds = new Map(); // part -> the function that opens all, and gives back how to close it again
let back = [];
addEventListener('beforeprint', () => { if (back.length) return; gone(folds); for (const all of folds.values()) back.push(all()); });
addEventListener('afterprint', () => { for (const again of back.splice(0)) again(); });
export function printed(part, all) { gone(folds); folds.set(part, all); }
/** What printed() needs for native details: they open, and after the print the ones that were closed close again. */
export const unfold = list => { const shut = list.filter(d => !d.open); for (const d of shut) d.open = true; return () => { for (const d of shut) d.open = false; }; };
