// Made by ui/react.mjs from instruments/strip.json and instruments/strip.html. Do not edit.
import type { feed } from '../instruments/strip.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part */
export declare const Strip: PartComponent<'strip', 'div', { feed?: Parameters<typeof feed>[1] }>;
/** a list, one item for each note, with a name of the app in it ("Voice 1") */
export declare const StripNotes: PartElementComponent<'strip', 'ul'>;
/** in an item: the library writes the name of the note that it has now */
export declare const StripNote: PartElementComponent<'strip', 'span'>;
/** optional: the li of a note, for a page that dresses the part. data-other on it: a note of another kind, as the bass; a look draws it in another form */
export declare const StripEntry: PartElementComponent<'strip', 'li'>;
