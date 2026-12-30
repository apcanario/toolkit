// Made by ui/react.mjs from parts/state.json and parts/state.html. Do not edit.
import type {  } from '../state.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element that holds words, as a span or an li; it is the part. Its words say the state, and data-kind says how a person should take it */
export declare const State: PartComponent<'state', 'li'>;
/** optional: what holds some of them, as a ul, with a name (aria-label) */
export declare const StateGroup: PartElementComponent<'state', 'ul'>;
