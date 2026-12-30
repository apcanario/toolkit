// Made by ui/react.mjs from parts/tabs.json and parts/tabs.html. Do not edit.
import type {  } from '../tabs.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, named by aria-label */
export declare const Tabs: PartComponent<'tabs', 'div'>;
/** a button, 2 or more, with aria-controls="<id of a panel>" */
export declare const TabsTab: PartElementComponent<'tabs', 'button'>;
/** any element with that id, in the same root, not in the part. Tabs can share one. The drawing reaches those that stand after the part, in the same parent */
export declare const TabsPanel: PartElementComponent<'tabs', 'div'>;
