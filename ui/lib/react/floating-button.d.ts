// Made by ui/react.mjs from parts/floating-button.json and parts/floating-button.html. Do not edit.
import type {  } from '../floating-button.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a div; it is the part, and it has the place. In the markup it stands before the content of the page, so the Tab key reaches it early. Outside of what has a transform, for that would take its place away */
export declare const FloatingButton: PartComponent<'floating-button', 'div'>;
/** a native button with data-part="button", data-kind="main" and data-sign="plus". With no menu it has no popovertarget, and its click is the app's */
export declare const FloatingButtonButton: PartElementComponent<'floating-button', 'button'>;
/** optional: a span with the name of the action. Without it the button has an aria-label */
export declare const FloatingButtonWords: PartElementComponent<'floating-button', 'span'>;
