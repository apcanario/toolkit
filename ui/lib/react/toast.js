'use client';
// Made by ui/react.mjs from parts/toast.json and parts/toast.html. Do not edit.
import '../toast.js';
import { element } from './part.js';

export const Toast = /* @__PURE__ */ element('Toast', 'div', { 'data-part': 'toast', 'data-el': 'toast' });
export const ToastNote = /* @__PURE__ */ element('ToastNote', 'div', { popover: 'manual', 'data-el': 'note' });
export const ToastText = /* @__PURE__ */ element('ToastText', 'span', { 'data-el': 'text' });
export const ToastAction = /* @__PURE__ */ element('ToastAction', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'action' });
export const ToastClose = /* @__PURE__ */ element('ToastClose', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'close' });
