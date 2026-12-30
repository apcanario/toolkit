// Made by ui/react.mjs from parts/machine-mark.json and parts/machine-mark.html. Do not edit.
import type {  } from '../machine-mark.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element that can hold a div; it is the part. It stands in or right after what the machine made. In a p take a span for it and for its box, and only spans in the box */
export declare const MachineMark: PartComponent<'machine-mark', 'div'>;
/** a native button. Its words say who made it: "Written by a machine". With data-small on the part it has no words, and an aria-label that says what it opens: "Machine: how it came to 48,200" */
export declare const MachineMarkOpener: PartElementComponent<'machine-mark', 'button'>;
/** a native popover right after the button: the attribute popover, with no value */
export declare const MachineMarkBox: PartElementComponent<'machine-mark', 'div'>;
/** what the machine did, from what, and how wrong it can be: two or three sentences */
export declare const MachineMarkText: PartElementComponent<'machine-mark', 'p'>;
/** optional: a native dl with the facts of it. Anything else can stand in the box too, and is the app's */
export declare const MachineMarkFacts: PartElementComponent<'machine-mark', 'dl'>;
/** optional: in facts: a div round one name and its value */
export declare const MachineMarkFact: PartElementComponent<'machine-mark', 'div'>;
/** optional: a dt: "Made from", "Made on", "Checked by" */
export declare const MachineMarkName: PartElementComponent<'machine-mark', 'dt'>;
/** optional: a dd */
export declare const MachineMarkValue: PartElementComponent<'machine-mark', 'dd'>;
/** optional: a native link to what it was made from */
export declare const MachineMarkLink: PartElementComponent<'machine-mark', 'a'>;
/** optional: round words that a machine made, with the mark in it: it gets a strip along its edge */
export declare const MachineMarkMade: PartElementComponent<'machine-mark', 'section'>;
/** optional: in made: a native heading */
export declare const MachineMarkTitle: PartElementComponent<'machine-mark', 'h3'>;
/** in made or in line: what the machine made */
export declare const MachineMarkWords: PartElementComponent<'machine-mark', 'p'>;
/** optional: round one value and its mark */
export declare const MachineMarkLine: PartElementComponent<'machine-mark', 'div'>;
