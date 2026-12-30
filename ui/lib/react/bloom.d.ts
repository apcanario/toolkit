// Made by ui/react.mjs from instruments/bloom.json and instruments/bloom.html. Do not edit.
import type { feed } from '../instruments/bloom.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-swipe="page": it stands in a page that scrolls, so a swipe is of the page (gestures) */
export declare const Bloom: PartComponent<'bloom', 'div', { feed?: Parameters<typeof feed>[1] }>;
/** where a finger taps. It is the whole part and lies over what a look draws. A finger on it does not scroll the page; with data-swipe="page" it does */
export declare const BloomSurface: PartElementComponent<'bloom', 'div'>;
/** input type=range with an aria-label: the stage and the line that are picked. They count from 1, and 0 is none. The library writes min, max and value. data-text: the words, with {value} and {max} in them; data-none: the word for 0 */
export declare const BloomStage: PartElementComponent<'bloom', 'input'>;
/** input type=range with an aria-label: the stage and the line that are picked. They count from 1, and 0 is none. The library writes min, max and value. data-text: the words, with {value} and {max} in them; data-none: the word for 0 */
export declare const BloomLine: PartElementComponent<'bloom', 'input'>;
