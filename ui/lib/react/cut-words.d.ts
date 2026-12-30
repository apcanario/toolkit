// Made by ui/react.mjs from parts/cut-words.json and parts/cut-words.html. Do not edit.
import type {  } from '../cut-words.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any block; it is the part */
export declare const CutWords: PartComponent<'cut-words', 'div'>;
/** the text, in a p or a div. All of it is in the page */
export declare const CutWordsWords: PartElementComponent<'cut-words', 'p'>;
/** optional, in words: the piece that is cut, when the end must be seen: the name of a file, a long number. For one line. On a page from right to left give words dir="auto", and a name in Latin letters is read as it is written */
export declare const CutWordsStart: PartElementComponent<'cut-words', 'span'>;
/** optional, with start: the piece that always stands whole, 20 letters or less */
export declare const CutWordsEnd: PartElementComponent<'cut-words', 'span'>;
/** a native button, after the words. It is there only when something is cut. In a list it says what it belongs to: aria-describedby with the id of the title */
export declare const CutWordsAll: PartElementComponent<'cut-words', 'button'>;
/** in the button: a span with its words when the text is cut */
export declare const CutWordsMore: PartElementComponent<'cut-words', 'span'>;
/** in the button: a span with its words when all of it is there; hidden in the markup */
export declare const CutWordsLess: PartElementComponent<'cut-words', 'span'>;
