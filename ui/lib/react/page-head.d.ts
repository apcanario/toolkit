// Made by ui/react.mjs from parts/page-head.json and parts/page-head.html. Do not edit.
import type {  } from '../page-head.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native header at the start of the main part of the page. It is the part. One for a page */
export declare const PageHead: PartComponent<'page-head', 'header'>;
/** what holds the name, the state and the line under them */
export declare const PageHeadWords: PartElementComponent<'page-head', 'div'>;
/** a native h1: the name of the page */
export declare const PageHeadTitle: PartElementComponent<'page-head', 'h1'>;
/** optional: a p with one line that says what one must know first */
export declare const PageHeadAbout: PartElementComponent<'page-head', 'p'>;
/** optional: what holds the buttons */
export declare const PageHeadActions: PartElementComponent<'page-head', 'div'>;
/** optional: the part button, first in the actions: what one does here most. It never folds */
export declare const PageHeadMain: PartElementComponent<'page-head', 'button'>;
/** optional: a div with an id, after the main action: the others. With no button (open) they stay in the line */
export declare const PageHeadFold: PartElementComponent<'page-head', 'div'>;
/** a native button, or an a, in it */
export declare const PageHeadAction: PartElementComponent<'page-head', 'button'>;
/** optional: a native button after the fold, with popovertarget="<id>" of it, a word of its own, and data-away in the markup */
export declare const PageHeadOpen: PartElementComponent<'page-head', 'button'>;
