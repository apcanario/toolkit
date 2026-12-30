// Made by ui/react.mjs from parts/text-editor.json and parts/text-editor.html. Do not edit.
import type {  } from '../text-editor.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field; it is the part */
export declare const TextEditor: PartComponent<'text-editor', 'div'>;
/** a native textarea with an id and a name: the value, as HTML. Nobody sees it, and it takes the focus only to give it to the area. required, disabled and readonly as on each textarea. A text that was saved stands in it */
export declare const TextEditorInput: PartElementComponent<'text-editor', 'textarea'>;
/** a tool of the bar, with one of the values bold, italic, heading, bullets, numbers, link, undo, redo; those of the first six have aria-pressed. Each one is optional. A tool with another value is the app's */
export declare const TextEditorTool: PartElementComponent<'text-editor', 'button'>;
/** optional: the button of the menu for what has no room, as in `toolbar` */
export declare const TextEditorMore: PartElementComponent<'text-editor', 'button'>;
/** an empty element: what one sees and writes in. aria-placeholder, optional: words for an empty one */
export declare const TextEditorArea: PartElementComponent<'text-editor', 'div'>;
/** optional: words for a paste that had a picture, with hidden in the markup */
export declare const TextEditorLost: PartElementComponent<'text-editor', 'p'>;
/** optional, needed with the tool link: a native popover with a name (aria-label), for the address */
export declare const TextEditorBox: PartElementComponent<'text-editor', 'div'>;
/** optional, needed with a box, and in it: a native input with an id and with no name, so it does not go out with the form */
export declare const TextEditorAddress: PartElementComponent<'text-editor', 'input'>;
/** optional, needed with a box, and in it: words for an address that is none, with hidden in the markup */
export declare const TextEditorRefused: PartElementComponent<'text-editor', 'p'>;
/** optional, needed with a box, and in it: the button that sets the link */
export declare const TextEditorPut: PartElementComponent<'text-editor', 'button'>;
/** optional, needed with a box, and in it: the button that takes a link away and leaves its words, with hidden in the markup */
export declare const TextEditorRemove: PartElementComponent<'text-editor', 'button'>;
