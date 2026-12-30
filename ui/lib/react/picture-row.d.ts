// Made by ui/react.mjs from parts/picture-row.json and parts/picture-row.html. Do not edit.
import type {  } from '../picture-row.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with role="group", named by aria-labelledby or aria-label; it is the part */
export declare const PictureRow: PartComponent<'picture-row', 'div'>;
/** optional: round the name and the link */
export declare const PictureRowHead: PartElementComponent<'picture-row', 'div'>;
/** optional: a native heading, the name of the row */
export declare const PictureRowHeading: PartElementComponent<'picture-row', 'h2'>;
/** optional: a native link to a page with all of them: the second way to the rest */
export declare const PictureRowAll: PartElementComponent<'picture-row', 'a'>;
/** a ul with role="list". It scrolls */
export declare const PictureRowList: PartElementComponent<'picture-row', 'ul'>;
/** an li, one for each picture or card. All are equally wide */
export declare const PictureRowItem: PartElementComponent<'picture-row', 'li'>;
/** optional, in item: a native link round the picture and its words. Another control in its place works too */
export declare const PictureRowLink: PartElementComponent<'picture-row', 'a'>;
/** optional, in item: what it is, in a few words */
export declare const PictureRowName: PartElementComponent<'picture-row', 'span'>;
/** optional, in item: one more line, as a price or a day */
export declare const PictureRowMore: PartElementComponent<'picture-row', 'span'>;
/** with `hidden` in the markup: round the line, the words and the buttons. The library shows it when not all items fit */
export declare const PictureRowFoot: PartElementComponent<'picture-row', 'div'>;
/** in foot, with aria-hidden="true": it shows which piece of the row is in view */
export declare const PictureRowLine: PartElementComponent<'picture-row', 'span'>;
/** in foot: which ones are in view, in words */
export declare const PictureRowAt: PartElementComponent<'picture-row', 'p'>;
/** in foot: a button with aria-label, to the items before */
export declare const PictureRowBefore: PartElementComponent<'picture-row', 'button'>;
/** in foot: a button with aria-label, to the items after */
export declare const PictureRowAfter: PartElementComponent<'picture-row', 'button'>;
/** with role="status": what a screen reader hears after a button, or a key on the row itself, moved it. Not seen */
export declare const PictureRowTold: PartElementComponent<'picture-row', 'p'>;
