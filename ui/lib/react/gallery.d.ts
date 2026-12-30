// Made by ui/react.mjs from parts/gallery.json and parts/gallery.html. Do not edit.
import type {  } from '../gallery.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const Gallery: PartComponent<'gallery', 'div'>;
/** an img with src and alt, and no srcset: the large place */
export declare const GalleryPicture: PartElementComponent<'gallery', 'img'>;
/** optional: a link round the picture or beside it, to the whole file */
export declare const GalleryFull: PartElementComponent<'gallery', 'a'>;
/** optional: a button with data-opens="<id>" of the sheet with all pictures */
export declare const GalleryMore: PartElementComponent<'gallery', 'button'>;
/** optional: of the sheet */
export declare const GalleryClose: PartElementComponent<'gallery', 'button'>;
/** optional: a ul in the sheet */
export declare const GalleryAll: PartElementComponent<'gallery', 'ul'>;
/** optional: a li of it, one for each picture, also for those that are hidden in the choice */
export declare const GalleryShot: PartElementComponent<'gallery', 'li'>;
/** optional: a link round the img of a shot, to the whole file */
export declare const GalleryWhole: PartElementComponent<'gallery', 'a'>;
