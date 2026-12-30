// Made by ui/react.mjs from parts/toast.json and parts/toast.html. Do not edit.
import type {  } from '../toast.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an id, always in the page, one per page; it is the part and the live region. data-time in ms (6000); 0: it stays */
export declare const Toast: PartComponent<'toast', 'div'>;
/** popover="manual", one; it holds the rest */
export declare const ToastNote: PartElementComponent<'toast', 'div'>;
/** the words: the app's text node is there from the start */
export declare const ToastText: PartElementComponent<'toast', 'span'>;
/** optional: a button */
export declare const ToastAction: PartElementComponent<'toast', 'button'>;
/** a button; needed with data-time="0" */
export declare const ToastClose: PartElementComponent<'toast', 'button'>;
