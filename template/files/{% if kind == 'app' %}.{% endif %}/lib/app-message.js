// App message: one strip over the whole app, for a thing that touches everybody in it: "No network". One at a time, the worst one first; when it is over, the next one comes.
// The app says which ones are so now (data-is="on"), and for the network the browser says it: data-when="offline" comes by itself, and data-when="back" says for some seconds that it is over.
// Read on 2026-12-28: https://www.w3.org/WAI/ARIA/apg/patterns/alert/ and https://atlassian.design/components/banner/usage . The rule: parts/app-message.json.
import { all, define, give, isControlled, set } from './core.js';
import { goOn, listens, tidy } from './message.js';
import { hideIt } from './said.js';

const PART = 'app-message', WORST = ['fault', 'warning', 'info', 'success'], SHORT = 1000, STAYS = 6000; // ms: a network that is away for less is not told; so long one reads that it is back
const live = new Map(), net = { away: false, back: false, denied: false, timer: 0 };
const later = (go, ms) => { clearTimeout(net.timer); net.timer = setTimeout(go, ms); };
const tell = (away, back) => { Object.assign(net, { away, back, denied: false }); if (back) later(() => tell(false, false), STAYS); for (const el of live.keys()) if (el.isConnected && !isControlled(el)) sync(el, el.getRootNode()); };
function changed() {
  const away = !navigator.onLine;
  if (away !== net.away) later(() => tell(away, !away), SHORT);
  else if (net.back) later(() => tell(false, false), STAYS); // it was away for a moment, and what is said is still true
  else clearTimeout(net.timer);
}
// denied: a try of the app worked, or a person closed the message: that counts more than what the browser says, until it says something new
const isSo = one => one.dataset.is === 'on' || !net.denied && net[{ offline: 'away', back: 'back' }[one.dataset.when]] === true;
const rank = one => { const at = WORST.indexOf(one.dataset.kind); return at < 0 ? 2 : at; };

/** How high it stands, for what else stays at the top of the page, and for what gets the focus: that must not be under it. Where the window is low it does not stay, and it is 0. */
const measure = el => live.get(el)?.style.setProperty('--app-message', `${getComputedStyle(el).position === 'sticky' ? el.offsetHeight : 0}px`);
let sizes;
function watch(el) {
  if (live.has(el)) return;
  if (!sizes) {
    sizes = new ResizeObserver(list => { for (const { target } of list) if (target.isConnected) measure(target); });
    addEventListener('resize', () => { for (const one of live.keys()) if (one.isConnected) measure(one); });
    for (const type of ['online', 'offline', 'pageshow']) addEventListener(type, changed); // pageshow: a page that comes back was asleep, and heard nothing
  }
  live.set(el, el.getRootNode().host ?? document.documentElement);
  sizes.observe(el);
  changed();
}
function sync(el, root) {
  give(el, 'role', 'status');
  watch(el);
  const list = all(el, '[data-el="message"]'), top = list.filter(isSo).sort((a, b) => rank(a) - rank(b))[0];
  for (const one of list) { hideIt(one, one !== top); tidy(one, root, !isSo(one)); }
  for (const one of list) goOn(el, one, root);
}
define(PART, {
  sync,
  gone(el) { live.get(el)?.style.removeProperty('--app-message'); live.delete(el); sizes?.unobserve(el); },
  on: listens(PART, (el, message) => { set(message, 'data-is', 'off'); if (message.dataset.when) net.denied = true; sync(el, el.getRootNode()); }),
});
