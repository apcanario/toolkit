// Made by ui/react.mjs from instruments/trail-reader.json and instruments/trail-reader.html. Do not edit.
import type { fill } from '../instruments/trail-reader.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** an aside with an aria-label, and hidden; it is the part */
export declare const TrailReader: PartComponent<'trail-reader', 'aside', { fill?: Parameters<typeof fill>[1] }>;
/** the box round the list and the reader; the library gives it its place, the app its height */
export declare const TrailReaderStage: PartElementComponent<'trail-reader', 'div'>;
/** what stays: the list or the map of the app */
export declare const TrailReaderBeside: PartElementComponent<'trail-reader', 'div'>;
/** its head */
export declare const TrailReaderTop: PartElementComponent<'trail-reader', 'header'>;
/** one page back */
export declare const TrailReaderBack: PartElementComponent<'trail-reader', 'button'>;
/** optional, empty: the kind of the page */
export declare const TrailReaderKind: PartElementComponent<'trail-reader', 'span'>;
/** closes the reader */
export declare const TrailReaderClose: PartElementComponent<'trail-reader', 'button'>;
/** role=status: the name of a page, when the focus stays on back */
export declare const TrailReaderTold: PartElementComponent<'trail-reader', 'p'>;
/** empty: the page of now; it scrolls */
export declare const TrailReaderBody: PartElementComponent<'trail-reader', 'div'>;
/** optional: a link in a page that the app drew, <a href="#leaven" data-el="link">, or data-to="leaven" */
export declare const TrailReaderLink: PartElementComponent<'trail-reader', 'a'>;
