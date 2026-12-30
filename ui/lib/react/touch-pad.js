'use client';
// Made by ui/react.mjs from instruments/touch-pad.json and instruments/touch-pad.html. Do not edit.
import '../instruments/touch-pad.js';
import { element } from './part.js';

export const TouchPad = /* @__PURE__ */ element('TouchPad', 'div', { 'data-part': 'touch-pad', 'data-el': 'touch-pad' }, {}, { in: 'x, y', name: 'value', is: 'x' });
export const TouchPadSurface = /* @__PURE__ */ element('TouchPadSurface', 'div', { 'data-el': 'surface' });
export const TouchPadX = /* @__PURE__ */ element('TouchPadX', 'input', { type: 'range', 'data-el': 'x' });
export const TouchPadY = /* @__PURE__ */ element('TouchPadY', 'input', { type: 'range', 'data-el': 'y' });
export const TouchPadFinger = /* @__PURE__ */ element('TouchPadFinger', 'i', { 'data-el': 'finger' });
export const TouchPadXLabel = /* @__PURE__ */ element('TouchPadXLabel', 'span', { 'data-el': 'x-label' });
export const TouchPadYLabel = /* @__PURE__ */ element('TouchPadYLabel', 'span', { 'data-el': 'y-label' });
export const TouchPadXValue = /* @__PURE__ */ element('TouchPadXValue', 'output', { 'data-el': 'x-value' });
export const TouchPadYValue = /* @__PURE__ */ element('TouchPadYValue', 'output', { 'data-el': 'y-value' });
export const TouchPadLane = /* @__PURE__ */ element('TouchPadLane', 'span', { 'data-el': 'lane' });
export const TouchPadName = /* @__PURE__ */ element('TouchPadName', 'span', { 'data-el': 'name' });
export const TouchPadChord = /* @__PURE__ */ element('TouchPadChord', 'p', { 'data-el': 'chord' });
export const TouchPadNow = /* @__PURE__ */ element('TouchPadNow', 'span', { 'data-el': 'now' });
export const TouchPadNext = /* @__PURE__ */ element('TouchPadNext', 'span', { 'data-el': 'next' });
