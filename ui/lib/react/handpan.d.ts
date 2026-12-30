// Made by ui/react.mjs from instruments/handpan.json and instruments/handpan.html. Do not edit.
import type {  } from '../instruments/handpan.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part */
export declare const Handpan: PartComponent<'handpan', 'div'>;
/** button, one for each note, low to high. value: what the app hears. data-centre: the one in the middle. data-turn: its own way round from the foot, in turns, when the app does not want the order of the instrument. aria-keyshortcuts: a key that hits it while the focus is in the part */
export declare const HandpanField: PartElementComponent<'handpan', 'button'>;
/** optional: the name of the scale */
export declare const HandpanTuning: PartElementComponent<'handpan', 'p'>;
/** the words of a field: they are its name */
export declare const HandpanNote: PartElementComponent<'handpan', 'span'>;
/** the words of a field: they are its name */
export declare const HandpanOctave: PartElementComponent<'handpan', 'span'>;
