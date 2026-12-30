// Made by ui/react.mjs from parts/error-page.json and parts/error-page.html. Do not edit.
import type {  } from '../error-page.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a section, or a div in main; it is the part, with data-kind */
export declare const ErrorPage: PartComponent<'error-page', 'section'>;
/** optional: an empty span with aria-hidden="true". A look draws in it */
export declare const ErrorPageSign: PartElementComponent<'error-page', 'span'>;
/** a native heading, h1 when it stands in the place of the page: what happened, in the words of the person */
export declare const ErrorPageTitle: PartElementComponent<'error-page', 'h2'>;
/** a div round text and again: a screen reader hears when the words in it change */
export declare const ErrorPageSaid: PartElementComponent<'error-page', 'div'>;
/** why, or what is still safe */
export declare const ErrorPageText: PartElementComponent<'error-page', 'p'>;
/** optional, hidden, in said: other words, that stand in the place of text after a try that did not work */
export declare const ErrorPageAgain: PartElementComponent<'error-page', 'p'>;
/** a div with one or two ways on, the best one first */
export declare const ErrorPageWays: PartElementComponent<'error-page', 'div'>;
/** optional, in ways: one native button that tries again, with data-kind="main" */
export declare const ErrorPageAction: PartElementComponent<'error-page', 'button'>;
/** optional, in ways: a native a that leads on, with data-part="button", so that a look draws both ways as buttons */
export declare const ErrorPageOffer: PartElementComponent<'error-page', 'a'>;
/** optional: a line for the one who helps, with number in it */
export declare const ErrorPageTrace: PartElementComponent<'error-page', 'p'>;
/** optional, in trace: the number of the fault. One press marks all of it */
export declare const ErrorPageNumber: PartElementComponent<'error-page', 'span'>;
