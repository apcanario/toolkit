// Made by ui/react.mjs from parts/switch-field.json and parts/switch-field.html. Do not edit.
import type {  } from '../switch-field.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const SwitchField: PartComponent<'switch-field', 'div'>;
/** a label: it holds the words and the input, and all of it can be tapped */
export declare const SwitchFieldItem: PartElementComponent<'switch-field', 'label'>;
/** the name of the setting. It is the same when it is on and when it is off */
export declare const SwitchFieldWords: PartElementComponent<'switch-field', 'span'>;
/** a native input with type="checkbox", role="switch", a name, and checked when it is on at the start. value is what is sent; with none it is "on" */
export declare const SwitchFieldInput: PartElementComponent<'switch-field', 'input'>;
/** optional: words that are always there */
export declare const SwitchFieldHint: PartElementComponent<'switch-field', 'p'>;
/** optional, for one with required: the app's words, hidden while it is right */
export declare const SwitchFieldError: PartElementComponent<'switch-field', 'p'>;
