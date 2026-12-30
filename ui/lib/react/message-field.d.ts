// Made by ui/react.mjs from parts/message-field.json and parts/message-field.html. Do not edit.
import type {  } from '../message-field.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a form; it is the part */
export declare const MessageField: PartComponent<'message-field', 'form'>;
/** in it: the label of the field */
export declare const MessageFieldLabel: PartElementComponent<'message-field', 'label'>;
/** in it: the field and the button */
export declare const MessageFieldBox: PartElementComponent<'message-field', 'div'>;
/** in the box: a textarea with a name and rows="1" */
export declare const MessageFieldField: PartElementComponent<'message-field', 'textarea'>;
/** in the box: the button that sends, a button of the form */
export declare const MessageFieldSend: PartElementComponent<'message-field', 'button'>;
/** optional: what the keys do */
export declare const MessageFieldHint: PartElementComponent<'message-field', 'p'>;
