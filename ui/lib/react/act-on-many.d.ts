// Made by ui/react.mjs from parts/act-on-many.json and parts/act-on-many.html. Do not edit.
import type {  } from '../act-on-many.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with data-count */
export declare const ActOnMany: PartComponent<'act-on-many', 'div'>;
/** a p with words in it: how many are ticked, or that none is. It is the live region, so it is always there */
export declare const ActOnManySaid: PartElementComponent<'act-on-many', 'p'>;
/** a native button with a name: takes all ticks away */
export declare const ActOnManyClear: PartElementComponent<'act-on-many', 'button'>;
/** optional: a native button, with hidden in the markup: takes the whole list and not this page alone. Its words say how many */
export declare const ActOnManyEvery: PartElementComponent<'act-on-many', 'button'>;
/** in the toolbar: a native button with a value */
export declare const ActOnManyTool: PartElementComponent<'act-on-many', 'button'>;
/** in the toolbar: the button of the menu for the rest */
export declare const ActOnManyMore: PartElementComponent<'act-on-many', 'button'>;
