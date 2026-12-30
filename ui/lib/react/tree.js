'use client';
// Made by ui/react.mjs from parts/tree.json and parts/tree.html. Do not edit.
import '../tree.js';
import { element } from './part.js';

export const Tree = /* @__PURE__ */ element('Tree', 'ul', { 'data-part': 'tree', 'data-el': 'tree' }, {}, { in: 'line', name: 'aria-selected', is: 'value' });
export const TreeNode = /* @__PURE__ */ element('TreeNode', 'li', { 'data-el': 'node' });
export const TreeLine = /* @__PURE__ */ element('TreeLine', 'div', { 'data-el': 'line' });
export const TreeTurn = /* @__PURE__ */ element('TreeTurn', 'span', { 'data-el': 'turn' });
export const TreeName = /* @__PURE__ */ element('TreeName', 'span', { 'data-el': 'name' });
export const TreeWaits = /* @__PURE__ */ element('TreeWaits', 'span', { 'data-el': 'waits' });
export const TreeGroup = /* @__PURE__ */ element('TreeGroup', 'ul', { 'data-el': 'group' });
