// Made by ui/react.mjs from parts/stage.json and parts/stage.html. Do not edit.
import type { place } from '../stage.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const Stage: PartComponent<'stage', 'div', { place?: Parameters<typeof place>[1] }>;
/** optional: an empty element with aria-hidden="true", before view: the edge round the place, and the two lines that say which piece one sees */
export declare const StageSeen: PartElementComponent<'stage', 'div'>;
/** any element with a name (aria-label or aria-labelledby) that says what lies there: "The report, page 3 of 12". It is the place, takes the focus and is one stop of the Tab key */
export declare const StageView: PartElementComponent<'stage', 'div'>;
/** round the one thing that lies there, and only it: an img, a canvas, an svg or an element with a page in it. That one has a width and a height of its own in px; an img says them, so nothing jumps when it comes */
export declare const StageWork: PartElementComponent<'stage', 'div'>;
/** needed: round the buttons. With no buttons nobody comes nearer who cannot use two fingers */
export declare const StageFoot: PartElementComponent<'stage', 'div'>;
/** a native button with a name: smaller */
export declare const StageLess: PartElementComponent<'stage', 'button'>;
/** optional: a native output, how large it is: data-text, "{n} %". 100 is all of the work */
export declare const StageSize: PartElementComponent<'stage', 'output'>;
/** a native button with a name: larger */
export declare const StageMore: PartElementComponent<'stage', 'button'>;
/** optional: a native button: all of the work */
export declare const StageWhole: PartElementComponent<'stage', 'button'>;
/** optional: a native button: as wide as the place, for a page that one reads */
export declare const StageWide: PartElementComponent<'stage', 'button'>;
/** a group with a name, round left, up, down and right. It is always there, so nothing under the place moves */
export declare const StageMoves: PartElementComponent<'stage', 'div'>;
/** see moves: a native button with a name */
export declare const StageLeft: PartElementComponent<'stage', 'button'>;
/** see moves: a native button with a name */
export declare const StageUp: PartElementComponent<'stage', 'button'>;
/** see moves: a native button with a name */
export declare const StageDown: PartElementComponent<'stage', 'button'>;
/** see moves: a native button with a name */
export declare const StageRight: PartElementComponent<'stage', 'button'>;
