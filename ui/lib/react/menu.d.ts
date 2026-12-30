// Made by ui/react.mjs from parts/menu.json and parts/menu.html. Do not edit.
import type {  } from '../menu.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native popover with an id: the attribute popover, with no value. It is the part. A second one in it is the level below. In a `menu-bar` there can be more */
export declare const Menu: PartComponent<'menu', 'div'>;
/** a button with popovertarget="<id>" */
export declare const MenuOpener: PartElementComponent<'menu', 'button'>;
/** a native button in the menu, with a value. aria-checked: it has a tick, on or off. aria-disabled="true": it is off. popovertarget="<id>": it opens the level below */
export declare const MenuItem: PartElementComponent<'menu', 'button'>;
/** optional: a native hr between two groups */
export declare const MenuLine: PartElementComponent<'menu', 'hr'>;
