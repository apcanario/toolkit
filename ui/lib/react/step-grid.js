'use client';
// Made by ui/react.mjs from instruments/step-grid.json and instruments/step-grid.html. Do not edit.
import { now } from '../instruments/step-grid.js';
import { element } from './part.js';

export const StepGrid = /* @__PURE__ */ element('StepGrid', 'div', { 'data-part': 'step-grid', 'data-el': 'step-grid' }, { now });
export const StepGridRow = /* @__PURE__ */ element('StepGridRow', 'div', { 'data-el': 'row' });
export const StepGridName = /* @__PURE__ */ element('StepGridName', 'span', { 'data-el': 'name' });
export const StepGridStep = /* @__PURE__ */ element('StepGridStep', 'button', { type: 'button', 'data-el': 'step' });
