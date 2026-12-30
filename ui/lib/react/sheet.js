'use client';
// Made by ui/react.mjs from parts/sheet.json and parts/sheet.html. Do not edit.
import { begin } from '../sheet.js';
import { element, shows } from './part.js';

export const Sheet = /* @__PURE__ */ element('Sheet', 'dialog', { 'data-part': 'sheet', 'data-el': 'sheet' }, { shown: shows((el, opener) => { begin(el, opener); el.showModal(); }) });
export const SheetHeading = /* @__PURE__ */ element('SheetHeading', 'h2', { 'data-el': 'heading' });
export const SheetClose = /* @__PURE__ */ element('SheetClose', 'button', { type: 'button', 'data-el': 'close' });
export const SheetBody = /* @__PURE__ */ element('SheetBody', 'div', { 'data-el': 'body' });
