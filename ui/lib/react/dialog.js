'use client';
// Made by ui/react.mjs from parts/dialog.json and parts/dialog.html. Do not edit.
import { show } from '../dialog.js';
import { element, shows } from './part.js';

export const Dialog = /* @__PURE__ */ element('Dialog', 'dialog', { 'data-part': 'dialog', 'data-el': 'dialog' }, { shown: shows(show) });
export const DialogHead = /* @__PURE__ */ element('DialogHead', 'div', { 'data-el': 'head' });
export const DialogHeading = /* @__PURE__ */ element('DialogHeading', 'h2', { 'data-el': 'heading' });
export const DialogBody = /* @__PURE__ */ element('DialogBody', 'div', { 'data-el': 'body' });
export const DialogText = /* @__PURE__ */ element('DialogText', 'p', { 'data-el': 'text' });
export const DialogFoot = /* @__PURE__ */ element('DialogFoot', 'div', { 'data-el': 'foot' });
export const DialogClose = /* @__PURE__ */ element('DialogClose', 'button', { type: 'button', 'data-el': 'close' });
export const DialogAct = /* @__PURE__ */ element('DialogAct', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'act' });
