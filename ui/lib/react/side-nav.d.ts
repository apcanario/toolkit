// Made by ui/react.mjs from parts/side-nav.json and parts/side-nav.html. Do not edit.
import type {  } from '../side-nav.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native nav with an id and a name of its own (aria-label). It is the part */
export declare const SideNav: PartComponent<'side-nav', 'nav'>;
/** optional: a native button with popovertarget="<id>" and data-away in the markup, anywhere in the page, as in a top-bar before the name (there it is a tool with data-sign="menu"). It is there when the window is narrow. 1 or more */
export declare const SideNavOpener: PartElementComponent<'side-nav', 'button'>;
/** optional: a native button that folds the menu to its pictures and back, with aria-expanded="true" for in full. Its words stay the same */
export declare const SideNavRail: PartElementComponent<'side-nav', 'button'>;
/** optional: a native button. It is there when the menu lies over the page */
export declare const SideNavClose: PartElementComponent<'side-nav', 'button'>;
/** optional: a block that folds, for places of one kind; data-over on it, or on an entry: it is there over the page alone, for beside the page a top-bar has these places in a fold with data-menu. Best an li: its head and its body. No group in a group */
export declare const SideNavGroup: PartElementComponent<'side-nav', 'li'>;
/** a native button in the group, aria-expanded="true" when the group begins open. It may stand in a heading */
export declare const SideNavHead: PartElementComponent<'side-nav', 'button'>;
/** what the group shows: a div with an id and a list of links. A sibling of the head, or of its heading */
export declare const SideNavBody: PartElementComponent<'side-nav', 'div'>;
/** optional: a p in the body, first, with the name of the group. It is seen in the box of the rail alone */
export declare const SideNavTitle: PartElementComponent<'side-nav', 'p'>;
/** best a ul: one for the menu, and one in each body */
export declare const SideNavList: PartElementComponent<'side-nav', 'ul'>;
/** an li with one link */
export declare const SideNavEntry: PartElementComponent<'side-nav', 'li'>;
/** a link. aria-current="page" on the one that is open: the app writes it */
export declare const SideNavLink: PartElementComponent<'side-nav', 'a'>;
/** optional: a picture in a link, a head or a button, with aria-hidden="true". A row that has none is empty in the rail */
export declare const SideNavSign: PartElementComponent<'side-nav', 'span'>;
/** a span with the words of that link, head or button. Not needed in a body */
export declare const SideNavWords: PartElementComponent<'side-nav', 'span'>;
