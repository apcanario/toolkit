// Message: what message-to-close and app-message do in the same way, and the second try of error-page. No part of its own: ui/take.py brings it with each of them.
// A message has a cross (`shut`), or one button that tries again (`action`), and it goes at once. The focus that was in it goes on to the next thing, as with the Tab key, so a person with a keyboard is never left nowhere.
// The names are `shut` and not `close`: in a dialog a button with the name `close` closes the dialog.
import { all, idOf, isOff, isSeen, named, partOf, send, set } from './core.js';
import { hideIt } from './said.js';

const STOP = 'a[href], button, input, select, textarea, summary, [contenteditable], [tabindex]', AGAIN = 150; // ms: the words of a second bad end go for so long and come back, so that they are heard again
export const messageOf = e => e.target.closest?.('[data-el="message"]');
const wordsOf = message => ['title', 'text'].map(name => named(message, name)?.textContent.trim()).join('\n');
const tried = new WeakMap(), tries = new WeakMap(); // a message whose try did not work -> what it said then; one that tries now -> that try

/** The cross says what it closes: "Close Not saved". And a message that is gone, or that says another thing now, has its first words again. over: it is no longer so; behind a worse one it still is. */
export function tidy(message, root, over = message.hidden) {
  const shut = named(message, 'shut'), title = named(message, 'title');
  if (shut && title && !shut.hasAttribute('aria-labelledby')) set(shut, 'aria-labelledby', `${idOf(shut, root)} ${idOf(title, root)}`);
  const now = tries.get(message);
  if (now && (over || now.said !== wordsOf(message))) { tries.delete(message); named(message, 'action')?.removeAttribute('aria-busy'); } // it is over or speaks of another thing, and an answer that comes late is about nothing
  if (!tried.has(message) || !message.hidden && tried.get(message) === wordsOf(message)) return;
  tried.delete(message);
  hideIt(named(message, 'again'), true); hideIt(named(message, 'text'), false);
}
const can = one => one.isConnected && (one.tabIndex >= 0 || one.isContentEditable && !one.hasAttribute('tabindex')) && !one.matches(':disabled') && !one.closest('[inert]') && isSeen(one);
/** Who can have the focus after the message: what comes next in `el` or after it, or else the last one before. None when the focus is not in it. A person who pressed with a mouse or a finger has no mark of the focus, and nothing jumps for them. */
function heirs(el, message, root) {
  const at = root.activeElement;
  if (!at || !message.contains(at) || !at.matches(':focus-visible')) return [];
  const stops = all(el.closest('dialog, [popover]') ?? root, STOP).filter(one => !message.contains(one)), next = stops.filter(one => el.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING);
  return [...next, ...stops.filter(one => !next.includes(one)).reverse()];
}
/** The message is hidden now, and the focus was in it: it goes on. */
export function goOn(el, message, root) { if (message.hidden) heirs(el, message, root).find(can)?.focus(); }
/** Tell the app. In its listener it can take the message out of the page: then the focus that was in it goes on too, when nobody else has it. */
function ask(el, message, detail) {
  const root = el.getRootNode(), next = heirs(el, message, root), go = send(el, detail);
  if (message.isConnected) return go;
  if (message === el) return false; // a whole page (error-page): the app has another one there, and brings the focus to its title
  if (!root.activeElement || root.activeElement === document.body) next.find(can)?.focus();
  return false;
}
/** It did not work this time either: other words stand where the text stood, so nothing moves. */
function stillNot(message) {
  const again = named(message, 'again');
  if (!again) return;
  tried.set(message, wordsOf(message));
  if (again.hidden) { hideIt(named(message, 'text'), true); return hideIt(again, false); }
  again.style.visibility = 'hidden';
  setTimeout(() => { again.style.visibility = ''; }, AGAIN);
}
/** The app does it, and gives its promise in e.detail.until: the button is busy so long, and then the message goes, or says that it did not work. */
export function act(el, message, button, away) {
  const detail = { action: true, message };
  if (!ask(el, message, detail) || !detail.until) return;
  const said = wordsOf(message), now = { said };
  tries.set(message, now);
  set(button, 'aria-busy', true);
  const end = good => {
    if (tries.get(message) !== now) return; // the app took it away meanwhile
    tries.delete(message);
    button.removeAttribute('aria-busy');
    if (!message.isConnected || wordsOf(message) !== said) return; // it speaks of another thing
    if (good) away(el, message); else stillNot(message);
  };
  Promise.resolve(detail.until).then(good => end(good !== false), () => end(false));
}

let held = false; // Enter went down in a message: as long as it is held it presses nothing more, wherever the focus is now
let heard = null; // the last Enter: each part on each root hears the same one, and outside of a shadow root nobody sees what is in it
/** The listeners of a part. away(el, message): it takes the message away, and calls goOn(). */
export const listens = (name, away) => ({
  click(e) {
    const el = partOf(e, name), message = el && !e.defaultPrevented && messageOf(e), button = message && e.target.closest('[data-el="shut"], button[data-el="action"]');
    if (!button || isOff(button) || button.getAttribute('aria-busy') === 'true') return;
    if (button.dataset.el === 'action') return act(el, message, button, away);
    if (ask(el, message, { open: false, message })) away(el, message);
  },
  keydown(e) { if (e.key !== 'Enter') return; if (e.repeat) { if (held) e.preventDefault(); return; } if (heard !== e) held = false; heard = e; held ||= !!messageOf(e); },
});
