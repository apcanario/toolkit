// Made by ui/react.mjs from parts/file-preview.json and parts/file-preview.html. Do not edit.
import type {  } from '../file-preview.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round all of it; it is the part */
export declare const FilePreview: PartComponent<'file-preview', 'div'>;
/** round the name and the size. It comes first in the markup, and one sees it under the picture */
export declare const FilePreviewText: PartElementComponent<'file-preview', 'div'>;
/** in it: the whole name of the file, with its end. A span; or an a or a button when a press opens the file: then all of the tile can be pressed */
export declare const FilePreviewName: PartElementComponent<'file-preview', 'a'>;
/** optional, in it: how large the file is. show() writes it */
export declare const FilePreviewSize: PartElementComponent<'file-preview', 'span'>;
/** the place of the picture */
export declare const FilePreviewView: PartElementComponent<'file-preview', 'div'>;
/** in it: a span with aria-hidden="true". The library writes the end of the name in it, "PDF". One sees it when there is no picture */
export declare const FilePreviewKind: PartElementComponent<'file-preview', 'span'>;
/** in it: an img with alt="", for the name says which file it is, or with words when they say more than the name. With a width and a height. With no src there is no picture */
export declare const FilePreviewPicture: PartElementComponent<'file-preview', 'img'>;
/** in it, with hidden: the words when there is no picture, "No picture" */
export declare const FilePreviewNone: PartElementComponent<'file-preview', 'span'>;
/** in it, with hidden: the words when it cannot be shown, "Cannot be shown" */
export declare const FilePreviewBroken: PartElementComponent<'file-preview', 'span'>;
