// Made by ui/react.mjs from parts/qr-code.json and parts/qr-code.html. Do not edit.
import type {  } from '../qr-code.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a figure, named by aria-labelledby; it is the part */
export declare const QrCode: PartComponent<'qr-code', 'figure'>;
/** with hidden in the markup: the square with the code, or with the words in its place. The library shows it */
export declare const QrCodePlace: PartElementComponent<'qr-code', 'div'>;
/** in place: an svg with role="img" and an aria-label that says what the code is for */
export declare const QrCodeCode: PartElementComponent<'qr-code', 'svg'>;
/** in code: an empty path. The library writes the dark squares into it */
export declare const QrCodeDots: PartElementComponent<'qr-code', 'path'>;
/** in place, with role="status": round the four lines below, so a screen reader hears the one that comes */
export declare const QrCodeSaid: PartElementComponent<'qr-code', 'div'>;
/** in said, with hidden: words for a code that is on its way */
export declare const QrCodeWaits: PartElementComponent<'qr-code', 'p'>;
/** in said, with hidden: words for a code that holds no longer */
export declare const QrCodeOld: PartElementComponent<'qr-code', 'p'>;
/** in said, with hidden: words for a code that a phone has read */
export declare const QrCodeRead: PartElementComponent<'qr-code', 'p'>;
/** in said, with hidden: words for a text that is too long for a code */
export declare const QrCodeLong: PartElementComponent<'qr-code', 'p'>;
/** optional, in place: a button with hidden, for a new code. It shows while the code is old */
export declare const QrCodeAgain: PartElementComponent<'qr-code', 'button'>;
/** a figcaption, beside the code */
export declare const QrCodeWords: PartElementComponent<'qr-code', 'figcaption'>;
/** in words: what one gets, in a few words */
export declare const QrCodeName: PartElementComponent<'qr-code', 'strong'>;
/** optional, in words: what to do, or the same text for a person who has no camera */
export declare const QrCodeMore: PartElementComponent<'qr-code', 'span'>;
/** optional, in words: a native link. Its address is what the code says, so the two are never different */
export declare const QrCodeLink: PartElementComponent<'qr-code', 'a'>;
