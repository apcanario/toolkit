'use client';
// Made by ui/react.mjs from instruments/bloom.json and instruments/bloom.html. Do not edit.
import { loop } from '../instruments/frames.js';
import { feed, draw } from '../instruments/bloom.js';
import { element, feeds } from './part.js';

export const Bloom = /* @__PURE__ */ element('Bloom', 'div', { 'data-part': 'bloom', 'data-el': 'bloom' }, { feed: feeds(feed, draw, loop) }, { in: 'stage, line', name: 'value', is: 'stage' });
export const BloomSurface = /* @__PURE__ */ element('BloomSurface', 'div', { 'data-el': 'surface' });
export const BloomStage = /* @__PURE__ */ element('BloomStage', 'input', { type: 'range', 'data-el': 'stage' });
export const BloomLine = /* @__PURE__ */ element('BloomLine', 'input', { type: 'range', 'data-el': 'line' });
