// Made by ui/react.mjs from instruments/scenes.json and instruments/scenes.html. Do not edit.
import type { scenes } from '../instruments/scenes.js';
import type { PartComponent } from './part.js';

/** a canvas with a size from CSS, or with a box that the app gives; it is the part */
export declare const Scenes: PartComponent<'scenes', 'canvas', { scenes?: Parameters<typeof scenes>[1] }>;
