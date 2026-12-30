// Queued switch: a tap chooses, and the choice waits for the next bar, which the app gives. Two things are seen at the same time: what is on now, and what waits. A second tap takes the wait back.
// One switch or some of them that wait for the same bar. Each is a native button with the role switch. The library has no clock, no sound and no colour; the words are of the app.
// What it does comes from github.com/apcanario/groovebox at 762b969: src/ui/components.tsx:398 (Toggle: on, off, and "Next bar" while it waits), src/ui/desk.ts:58 (what a screen reader hears).
//   import './instruments/queued-switch.js'; import { mount } from './core.js'; mount(document);
//   part.addEventListener('partchange', e => { if (e.detail.phase === 'turn') mute(e.detail.value, !e.detail.on); });   at each bar line of the clock: bar(part)
import { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, write } from '../core.js';

const PART = 'queued-switch', ITEM = '[data-el="channel"]';
const switchOf = item => named(item, 'switch'), isOn = item => switchOf(item)?.getAttribute('aria-checked') === 'true';
const valueOf = item => item.dataset.value ?? named(item, 'label')?.textContent.trim();
const waits = item => item.hasAttribute('data-waiting');

/** The words of one switch: those of its state, which the app gives in data-words, "Off|On|Next bar". */
function say(part, item) {
  const words = (part.dataset.words ?? 'Off|On|Next bar').split('|');
  const state = named(item, 'state'), button = switchOf(item);
  write(state, words[waits(item) ? 2 : +isOn(item)]);
  // on and off are in aria-checked. That it waits is said beside it
  if (state && button) waits(item) ? set(button, 'aria-describedby', idOf(state, part.getRootNode())) : button.removeAttribute('aria-describedby');
}
function wait(part, item, on) {
  if (on === null) item.removeAttribute('data-waiting'); else set(item, 'data-waiting', on ? 'on' : 'off');
  say(part, item);
}
/** The next bar is here: each switch that waits turns, in one task. In: a part, or an element with parts in it. */
export function bar(within) {
  for (const part of within.matches?.(`[data-part="${PART}"]`) ? [within] : all(within, `[data-part="${PART}"]`)) for (const item of all(part, ITEM)) {
    if (!waits(item)) continue;
    const on = item.dataset.waiting === 'on', go = send(part, { phase: 'turn', on, value: valueOf(item), item });
    if (isControlled(part)) continue;
    if (go) set(switchOf(item), 'aria-checked', on);
    wait(part, item, null);
  }
}

define(PART, {
  sync(part, root = part.getRootNode()) {
    const items = all(part, ITEM);
    give(part, 'role', 'group');
    if (part.style.getPropertyValue('--items') !== String(items.length)) part.style.setProperty('--items', items.length);
    for (const item of items) {
      const button = switchOf(item), label = named(item, 'label'), words = named(item, 'words');
      if (!button) continue;
      give(button, 'role', 'switch');
      give(button, 'aria-checked', false);
      if (label && !button.hasAttribute('aria-label')) give(button, 'aria-labelledby', idOf(label, root));
      // what waits and what turned is said, with the name of the switch
      if (words) { give(words, 'role', 'status'); give(words, 'aria-atomic', true); }
      // the app turned it itself: then nothing waits for what is there
      if (waits(item) && item.dataset.waiting === (isOn(item) ? 'on' : 'off')) item.removeAttribute('data-waiting');
      say(part, item);
    }
  },
  on: {
    click(e) {
      const part = partOf(e, PART), item = part && e.target.closest(ITEM);
      if (!item || !switchOf(item)?.contains(e.target) || isOff(part) || isOff(switchOf(item))) return;
      const back = waits(item), on = back ? isOn(item) : !isOn(item);
      if (send(part, { phase: back ? 'back' : 'wait', on, value: valueOf(item), item })) wait(part, item, back ? null : on);
    },
  },
});
