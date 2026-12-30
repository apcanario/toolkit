// Made by ui/react.mjs from parts/person.json and parts/person.html. Do not edit.
import type {  } from '../person.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a span; it is the part. With an id when the app draws all of it again */
export declare const Person: PartComponent<'person', 'span'>;
/** a span with aria-hidden="true": the place of the picture and of the letters */
export declare const PersonFace: PartElementComponent<'person', 'span'>;
/** in the face: a span. The library writes it from the name: the first letter of the first word and of the last one. A server can write it too. One that stands for nobody has none */
export declare const PersonLetters: PartElementComponent<'person', 'span'>;
/** optional, in the face: an img with alt="", for the name is beside it, and with a width and a height. With none, with one that did not come, and until it is there, one sees the letters */
export declare const PersonPicture: PartElementComponent<'person', 'img'>;
/** a span round the name and what is under it */
export declare const PersonText: PartElementComponent<'person', 'span'>;
/** the name as text, always, also when only the face is seen */
export declare const PersonName: PartElementComponent<'person', 'span'>;
/** optional: one short line under the name: what the person does, or since when */
export declare const PersonMore: PartElementComponent<'person', 'span'>;
/** optional: a ul round some of them, with a name (aria-label) and role="list" */
export declare const PersonGroup: PartElementComponent<'person', 'ul'>;
/** optional: the li of one in a group */
export declare const PersonEntry: PartElementComponent<'person', 'li'>;
/** optional: at the end of a group a button, "+3", that opens the list of all of them (part popover) */
export declare const PersonRest: PartElementComponent<'person', 'button'>;
