// Made by ui/react.mjs from parts/undo.json and parts/undo.html. Do not edit.
import type {  } from '../undo.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with a name (aria-label or aria-labelledby): "Steps". It is the part */
export declare const Undo: PartComponent<'undo', 'div'>;
/** a native button with data-sign="back" and its word: "Undo". With only the arrow the word is an aria-label */
export declare const UndoBack: PartElementComponent<'undo', 'button'>;
/** a native button with data-sign="forward" and its word: "Redo". With only the arrow the word is an aria-label */
export declare const UndoForward: PartElementComponent<'undo', 'button'>;
/** needed: a native output, empty at the start, with the five sentences of the app. It is seen and heard */
export declare const UndoSaid: PartElementComponent<'undo', 'output'>;
