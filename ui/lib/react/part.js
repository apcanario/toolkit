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

/** The library hears one root: the document, or a shadow root. An app that has called mount() itself keeps that one. It waits until React is through with the drawing: only then are the templates full. */
function start(node) {
  if (!node.isConnected) return;
  if (!node.ownerDocument.defaultView) return; // in a template: it is no page
  const top = node.getRootNode(), root = top.nodeType === 9 || top.host ? top : node.ownerDocument;
  if (!globalThis[ROOTS]?.has(root)) mount(root);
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
  if (!Object.hasOwn(el, 'value') || el.localName === 'select') return;
  const { value } = el, own = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'), from = el.selectionStart, to = el.selectionEnd;
  el.value = `${value} `; // through React, which keeps this one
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

/** A component for one element. name: as React shows it. tag: what it is when you do not say `as`. fixed: the attributes that it always has. calls: the functions of its script that are props of it, fill={data} for fill(element, data). told: which of them get what the event says, { seek: 'words' }. */
export function element(name, tag, fixed, calls = {}, told = {}) {
  const names = Object.keys(calls);
  const Element = forwardRef(function Part({ as = tag, children, onPartchange, ...props }, ref) {
    const at = useRef(null), hears = useRef(onPartchange), known = useRef(null), [place, setPlace] = useState(null), writes = useRef(false), gave = useRef({}), kept = useRef({}), heard = useRef({}), marksNow = useRef(null);
    const gives = {};
    for (const one of names) { gives[one] = props[one]; delete props[one]; }
    useImperativeHandle(ref, () => at.current, [as]);
    useCommit(() => { hears.current = onPartchange; });
    useCommit(() => {
      const el = at.current, hear = e => {
        for (const [n, is] of Object.entries(told)) if (e.target === el && e.detail?.[is] !== undefined) heard.current[n] = e.detail[is];
        hears.current?.(e);
        if (e.defaultPrevented) heard.current = {}; // it stays as it was
      };
      const typed = e => { if (e.target !== el) return; const now = `${stateOf(el)}${JSON.stringify(marksNow.current)}`; if (writes.current && !e.isTrusted && now !== known.current) forget(el); known.current = now; };
      ease(el.parentNode);
      ease(el);
      el.addEventListener('partchange', hear);
      if (isField(el)) for (const type of ['input', 'change']) el.addEventListener(type, typed);
      queueMicrotask(() => start(el));
      if (as === 'template') setPlace(el.content);
      return () => { el.removeEventListener('partchange', hear); for (const type of ['input', 'change']) el.removeEventListener(type, typed); };
    }, [as]);
    useCommit(() => {
      const { el, now = {} } = gave.current, fresh = el !== at.current, due = names.filter(n => gives[n] !== undefined && (fresh || !(n in now) || !same(now[n], gives[n])));
      gave.current = { el: at.current, now: gives };
      // what comes back is what the component said a moment ago: it has it, and a person can be further by now, as with one more space in a search
      for (const n of [...due]) if (n in heard.current && !fresh && same(heard.current[n], gives[n])) due.splice(due.indexOf(n), 1); else delete heard.current[n];
      // after start(), as on a page without React
      if (due.length) queueMicrotask(() => { const { el: here, now: newest } = gave.current; if (here?.isConnected) for (const n of due) if (newest[n] !== undefined) calls[n](here, lasting(newest[n], () => gave.current.now[n])); });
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
    const { type: typeSaid, name: nameSaid } = { ...fixed, ...props };
    useCommit(() => { kept.current = { el: at.current, type: typeSaid, name: nameSaid }; });
    if (FIELDS.includes(as) && (props.value ?? props.checked) !== undefined) { own.onChange ??= props.onInput ? undefined : silent; writes.current = !!props.onChange; }
    // what is in a template stands beside the page, in its `content`: there the library takes a copy of it. A server draws it empty
    return createElement(as, own, as === 'template' ? place && createPortal(children, place) : joined(children));
  });
  Element.displayName = name;
  return Element;
}
