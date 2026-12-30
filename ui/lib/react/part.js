'use client';
// React: what each component of this folder is made with. Written by hand; the others are made from the contracts by ui/react.mjs.
// An element gets the attributes that its contract and its markup name, and yours. What it does is done by the script of the component, the same one as in a page without React: here is no second markup and no second behaviour.
import { createElement, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, version } from 'react';
import { createPortal } from 'react-dom';
import { mount, sync } from '../core.js';

const ROOTS = Symbol.for('toolkit.lib.roots');
const useCommit = typeof document === 'undefined' ? useEffect : useLayoutEffect; // on a server neither runs, and React 18 warns of the second one
const LOWER = version.startsWith('18.') ? { popoverTarget: 'popovertarget', popoverTargetAction: 'popovertargetaction' } : {}; // names that React knows from 19 on
const isWord = child => typeof child === 'string' || typeof child === 'number' || typeof child === 'bigint';

// what waits for its element to be in a page: an app can draw into a box and put the box there later
const waits = new Map();
let watch;
function look() {
  for (const [el, runs] of [...waits]) if (el.isConnected) { waits.delete(el); for (const run of runs) run(); }
  if (!waits.size) { watch?.disconnect(); watch = null; }
}
function whenThere(el, run) {
  if (el.isConnected) return run();
  if (!el.ownerDocument.defaultView) return; // in a template: it is no page
  waits.set(el, [...waits.get(el) ?? [], run]);
  if (!watch) { watch = new MutationObserver(look); watch.observe(el.ownerDocument, { childList: true, subtree: true }); }
}
const shadows = new Map(); // shadow root -> how many components are in it, and what stops the library there
/** The library hears one root: the document, or a shadow root. An app that has called mount() itself keeps that one. Gives back the shadow root, to let go of it. */
function start(node) {
  const top = node.getRootNode(), root = top.nodeType === 9 || top.host ? top : node.ownerDocument;
  const stop = globalThis[ROOTS]?.has(root) ? null : mount(root);
  if (root.nodeType === 9) return null;
  const held = shadows.get(root) ?? { many: 0, stop };
  held.many++;
  shadows.set(root, held);
  return root;
}
/** The last component of a shadow root is gone: the library lets go of it. A moment later, for in strict mode each one goes and comes back. */
function leave(root) {
  const held = shadows.get(root);
  held.many--;
  queueMicrotask(() => { if (!held.many && shadows.get(root) === held) { shadows.delete(root); held.stop?.(); } });
}

// The library can move an element, or take it away, before the app has heard of it (a tag, a note that was closed). React then takes away what is gone already, and stops with an error. So these parents look first.
const eased = new WeakSet();
function ease(parent) {
  if (!parent || eased.has(parent)) return;
  eased.add(parent);
  const { removeChild, insertBefore } = parent;
  parent.removeChild = child => { if (child.parentNode === parent) return removeChild.call(parent, child); child.remove(); return child; };
  parent.insertBefore = (child, next) => insertBefore.call(parent, child, next?.parentNode === parent ? next : null);
}

/** true and false of a data- attribute are "there" and "not there", as in HTML. */
function given(props) {
  const out = {};
  for (const [name, value] of Object.entries(props)) out[LOWER[name] ?? name] = typeof value === 'boolean' && name.startsWith('data-') ? value ? '' : undefined : value;
  return out;
}
/** {at} of {count} is one text in the page: the library writes into the first one that it finds. The places of the others stay, so React finds each child again. */
function joined(children) {
  if (!Array.isArray(children)) return children;
  const out = [...children];
  for (let i = out.length - 1; i > 0; i--) if (isWord(out[i]) && isWord(out[i - 1])) { out[i - 1] = `${out[i - 1]}${out[i]}`; out[i] = null; }
  return out;
}

const FIELDS = ['input', 'textarea', 'select'], isField = el => FIELDS.includes(el.localName);
const silent = () => {}; // a value with no listener of its own: the component tells it with partchange
const stateOf = el => `${el.checked ?? ''} ${el.value}`;
/** React hears no change of a field that a script has written: it knows the value already. The library writes values (a pick in a list, a step), so React is made to forget it, in the one way that needs no name of its inside. */
function forget(el) {
  if (!Object.hasOwn(el, 'value') || el.localName === 'select' || el.type === 'file') return;
  const { value } = el, own = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'), from = el.selectionStart, to = el.selectionEnd;
  el.value = value === '' ? '1' : ''; // through React, which keeps this one
  own.set.call(el, value); // past React
  if (from != null && el.ownerDocument.activeElement === el) el.setSelectionRange(from, to);
}
const late = new Set();
/** A value is no attribute, so the library does not see that React wrote one. All of one drawing are told together. */
function tell(el) {
  let part = null;
  for (let up = el.closest('[data-part]'); up; up = up.parentElement?.closest('[data-part]')) part = up;
  if (!part) return;
  if (!late.size) queueMicrotask(() => { const all = [...late]; late.clear(); for (const one of all) if (one.isConnected) sync(one); });
  late.add(part);
}

const isPlain = one => one !== null && typeof one === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(one));
/** The same data as before, also when the app wrote it again in this drawing. A function of the app is a new one each time, so at the top it does not count: the newest is called. */
function same(a, b, top = true) {
  if (Object.is(a, b) || top && typeof a === 'function' && typeof b === 'function') return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((one, i) => same(one, b[i], false));
  if (!isPlain(a) || !isPlain(b)) return false;
  const names = Object.keys(a);
  return names.length === Object.keys(b).length && names.every(n => n in b && (top && typeof a[n] === 'function' && typeof b[n] === 'function' || same(a[n], b[n], false)));
}
/** What the component gets: the functions in it stand for the newest ones of the app. */
function lasting(value, now) {
  if (typeof value === 'function') return (...all) => now()(...all);
  if (!isPlain(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([n, one]) => [n, typeof one === 'function' ? (...all) => now()[n](...all) : one]));
}
/** `shown` of a dialog: true opens it, false closes it, and neither does a thing when a person was first. */
export const shows = (show, hide = el => el.close()) => (el, on) => {
  if (!!on === el.open) return;
  const { activeElement: at, body } = el.ownerDocument;
  if (on) show(el, at === body ? null : at); else hide(el);
};

/** `feed` of a component that draws only when it is told to: it draws after each drawing of React, after what a person does in it, at a new size, and when it comes back into view. */
export const feeds = (feed, draw, loop) => {
  const loops = new WeakMap();
  return Object.assign((el, ask) => {
    feed(el, ask);
    if (!loops.has(el)) loops.set(el, loop(el, now => draw(el, now)));
  }, { again: el => loops.get(el)?.go() });
};
/** What runs in a canvas from the moment that it is there until it goes: make(canvas, how) gives back { run }. The drawings can be new ones each time, and it goes on. */
export const runs = make => {
  const all = new WeakMap(), plain = ({ drawings, under, ...how }) => how;
  return Object.assign((el, how) => {
    let one = all.get(el);
    if (!one || !same(plain(one.how), plain(how))) {
      one?.show?.off();
      one = { how, drawings: {}, under: [] };
      one.show = make(el, { ...how, drawings: one.drawings, under: one.under });
      all.set(el, one);
    }
    for (const name in one.drawings) delete one.drawings[name];
    Object.assign(one.drawings, how.drawings);
    one.under.splice(0, Infinity, ...how.under ?? []);
    one.show?.run(true);
  }, { off: el => { all.get(el)?.show?.off(); all.delete(el); } });
};

const said = new WeakMap(); // element -> the props with which React has drawn it
/** The app has heard of a new value and gave its answer. The component wrote the value of the person; when the app says another one, or the old one, that one counts. Of an app that writes no value here nothing is changed. */
function hold(part, { in: name, name: one, many }) {
  const prop = many && part.hasAttribute('data-many') ? many : one;
  const names = name.split(', '), all = [part, ...part.querySelectorAll('[data-el]')].filter(el => (names.includes(el.dataset.el) || names.includes(el.dataset.part)) && said.has(el) && el.closest(`[data-part="${part.dataset.part}"]`) === part);
  if (!all.some(el => said.get(el)[prop] !== undefined)) return;
  let other = prop === 'value'; // React has written that one again by now, and the component does not see it
  for (const el of all) {
    const want = said.get(el)[prop], aria = prop.startsWith('aria-');
    if (prop === 'value' ? el.value === String(want) : aria ? el.getAttribute(prop) === String(want ?? false) : typeof want === 'number' || typeof want === 'string' && want ? el.getAttribute(prop) === String(want) : el.hasAttribute(prop) === (want === '' || want === true)) continue;
    // one that never had it and is not chosen needs none
    if (aria && want === undefined && !el.hasAttribute(prop)) continue;
    other = true;
    if (prop === 'value') el.value = want;
    else if (aria) el.setAttribute(prop, want ?? false);
    else if (want === undefined || want === false) el.removeAttribute(prop);
    else el.setAttribute(prop, want === true ? '' : want);
  }
  if (other) sync(part);
}

/** A component for one element. name: as React shows it. tag: what it is when you do not say `as`. fixed: the attributes that it always has. calls: the functions of its script that are props of it, fill={data} for fill(element, data). told: where its value stands and which name of the event it follows, { in: 'tab', name: 'aria-selected', is: 'value' }. */
export function element(name, tag, fixed, calls = {}, told = null) {
  const names = Object.keys(calls);
  const Element = forwardRef(function Part({ as = tag, children, onPartchange, ...props }, ref) {
    const at = useRef(null), hears = useRef(onPartchange), known = useRef(null), [place, setPlace] = useState(null), writes = useRef(false), gave = useRef({}), kept = useRef({}), heard = useRef({}), marksNow = useRef(null), [turn, setTurn] = useState(0), checked = useRef(0), stopped = useRef(false);
    const gives = {};
    for (const one of names) { gives[one] = props[one]; delete props[one]; }
    useImperativeHandle(ref, () => at.current, [as]);
    useCommit(() => { hears.current = onPartchange; });
    useCommit(() => {
      const el = at.current, hear = e => {
        const says = told && e.detail?.[told.is] !== undefined && (e.target === el || told.name.startsWith('aria-'));
        if (says) heard.current[told.name] = e.detail[told.is];
        hears.current?.(e);
        for (const n of names) calls[n].again?.(el);
        if (e.defaultPrevented) heard.current = {}; // it stays as it was
        // drawn together with what the app writes in its listener: then hold() below looks at both
        else if (says && hears.current) setTurn(n => n + 1);
      };
      const typed = e => { if (e.target !== el) return; const now = `${stateOf(el)}${JSON.stringify(marksNow.current)}`; if (writes.current && !e.isTrusted && now !== known.current) forget(el); known.current = now; };
      ease(el.parentNode);
      ease(el);
      el.addEventListener('partchange', hear);
      if (isField(el)) for (const type of ['input', 'change']) el.addEventListener(type, typed);
      let gone = false, root = null;
      queueMicrotask(() => whenThere(el, () => { if (!gone) root = start(el); }));
      if (as === 'template') setPlace(el.content);
      return () => { gone = true; for (const n of names) if (calls[n].off) { calls[n].off(el); stopped.current = true; } waits.delete(el); if (root) leave(root); el.removeEventListener('partchange', hear); for (const type of ['input', 'change']) el.removeEventListener(type, typed); };
    }, [as]);
    useCommit(() => {
      const { el, now = {} } = gave.current, fresh = el !== at.current, due = names.filter(n => gives[n] !== undefined && (fresh || stopped.current && calls[n].off || !(n in now) || !same(now[n], gives[n]) || n === told?.name && turn !== checked.current && !same(heard.current[n], gives[n])));
      gave.current = { el: at.current, now: gives };
      stopped.current = false;
      const again = names.filter(n => gives[n] !== undefined && calls[n].again), settle = el => { sync(el); if (told?.name === 'value') hold(el, told); for (const n of again) calls[n].again(el); };
      // what comes back is what the component said a moment ago: it has it, and a person can be further by now, as with one more space in a search
      for (const n of [...due]) if (n in heard.current && !fresh && same(heard.current[n], gives[n])) due.splice(due.indexOf(n), 1); else delete heard.current[n];
      // after start(), as on a page without React
      if (due.length) queueMicrotask(() => whenThere(at.current ?? document.head, () => { const { el: here, now: newest } = gave.current; if (here?.isConnected && here === at.current) for (const n of due) if (newest[n] !== undefined) calls[n](here, lasting(newest[n], () => gave.current.now[n])); }));
      // the data says how far a field goes, and React wrote the value before that
      if (again.length) queueMicrotask(() => whenThere(at.current ?? document.head, () => { if (at.current?.isConnected) settle(at.current); }));
    });
    useCommit(() => {
      const el = at.current;
      // the attributes of the contract: the library looks by itself at those that change often, and here it is told of the others
      const now = `${isField(el) ? stateOf(el) : ''}${JSON.stringify(marks)}`, was = known.current;
      known.current = now;
      if (was !== null && was !== now) tell(el);
    });
    const own = { ...fixed, ...given(props), ref: at }, marks = Object.entries(own).filter(([n]) => n.startsWith('data-'));
    useCommit(() => { marksNow.current = marks; });
    // React writes the type and the name of an input again each time that it is drawn. The library changes them (a password that is shown), so what it wrote stays until the app says another one
    if (as === 'input') for (const n of ['type', 'name']) {
      const said = own[n], here = at.current;
      if (here && kept.current.el === here && kept.current[n] === said) own[n] = here.getAttribute(n) ?? undefined;
    }
    useCommit(() => { said.set(at.current, own); if (turn !== checked.current) { checked.current = turn; if (!(told.name in calls)) hold(at.current, told); } });
    const { type: typeSaid, name: nameSaid } = { ...fixed, ...props };
    useCommit(() => { kept.current = { el: at.current, type: typeSaid, name: nameSaid }; });
    if (FIELDS.includes(as) && (props.value ?? props.checked) !== undefined) { own.onChange ??= props.onInput ? undefined : silent; }
    writes.current = !!props.onChange;
    // what is in a template stands beside the page, in its `content`: there the library takes a copy of it. A server draws it empty
    return createElement(as, own, as === 'template' ? place && createPortal(children, place) : joined(children));
  });
  Element.displayName = name;
  return Element;
}
