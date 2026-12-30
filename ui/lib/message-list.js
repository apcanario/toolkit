// Message list: the messages of a talk, the newest at the end. Each has who wrote it, when, and how it stands: on its way, not sent with a way to send it again, or still growing word by word. The list stays at its end for a person who is at its end; else a key says that there are new messages.
// The app writes the messages, and writes each word as text (textContent), never as HTML. The component shows and tells: it sends nothing and saves nothing. The rule: parts/message-list.json.
import { all, define, give, isOff, named, partOf, redrawn, send, set } from './core.js';

const PART = 'message-list', MESSAGE = '[data-el="message"]', NEAR = 24; // px from the end that still counts as the end
const SOON = 150; // ms: what comes in this time is said in one go, or the last words would take the place of all before
const lists = new WeakMap(); // the part -> what is known of it
const telling = new WeakMap(); // the part -> the words that wait to be said
const tries = new WeakMap(); // a message -> the number of its last try

const hideIt = (el, off) => { if (el && el.hidden !== off) el.hidden = off; };
const boxOf = el => named(el, 'log'), listOf = el => named(el, 'list');
const messages = el => all(el, MESSAGE);
const stateOf = message => message.dataset.is ?? '';
const textOf = (message, name) => named(message, name)?.textContent.trim() ?? '';
// a message is known by its node, and by the app's id for it: an app that draws the list again makes new nodes
const idOf = message => message.dataset.value;
const known = (seen, message) => seen.get(message) ?? seen.get(idOf(message));
const keep = (seen, message) => { const is = stateOf(message); seen.set(message, is); if (idOf(message) !== undefined) seen.set(idOf(message), is); return seen; };
const farOf = box => box.scrollHeight - box.scrollTop - box.clientHeight;
const topOf = (box, message) => message.getBoundingClientRect().top - box.getBoundingClientRect().top;
/** Is a person marking words in the box? Then nothing runs away from under them. */
const marks = box => { const s = box.getRootNode().getSelection?.() ?? document.getSelection(); return !!s && !s.isCollapsed && box.contains(s.anchorNode); };

/** "New messages" goes: nothing is new to the person any more. A focus on it goes to what it showed. */
function noMore(el, one) {
  const more = named(el, 'more');
  one.unseen.clear();
  if (!more || more.hidden) return;
  if (more.getRootNode().activeElement === more) one.box.focus({ preventScroll: true });
  more.hidden = true;
}
const toEnd = (el, one) => { one.box.scrollTop = one.box.scrollHeight; one.at = one.box.scrollTop; one.end = true; noMore(el, one); };

/** The first message and where it is seen. */
function mark(el, one) { const first = named(el, 'message'); one.first = first && [first, idOf(first), topOf(one.box, first)]; }
/** Older ones came in at the start: a person who is not at the end keeps what they see. A browser that holds the place itself has moved nothing, and at 0 px it does not. */
function hold(el, one) {
  const [first, id, top] = one.first ?? [];
  if (!first || one.end) return;
  const now = messages(el), i = now.findIndex(m => m === first || id !== undefined && idOf(m) === id), moved = i > 0 ? topOf(one.box, now[i]) - top : 0;
  if (!moved) return;
  one.box.scrollTop += moved;
  one.at = one.box.scrollTop;
}

/** A screen reader hears it from a line of its own: the log itself is quiet, or it would read each word that a growing message gets. */
function tell(el, words) {
  let wait = telling.get(el);
  if (!wait) {
    telling.set(el, wait = []);
    setTimeout(() => {
      telling.delete(el);
      const said = named(el, 'said'), all = wait.filter(Boolean).join('. ');
      // the same words two times are still two messages
      if (said) said.textContent = said.textContent === all ? `${all} ` : all;
    }, SOON);
  }
  wait.push(...words);
}
const wordsOf = message => [textOf(message, 'by'), textOf(message, 'words')].filter(Boolean).join(': ');

/** What came since the last look: to be told, and whether the list goes to its end. */
function look(el) {
  const one = lists.get(el), now = messages(el), news = [], told = [], seen = new Map();
  // what stands after the last one that was there is new; what was put in before it is older, and nobody is told of it
  let after = -1;
  now.forEach((message, i) => { if (known(one.seen, message) !== undefined) after = i; });
  // none that was known is left, and many are there: a history that came, or a list drawn again with no ids. It counts as seen
  const history = after < 0 && now.length > 1;
  now.forEach((message, i) => {
    const was = known(one.seen, message), is = stateOf(message), mine = message.hasAttribute('data-mine');
    const fresh = was === undefined && i > after && !history;
    keep(seen, message);
    if (fresh) {
      news.push(message);
      if (!mine && is !== 'grows') told.push(wordsOf(message));
    } else if (was === 'grows' && is !== 'grows' && !mine) told.push(wordsOf(message));
    if (is === 'failed' && (was === undefined ? fresh : was !== 'failed')) told.push(textOf(message, 'failed'));
  });
  one.seen = seen;
  hold(el, one);
  if (told.length) tell(el, told);
  if (news.length) {
    // a person who sent something wants to see it
    if (news.some(message => message.hasAttribute('data-mine')) || one.end && !marks(one.box)) toEnd(el, one);
    else {
      for (const message of news) one.unseen.add(idOf(message) ?? message);
      hideIt(named(el, 'more'), false);
    }
  }
  // the key goes when the end is in view, or none of the new ones is left
  if (named(el, 'more')?.hidden === false && (farOf(one.box) <= NEAR || !now.some(m => one.unseen.has(m) || one.unseen.has(idOf(m))))) noMore(el, one);
  mark(el, one);
}

/** One time for each part: where its person is, and what grows. It runs with data-controlled too, for the scroll is nothing that an app draws. */
function follow(el) {
  let one = lists.get(el);
  const box = boxOf(el), list = listOf(el);
  if (!box || !list) return;
  if (!one || one.box !== box) {
    const old = one;
    old?.stop();
    const sizes = new ResizeObserver(() => {
      if (one.end && !marks(box)) toEnd(el, one);
      else if (farOf(box) <= 1) { one.end = true; noMore(el, one); }
      mark(el, one);
    });
    const off = new AbortController();
    // a new box in the same part: the app drew it all again, and what is known of the old one holds
    one = { box, seen: old?.seen ?? messages(el).reduce(keep, new Map()), unseen: new Set(), first: old?.first, end: old?.end ?? true, at: 0, stop: () => { sizes.disconnect(); off.abort(); } };
    lists.set(el, one);
    box.addEventListener('scroll', () => {
      const up = box.scrollTop < one.at, far = farOf(box);
      one.at = box.scrollTop;
      // any way up by a person leaves the end, also a small one; a list that got shorter is still at its end. What grows under a person moves nothing that they see
      if (up) { if (far > 1) one.end = false; } else if (far <= NEAR) one.end = true;
      if (far <= NEAR) noMore(el, one);
      mark(el, one);
    }, { passive: true, signal: off.signal });
    sizes.observe(box); sizes.observe(list);
    give(box, 'tabindex', 0);
    if (one.end) toEnd(el, one);
    else { box.scrollTop = old.at; one.at = box.scrollTop; }
    if (!old) return mark(el, one);
  }
  look(el);
}

/** What each message shows of its state, and what a screen reader needs. */
function draw(el) {
  for (const message of messages(el)) {
    const is = stateOf(message);
    // a name or words in Arabic or Hebrew run from the right
    for (const name of ['by', 'words']) { const text = named(message, name); if (text) give(text, 'dir', 'auto'); }
    if (is === 'grows') set(message, 'aria-busy', 'true'); else message.removeAttribute('aria-busy');
    hideIt(named(message, 'waits'), is !== 'waits');
    hideIt(named(message, 'failed'), is !== 'failed');
    hideIt(named(message, 'sent'), is !== '');
    hideIt(named(message, 'again'), is !== 'failed');
  }
}

/** The app sends it again. Until the promise in e.detail.until is done it waits; with no promise the app writes what became of it. */
function again(el, button, root) {
  const message = button.closest(MESSAGE), id = idOf(message), detail = { does: 'again', text: named(message, 'words').textContent, ...id !== undefined && { value: id } };
  // the button goes, by us or by the app: the focus goes to the message first
  give(message, 'tabindex', -1);
  message.focus();
  const go = send(el, detail);
  // the app drew the message again in its listener: the focus goes to the new one
  const drawn = now => { const to = messages(now).find(m => id !== undefined && idOf(m) === id) ?? boxOf(now); give(to, 'tabindex', -1); return to; };
  if (redrawn(el, message, el.id, root, true, drawn) || !go) return;
  set(message, 'data-is', 'waits');
  if (!detail.until) return;
  const turn = (tries.get(message) ?? 0) + 1;
  tries.set(message, turn);
  // a try that ends late says nothing of a newer one
  const end = good => { if (tries.get(message) !== turn || stateOf(message) !== 'waits') return; if (good) message.removeAttribute('data-is'); else set(message, 'data-is', 'failed'); };
  Promise.resolve(detail.until).then(v => end(v !== false), () => end(false));
}

define(PART, {
  sync: draw,
  // each look at the part comes here, also with data-controlled
  strokes: follow,
  gone(el) { lists.get(el)?.stop(); lists.delete(el); },
  on: {
    click(e, root) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('button');
      if (!button || isOff(button)) return;
      if (button.dataset.el === 'again') return again(el, button, root);
      if (button.dataset.el !== 'more') return;
      const one = lists.get(el);
      if (one) toEnd(el, one);
    },
  },
});
