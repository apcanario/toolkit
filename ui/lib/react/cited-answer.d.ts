// Made by ui/react.mjs from instruments/cited-answer.json and instruments/cited-answer.html. Do not edit.
import type { fill } from '../instruments/cited-answer.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** an article with an aria-label; it is the part */
export declare const CitedAnswer: PartComponent<'cited-answer', 'article', { fill?: Parameters<typeof fill>[1] }>;
/** the text; the library writes it, or the app has it there */
export declare const CitedAnswerText: PartElementComponent<'cited-answer', 'div'>;
/** optional: a dialog, the part sheet, in which a source opens; with none the app opens it in a way of its own */
export declare const CitedAnswerSource: PartElementComponent<'cited-answer', 'dialog'>;
/** optional: its head */
export declare const CitedAnswerTop: PartElementComponent<'cited-answer', 'div'>;
/** optional: role=status in the sheet: that a late source is here, or did not load */
export declare const CitedAnswerTold: PartElementComponent<'cited-answer', 'p'>;
/** optional, empty: the source */
export declare const CitedAnswerPage: PartElementComponent<'cited-answer', 'div'>;
