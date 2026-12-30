'use client';
// Made by ui/react.mjs from instruments/radar.json and instruments/radar.html. Do not edit.
import { loop } from '../instruments/frames.js';
import { feed, draw } from '../instruments/radar.js';
import { element, feeds } from './part.js';

export const Radar = /* @__PURE__ */ element('Radar', 'div', { 'data-part': 'radar', 'data-el': 'radar' }, { feed: feeds(feed, draw, loop) }, { in: 'mark', name: 'aria-pressed', is: 'on' });
export const RadarSurface = /* @__PURE__ */ element('RadarSurface', 'div', { 'data-el': 'surface' });
export const RadarMark = /* @__PURE__ */ element('RadarMark', 'button', { type: 'button', 'data-el': 'mark' });
