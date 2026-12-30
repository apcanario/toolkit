// Made by ui/react.mjs from parts/old-notes.json and parts/old-notes.html. Do not edit.
import type {  } from '../old-notes.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element that can hold a div; it is the part */
export declare const OldNotes: PartComponent<'old-notes', 'div'>;
/** a native button with data-part="button", its words, and a count in it */
export declare const OldNotesOpener: PartElementComponent<'old-notes', 'button'>;
/** a native popover right after the button: the attribute popover, with no value */
export declare const OldNotesBox: PartElementComponent<'old-notes', 'div'>;
/** a native heading in the box: it names the box and the list */
export declare const OldNotesHeading: PartElementComponent<'old-notes', 'h3'>;
/** words for a list with nothing in it */
export declare const OldNotesNone: PartElementComponent<'old-notes', 'p'>;
/** a native ol with role="list" and tabindex="0", the newest on top. It scrolls by key too */
export declare const OldNotesList: PartElementComponent<'old-notes', 'ol'>;
/** an li. data-new: nobody has seen it. data-value: what the app knows it by. data-kind: how a person should take it */
export declare const OldNotesNote: PartElementComponent<'old-notes', 'li'>;
/** what it said, whole: a sentence that is right a week later too */
export declare const OldNotesText: PartElementComponent<'old-notes', 'p'>;
/** round the word for a new one and the time */
export declare const OldNotesAbout: PartElementComponent<'old-notes', 'p'>;
/** a span with the word "New". The library shows it on a note with data-new */
export declare const OldNotesFresh: PartElementComponent<'old-notes', 'span'>;
/** a native time with datetime, and the day with the hour in words */
export declare const OldNotesWhen: PartElementComponent<'old-notes', 'time'>;
/** optional, in a note: a native link to the thing */
export declare const OldNotesGo: PartElementComponent<'old-notes', 'a'>;
/** optional: a native link, last in the box: where a person says what they want to hear of */
export declare const OldNotesSettings: PartElementComponent<'old-notes', 'a'>;
/** a template with one empty note, for add() and data-takes. More can stand in it, and is the app's */
export declare const OldNotesNew: PartElementComponent<'old-notes', 'template'>;
