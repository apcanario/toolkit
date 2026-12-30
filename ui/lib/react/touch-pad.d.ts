// Made by ui/react.mjs from instruments/touch-pad.json and instruments/touch-pad.html. Do not edit.
import type {  } from '../instruments/touch-pad.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part */
export declare const TouchPad: PartComponent<'touch-pad', 'div'>;
/** where the fingers play. Its box is 0 to 1 of both axes: from the left, and from the foot */
export declare const TouchPadSurface: PartElementComponent<'touch-pad', 'div'>;
/** input type=range, one for each axis: its name, min, max, step and value. The attribute value is its home. data-text: its words, with {value} in them; the listener of the app can write it in the event */
export declare const TouchPadX: PartElementComponent<'touch-pad', 'input'>;
/** input type=range, one for each axis: its name, min, max, step and value. The attribute value is its home. data-text: its words, with {value} in them; the listener of the app can write it in the event */
export declare const TouchPadY: PartElementComponent<'touch-pad', 'input'>;
/** one for each finger that the pad takes; none is one */
export declare const TouchPadFinger: PartElementComponent<'touch-pad', 'i'>;
/** optional: the names; a range with no aria-label takes its name from them */
export declare const TouchPadXLabel: PartElementComponent<'touch-pad', 'span'>;
/** optional: the names; a range with no aria-label takes its name from them */
export declare const TouchPadYLabel: PartElementComponent<'touch-pad', 'span'>;
/** optional: output, the words of the values */
export declare const TouchPadXValue: PartElementComponent<'touch-pad', 'output'>;
/** optional: output, the words of the values */
export declare const TouchPadYValue: PartElementComponent<'touch-pad', 'output'>;
/** optional, low to high. data-value: what the app hears. data-wide: it fits the chord, and is as high as three others. data-at, on each lane: its place on y, in the units of the range; the look has it as --at, 0 to 1, and the lane goes halfway to the next */
export declare const TouchPadLane: PartElementComponent<'touch-pad', 'span'>;
/** in a lane: what it is called. It stands over the marks of the fingers */
export declare const TouchPadName: PartElementComponent<'touch-pad', 'span'>;
/** optional: words of the app */
export declare const TouchPadChord: PartElementComponent<'touch-pad', 'p'>;
/** optional: words of the app */
export declare const TouchPadNow: PartElementComponent<'touch-pad', 'span'>;
/** optional: words of the app */
export declare const TouchPadNext: PartElementComponent<'touch-pad', 'span'>;
