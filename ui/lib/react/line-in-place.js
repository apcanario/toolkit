'use client';
// Made by ui/react.mjs from instruments/line-in-place.json and instruments/line-in-place.html. Do not edit.
import { fill } from '../instruments/line-in-place.js';
import { element } from './part.js';

export const LineInPlace = /* @__PURE__ */ element('LineInPlace', 'section', { 'data-part': 'line-in-place', 'data-el': 'line-in-place' }, { fill });
export const LineInPlaceScroll = /* @__PURE__ */ element('LineInPlaceScroll', 'div', { 'data-el': 'scroll' });
export const LineInPlaceLines = /* @__PURE__ */ element('LineInPlaceLines', 'div', { 'data-el': 'lines' });
export const LineInPlaceTold = /* @__PURE__ */ element('LineInPlaceTold', 'p', { 'data-el': 'told' });
export const LineInPlaceTrouble = /* @__PURE__ */ element('LineInPlaceTrouble', 'p', { 'data-el': 'trouble' });
export const LineInPlaceMore = /* @__PURE__ */ element('LineInPlaceMore', 'button', { type: 'button', 'data-el': 'more' });
