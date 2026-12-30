// Copy: a text and a button that puts it on the clipboard. The button says that it did, and then its own words again. Where the browser refuses, the text is selected, so that a person can copy it.
// It comes from the prompts of github.com/apcanario/learning at 9daef92: kit/shell.js:347 to :353.
//   import './copy.js'; import { mount } from './core.js'; mount(document);
import { define, isOff, named, partOf, send } from './core.js';

const PART = 'copy', SAID = 1600, HELD = 8000; // ms that the button says it: done, and refused, for then a person has something to do
const shown = new WeakMap(); // button -> what it says now for a while: { words, own: its words at rest, timer }
const waits = new WeakSet(); // the clipboard has not answered yet

// the first words in the button: a sign beside them stays
function wordsIn(button) {
  const texts = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) { const text = /** @type {Text} */ (texts.currentNode); if (text.data.trim()) return text; }
  return null;
}
function say(el, button, state, words) {
  const text = wordsIn(button), was = shown.get(button);
  clearTimeout(was?.timer);
  if (state) {
    button.dataset.state = state;
    shown.set(button, { words, own: was ? was.own : text?.data, timer: setTimeout(() => say(el, button), state === 'copied' ? SAID : HELD) });
    if (text) text.data = words;
  } else {
    delete button.dataset.state;
    shown.delete(button);
    // new words that the app wrote meanwhile stay
    if (text && text.data === was?.words) text.data = was.own;
  }
  // a screen reader hears it from a live region; not each one reads a button again
  const said = named(el, 'said');
  if (said) said.textContent = words ?? '';
}

define(PART, {
  on: {
    click(e) {
      const el = partOf(e, PART), button = el && e.target.closest('[data-el="button"]'), from = button && named(el, 'text');
      if (!from || isOff(button) || button.dataset.state === 'copied' || waits.has(button)) return;
      const text = from.value ?? from.textContent, [done, refused] = (el.dataset.words ?? 'Copied|Selected: copy it by hand').split('|');
      if (!send(el, { text })) return;
      // no answer: a question of the browser that a person left open. After that time a tap tries again
      const late = setTimeout(() => waits.delete(button), HELD), answered = () => { clearTimeout(late); waits.delete(button); };
      const ok = () => { answered(); say(el, button, 'copied', done); };
      const no = () => {
        answered();
        if (from.select) from.select(); else getSelection().selectAllChildren(from);
        say(el, button, 'refused', refused);
      };
      waits.add(button);
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(ok, no); else no();
    },
  },
});
