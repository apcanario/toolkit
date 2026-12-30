'use client';
// Made by ui/react.mjs from parts/commands.json and parts/commands.html. Do not edit.
import { show, hide } from '../commands.js';
import { element, shows } from './part.js';

export const Commands = /* @__PURE__ */ element('Commands', 'dialog', { 'data-part': 'commands', 'data-el': 'commands' }, { shown: shows(show, hide) });
export const CommandsOpener = /* @__PURE__ */ element('CommandsOpener', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'opener' });
export const CommandsKeys = /* @__PURE__ */ element('CommandsKeys', 'kbd', { 'data-el': 'keys' });
export const CommandsHead = /* @__PURE__ */ element('CommandsHead', 'div', { 'data-el': 'head' });
export const CommandsLabel = /* @__PURE__ */ element('CommandsLabel', 'label', { 'data-el': 'label' });
export const CommandsInput = /* @__PURE__ */ element('CommandsInput', 'input', { type: 'text', 'data-el': 'input' });
export const CommandsClose = /* @__PURE__ */ element('CommandsClose', 'button', { type: 'button', 'data-el': 'close' });
export const CommandsList = /* @__PURE__ */ element('CommandsList', 'div', { 'data-el': 'list' });
export const CommandsGroup = /* @__PURE__ */ element('CommandsGroup', 'div', { 'data-el': 'group' });
export const CommandsName = /* @__PURE__ */ element('CommandsName', 'p', { 'data-el': 'name' });
export const CommandsOption = /* @__PURE__ */ element('CommandsOption', 'button', { 'data-el': 'option' });
export const CommandsWord = /* @__PURE__ */ element('CommandsWord', 'span', { 'data-el': 'word' });
export const CommandsWhy = /* @__PURE__ */ element('CommandsWhy', 'span', { 'data-el': 'why' });
export const CommandsSaid = /* @__PURE__ */ element('CommandsSaid', 'div', { 'data-el': 'said' });
export const CommandsWait = /* @__PURE__ */ element('CommandsWait', 'p', { 'data-el': 'wait' });
export const CommandsNone = /* @__PURE__ */ element('CommandsNone', 'p', { 'data-el': 'none' });
export const CommandsFound = /* @__PURE__ */ element('CommandsFound', 'p', { 'data-el': 'found' });
