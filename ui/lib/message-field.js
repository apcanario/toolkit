// Message field: the field to write a message, and its button. It grows with its words; Enter sends, and Shift with Enter makes a new line. While a person composes letters (IME), Enter is theirs.
// The component tells the app with partchange and sends nothing itself. The rule: parts/message-field.json.
import { define, give, isControlled, isOff, named, partOf, send } from './core.js';

const PART = 'message-field', FIELD = '[data-el="field"]';
const wide = new WeakMap(); // the field -> what watches its width

/** As high as its words. The most is the max-height of the CSS; then it scrolls. */
function grow(field) {
  if (!field.clientWidth) return; // out of sight: the watcher comes back to it
  field.style.height = 'auto';
  field.style.height = `${field.scrollHeight + field.offsetHeight - field.clientHeight}px`;
}
function watch(field) {
  if (wide.has(field)) return;
  let width = -1;
  const sizes = new ResizeObserver(() => { if (field.clientWidth !== width) { width = field.clientWidth; grow(field); } });
  wide.set(field, sizes);
  sizes.observe(field);
}

define(PART, {
  // each look at the part comes here, also with data-controlled: an app that writes the value calls sync() after it
  strokes(el) {
    const field = el.querySelector(FIELD);
    if (!field) return;
    give(field, 'dir', 'auto');
    watch(field);
    grow(field);
  },
  gone(el) { const field = el.querySelector(FIELD); wide.get(field)?.disconnect(); wide.delete(field); },
  on: {
    input(e) { const el = partOf(e, PART); if (el && e.target.matches(FIELD)) grow(e.target); },
    keydown(e) {
      if (!partOf(e, PART) || !e.target.matches(FIELD) || e.key !== 'Enter' || e.defaultPrevented) return;
      // 229: Safari ends the composing before it tells the key
      if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      if (!e.repeat) e.target.closest('form').requestSubmit(named(e.target.closest('form'), 'send'));
    },
    submit(e) {
      const el = partOf(e, PART);
      if (!el) return;
      e.preventDefault();
      const field = el.querySelector(FIELD), button = named(el, 'send'), text = field.value.trim();
      field.focus();
      // an app that is busy turns the button off, and the words stay
      // signs of no width alone are nothing too
      if (/^[\s\p{Cf}]*$/u.test(text) || field.disabled || field.readOnly || button && isOff(button)) return;
      if (!send(el, { text }) || isControlled(el)) return;
      field.value = '';
      grow(field);
    },
    reset(e) { const el = partOf(e, PART); if (el) setTimeout(() => grow(el.querySelector(FIELD))); },
  },
});
