// Made by ui/react.mjs from parts/many-tabs.json and parts/many-tabs.html. Do not edit.
import type {  } from '../many-tabs.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, a frame round the part tabs and the button of its menu */
export declare const ManyTabs: PartComponent<'many-tabs', 'div'>;
/** a panel of it, not in the part */
export declare const ManyTabsPanel: PartElementComponent<'many-tabs', 'div'>;
/** a native button after the tabs: popovertarget="<id>" of the menu, and data-away in the markup */
export declare const ManyTabsMore: PartElementComponent<'many-tabs', 'button'>;
