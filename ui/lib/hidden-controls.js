// Hidden controls: a surface whose controls go away, so that a person sees what is under them, and come back at a touch.
// The app turns it on and off (data-armed on the part). While it is on: a touch brings the controls back and does nothing else; a touch on a free
// place sends them away; and after data-after seconds with no finger on it and no key they go by themselves. A key brings them back too, and the focus goes back to
// where it was. The part writes data-hidden; a look fades the controls on it.
// How it is comes from esc (github.com/apcanario/esc at 070c8f4, engine/main.js: arm(), see(), and the listener of pointerdown in init()).
//   import './hidden-controls.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => { if (e.detail.by === 'time' && busy) e.preventDefault(); });   stay(part): count the seconds again from now
import { define, partOf, send } from './core.js';

const PART = 'hidden-controls';
// what a touch is for: on these it never sends the controls away. data-keep: a place of the app that is played or read (an instrument, a sheet)
const KEEPS = 'a[href], button, input, select, textarea, summary, [data-keep]';
const timers = new WeakMap(), focused = new WeakMap(); // part -> its timer; part -> the element in it that had the focus last
const fingers = new Map(); // the fingers that are down: pointerId -> part
// a key that would act on the control which gets the focus back: it brings the controls back and does nothing else
const ACTS = ['Enter', ' ', 'Escape', 'Tab'], ALONE = ['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock'];
const armed = part => part.hasAttribute('data-armed'), hidden = part => part.hasAttribute('data-hidden');

// asks the app, then writes. Gives back true when the controls are now as `to` says, whoever wrote it
function ask(part, to, by) {
  if (send(part, { hidden: to, by })) part.toggleAttribute('data-hidden', to);
  return hidden(part) === to;
}
// The click that comes after such a touch falls on a control that has just come back under the finger. It is not for it.
function noClick(root) {
  const off = new AbortController(), how = { capture: true, signal: off.signal };
  root.addEventListener('click', e => { if (!e.detail) return; e.preventDefault(); e.stopImmediatePropagation(); }, how); // detail 0: a key, a screen reader or a script
  root.addEventListener('pointerdown', () => off.abort(), how); // the next touch
}
/** The seconds of data-after begin again now. The app calls it when something of its own ends that held the controls (a sheet that closes). */
export function stay(part) {
  clearTimeout(timers.get(part));
  const seconds = +part.dataset.after;
  if (!armed(part) || hidden(part) || !(seconds > 0)) return;
  // an app that says no (a sheet is open) is asked again after the same time, and nothing goes away under a finger that is down
  timers.set(part, setTimeout(() => { if (armed(part) && !hidden(part) && ([...fingers.values()].includes(part) || !ask(part, true, 'time'))) stay(part); }, seconds * 1000));
}
// the seconds begin when the finger leaves
const lift = e => { const part = fingers.get(e.pointerId); if (fingers.delete(e.pointerId)) stay(part); };

define(PART, {
  on: {
    pointerdown(e, root) {
      const part = partOf(e, PART);
      if (!part || !armed(part)) return;
      if (!e.button) fingers.set(e.pointerId, part); // a menu of the browser keeps the end of the other button for itself
      // the touch that brings them back does nothing else: no focus, no mouse event after it, no click
      if (hidden(part)) { if (ask(part, false, 'touch')) { e.preventDefault(); noClick(root); } }
      else if (!e.target.closest(KEEPS)) ask(part, true, 'touch');
      stay(part);
    },
    pointerup: lift,
    pointercancel: lift,
    // a control that goes away loses the focus: the part keeps in mind where it was
    focusin(e) { const part = partOf(e, PART); if (part) focused.set(part, e.target); },
    keydown(e, root) {
      // a key with no focus anywhere goes to the body: it is for the surface that is on, also when that is not the body
      const part = partOf(e, PART) ?? (e.target === document.body ? root.querySelector(`[data-part="${PART}"][data-armed]`) : null);
      // not a key of the machine: full screen, the volume, a print of the screen
      if (!part || !armed(part) || ALONE.includes(e.key) || e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Audio|Media|PrintScreen|ContextMenu)/.test(e.key)) return;
      if (hidden(part) && ask(part, false, 'key')) {
        if (ACTS.includes(e.key)) e.preventDefault();
        const was = focused.get(part);
        if (was?.isConnected && root.activeElement !== was) was.focus();
      }
      stay(part);
    },
  },
});
