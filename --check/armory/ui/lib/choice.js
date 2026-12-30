// Choice: native buttons, one of many (radios) or many (data-many: pressed buttons).
// One of many has one tab stop, and an arrow key selects. With many, each item is a tab stop, and an arrow key only moves.
// With a textarea in it (data-el="value") what is chosen goes out with a form: one value on each line, and one entry for each, as multiselect.js does it.
import { all, arrows, chosen, define, give, isControlled, named, partOf, pick, rove, set, sync } from './core.js';

const PART = 'choice', ITEMS = '[data-el="item"]';
const kind = el => { const many = el.hasAttribute('data-many'); return { items: ITEMS, state: many ? 'aria-pressed' : 'aria-checked', many, upDown: true }; };
const valueOf = item => item.getAttribute('value') ?? item.dataset.value ?? (item.id || item.textContent.trim());
/** The textarea of a part, or null: with none the part sends nothing. */
const carrierOf = el => { const one = named(el, 'value'); return one?.localName === 'textarea' ? one : null; };
const linesOf = carrier => carrier.value.split('\n').filter(Boolean);
const said = new WeakMap(); // the textarea -> the lines that it and the items last said

/** The items and the value say the same. The one that changed is right: the value after a reset, or when the app wrote it; else the items. */
function agree(el, items, { state, many }) {
  const carrier = carrierOf(el), on = () => items.filter(item => item.getAttribute(state) === 'true').map(valueOf).join('\n');
  // the items can come later than the value
  if (!carrier || !items.length) return;
  give(carrier, 'autocomplete', 'off');
  const had = said.get(carrier);
  // the app wrote the state and no value: that is what a reset brings back too
  if (had === undefined && !carrier.value) carrier.defaultValue = on();
  else if (carrier.value !== had) {
    const lines = linesOf(carrier), now = items.filter(item => lines.includes(valueOf(item)));
    for (const item of items) set(item, state, many ? now.includes(item) : item === now[0]);
  }
  // a value with no item goes: nobody would see what is sent
  if (carrier.value !== on()) carrier.value = on();
  said.set(carrier, carrier.value);
}
/** The browser says no change of what a script writes: the form hears it here. */
function heard(el, does) {
  // what the app wrote and did not say comes first: the last act is that of the person
  if (!isControlled(el)) agree(el, all(el, ITEMS), kind(el));
  const carrier = carrierOf(el), had = carrier?.value;
  does();
  if (carrier?.isConnected && !isControlled(el) && carrier.value !== had) carrier.dispatchEvent(new Event('change', { bubbles: true }));
}

define(PART, {
  sync(el) {
    const how = kind(el), { state, many } = how, items = all(el, ITEMS);
    give(el, 'role', many ? 'group' : 'radiogroup');
    for (const item of items) { if (!many) give(item, 'role', 'radio'); give(item, state, false); }
    agree(el, items, how);
    if (!many) rove(items, chosen(items, state));
  },
  on: {
    click(e, root) { const el = partOf(e, PART), item = el && e.target.closest(ITEMS); if (item) heard(el, () => pick(el, item, root, kind(el))); },
    keydown(e, root) { const el = partOf(e, PART); if (el) heard(el, () => arrows(e, el, root, kind(el))); },
    // in the place of the lines one entry for each value, and none for none, as native radios and checkboxes. This is of the browser and no state, so with data-controlled too
    formdata(e, root) {
      for (const el of all(root, `[data-part="${PART}"]`)) {
        const carrier = carrierOf(el), name = carrier?.name;
        if (!name || carrier.form !== e.target || carrier.disabled) continue;
        const had = e.formData.getAll(name), at = had.findIndex(one => typeof one === 'string' && one.replaceAll('\r\n', '\n') === carrier.value);
        if (at < 0) continue;
        e.formData.delete(name);
        for (const one of [...had.slice(0, at), ...linesOf(carrier), ...had.slice(at + 1)]) e.formData.append(name, one);
      }
    },
    // one that stands outside its form (form="..."): core.js looks at what is in it
    reset({ target }, root) { setTimeout(() => { for (const el of all(root, `[data-part="${PART}"]`)) if (carrierOf(el)?.form === target && !target.contains(el)) sync(el); }); },
  },
});
