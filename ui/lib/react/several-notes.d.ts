// Made by ui/react.mjs from parts/several-notes.json and parts/several-notes.html. Do not edit.
import type {  } from '../several-notes.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a section with an id and a name (aria-label), always in the page, one per page; it is the part. Put it soon after what opens it */
export declare const SeveralNotes: PartComponent<'several-notes', 'section'>;
/** an empty p, the first in it, outside the box: the library writes the words of a new note in it, for the ear alone */
export declare const SeveralNotesTold: PartElementComponent<'several-notes', 'p'>;
/** popover="manual", one; it holds the list and the button for the rest */
export declare const SeveralNotesBox: PartElementComponent<'several-notes', 'div'>;
/** an ol with role="list", in it the notes */
export declare const SeveralNotesList: PartElementComponent<'several-notes', 'ol'>;
/** an li with hidden, empty. One or more: the library keeps the last empty one and copies it for the next note, so none has an id in it that the app needs. A closed one goes out of the page and is not used again */
export declare const SeveralNotesNote: PartElementComponent<'several-notes', 'li'>;
/** in the note: a span. The library writes the words in it */
export declare const SeveralNotesText: PartElementComponent<'several-notes', 'span'>;
/** in the note: a native button, the way back: "Undo". The library hides it in a note that has none */
export declare const SeveralNotesAction: PartElementComponent<'several-notes', 'button'>;
/** in the note: a native button with aria-label */
export declare const SeveralNotesClose: PartElementComponent<'several-notes', 'button'>;
/** in the box, after the list: a native button with hidden. It opens the notes that are folded, and folds them again */
export declare const SeveralNotesRest: PartElementComponent<'several-notes', 'button'>;
/** in rest: a span with data-text="{count} more", and data-one or data-few where the language has other words for it */
export declare const SeveralNotesMore: PartElementComponent<'several-notes', 'span'>;
/** in rest: a span with its words when all are open; hidden in the markup */
export declare const SeveralNotesLess: PartElementComponent<'several-notes', 'span'>;
