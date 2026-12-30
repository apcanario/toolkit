// Made by ui/types.mjs from its own text for art.js. Do not edit.
import type { PartName } from './core.js';
/** place: the element to draw in. part: the component, to read and not to write. signal: the place goes away. What it gives back is called when the state of the component changes. */
export type Drawing = (place: HTMLElement, part: HTMLElement, more: { signal: AbortSignal }) => (() => void) | void;
export type Drawings = { [name in PartName | (string & {})]?: Drawing };
declare const drawings: Drawings;
export default drawings;
