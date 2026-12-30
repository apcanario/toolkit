// Made by ui/react.mjs from parts/tour.json and parts/tour.html. Do not edit.
import type {  } from '../tour.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native dialog with an id; it is the part */
export declare const Tour: PartComponent<'tour', 'dialog', { shown?: boolean }>;
/** a native button outside it with data-opens="<id of the tour>", with an id of its own: a person can see it again */
export declare const TourOpener: PartElementComponent<'tour', 'button'>;
/** optional: what a step speaks of, anywhere in the page, with an id */
export declare const TourThing: PartElementComponent<'tour', 'button'>;
/** in it: count and close */
export declare const TourHead: PartElementComponent<'tour', 'div'>;
/** which step of how many: the library writes it. data-text has {at} and {all}: "{at} of {all}" */
export declare const TourCount: PartElementComponent<'tour', 'p'>;
/** a native button with a name: it ends the tour at any step */
export declare const TourClose: PartElementComponent<'tour', 'button'>;
/** what holds the steps; a screen reader hears each one that comes */
export declare const TourSteps: PartElementComponent<'tour', 'div'>;
/** one step, all but the first with hidden in the markup */
export declare const TourStep: PartElementComponent<'tour', 'div'>;
/** in a step: a heading. It is the name of the box */
export declare const TourHeading: PartElementComponent<'tour', 'h2'>;
/** in a step: one or two sentences */
export declare const TourText: PartElementComponent<'tour', 'p'>;
/** back, forward and done */
export declare const TourFoot: PartElementComponent<'tour', 'div'>;
/** a native button: one step back */
export declare const TourBack: PartElementComponent<'tour', 'button'>;
/** a native button: one step on */
export declare const TourForward: PartElementComponent<'tour', 'button'>;
/** a native button: at the last step, in the place of forward */
export declare const TourDone: PartElementComponent<'tour', 'button'>;
