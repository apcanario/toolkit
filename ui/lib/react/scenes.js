'use client';
// Made by ui/react.mjs from instruments/scenes.json and instruments/scenes.html. Do not edit.
import { scenes } from '../instruments/scenes.js';
import { element, runs } from './part.js';

export const Scenes = /* @__PURE__ */ element('Scenes', 'canvas', { 'data-part': 'scenes', 'data-el': 'scenes' }, { scenes: runs(scenes) });
