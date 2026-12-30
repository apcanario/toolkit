'use client';
// Made by ui/react.mjs from instruments/sphere.json and instruments/sphere.html. Do not edit.
import { fill, select } from '../instruments/sphere.js';
import { element } from './part.js';

export const Sphere = /* @__PURE__ */ element('Sphere', 'div', { 'data-part': 'sphere', 'data-el': 'sphere' }, { fill, select }, { in: 'sphere', name: 'select', is: 'id' });
export const SphereTitle = /* @__PURE__ */ element('SphereTitle', 'p', { 'data-el': 'title' });
export const SphereNote = /* @__PURE__ */ element('SphereNote', 'p', { 'data-el': 'note' });
export const SphereStage = /* @__PURE__ */ element('SphereStage', 'div', { 'data-el': 'stage' });
export const SphereBall = /* @__PURE__ */ element('SphereBall', 'canvas', { 'data-el': 'ball' });
export const SphereGrip = /* @__PURE__ */ element('SphereGrip', 'div', { 'data-el': 'grip' });
export const SphereNames = /* @__PURE__ */ element('SphereNames', 'div', { 'data-el': 'names' });
export const SphereMark = /* @__PURE__ */ element('SphereMark', 'i', { 'data-el': 'mark' });
export const SphereList = /* @__PURE__ */ element('SphereList', 'ul', { 'data-el': 'list' });
export const SphereGroups = /* @__PURE__ */ element('SphereGroups', 'div', { 'data-el': 'groups' });
export const SphereData = /* @__PURE__ */ element('SphereData', 'script', { type: 'application/json', 'data-el': 'data' });
