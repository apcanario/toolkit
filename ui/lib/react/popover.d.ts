// Made by ui/react.mjs from parts/popover.json and parts/popover.html. Do not edit.
import type {  } from '../popover.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native popover with an id: the attribute popover, with no value. It is the part. It can stand anywhere in the page; for a button in a dialog it stands in that dialog */
export declare const Popover: PartComponent<'popover', 'div'>;
/** a button with popovertarget="<id>", one or more */
export declare const PopoverOpener: PartElementComponent<'popover', 'button'>;
/** optional: h1 to h6, it names the box. With none the box has an aria-label */
export declare const PopoverHeading: PartElementComponent<'popover', 'h3'>;
/** optional: a word about it. Anything else can stand in the box too, and is the app's */
export declare const PopoverText: PartElementComponent<'popover', 'p'>;
/** optional: a button in the box with popovertarget="<id>" and popovertargetaction="hide" */
export declare const PopoverClose: PartElementComponent<'popover', 'button'>;
