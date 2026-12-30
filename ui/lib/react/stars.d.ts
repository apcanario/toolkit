// Made by ui/react.mjs from parts/stars.json and parts/stars.html. Do not edit.
import type {  } from '../stars.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** to give: a fieldset. To show: any element with data-kind="shown". It is the part */
export declare const Stars: PartComponent<'stars', 'fieldset'>;
/** to give: the legend, a question */
export declare const StarsLabel: PartElementComponent<'stars', 'legend'>;
/** to give: round the five */
export declare const StarsRow: PartElementComponent<'stars', 'div'>;
/** in row: a label, one for each star, from one to five */
export declare const StarsItem: PartElementComponent<'stars', 'label'>;
/** in item: a native input of the type radio, first in it. All five have one name, and the values 1 to 5 */
export declare const StarsBox: PartElementComponent<'stars', 'input'>;
/** in item: its name, "4 stars: good". In a small score: what one hears after the number. Heard and not seen */
export declare const StarsWords: PartElementComponent<'stars', 'span'>;
/** to give: under the row, round says and clear */
export declare const StarsLine: PartElementComponent<'stars', 'div'>;
/** to give: a native output. It shows the words of the one that is chosen */
export declare const StarsSays: PartElementComponent<'stars', 'output'>;
/** optional, to give: a native button with type="button" that takes the stars back */
export declare const StarsClear: PartElementComponent<'stars', 'button'>;
/** to show: the number in words, "4.3 of 5" */
export declare const StarsScore: PartElementComponent<'stars', 'span'>;
/** optional, to show: who gave them, "128 opinions", as a native link or as words */
export declare const StarsVotes: PartElementComponent<'stars', 'a'>;
