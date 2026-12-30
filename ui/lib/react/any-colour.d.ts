// Made by ui/react.mjs from parts/any-colour.json and parts/any-colour.html. Do not edit.
import type {  } from '../any-colour.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field, round the button, the box and the input; it is the part */
export declare const AnyColour: PartComponent<'any-colour', 'div'>;
/** a native button with type="button", popovertarget and a name. It shows the colour */
export declare const AnyColourOpener: PartElementComponent<'any-colour', 'button'>;
/** a native popover (the attribute popover) right after the button, with an aria-label */
export declare const AnyColourBox: PartElementComponent<'any-colour', 'div'>;
/** in the box: an element with role="slider", tabindex="0" and a name. To the side the colour gets stronger, up it gets lighter */
export declare const AnyColourArea: PartElementComponent<'any-colour', 'div'>;
/** in the box: a native range from 0 to 359 with a name, and no name for the form */
export declare const AnyColourHue: PartElementComponent<'any-colour', 'input'>;
/** optional, in the box: role="radiogroup" with a name, round the colours that the app offers */
export declare const AnyColourReady: PartElementComponent<'any-colour', 'div'>;
/** in ready: a native button with type="button", the code as its value and its name in words */
export declare const AnyColourOption: PartElementComponent<'any-colour', 'button'>;
/** after the box: a native input with type="text" and dir="ltr". Its value is the colour, and goes with the form */
export declare const AnyColourInput: PartElementComponent<'any-colour', 'input'>;
