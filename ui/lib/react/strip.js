'use client';
// Made by ui/react.mjs from instruments/strip.json and instruments/strip.html. Do not edit.
import { loop } from '../instruments/frames.js';
import { feed, draw } from '../instruments/strip.js';
import { element, feeds } from './part.js';

export const Strip = /* @__PURE__ */ element('Strip', 'div', { 'data-part': 'strip', 'data-el': 'strip' }, { feed: feeds(feed, draw, loop) });
export const StripNotes = /* @__PURE__ */ element('StripNotes', 'ul', { 'data-el': 'notes' });
export const StripNote = /* @__PURE__ */ element('StripNote', 'span', { 'data-el': 'note' });
export const StripEntry = /* @__PURE__ */ element('StripEntry', 'li', { 'data-el': 'entry' });
