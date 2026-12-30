'use client';
// Made by ui/react.mjs from instruments/find-all.json and instruments/find-all.html. Do not edit.
import { fill, seek } from '../instruments/find-all.js';
import { element } from './part.js';

export const FindAll = /* @__PURE__ */ element('FindAll', 'div', { 'data-part': 'find-all', 'data-el': 'find-all' }, { fill, seek }, { in: 'find-all', name: 'seek', is: 'words' });
export const FindAllInput = /* @__PURE__ */ element('FindAllInput', 'input', { type: 'search', autoComplete: 'off', 'data-el': 'input' });
export const FindAllCount = /* @__PURE__ */ element('FindAllCount', 'p', { 'data-el': 'count' });
export const FindAllList = /* @__PURE__ */ element('FindAllList', 'div', { 'data-el': 'list' });
export const FindAllFilters = /* @__PURE__ */ element('FindAllFilters', 'div', { 'data-el': 'filters' });
export const FindAllSay = /* @__PURE__ */ element('FindAllSay', 'div', { 'data-el': 'say' });
export const FindAllGroups = /* @__PURE__ */ element('FindAllGroups', 'div', { 'data-el': 'groups' });
export const FindAllMore = /* @__PURE__ */ element('FindAllMore', 'button', { type: 'button', 'data-el': 'more' });
export const FindAllTrouble = /* @__PURE__ */ element('FindAllTrouble', 'p', { 'data-el': 'trouble' });
