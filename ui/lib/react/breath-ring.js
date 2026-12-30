'use client';
// Made by ui/react.mjs from instruments/breath-ring.json and instruments/breath-ring.html. Do not edit.
import { follow } from '../instruments/breath-ring.js';
import { element } from './part.js';

export const BreathRing = /* @__PURE__ */ element('BreathRing', 'div', { 'data-part': 'breath-ring', 'data-el': 'breath-ring' }, { follow });
export const BreathRingRing = /* @__PURE__ */ element('BreathRingRing', 'button', { type: 'button', 'data-el': 'ring' });
export const BreathRingWord = /* @__PURE__ */ element('BreathRingWord', 'b', { 'data-el': 'word' });
export const BreathRingText = /* @__PURE__ */ element('BreathRingText', 'span', { 'data-el': 'text' });
export const BreathRingLevel = /* @__PURE__ */ element('BreathRingLevel', 'span', { 'data-el': 'level' });
