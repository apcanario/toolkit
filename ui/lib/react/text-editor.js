'use client';
// Made by ui/react.mjs from parts/text-editor.json and parts/text-editor.html. Do not edit.
import '../text-editor.js';
import { element } from './part.js';

export const TextEditor = /* @__PURE__ */ element('TextEditor', 'div', { 'data-part': 'text-editor', 'data-el': 'text-editor' }, {}, { in: 'input', name: 'value', is: 'html' });
export const TextEditorInput = /* @__PURE__ */ element('TextEditorInput', 'textarea', { 'data-el': 'input' });
export const TextEditorTool = /* @__PURE__ */ element('TextEditorTool', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'tool' });
export const TextEditorMore = /* @__PURE__ */ element('TextEditorMore', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'more' });
export const TextEditorArea = /* @__PURE__ */ element('TextEditorArea', 'div', { 'data-el': 'area' });
export const TextEditorLost = /* @__PURE__ */ element('TextEditorLost', 'p', { 'data-el': 'lost' });
export const TextEditorBox = /* @__PURE__ */ element('TextEditorBox', 'div', { popover: '', 'data-el': 'box' });
export const TextEditorAddress = /* @__PURE__ */ element('TextEditorAddress', 'input', { type: 'text', autoComplete: 'off', 'data-el': 'address' });
export const TextEditorRefused = /* @__PURE__ */ element('TextEditorRefused', 'p', { 'data-el': 'refused' });
export const TextEditorPut = /* @__PURE__ */ element('TextEditorPut', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'put' });
export const TextEditorRemove = /* @__PURE__ */ element('TextEditorRemove', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'remove' });
