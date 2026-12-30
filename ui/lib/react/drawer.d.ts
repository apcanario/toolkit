// Made by ui/react.mjs from parts/drawer.json and parts/drawer.html. Do not edit.
import type {  } from '../drawer.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an id, best an aside with a name; it is the part */
export declare const Drawer: PartComponent<'drawer', 'aside'>;
/** optional: its title, best the name of the part (aria-labelledby) */
export declare const DrawerHeading: PartElementComponent<'drawer', 'h2'>;
/** a button, 1 or more. It is away where the drawer stands at the side */
export declare const DrawerClose: PartElementComponent<'drawer', 'button'>;
/** optional: a block of the list that folds. No group in a group */
export declare const DrawerGroup: PartElementComponent<'drawer', 'div'>;
/** optional: a button in the group, aria-expanded="true" when it begins unfolded */
export declare const DrawerHead: PartElementComponent<'drawer', 'button'>;
/** optional: what the group shows; the head may stand in a heading */
export declare const DrawerBody: PartElementComponent<'drawer', 'div'>;
/** optional: an a in a group, or beside the groups. aria-current on the one of the page that is shown */
export declare const DrawerLink: PartElementComponent<'drawer', 'a'>;
/** optional: any button with data-drawer="<id>", 1 or more. The one that was used gets the focus back; on an open drawer it closes */
export declare const DrawerOpener: PartElementComponent<'drawer', 'button'>;
/** optional: an empty element with data-scrim="<id>", anywhere in the page */
export declare const DrawerScrim: PartElementComponent<'drawer', 'div'>;
