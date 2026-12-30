'use client';
// Made by ui/react.mjs from instruments/meter.json and instruments/meter.html. Do not edit.
import { level } from '../instruments/meter.js';
import { element } from './part.js';

export const Meter = /* @__PURE__ */ element('Meter', 'div', { 'data-part': 'meter', 'data-el': 'meter' }, { level });
export const MeterLevel = /* @__PURE__ */ element('MeterLevel', 'i', { 'data-el': 'level' });
export const MeterPeak = /* @__PURE__ */ element('MeterPeak', 'i', { 'data-el': 'peak' });
