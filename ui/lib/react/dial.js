'use client';
// Made by ui/react.mjs from instruments/dial.json and instruments/dial.html. Do not edit.
import '../instruments/dial.js';
import { element } from './part.js';

export const Dial = /* @__PURE__ */ element('Dial', 'div', { 'data-part': 'dial', 'data-el': 'dial' }, {}, { in: 'input', name: 'value', is: 'value' });
export const DialSurface = /* @__PURE__ */ element('DialSurface', 'div', { 'data-el': 'surface' });
export const DialInput = /* @__PURE__ */ element('DialInput', 'input', { 'data-el': 'input' });
export const DialLabel = /* @__PURE__ */ element('DialLabel', 'span', { 'data-el': 'label' });
export const DialValue = /* @__PURE__ */ element('DialValue', 'output', { 'data-el': 'value' });
export const DialUnit = /* @__PURE__ */ element('DialUnit', 'span', { 'data-el': 'unit' });
