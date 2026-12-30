// Made by ui/react.mjs from parts/split-button.json and parts/split-button.html. Do not edit.
import type {  } from '../split-button.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const SplitButton: PartComponent<'split-button', 'div'>;
/** a native button, first: what most people want. It says what it does, and it is not in the menu again */
export declare const SplitButtonMain: PartElementComponent<'split-button', 'button'>;
/** a native button after it, with popovertarget="<id>" of the menu and a name of its own: "Other ways to send" */
export declare const SplitButtonMore: PartElementComponent<'split-button', 'button'>;
