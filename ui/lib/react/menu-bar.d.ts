// Made by ui/react.mjs from parts/menu-bar.json and parts/menu-bar.html. Do not edit.
import type {  } from '../menu-bar.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with a name (aria-label); it is the part */
export declare const MenuBar: PartComponent<'menu-bar', 'div'>;
/** a child of it, one for each menu: a native button with its name in it and popovertarget="<id>" of its menu. aria-disabled="true": it is off */
export declare const MenuBarOpener: PartElementComponent<'menu-bar', 'button'>;
