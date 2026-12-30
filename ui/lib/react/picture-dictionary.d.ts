// Made by ui/react.mjs from instruments/picture-dictionary.json and instruments/picture-dictionary.html. Do not edit.
import type { fill, choose } from '../instruments/picture-dictionary.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with data-finder and an aria-label; it is the part */
export declare const PictureDictionary: PartComponent<'picture-dictionary', 'div', { fill?: Parameters<typeof fill>[1], choose?: Parameters<typeof choose>[1] }>;
/** what holds head and list */
export declare const PictureDictionaryBox: PartElementComponent<'picture-dictionary', 'div'>;
/** what stays when the list scrolls. In a page that scrolls it stays at --finder-top, for a bar of the site */
export declare const PictureDictionaryHead: PartElementComponent<'picture-dictionary', 'div'>;
/** the field with its sign and its button */
export declare const PictureDictionaryFind: PartElementComponent<'picture-dictionary', 'div'>;
/** an input: the search */
export declare const PictureDictionarySearch: PartElementComponent<'picture-dictionary', 'input'>;
/** the button in the field that makes it empty */
export declare const PictureDictionaryEmpty: PartElementComponent<'picture-dictionary', 'button'>;
/** role=status: how many there are, how many a search found, or that it found nothing */
export declare const PictureDictionaryLeft: PartElementComponent<'picture-dictionary', 'p'>;
/** empty: the name of each group, to go there */
export declare const PictureDictionaryStrip: PartElementComponent<'picture-dictionary', 'div'>;
/** empty: the groups with their pictures */
export declare const PictureDictionaryList: PartElementComponent<'picture-dictionary', 'div'>;
/** a dialog: the large view */
export declare const PictureDictionaryLarge: PartElementComponent<'picture-dictionary', 'dialog'>;
/** its head */
export declare const PictureDictionaryTop: PartElementComponent<'picture-dictionary', 'div'>;
/** closes it */
export declare const PictureDictionaryClose: PartElementComponent<'picture-dictionary', 'button'>;
/** empty: the picture, or the pictures side by side with their numbers */
export declare const PictureDictionaryStage: PartElementComponent<'picture-dictionary', 'div'>;
/** role=status, empty: the name, what it means, and where one is */
export declare const PictureDictionaryAbout: PartElementComponent<'picture-dictionary', 'div'>;
/** its foot */
export declare const PictureDictionaryFoot: PartElementComponent<'picture-dictionary', 'div'>;
/** the way back, at the left; it holds data-way */
export declare const PictureDictionaryBefore: PartElementComponent<'picture-dictionary', 'button'>;
/** the way on, at the right; it holds data-way */
export declare const PictureDictionaryAfter: PartElementComponent<'picture-dictionary', 'button'>;
/** optional: script type=application/json with what fill() takes */
export declare const PictureDictionaryData: PartElementComponent<'picture-dictionary', 'script'>;
