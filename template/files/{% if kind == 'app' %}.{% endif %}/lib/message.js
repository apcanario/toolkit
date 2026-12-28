// Message: what message-to-close and app-message do in the same way. No part of its own: ui/take.py brings it with each of them.
// A message has a cross (`shut`), or one button that tries again (`action`), and it goes at once. The focus that was in it goes on to the next thing, as with the Tab key, so a person with a keyboard is never left nowhere.
// The names are `shut` and not `close`: in a dialog a button with the name `close` closes the dialog.
import { all, idOf, isOff, isSeen, named, partOf, send, set } from './core.js';
import { hideIt } from './said.js';

const STOP = 'a[href], button, input, select, textarea, summary, [tabindex]', AGAIN = 150; // ms: the words of a second bad end go for so long and come back, so that they are heard again
export const messageOf = e => e.target.closest?.('[data-el="message"]');
const wordsOf = message => ['title', 'text'].map(name => named(message, name)?.textContent.trim()).join('\n');
const tried = new WeakMap(); // a message whose try did not work -> what it said then

/** The cross says what it closes: "Close Not saved". And a message that is gone, or that says another thing now, has its first words again. */
export function tidy(message, root) {
  const shut = named(message, 'shut'), title = named(message, 'title');
  if (shut && title && !shut.hasAttribute('aria-labelledby')) set(shut, 'aria-labelledby', `${idOf(shut, root)} ${idOf(title, root)}`);
  if (!tried.has(message) || !message.hidden && tried.get(message) === wordsOf(message)) return;
  tried.delete(message);
  hideIt(named(message, 'again'), true); hideIt(named(message, 'text'), false);
}
/** The message is hidden now, and the focus was in it: who comes next in `el` or after it has it, or else the last one before. A person who pressed with a mouse or a finger has no mark of the focus, and nothing jumps for them. */
export function goOn(el, message, root) {
  const at = root.activeElement;
  if (!at || !message.hidden || !message.contains(at) || !at.matches(':focus-visible')) return;
  const stops = all(el.closest('dialog, [popover]') ?? root, STOP).filter(one => one.tabIndex >= 0 && !one.disabled && !one.closest('[inert]') && isSeen(one));
  (stops.find(one => el.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING) ?? stops.at(-1))?.focus();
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
function act(el, message, button, away) {
  const detail = { action: true, message };
  if (!send(el, detail) || !detail.until) return;
  const said = wordsOf(message);
  set(button, 'aria-busy', true);
  const end = good => {
    button.removeAttribute('aria-busy');
    // the app took it away meanwhile, or it speaks of another thing
    if (!message.isConnected || message.hidden || wordsOf(message) !== said) return;
    if (good) away(el, message); else stillNot(message);
  };
  Promise.resolve(detail.until).then(good => end(good !== false), () => end(false));
}

let held = false; // Enter went down in a message: as long as it is held it presses nothing more, wherever the focus is now
/** The listeners of a part. away(el, message): it takes the message away, and calls goOn(). */
export const listens = (name, away) => ({
  click(e) {
    const el = partOf(e, name), message = el && !e.defaultPrevented && messageOf(e), button = message && e.target.closest('[data-el="shut"], button[data-el="action"]');
    if (!button || isOff(button) || button.getAttribute('aria-busy') === 'true') return;
    if (button.dataset.el === 'action') return act(el, message, button, away);
    if (send(el, { open: false, message })) away(el, message);
  },
  keydown(e) { if (e.key !== 'Enter') return; if (!e.repeat) held = !!messageOf(e); else if (held) e.preventDefault(); },
});
