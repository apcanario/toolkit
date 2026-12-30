'use client';
// React: what each component of this folder is made with. Written by hand; the others are made from the contracts by ui/react.mjs.
// An element gets the attributes that its contract and its markup name, and yours. What it does is done by the script of the component, the same one as in a page without React: here is no second markup and no second behaviour.
import { createElement, forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { mount, sync } from '../core.js';

const ROOTS = Symbol.for('toolkit.lib.roots');
const useCommit = typeof document === 'undefined' ? useEffect : useLayoutEffect; // on a server neither runs, and React 18 warns of the second one
const isWord = child => typeof child === 'string' || typeof child === 'number' || typeof child === 'bigint';

/** The library hears one root: the document, or a shadow root. An app that has called mount() itself keeps that one. */
function start(node) {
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
  for (const [name, value] of Object.entries(props)) out[name] = typeof value === 'boolean' && name.startsWith('data-') ? value ? '' : undefined : value;
  return out;
}
/** {at} of {count} is one text in the page: the library writes into the first one that it finds. The places of the others stay, so React finds each child again. */
function joined(children) {
  if (!Array.isArray(children)) return children;
  const out = [...children];
  for (let i = out.length - 1; i > 0; i--) if (isWord(out[i]) && isWord(out[i - 1])) { out[i - 1] = `${out[i - 1]}${out[i]}`; out[i] = null; }
  return out;
}

const isField = el => el.localName === 'input' || el.localName === 'textarea' || el.localName === 'select';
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

/** A component for one element. name: as React shows it. tag: what it is when you do not say `as`. fixed: the attributes that it always has. */
export function element(name, tag, fixed) {
  const Element = forwardRef(function Part({ as = tag, children, onPartchange, ...props }, ref) {
    const at = useRef(null), hears = useRef(onPartchange), known = useRef(null);
    useImperativeHandle(ref, () => at.current, [as]);
    useCommit(() => { hears.current = onPartchange; });
    useCommit(() => {
      const el = at.current, hear = e => hears.current?.(e);
      const typed = e => { if (e.target !== el) return; const now = stateOf(el); if (!e.isTrusted && now !== known.current) forget(el); known.current = now; };
      ease(el.parentNode);
      ease(el);
      el.addEventListener('partchange', hear);
      if (isField(el)) for (const type of ['input', 'change']) el.addEventListener(type, typed);
      start(el);
      return () => { el.removeEventListener('partchange', hear); for (const type of ['input', 'change']) el.removeEventListener(type, typed); };
    }, [as]);
    useCommit(() => {
      const el = at.current;
      if (!isField(el)) return;
      const now = stateOf(el), was = known.current;
      known.current = now;
      if (was !== null && was !== now) tell(el);
    });
    return createElement(as, { ...fixed, ...given(props), ref: at }, joined(children));
  });
  Element.displayName = name;
  return Element;
}
