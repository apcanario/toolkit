// Form in steps: one long form whose groups come one after the other, with a line over it that says which steps are done, where one is, and what is still to come.
// It is one native form, so the app gets one submit with all answers. The check, the list of errors and the way to a wrong field are of form.js; here is which step is there, and which ones a person can go to.
// State is in the markup: aria-current="step" at the step of now, and data-is at the farthest one. Read on 2026-12-28: https://www.w3.org/WAI/tutorials/forms/multi-page/. The rule: parts/form-steps.json.
import { afterReset, all, define, give, isControlled, isOff, named, partOf, resetDone, send, set, sync, write } from './core.js';
import { clear, go as toField, goalOf, look } from './form.js';
import { hide, listens } from './hang.js';
import { fit, follows } from './room.js';

const PART = 'form-steps', STEPS = `[data-part="${PART}"]`, STAIR = `${STEPS} > [data-el="steps"]`, FOLD = `${STAIR} > [data-el="fold"]`, GO = `${STAIR} [data-el="go"]`, NOW = '[aria-current="step"]', shared = listens(FOLD);
// a step holds any other part, and that one can have a page, a fold or a button to go back of its own: what is of this part is a child of what is of this part
const child = (el, name) => el && [...el.children].find(one => one.dataset.el === name) || null;
const stairOf = el => child(el, 'steps'), formOf = el => el.querySelector(':scope > form'), pagesOf = el => [...formOf(el)?.children ?? []].filter(one => one.dataset.el === 'page'), footOf = (el, name) => child(child(formOf(el), 'foot'), name);
const buttonsOf = el => all(el, ':scope > [data-el="steps"] [data-el="go"]'), stepOf = button => button.closest('[data-el="step"]');
const nowOf = el => Math.max(0, buttonsOf(el).findIndex(one => one.matches(NOW)));
/** The farthest step that a person has seen: one that was there says what it is, and one to come says "later" or nothing. */
const farthest = el => Math.max(nowOf(el), buttonsOf(el).findLastIndex(one => ['done', 'begun', 'wrong'].includes(stepOf(one).dataset.is)));
const isRight = page => all(page, 'input, select, textarea').every(one => !one.willValidate || one.validity.valid);
const off = (one, on) => { if (one && one.hidden !== on) one.hidden = on; };

/** All that one sees of it: step `now` is there, and one can go as far as step `far`. */
function draw(el, now = nowOf(el), far = farthest(el)) {
  const buttons = buttonsOf(el), pages = pagesOf(el), last = buttons.length - 1, next = footOf(el, 'ahead');
  pages.forEach((page, i) => { off(page, i !== now); if (page.hasAttribute('data-later') !== i > now) page.toggleAttribute('data-later', i > now); });
  buttons.forEach((button, i) => {
    const step = stepOf(button), is = i === now ? 'now' : i > far ? 'later' : i === far ? 'begun' : isRight(pages[i]) ? 'done' : 'wrong';
    set(step, 'data-is', is);
    if (i === now) set(button, 'aria-current', 'step'); else button.removeAttribute('aria-current');
    if (button.disabled !== (i > far)) button.disabled = i > far;
    for (const word of ['done', 'wrong']) off(named(step, word), word !== is);
  });
  const open = child(stairOf(el), 'open'), says = { at: now + 1, of: last + 1, name: buttons[now] ? named(buttons[now], 'name')?.textContent.trim() ?? '' : '' };
  if (open?.dataset.text) write(open, open.dataset.text.replace(/\{(at|of|name)\}/g, (_, word) => says[word]));
  off(footOf(el, 'back'), now === 0);
  if (next) { off(named(next, 'onward'), now === last); off(named(next, 'last'), now !== last); }
}
/** The step is there, and the focus is on its name: a person who does not see the page hears where they are. */
function show(el, to, focus = true) {
  const form = formOf(el);
  if (!pagesOf(el)[to]) return;
  if (form) clear(form);
  draw(el, to, Math.max(to, farthest(el)));
  if (focus) land(el, to);
}
function land(el, to) {
  const page = pagesOf(el)[to], title = page && (child(page, 'title') ?? page), top = el.getBoundingClientRect().top;
  if (!title) return;
  give(title, 'tabindex', -1);
  title.focus({ preventScroll: true });
  // the step before was longer: the new one begins over the window
  if (top < 0) el.scrollIntoView({ block: 'start' }); else title.scrollIntoView({ block: 'nearest' });
}
/** Are the steps up to this one right? The form shows what is not. */
function passes(el, to) {
  const form = formOf(el), pages = pagesOf(el);
  if (!form) return true;
  const was = pages.map(page => page.hasAttribute('data-later')), drawn = !isControlled(el);
  pages.forEach((page, i) => page.toggleAttribute('data-later', i >= to));
  const right = look(form);
  // a wrong one has brought its own step already
  if (!drawn) pages.forEach((page, i) => page.toggleAttribute('data-later', was[i])); else if (right) draw(el);
  return right;
}
/** A person goes to a step. Back asks nothing; ahead asks all that one leaves behind. */
function move(el, to, by) {
  const from = nowOf(el), buttons = buttonsOf(el);
  if (to === from || !buttons[to] || to > from && !passes(el, to)) return;
  tell(el, from, to, by);
}
/** The app hears it, and then the step is there. An app that drew the part again in its listener has drawn the step too: then only the focus is missing. */
function tell(el, from, to, by) {
  const root = el.getRootNode(), { id } = el, buttons = buttonsOf(el), go = send(el, { from: valueOf(buttons[from]), to: valueOf(buttons[to]), by });
  if (el.isConnected) { if (go) show(el, to); return; }
  const now = id && root.getElementById(id);
  if (now) { sync(now); land(now, nowOf(now)); }
}
const valueOf = button => button.getAttribute('value') ?? '';
/** Go to a step in code, by its value: after your server said yes, or to a place that was kept. It asks nothing and sends no event. False: there is no such step. */
export function open(el, value, { focus = true } = {}) {
  resetDone();
  const to = buttonsOf(el).findIndex(one => valueOf(one) === value);
  if (to < 0) return false;
  show(el, to, focus);
  return true;
}

const isOver = el => { const fold = child(stairOf(el), 'fold'), { left, right } = fold.getBoundingClientRect(); return [...fold.children].some(one => { const r = one.getBoundingClientRect(); return r.left < left - .5 || r.right > right + .5; }); };
const room = el => { if (child(stairOf(el), 'fold')) fit(el, stairOf(el), isOver, box => box.querySelector(NOW)); };
const watch = follows(PART, el => all(el, ':scope > [data-el="steps"] > [data-el="fold"] > *'), room);

define(PART, {
  sync(el) { draw(el); room(el); watch(el); },
  on: {
    ...shared,
    // form.js heard it first, for it stands before this file: it stops a form whose steps up to now are not right
    submit(e) {
      const form = e.target, el = form.closest(STEPS), buttons = el ? buttonsOf(el) : [], now = el && nowOf(el);
      if (!el || e.submitter?.formNoValidate || now >= buttons.length - 1) return;
      // the app hears one submit, that of the last step
      e.preventDefault(); e.stopImmediatePropagation();
      tell(el, now, now + 1, 'next');
    },
    // what is wrong stands in an earlier step: that one comes, before the focus goes to the list or to the field
    partchange(e) {
      const el = e.target.closest?.(STEPS), { wrong } = e.detail;
      if (!el || e.target !== formOf(el) || !wrong?.length || isControlled(el)) return;
      const now = nowOf(el), has = page => wrong.some(one => page.contains(one)), pages = pagesOf(el), at = pages.findIndex(has);
      draw(el, at < 0 || has(pages[now]) ? now : at);
    },
    // all is empty again: it begins at the first step
    reset(e) { const el = e.target.closest?.(STEPS); if (el && e.target === formOf(el)) afterReset(e, () => { if (!isControlled(el)) draw(el, 0, 0); }); },
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART), button = e.target.closest(`${GO}, ${STEPS} > form > [data-el="foot"] > [data-el="back"]`);
      if (!el) return;
      const line = e.target.closest('[data-el="errors"] [data-el="line"]'), goal = line && goalOf(line), page = goal && pagesOf(el).find(one => one.contains(goal));
      // a line of the list whose field stands in another step
      if (page?.hidden && e.defaultPrevented && !isControlled(el)) { draw(el, pagesOf(el).indexOf(page)); toField(goal, formOf(el)); }
      if (!button || isOff(button) || e.defaultPrevented) return;
      const box = button.closest('[popover]');
      if (box) hide(box);
      move(el, button.dataset.el === 'back' ? nowOf(el) - 1 : buttonsOf(el).indexOf(button), button.dataset.el === 'back' ? 'back' : 'step');
    },
    keydown(e) {
      const button = e.target.closest?.(GO), el = button && button.closest(STEPS);
      if (!el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const list = buttonsOf(el).filter(one => !isOff(one)), at = list.indexOf(button), ahead = getComputedStyle(el).direction === 'rtl' ? -1 : 1, down = !!button.closest('[popover]');
      const to = { ArrowRight: at + ahead, ArrowLeft: at - ahead, Home: 0, End: list.length - 1, ...down && { ArrowDown: at + 1, ArrowUp: at - 1 } }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      list[Math.max(0, Math.min(to, list.length - 1))].focus();
    },
  },
});
