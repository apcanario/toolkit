// Made by ui/react.mjs from parts/upload.json and parts/upload.html. Do not edit.
import type {  } from '../upload.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round all of it; it is the part */
export declare const Upload: PartComponent<'upload', 'div'>;
/** in the field: the place for the files, round the input and the words */
export declare const UploadArea: PartElementComponent<'upload', 'div'>;
/** in it, after the input: a second label of the input, with what one can do here: "Choose files, or drop them here". The name of the input is that of both */
export declare const UploadCall: PartElementComponent<'upload', 'label'>;
/** optional: an empty p. The library writes in it how many files did not fit, and why one was refused that found no row */
export declare const UploadFull: PartElementComponent<'upload', 'p'>;
/** a list with a name and with hidden. It stands after the field; or in the area, after `call`: then the one file fills the whole place */
export declare const UploadRows: PartElementComponent<'upload', 'ul'>;
/** one for each file that there can be, empty and with hidden. As many as there are, so many files fit */
export declare const UploadRow: PartElementComponent<'upload', 'li'>;
/** in each of the three: an empty span. The library writes the name of the file in it, for the ear alone */
export declare const UploadOf: PartElementComponent<'upload', 'span'>;
/** in failed: an empty span. The library writes in it why */
export declare const UploadWhy: PartElementComponent<'upload', 'span'>;
/** optional, in the row: the library writes how large the file is */
export declare const UploadSize: PartElementComponent<'upload', 'span'>;
/** optional, in a row that stands in the area: the part `file-preview`, empty, with its contract. The library puts the file in it */
export declare const UploadPreview: PartElementComponent<'upload', 'div'>;
/** optional, in the row: a native button with aria-label: "Try again". It is there after a file failed on its way */
export declare const UploadAgain: PartElementComponent<'upload', 'button'>;
/** optional, in the row: a native button with its word: "Save". It goes when the file is there; after a file failed `again` stands in its place */
export declare const UploadSave: PartElementComponent<'upload', 'button'>;
/** in the row: a native button with aria-label: "Remove". One reads it with the name of its file */
export declare const UploadRemove: PartElementComponent<'upload', 'button'>;
/** optional, after the rows: the part `button`, "Save all". It saves what is not there yet, also what failed */
export declare const UploadSaveAll: PartElementComponent<'upload', 'button'>;
