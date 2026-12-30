// Made by ui/react.mjs from parts/top-bar.json and parts/top-bar.html. Do not edit.
import type {  } from '../top-bar.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native header, and a child of the body or of what holds the whole page: then it is the banner. It is the part */
export declare const TopBar: PartComponent<'top-bar', 'header'>;
/** a link to the id of the content (href="#content"), first in the bar. It is seen when it has the focus */
export declare const TopBarSkip: PartElementComponent<'top-bar', 'a'>;
/** a link home with the name of the app */
export declare const TopBarName: PartElementComponent<'top-bar', 'a'>;
/** optional: a native button with popovertarget="<id>" of a fold, and data-away in the markup. It is there when its fold is folded */
export declare const TopBarOpen: PartElementComponent<'top-bar', 'button'>;
/** optional: a span in the button of the pages. The library writes the words of the current page into it */
export declare const TopBarNow: PartElementComponent<'top-bar', 'span'>;
/** optional, 1 or 2: what may leave the row, with an id: a nav with a name for the pages, a form with role="search" for the search. A child of the bar. With no button of its own it stays in the row. data-menu="<id of a side-nav>": while that menu lies over the page the fold and its button are away, for the menu holds the same places (data-over), and there is one way to navigate */
export declare const TopBarFold: PartElementComponent<'top-bar', 'nav'>;
/** optional: a link in the fold of the pages. aria-current="page" on the one that is open: the app writes it */
export declare const TopBarLink: PartElementComponent<'top-bar', 'a'>;
/** optional: a native search input in the fold of the search, with a name (aria-label or a label) */
export declare const TopBarInput: PartElementComponent<'top-bar', 'input'>;
/** optional: what stands at the end of the row and never folds: tools and the account */
export declare const TopBarEnd: PartElementComponent<'top-bar', 'div'>;
/** optional: a native button or a link in it. With a picture only it has a name (aria-label), and a tooltip. popovertarget: it opens a menu, as that of the account. data-sign="menu", with data-away and the popovertarget of a side-nav: the button of three lines, a child of the bar before the name */
export declare const TopBarTool: PartElementComponent<'top-bar', 'button'>;
