'use client';
// Made by ui/react.mjs from parts/tour.json and parts/tour.html. Do not edit.
import { show, hide } from '../tour.js';
import { element, shows } from './part.js';

export const Tour = /* @__PURE__ */ element('Tour', 'dialog', { 'data-part': 'tour', 'data-el': 'tour' }, { shown: shows(show, hide) });
export const TourOpener = /* @__PURE__ */ element('TourOpener', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'opener' });
export const TourThing = /* @__PURE__ */ element('TourThing', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'thing' });
export const TourHead = /* @__PURE__ */ element('TourHead', 'div', { 'data-el': 'head' });
export const TourCount = /* @__PURE__ */ element('TourCount', 'p', { 'data-el': 'count' });
export const TourClose = /* @__PURE__ */ element('TourClose', 'button', { type: 'button', 'data-el': 'close' });
export const TourSteps = /* @__PURE__ */ element('TourSteps', 'div', { 'data-el': 'steps' });
export const TourStep = /* @__PURE__ */ element('TourStep', 'div', { 'data-el': 'step' });
export const TourHeading = /* @__PURE__ */ element('TourHeading', 'h2', { 'data-el': 'heading' });
export const TourText = /* @__PURE__ */ element('TourText', 'p', { 'data-el': 'text' });
export const TourFoot = /* @__PURE__ */ element('TourFoot', 'div', { 'data-el': 'foot' });
export const TourBack = /* @__PURE__ */ element('TourBack', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'back' });
export const TourForward = /* @__PURE__ */ element('TourForward', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'forward' });
export const TourDone = /* @__PURE__ */ element('TourDone', 'button', { type: 'button', 'data-part': 'button', 'data-el': 'done' });
