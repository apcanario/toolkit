// Any colour: a native text input for the code in a `field`, and beside it a button with the colour, which opens a box to pick one by hand. What one types is the sure way: a code as #2f6f8f, rgb() or hsl(), or a name as teal. It goes out as #rrggbb, as from a native input of the type color.
// In the box: an area for how strong and how light the colour is, a native range for the hue, and the ready colours of the app. The place of the box is of hang.js; label, hint and error are of field.js.
// Read on 2026-12-29: https://www.w3.org/WAI/ARIA/apg/patterns/slider/ and https://www.w3.org/WAI/ARIA/apg/patterns/radio/ . The rule: parts/any-colour.json.
import { all, arrows, define, give, idOf, isControlled, named, partOf, rove, send, set } from './core.js';
import { judge, outside, withSets } from './entry.js';
import { boxOf, isOpen, listens } from './hang.js';
import { noThrow } from './strokes.js';

const PART = 'any-colour', MINE = `[data-part="${PART}"]`, BOX = `${MINE} > [data-el="box"]`, OPTION = '[data-el="option"]', AREA = '[data-el="area"]', KIND = { items: OPTION, state: 'aria-checked', many: true, upDown: true };
const picked = new WeakMap(); // part -> { hue: 0 to 360, strength, light: 0 to 1 }. A grey has no hue in its code, and black has nothing: here both keep what a person picked
const ours = new WeakSet(); // the inputs that this file calls not valid: what the app says of one stays
const moved = new WeakSet(); // the inputs that a finger, or the range, has changed and not let go: `change` is still to come
const fingers = new Map(); // finger -> the part whose area it is on
const inputOf = el => named(el, 'input'), partOfBox = box => box.closest(MINE);
const can = input => !!input && !input.matches(':disabled') && !input.readOnly;
const clamp = (v, most = 1) => Math.min(most, Math.max(0, v));
const shared = listens(BOX, box => !can(inputOf(partOfBox(box))));

// words that stand for a colour of the page or of the system: what they give is another one on the next screen
const NOT = /currentcolor|var\(|^(canvas|linktext|visitedtext|activetext|button(face|text|border)|field|highlight|selecteditem|mark|graytext|accentcolor)(text)?$/i;
let pen;
/** "#rrggbb" of what a person or the app wrote, or null: no colour, or one that is seen through. */
export function read(text) {
  let code = text.trim();
  if (/^([\da-f]{3}|[\da-f]{6})$/i.test(code)) code = `#${code}`;
  if (!code || NOT.test(code) || !CSS.supports('color', code)) return null;
  pen ??= document.createElement('canvas').getContext('2d');
  // what a canvas cannot read leaves the one of before, so it is asked from two
  const [a, b] = ['#000000', '#ffffff'].map(from => { pen.fillStyle = from; pen.fillStyle = code; return pen.fillStyle; });
  return a === b && /^#[\da-f]{6}$/.test(a) ? a : null;
}
function split(code) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(code.slice(i, i + 2), 16) / 255), most = Math.max(r, g, b), d = most - Math.min(r, g, b);
  const hue = !d ? 0 : most === r ? (g - b) / d : most === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { hue: (hue * 60 + 360) % 360, strength: most ? d / most : 0, light: most };
}
function join({ hue, strength, light }) {
  const one = n => { const k = (n + hue / 60) % 6; return Math.round((light - light * strength * clamp(Math.min(k, 4 - k))) * 255).toString(16).padStart(2, '0'); };
  return `#${one(5)}${one(3)}${one(1)}`;
}
/** Where the area and the range stand for a code. */
function placeOf(el, code) {
  const was = picked.get(el) ?? { hue: 0, strength: 0, light: 1 };
  if (!code || join(was) === code) return was;
  const now = split(code);
  if (!now.light) now.strength = was.strength;
  if (!now.strength || !now.light) now.hue = was.hue;
  return now;
}

/** All that shows the colour of the input. */
function draw(el) {
  const input = inputOf(el), code = read(input.value), at = placeOf(el, code), area = named(el, 'area'), hue = named(el, 'hue');
  const put = (on, name, value) => { if (on.style.getPropertyValue(name) !== String(value)) on.style.setProperty(name, value); };
  picked.set(el, at);
  put(el, '--now', code ?? 'transparent');
  put(el, '--hue', join({ hue: at.hue, strength: 1, light: 1 }));
  put(el, '--strength', at.strength); put(el, '--light', at.light);
  el.toggleAttribute('data-none', !code);
  if (hue && +hue.value !== Math.round(at.hue)) hue.value = Math.round(at.hue);
  if (area) {
    const [strength, light] = [at.strength, at.light].map(v => Math.round(v * 100));
    for (const [name, value] of [['valuemin', 0], ['valuemax', 100], ['valuenow', strength]]) set(area, `aria-${name}`, value);
    if (area.dataset.text) set(area, 'aria-valuetext', area.dataset.text.replace('{strength}', strength).replace('{light}', light));
    set(area, 'aria-disabled', !can(input));
  }
  const options = all(el, OPTION);
  for (const option of options) { const own = read(option.value); put(option, '--own', own ?? 'transparent'); give(option, 'role', 'radio'); set(option, 'aria-checked', !!own && own === code); }
  rove(options, options.find(option => option.ariaChecked === 'true'));
  // written only when it is another: the same one again counts as a change for core.js, which would look again without end
  if (hue && hue.disabled === can(input)) hue.disabled = !can(input);
  const button = named(el, 'opener');
  if (button) set(button, 'aria-disabled', !can(input));
}
/** Is what stands in the input a colour? The browser holds the form back when it is not. */
function rule(el) {
  const input = inputOf(el), wrong = input.value.trim() !== '' && !read(input.value);
  if (wrong && !input.validity.customError) { ours.add(input); input.setCustomValidity(el.closest('[data-part="field"]')?.querySelector('[data-el="error"]')?.textContent.trim() || input.value); }
  if (!wrong && ours.delete(input)) input.setCustomValidity('');
}
/** And the field shows its error, late: when the person has left it. */
function check(el, late) {
  rule(el);
  const field = el.closest('[data-part="field"]');
  if (field && !isControlled(field)) judge(field, late);
}
const say = (input, ...types) => { for (const type of types) input.isConnected && input.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' })); };
/** A colour from the box. The browser says nothing of what a script writes: the form and the app hear it as if it was typed. */
function take(el, at, types = ['input', 'change']) {
  const input = inputOf(el), value = join(at), old = input.value;
  if (!can(input)) return;
  // another hue of a grey is the same grey, and still the range stays where one put it
  if (value === read(old)) { if (!isControlled(el)) { picked.set(el, at); draw(el); } return; }
  // the app said no, or draws it: a range that moved goes back
  if (!send(el, { value, ...at })) { if (!isControlled(el)) draw(el); return; }
  picked.set(el, at);
  input.value = value;
  if (types.includes('change')) moved.delete(input); else moved.add(input);
  say(input, ...types);
}
/** The range or the finger is let go. */
const done = input => { if (input && moved.delete(input)) say(input, 'change'); };
const nowOf = el => placeOf(el, read(inputOf(el).value));

function under(e, el) {
  const area = named(el, 'area'), r = area.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width);
  return { ...nowOf(el), strength: getComputedStyle(area).direction === 'rtl' ? 1 - x : x, light: 1 - clamp((e.clientY - r.top) / r.height) };
}
function lift(e) {
  const el = fingers.get(e.pointerId);
  if (fingers.delete(e.pointerId)) done(inputOf(el));
}

/** The colour and all that hangs on it; a field that is off has no open box. */
function show(el) {
  const box = named(el, 'box');
  if (box && isOpen(box) && !can(inputOf(el))) box.hidePopover();
  draw(el);
  rule(el);
}
const sets = withSets(MINE, el => { if (!isControlled(el)) show(el); });

define(PART, {
  strokes(el) { noThrow(el, AREA); },
  sync(el, root) {
    const input = inputOf(el), box = named(el, 'box'), button = named(el, 'opener'), area = named(el, 'area'), ready = named(el, 'ready'), label = el.closest('[data-part="field"]')?.querySelector('[data-el="label"]');
    if (!input) return;
    if (box && button) {
      give(button, 'popovertarget', idOf(box, root));
      give(button, 'aria-haspopup', 'dialog');
      set(button, 'aria-expanded', isOpen(box));
      give(box, 'role', 'dialog');
      if (label && !box.hasAttribute('aria-label')) give(box, 'aria-labelledby', idOf(label, root));
    }
    if (area) { give(area, 'role', 'slider'); give(area, 'tabindex', 0); }
    if (ready) give(ready, 'role', 'radiogroup');
    show(el);
    sets(el);
  },
  on: {
    ...shared,
    input(e) {
      const el = partOf(e, PART);
      if (!el || isControlled(el) && e.target === inputOf(el)) return;
      if (e.target === inputOf(el)) { draw(el); check(el, false); }
      // `change` comes from the range when it is let go
      else if (e.target === named(el, 'hue')) take(el, { ...nowOf(el), hue: +e.target.value % 360 }, ['input']);
    },
    change(e) {
      const el = partOf(e, PART), input = el && inputOf(el);
      if (!el || e.target !== input) return void (el && e.target === named(el, 'hue') && done(input));
      if (isControlled(el)) return;
      const value = read(input.value);
      // "teal" and "2f6f8f" go out as a code that each program reads
      if (value && value !== input.value && send(el, { value, ...placeOf(el, value) })) { input.value = value; draw(el); check(el, true); return say(input, 'input', 'change'); }
      check(el, true);
    },
    invalid(e) { const el = partOf(e, PART); if (el && e.target === inputOf(el) && !isControlled(el)) check(el, true); },
    // what is in the form, core.js brings in line itself
    reset({ target }) { setTimeout(() => { for (const el of outside(target, MINE)) if (!isControlled(el)) { draw(el); rule(el); } }); },
    pointerdown(e) {
      const el = partOf(e, PART), area = el && e.target.closest(AREA);
      if (!area || e.button || !can(inputOf(el)) || [...fingers.values()].includes(el)) return;
      fingers.set(e.pointerId, el);
      try { area.setPointerCapture(e.pointerId); } catch { /* an event that a script made has no pointer */ }
      take(el, under(e, el), ['input']);
    },
    pointermove(e) { const el = fingers.get(e.pointerId); if (!el) return; if (!e.buttons || !el.isConnected) return lift(e); take(el, under(e, el), ['input']); },
    pointerup: lift,
    pointercancel: lift,
    lostpointercapture: lift,
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART), option = el && e.target.closest(OPTION), code = option && read(option.value);
      if (code) take(el, placeOf(el, code));
    },
    keydown(e, root) {
      const el = partOf(e, PART);
      if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const group = e.target.closest(OPTION) && named(el, 'ready');
      // as in each group of radios an arrow goes on and takes it
      if (group) { arrows(e, group, root, KIND); const code = e.defaultPrevented && read(root.activeElement.value ?? ''); if (code) take(el, placeOf(el, code)); return; }
      if (!e.target.closest(AREA)) return;
      const now = nowOf(el), ahead = getComputedStyle(e.target).direction === 'rtl' ? -1 : 1, far = e.shiftKey ? 10 : 1;
      const step = { ArrowRight: ['strength', ahead * far], ArrowLeft: ['strength', -ahead * far], ArrowUp: ['light', far], ArrowDown: ['light', -far], PageUp: ['light', 10], PageDown: ['light', -10], Home: ['strength', -100], End: ['strength', 100] }[e.key];
      if (!step) return;
      e.preventDefault();
      take(el, { ...now, [step[0]]: clamp(Math.round(now[step[0]] * 100) + step[1], 100) / 100 });
    },
    focusout(e, root) {
      // a press on the ground of the box: the focus goes to what holds all of it, and nobody went on
      if (partOf(e, PART) && e.composedPath().includes(e.relatedTarget)) return;
      shared.focusout(e, root);
      // from the button past the box: it would lie over what has the focus now
      const box = boxOf(partOf(e, PART) && e.target.closest('[data-el="opener"]'), BOX, root), to = e.relatedTarget;
      if (box && to && isOpen(box) && !box.contains(to)) box.hidePopover();
    },
  },
  gone(el) { for (const [id, one] of fingers) if (one === el) fingers.delete(id); },
});
