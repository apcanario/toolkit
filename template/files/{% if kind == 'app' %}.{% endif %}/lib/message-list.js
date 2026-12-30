// Message list: the messages of a talk, the newest at the end. Each has who wrote it, when, and how it stands: on its way, not sent with a way to send it again, or still growing word by word. The list stays at its end for a person who is at its end; else a key says that there are new messages.
// The app writes the messages, and writes each word as text (textContent), never as HTML. The component shows and tells: it sends nothing and saves nothing. The rule: parts/message-list.json.
import { all, define, give, isOff, named, partOf, send, set } from './core.js';

const PART = 'message-list', MESSAGE = '[data-el="message"]', NEAR = 24; // px from the end that still counts as the end
const lists = new WeakMap(); // the part -> what is known of it

const hideIt = (el, off) => { if (el && el.hidden !== off) el.hidden = off; };
const boxOf = el => named(el, 'log'), listOf = el => named(el, 'list');
const messages = el => all(el, MESSAGE);
const stateOf = message => message.dataset.is ?? '';
const textOf = (message, name) => named(message, name)?.textContent.trim() ?? '';
const toEnd = (el, one) => { const box = boxOf(el); box.scrollTop = box.scrollHeight; one.at = box.scrollTop; one.end = true; hideIt(named(el, 'more'), true); };

/** A screen reader hears it from a line of its own: the log itself is quiet, or it would read each word that a growing message gets. */
function tell(el, words) {
  const said = named(el, 'said');
  if (!said) return;
  // the same words two times are still two messages
  said.textContent = said.textContent === words ? `${words} ` : words;
}
const wordsOf = message => [textOf(message, 'by'), textOf(message, 'words')].filter(Boolean).join(': ');

/** What came since the last look: to be told, and whether the list goes to its end. */
function look(el) {
  const one = lists.get(el), now = messages(el), news = [], told = [];
  // what stands after the last one that was there is new; what was put in before it is older, and nobody is told of it
  let after = -1;
  now.forEach((message, i) => { if (one.seen.has(message)) after = i; });
  now.forEach((message, i) => {
    const was = one.seen.get(message), is = stateOf(message), mine = message.hasAttribute('data-mine');
    one.seen.set(message, is);
    if (was === undefined && i > after) {
      news.push(message);
      if (!mine && is !== 'grows') told.push(wordsOf(message));
    } else if (was === 'grows' && is !== 'grows' && !mine) told.push(wordsOf(message));
    if (is === 'failed' && was !== undefined && was !== 'failed' || is === 'failed' && was === undefined && i > after) told.push(textOf(message, 'failed'));
  });
  if (told.length) tell(el, told.filter(Boolean).join('. '));
  if (!news.length) return;
  // a person who sent something wants to see it
  if (one.end || news.some(message => message.hasAttribute('data-mine'))) toEnd(el, one);
  else hideIt(named(el, 'more'), false);
}

/** One time for each part: where its person is, and what grows. It runs with data-controlled too, for the scroll is nothing that an app draws. */
function follow(el) {
  let one = lists.get(el);
  const box = boxOf(el), list = listOf(el);
  if (!box || !list) return;
  if (!one || one.box !== box) {
    one?.stop();
    const sizes = new ResizeObserver(() => { if (one.end) toEnd(el, one); });
    const off = new AbortController();
    one = { box, seen: new WeakMap(messages(el).map(m => [m, stateOf(m)])), end: true, at: 0, stop: () => { sizes.disconnect(); off.abort(); } };
    lists.set(el, one);
    box.addEventListener('scroll', () => {
      // only a way up leaves the end: what grows under a person moves nothing that they see
      const up = box.scrollTop < one.at, far = box.scrollHeight - box.scrollTop - box.clientHeight;
      one.at = box.scrollTop;
      if (far <= NEAR) { one.end = true; hideIt(named(el, 'more'), true); } else if (up) one.end = false;
    }, { passive: true, signal: off.signal });
    sizes.observe(box); sizes.observe(list);
    give(box, 'tabindex', 0);
    toEnd(el, one);
    return;
  }
  look(el);
}

/** What each message shows of its state, and what a screen reader needs. */
function draw(el) {
  for (const message of messages(el)) {
    const is = stateOf(message);
    if (is === 'grows') set(message, 'aria-busy', 'true'); else message.removeAttribute('aria-busy');
    hideIt(named(message, 'waits'), is !== 'waits');
    hideIt(named(message, 'failed'), is !== 'failed');
    hideIt(named(message, 'sent'), is !== '');
    hideIt(named(message, 'again'), is !== 'failed');
  }
}

/** The app sends it again. Until the promise in e.detail.until is done it waits; with no promise the app writes what became of it. */
function again(el, button) {
  const message = button.closest(MESSAGE), detail = { does: 'again', text: named(message, 'words').textContent, ...message.dataset.value !== undefined && { value: message.dataset.value } };
  if (!send(el, detail)) return;
  // the button goes, so the focus goes to the message first
  give(message, 'tabindex', -1);
  message.focus();
  set(message, 'data-is', 'waits');
  if (!detail.until) return;
  const end = good => { if (stateOf(message) !== 'waits') return; if (good) message.removeAttribute('data-is'); else set(message, 'data-is', 'failed'); };
  Promise.resolve(detail.until).then(v => end(v !== false), () => end(false));
}

define(PART, {
  sync: draw,
  // each look at the part comes here, also with data-controlled
  strokes: follow,
  gone(el) { lists.get(el)?.stop(); lists.delete(el); },
  on: {
    click(e) {
      const el = partOf(e, PART), button = el && !e.defaultPrevented && e.target.closest('button');
      if (!button || isOff(button)) return;
      if (button.dataset.el === 'again') return again(el, button);
      if (button.dataset.el !== 'more') return;
      const one = lists.get(el);
      // the button goes, and the focus goes to what it showed
      boxOf(el).focus({ preventScroll: true });
      if (one) toEnd(el, one);
    },
  },
});
