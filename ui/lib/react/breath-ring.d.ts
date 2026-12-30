// Made by ui/react.mjs from instruments/breath-ring.json and instruments/breath-ring.html. Do not edit.
import type { follow } from '../instruments/breath-ring.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in a box that is a size container; it is the part. data-form="halo": the small form, the part is the ring and has no element in it */
export declare const BreathRing: PartComponent<'breath-ring', 'div', { follow?: Parameters<typeof follow>[1] }>;
/** optional, for the small form has none: there the part itself is the ring. Else each breath ring has it. A button with a name, when a tap on it does something: the click is native and the app's */
export declare const BreathRingRing: PartElementComponent<'breath-ring', 'button'>;
/** optional: the word of the phase. It is a live region */
export declare const BreathRingWord: PartElementComponent<'breath-ring', 'b'>;
/** optional: a line of the app, as its name and the time left */
export declare const BreathRingText: PartElementComponent<'breath-ring', 'span'>;
