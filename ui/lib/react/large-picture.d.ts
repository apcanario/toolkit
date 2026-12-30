// Made by ui/react.mjs from parts/large-picture.json and parts/large-picture.html. Do not edit.
import type {  } from '../large-picture.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const LargePicture: PartComponent<'large-picture', 'div'>;
/** optional: a ul with role="list" and a name, round the small ones. They can stand anywhere in the part */
export declare const LargePicturePictures: PartElementComponent<'large-picture', 'ul'>;
/** a native link to the large file, 1 or more, with one img in it and its alt. data-name: a name for the head, when the alt is too long for one */
export declare const LargePictureEnlarge: PartElementComponent<'large-picture', 'a'>;
/** a native dialog with data-part="sheet": it takes the whole window */
export declare const LargePictureView: PartElementComponent<'large-picture', 'dialog'>;
/** round heading, at and close */
export declare const LargePictureHead: PartElementComponent<'large-picture', 'div'>;
/** a p, which one of how many: data-text, "{n} of {all}" */
export declare const LargePictureAt: PartElementComponent<'large-picture', 'p'>;
/** a native button with a name */
export declare const LargePictureClose: PartElementComponent<'large-picture', 'button'>;
/** the place of the picture */
export declare const LargePictureStage: PartElementComponent<'large-picture', 'div'>;
/** an img with alt="" and no src */
export declare const LargePicturePicture: PartElementComponent<'large-picture', 'img'>;
/** a p with role="status" and two spans with hidden: start, it is on its way, and failed */
export declare const LargePictureSaid: PartElementComponent<'large-picture', 'p'>;
/** see said */
export declare const LargePictureStart: PartElementComponent<'large-picture', 'span'>;
/** see said */
export declare const LargePictureFailed: PartElementComponent<'large-picture', 'span'>;
/** optional: a box with aria-hidden="true" and hidden, for the whole picture. The library shows it when only a piece is seen */
export declare const LargePictureMap: PartElementComponent<'large-picture', 'div'>;
/** in map: the piece that one sees */
export declare const LargePictureSeen: PartElementComponent<'large-picture', 'span'>;
/** round three groups of buttons */
export declare const LargePictureFoot: PartElementComponent<'large-picture', 'div'>;
/** a native button with a name */
export declare const LargePictureBefore: PartElementComponent<'large-picture', 'button'>;
/** a native button with a name */
export declare const LargePictureAfter: PartElementComponent<'large-picture', 'button'>;
/** a native button with a name: smaller */
export declare const LargePictureLess: PartElementComponent<'large-picture', 'button'>;
/** how large it is: data-text, "{n} %". 100 is all of the picture in view */
export declare const LargePictureSize: PartElementComponent<'large-picture', 'span'>;
/** a native button with a name: larger */
export declare const LargePictureMore: PartElementComponent<'large-picture', 'button'>;
/** a native button with a name: a quarter to the right */
export declare const LargePictureTurn: PartElementComponent<'large-picture', 'button'>;
/** a p with role="status" that is heard and not seen: data-picture with {name}, {n} and {all}, data-size with {n}, data-turned with {n} */
export declare const LargePictureTold: PartElementComponent<'large-picture', 'p'>;
