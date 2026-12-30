// Made by ui/react.mjs from parts/page-strip.json and parts/page-strip.html. Do not edit.
import type {  } from '../page-strip.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. data-name: the name of a page for a screen reader, "Page {at}". With an id when the app draws all of it again in its listener */
export declare const PageStrip: PartComponent<'page-strip', 'div'>;
/** round the line and the tools. It stays in view over many pages */
export declare const PageStripBar: PartElementComponent<'page-strip', 'div'>;
/** a p with role="status": what is ticked, and what was done last. One sees it and hears it. Its words are of the app: data-total, data-ticked, data-moved, data-left, data-right, data-deleted, data-undone, data-back, data-failed. Each can have one form for each number of the language: data-moved-one, data-moved-few. In them {count}, {total}, and where it makes sense {from}, {at} and {end} */
export declare const PageStripSaid: PartElementComponent<'page-strip', 'p'>;
/** a group with a name, round the buttons */
export declare const PageStripTools: PartElementComponent<'page-strip', 'div'>;
/** optional: a native button: ticks all, and with all ticked none */
export declare const PageStripEvery: PartElementComponent<'page-strip', 'button'>;
/** a native button with a name; aria-disabled="true" when it can do nothing: what is ticked goes one place to the front */
export declare const PageStripEarlier: PartElementComponent<'page-strip', 'button'>;
/** the same, one place to the end */
export declare const PageStripLater: PartElementComponent<'page-strip', 'button'>;
/** a native button with a name; aria-disabled="true" when it can do nothing: turns what is ticked a quarter to the left */
export declare const PageStripLeft: PartElementComponent<'page-strip', 'button'>;
/** the same, to the right */
export declare const PageStripRight: PartElementComponent<'page-strip', 'button'>;
/** a native button with a name; aria-disabled="true" when it can do nothing: what is ticked goes */
export declare const PageStripDelete: PartElementComponent<'page-strip', 'button'>;
/** a native button: the last step is taken back, and then the one before. A delete with no way back is a trap, so it is needed */
export declare const PageStripUndo: PartElementComponent<'page-strip', 'button'>;
/** round the place and its button */
export declare const PageStripTo: PartElementComponent<'page-strip', 'div'>;
/** a native number input with a label and form="", so that it stops and joins no form round it: the place where the first of them goes. It is empty again after a move */
export declare const PageStripPlace: PartElementComponent<'page-strip', 'input'>;
/** a native button with a name; aria-disabled="true" when it can do nothing: they go there */
export declare const PageStripGo: PartElementComponent<'page-strip', 'button'>;
/** an ol with a name (aria-label) and role="list". The pages are its children */
export declare const PageStripList: PartElementComponent<'page-strip', 'ol'>;
/** an li. What it is for the app in data-value, each one its own. data-turned="90", 180 or 270 when it is turned from the start */
export declare const PageStripPage: PartElementComponent<'page-strip', 'li'>;
/** a label round all that is in the page, so a press anywhere ticks it */
export declare const PageStripTile: PartElementComponent<'page-strip', 'label'>;
/** a native checkbox. disabled: this page is not ticked, moved, turned or deleted by a person, and the others go past it. With a name and a value it goes out with a form */
export declare const PageStripTick: PartElementComponent<'page-strip', 'input'>;
/** round the picture: a square, so a page that is turned has the same room */
export declare const PageStripView: PartElementComponent<'page-strip', 'span'>;
/** an img or a canvas with a width and a height, and alt="" when it says no more than its number. loading="lazy" with many */
export declare const PageStripPicture: PartElementComponent<'page-strip', 'img'>;
/** under it, round the number and the grip */
export declare const PageStripFoot: PartElementComponent<'page-strip', 'span'>;
/** the place of the page; the library writes it */
export declare const PageStripNumber: PartElementComponent<'page-strip', 'span'>;
/** an empty element with aria-hidden="true": a finger takes the page by it. A press on it ticks, as elsewhere on the page */
export declare const PageStripGrip: PartElementComponent<'page-strip', 'span'>;
/** optional: a p with tabindex="-1": what stands there when no page is left */
export declare const PageStripNone: PartElementComponent<'page-strip', 'p'>;
