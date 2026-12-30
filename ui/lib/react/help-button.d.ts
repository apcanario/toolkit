// Made by ui/react.mjs from parts/help-button.json and parts/help-button.html. Do not edit.
import type {  } from '../help-button.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element that can hold a div; it is the part. It stands beside the name that it explains, or in a field after the input, and never in the label */
export declare const HelpButton: PartComponent<'help-button', 'div'>;
/** a native button. Its aria-label says what the help is about: "Help: VAT number" */
export declare const HelpButtonOpener: PartElementComponent<'help-button', 'button'>;
/** a native popover right after the button: the attribute popover, with no value */
export declare const HelpButtonBox: PartElementComponent<'help-button', 'div'>;
/** the words: two or three sentences */
export declare const HelpButtonText: PartElementComponent<'help-button', 'p'>;
/** optional: a native link or a button, for a person who wants to know more. Other things can stand in the box too, and are the app's */
export declare const HelpButtonLink: PartElementComponent<'help-button', 'a'>;
