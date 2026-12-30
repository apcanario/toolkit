// Made by ui/react.mjs from instruments/thread.json and instruments/thread.html. Do not edit.
import type { fill } from '../instruments/thread.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-gaps: years with nothing between two others are shown, as high as they are long. data-still: less motion */
export declare const Thread: PartComponent<'thread', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** optional: the line over the years */
export declare const ThreadHead: PartElementComponent<'thread', 'div'>;
/** optional: the name */
export declare const ThreadTitle: PartElementComponent<'thread', 'p'>;
/** optional: the button that turns the order round; pressed is: the oldest first */
export declare const ThreadTurn: PartElementComponent<'thread', 'button'>;
/** empty: the library writes the years in it, and on each if it is in view (data-view: in, out); a look draws nothing for that */
export declare const ThreadYears: PartElementComponent<'thread', 'ol'>;
/** optional: script type=application/json with { items, groups, order, words }, for small data */
export declare const ThreadData: PartElementComponent<'thread', 'script'>;
