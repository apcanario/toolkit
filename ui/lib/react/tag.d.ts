// Made by ui/react.mjs from parts/tag.json and parts/tag.html. Do not edit.
import type {  } from '../tag.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. It can stand alone, or in a set. data-value: what it is for the app; with none it is its words */
export declare const Tag: PartComponent<'tag', 'li'>;
/** its words */
export declare const TagWords: PartElementComponent<'tag', 'span'>;
/** optional: a native button in it that takes it away, with aria-label: "Remove". With none the tag only says something, and takes no focus */
export declare const TagRemove: PartElementComponent<'tag', 'button'>;
/** optional: what holds a set of them, as a ul, with a name (aria-label) */
export declare const TagTags: PartElementComponent<'tag', 'ul'>;
