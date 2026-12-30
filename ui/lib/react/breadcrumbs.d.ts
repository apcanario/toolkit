// Made by ui/react.mjs from parts/breadcrumbs.json and parts/breadcrumbs.html. Do not edit.
import type {  } from '../breadcrumbs.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native nav with a name (aria-label="Breadcrumb"). It is the part */
export declare const Breadcrumbs: PartComponent<'breadcrumbs', 'nav'>;
/** an ol in it: the steps from the top of the app down to this page */
export declare const BreadcrumbsPath: PartElementComponent<'breadcrumbs', 'ol'>;
/** an li, 2 or more, each with one link, or with the open button and the fold */
export declare const BreadcrumbsStep: PartElementComponent<'breadcrumbs', 'li'>;
/** a link to a page over this one, 1 or more */
export declare const BreadcrumbsLink: PartElementComponent<'breadcrumbs', 'a'>;
/** optional: the page that is open, last, with aria-current="page": a span, or a link. It can be left out when the heading of the page says it right under the line */
export declare const BreadcrumbsHere: PartElementComponent<'breadcrumbs', 'span'>;
/** optional: a native button with popovertarget="<id>" of the fold, and data-away in the markup. It has a name with the number: "2 steps between". It is there when the middle is folded */
export declare const BreadcrumbsOpen: PartElementComponent<'breadcrumbs', 'button'>;
/** optional: an ol with an id beside the open button: the steps between the first one and the last two. With no button it stays in the line */
export declare const BreadcrumbsFold: PartElementComponent<'breadcrumbs', 'ol'>;
