'use client';
// Made by ui/react.mjs from instruments/ladder.json and instruments/ladder.html. Do not edit.
import { fill } from '../instruments/ladder.js';
import { element } from './part.js';

export const Ladder = /* @__PURE__ */ element('Ladder', 'div', { 'data-part': 'ladder', 'data-el': 'ladder' }, { fill });
export const LadderScroll = /* @__PURE__ */ element('LadderScroll', 'div', { 'data-el': 'scroll' });
export const LadderHere = /* @__PURE__ */ element('LadderHere', 'div', { 'data-el': 'here' });
export const LadderStages = /* @__PURE__ */ element('LadderStages', 'ol', { 'data-el': 'stages' });
export const LadderData = /* @__PURE__ */ element('LadderData', 'script', { type: 'application/json', 'data-el': 'data' });
