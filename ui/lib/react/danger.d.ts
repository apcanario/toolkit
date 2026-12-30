// Made by ui/react.mjs from parts/danger.json and parts/danger.html. Do not edit.
import type {  } from '../danger.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const Danger: PartComponent<'danger', 'div'>;
/** optional: what goes away, and if it can come back. Without it the button stands alone */
export declare const DangerText: PartElementComponent<'danger', 'p'>;
/** optional: a button, the way back. It comes first */
export declare const DangerKeep: PartElementComponent<'danger', 'button'>;
/** a button with a verb and the thing: "Delete 3 recordings" */
export declare const DangerAct: PartElementComponent<'danger', 'button'>;
