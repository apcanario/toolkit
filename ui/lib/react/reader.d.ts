// Made by ui/react.mjs from parts/reader.json and parts/reader.html. Do not edit.
import type {  } from '../reader.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round the text and its bar; it is the part */
export declare const Reader: PartComponent<'reader', 'article'>;
/** a part of the text, 2 or more, in the order of the text. In no other part: a pager in the text has steps of its own */
export declare const ReaderStep: PartElementComponent<'reader', 'section'>;
/** optional: the heading of a step, to which a move scrolls. With tabindex="-1" it gets the focus when the link that was used goes away with its step */
export declare const ReaderHead: PartElementComponent<'reader', 'h3'>;
/** optional: words of the step */
export declare const ReaderText: PartElementComponent<'reader', 'p'>;
/** an a with href="#<id in a step>" that goes to this step: in the contents, or at the end of a step */
export declare const ReaderLink: PartElementComponent<'reader', 'a'>;
/** optional: what stays at the head of the page */
export declare const ReaderBar: PartElementComponent<'reader', 'div'>;
/** optional: a details with the contents in it. It closes after a choice and on a tap beside it */
export declare const ReaderMenu: PartElementComponent<'reader', 'details'>;
/** optional: its summary, which says where one is */
export declare const ReaderSummary: PartElementComponent<'reader', 'summary'>;
/** optional: the words round the number, "Step" and "of 9" */
export declare const ReaderUnit: PartElementComponent<'reader', 'span'>;
/** optional: the words round the number, "Step" and "of 9" */
export declare const ReaderCount: PartElementComponent<'reader', 'span'>;
/** optional: holds the number of the step */
export declare const ReaderNumber: PartElementComponent<'reader', 'b'>;
/** optional: holds the words of the link of the step */
export declare const ReaderTitle: PartElementComponent<'reader', 'span'>;
/** optional: in a link of the contents, the words for the title */
export declare const ReaderWords: PartElementComponent<'reader', 'span'>;
/** optional: --at on progress is how far one is, 0 to 1 */
export declare const ReaderTrack: PartElementComponent<'reader', 'div'>;
/** optional: --at on progress is how far one is, 0 to 1 */
export declare const ReaderProgress: PartElementComponent<'reader', 'i'>;
/** optional: a part button with aria-pressed, that shows all steps */
export declare const ReaderWhole: PartElementComponent<'reader', 'button'>;
/** optional: what comes after the last step */
export declare const ReaderEnd: PartElementComponent<'reader', 'footer'>;
