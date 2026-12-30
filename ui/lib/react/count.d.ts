// Made by ui/react.mjs from parts/count.json and parts/count.html. Do not edit.
import type {  } from '../count.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a span in its thing; it is the part. The app writes the number in data-count. With no `number` in it, it is a point */
export declare const Count: PartComponent<'count', 'span'>;
/** optional: a span with aria-hidden="true": the short number that one sees, up to 99, then 99+. data-most on the part is another limit */
export declare const CountNumber: PartElementComponent<'count', 'span'>;
/** a span: what is heard, with the whole number. Its words are of the app, on the part: data-one, data-few and so on for the forms of the language, data-text for the rest, with {count} */
export declare const CountWords: PartElementComponent<'count', 'span'>;
/** what it is about: a button, a link, a tab, a heading. The count stands in it, after its words */
export declare const CountThing: PartElementComponent<'count', 'button'>;
/** optional: round a picture and its count: the count stands at the upper corner */
export declare const CountMark: PartElementComponent<'count', 'span'>;
/** optional: in the mark: the name of a thing that shows a picture alone. It is heard and not seen */
export declare const CountName: PartElementComponent<'count', 'span'>;
/** optional: what holds one thing in a group, as an li */
export declare const CountEntry: PartElementComponent<'count', 'li'>;
/** optional: what holds some things, as a ul, with a name (aria-label) */
export declare const CountGroup: PartElementComponent<'count', 'ul'>;
