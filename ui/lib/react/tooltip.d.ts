// Made by ui/react.mjs from parts/tooltip.json and parts/tooltip.html. Do not edit.
import type {  } from '../tooltip.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** an element with an id and popover="manual"; it is the part, and holds words alone: no link, no button, no field */
export declare const Tooltip: PartComponent<'tooltip', 'div'>;
/** the control that names it: aria-labelledby="<id>" when the words are its name (a button with a picture only), aria-describedby="<id>" when they say more about it */
export declare const TooltipOpener: PartElementComponent<'tooltip', 'button'>;
