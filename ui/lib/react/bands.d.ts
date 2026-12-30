// Made by ui/react.mjs from instruments/bands.json and instruments/bands.html. Do not edit.
import type {  } from '../instruments/bands.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-still: less motion. data-ring: how long a hit is seen, in seconds */
export declare const Bands: PartComponent<'bands', 'div'>;
/** button, one for each note, high to low: the last one is the lowest and stands at the foot. value: what the app hears (data-value on an element that is no button). aria-keyshortcuts: a key that hits it while the focus is in the part */
export declare const BandsField: PartElementComponent<'bands', 'button'>;
/** optional: the words of a field: they are its name */
export declare const BandsNote: PartElementComponent<'bands', 'span'>;
/** optional: the words of a field: they are its name */
export declare const BandsOctave: PartElementComponent<'bands', 'span'>;
