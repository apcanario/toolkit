// Made by ui/react.mjs from parts/toolbar.json and parts/toolbar.html. Do not edit.
import type {  } from '../toolbar.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, with a name (aria-label or aria-labelledby) */
export declare const Toolbar: PartComponent<'toolbar', 'div'>;
/** a native button (or an a) with a value. aria-pressed: it stays on, and is the part button too. aria-disabled="true" or disabled: it is off. popovertarget: it opens a menu */
export declare const ToolbarTool: PartElementComponent<'toolbar', 'button'>;
/** optional: a native hr between two groups, in the row and in the menu. One that stands between nothing goes */
export declare const ToolbarLine: PartElementComponent<'toolbar', 'hr'>;
/** optional: the button of the menu for the rest, after the tools: popovertarget="<id>", and data-away in the markup. With none each tool stays in the row */
export declare const ToolbarMore: PartElementComponent<'toolbar', 'button'>;
