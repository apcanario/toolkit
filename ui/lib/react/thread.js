'use client';
// Made by ui/react.mjs from instruments/thread.json and instruments/thread.html. Do not edit.
import { fill } from '../instruments/thread.js';
import { element } from './part.js';

export const Thread = /* @__PURE__ */ element('Thread', 'div', { 'data-part': 'thread', 'data-el': 'thread' }, { fill });
export const ThreadHead = /* @__PURE__ */ element('ThreadHead', 'div', { 'data-el': 'head' });
export const ThreadTitle = /* @__PURE__ */ element('ThreadTitle', 'p', { 'data-el': 'title' });
export const ThreadTurn = /* @__PURE__ */ element('ThreadTurn', 'button', { type: 'button', 'data-el': 'turn' });
export const ThreadYears = /* @__PURE__ */ element('ThreadYears', 'ol', { 'data-el': 'years' });
export const ThreadData = /* @__PURE__ */ element('ThreadData', 'script', { type: 'application/json', 'data-el': 'data' });
