// Made by ui/react.mjs from parts/right-click.json and parts/right-click.html. Do not edit.
import type {  } from '../right-click.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round the things and their menu; it is the part */
export declare const RightClick: PartComponent<'right-click', 'div'>;
/** what a person points at: a line of a list, a card, the tr of a work table. With a value of its own in data-value, or in the button */
export declare const RightClickThing: PartElementComponent<'right-click', 'li'>;
/** in each thing: a native button with popovertarget="<id>" and a name that says which thing. In a work table it is the button of the row, as it is there */
export declare const RightClickOpener: PartElementComponent<'right-click', 'button'>;
