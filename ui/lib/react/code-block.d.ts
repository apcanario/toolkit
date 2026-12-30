// Made by ui/react.mjs from parts/code-block.json and parts/code-block.html. Do not edit.
import type {  } from '../code-block.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round the box, as a figure; it is the part. data-language: what the code is. data-numbers: with a number for each line */
export declare const CodeBlock: PartComponent<'code-block', 'figure'>;
/** optional: the name of the file or of what is shown */
export declare const CodeBlockName: PartElementComponent<'code-block', 'figcaption'>;
/** a native pre with tabindex="0", a role and an aria-label: it scrolls, so it takes the focus */
export declare const CodeBlockBox: PartElementComponent<'code-block', 'pre'>;
/** optional: an empty span with aria-hidden="true", first in the box. It is for data-numbers */
export declare const CodeBlockNumbers: PartElementComponent<'code-block', 'span'>;
/** a native code in the box: the app writes the code into it as text. It is what a person copies */
export declare const CodeBlockText: PartElementComponent<'code-block', 'code'>;
