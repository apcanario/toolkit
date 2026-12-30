'use client';
// Made by ui/react.mjs from parts/undo.json and parts/undo.html. Do not edit.
import '../undo.js';
import { element } from './part.js';

export const Undo = /* @__PURE__ */ element('Undo', 'div', { 'data-part': 'undo', 'data-el': 'undo' });
export const UndoBack = /* @__PURE__ */ element('UndoBack', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'back' });
export const UndoForward = /* @__PURE__ */ element('UndoForward', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'forward' });
export const UndoSaid = /* @__PURE__ */ element('UndoSaid', 'output', { 'data-el': 'said' });
