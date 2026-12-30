'use client';
// Made by ui/react.mjs from instruments/filter-rail.json and instruments/filter-rail.html. Do not edit.
import { fill } from '../instruments/filter-rail.js';
import { element } from './part.js';

export const FilterRail = /* @__PURE__ */ element('FilterRail', 'div', { 'data-part': 'filter-rail', 'data-el': 'filter-rail' }, { fill });
export const FilterRailRail = /* @__PURE__ */ element('FilterRailRail', 'button', { type: 'button', 'data-el': 'rail' });
export const FilterRailMarks = /* @__PURE__ */ element('FilterRailMarks', 'span', { 'data-el': 'marks' });
export const FilterRailCount = /* @__PURE__ */ element('FilterRailCount', 'span', { 'data-el': 'count' });
export const FilterRailList = /* @__PURE__ */ element('FilterRailList', 'div', { popover: 'auto', 'data-el': 'list' });
export const FilterRailData = /* @__PURE__ */ element('FilterRailData', 'script', { type: 'application/json', 'data-el': 'data' });
