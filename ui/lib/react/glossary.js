'use client';
// Made by ui/react.mjs from instruments/glossary.json and instruments/glossary.html. Do not edit.
import { fill, choose } from '../instruments/glossary.js';
import { element } from './part.js';

export const Glossary = /* @__PURE__ */ element('Glossary', 'div', { 'data-part': 'glossary', 'data-el': 'glossary' }, { fill, choose });
export const GlossaryBox = /* @__PURE__ */ element('GlossaryBox', 'div', { 'data-el': 'box' });
export const GlossaryHead = /* @__PURE__ */ element('GlossaryHead', 'div', { 'data-el': 'head' });
export const GlossaryFind = /* @__PURE__ */ element('GlossaryFind', 'div', { 'data-el': 'find' });
export const GlossarySearch = /* @__PURE__ */ element('GlossarySearch', 'input', { type: 'search', 'data-el': 'search' });
export const GlossaryEmpty = /* @__PURE__ */ element('GlossaryEmpty', 'button', { type: 'button', 'data-el': 'empty' });
export const GlossaryLeft = /* @__PURE__ */ element('GlossaryLeft', 'p', { 'data-el': 'left' });
export const GlossaryOrder = /* @__PURE__ */ element('GlossaryOrder', 'div', { 'data-el': 'order' });
export const GlossaryStrip = /* @__PURE__ */ element('GlossaryStrip', 'div', { 'data-el': 'strip' });
export const GlossaryList = /* @__PURE__ */ element('GlossaryList', 'div', { 'data-el': 'list' });
export const GlossaryData = /* @__PURE__ */ element('GlossaryData', 'script', { type: 'application/json', 'data-el': 'data' });
