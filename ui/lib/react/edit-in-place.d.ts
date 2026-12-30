// Made by ui/react.mjs from parts/edit-in-place.json and parts/edit-in-place.html. Do not edit.
import type {  } from '../edit-in-place.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round all of it; it is the part */
export declare const EditInPlace: PartComponent<'edit-in-place', 'div'>;
/** in the field: a native button with type="button". It holds the value while nobody edits it. The library gives it its name: the label, the value and the sign */
export declare const EditInPlaceShow: PartElementComponent<'edit-in-place', 'button'>;
/** in it: the value as one reads it, the same as in the input */
export declare const EditInPlaceWords: PartElementComponent<'edit-in-place', 'span'>;
/** optional, in it: what stands there while there is no value, "No company yet" */
export declare const EditInPlaceNone: PartElementComponent<'edit-in-place', 'span'>;
/** optional, in it: a picture with role="img" and aria-label="Change" */
export declare const EditInPlaceSign: PartElementComponent<'edit-in-place', 'span'>;
/** in the field: round the input and its two buttons, with hidden */
export declare const EditInPlaceEdit: PartElementComponent<'edit-in-place', 'div'>;
/** optional: a native button with type="button" and a name */
export declare const EditInPlaceSave: PartElementComponent<'edit-in-place', 'button'>;
/** optional: the same, for the way back */
export declare const EditInPlaceCancel: PartElementComponent<'edit-in-place', 'button'>;
/** optional: what holds the three lines below: a screen reader hears when one of them comes. Only for an app that gives `until` */
export declare const EditInPlaceSaid: PartElementComponent<'edit-in-place', 'p'>;
/** in it: "Saving", with hidden */
export declare const EditInPlaceStart: PartElementComponent<'edit-in-place', 'span'>;
/** in it: "Saved", with hidden */
export declare const EditInPlaceDone: PartElementComponent<'edit-in-place', 'span'>;
/** in it: "Not saved. Your words are still here", with hidden */
export declare const EditInPlaceFailed: PartElementComponent<'edit-in-place', 'span'>;
