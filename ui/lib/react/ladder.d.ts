// Made by ui/react.mjs from instruments/ladder.json and instruments/ladder.html. Do not edit.
import type { fill } from '../instruments/ladder.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-address: the first word of the address of a stage; the head of the stage has it as its id */
export declare const Ladder: PartComponent<'ladder', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** what scrolls when the part stands in a box with a height */
export declare const LadderScroll: PartElementComponent<'ladder', 'div'>;
/** optional, empty: where one stands and what the next one asks */
export declare const LadderHere: PartElementComponent<'ladder', 'div'>;
/** empty: the library writes the stages in it */
export declare const LadderStages: PartElementComponent<'ladder', 'ol'>;
/** optional: script type=application/json with what fill() takes */
export declare const LadderData: PartElementComponent<'ladder', 'script'>;
