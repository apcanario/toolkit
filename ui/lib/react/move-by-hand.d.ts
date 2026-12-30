// Made by ui/react.mjs from parts/move-by-hand.json and parts/move-by-hand.html. Do not edit.
import type {  } from '../move-by-hand.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round the list; it is the part. With an id when the app draws all of it again in its listener */
export declare const MoveByHand: PartComponent<'move-by-hand', 'div'>;
/** an ol with a name (aria-label) and role="list", for Safari hears no list where a look takes the numbers away. The rows are its children */
export declare const MoveByHandList: PartElementComponent<'move-by-hand', 'ol'>;
/** an li, one thing. What it is for the app in data-value */
export declare const MoveByHandRow: PartElementComponent<'move-by-hand', 'li'>;
/** optional: a native button in the row, with a name of its own ("Move Heat the oven"). A row with none stays, and the others go past it */
export declare const MoveByHandHandle: PartElementComponent<'move-by-hand', 'button'>;
/** in the row: the words that name it, also in what is said */
export declare const MoveByHandName: PartElementComponent<'move-by-hand', 'span'>;
/** optional: one short thing at the end of the row: a time, a sum. While the row is in the hand the two buttons stand there */
export declare const MoveByHandEnd: PartElementComponent<'move-by-hand', 'span'>;
/** a native button in the row, with a name ("Heat the oven: up"). It is there while the row is in the hand */
export declare const MoveByHandUp: PartElementComponent<'move-by-hand', 'button'>;
/** the same, the other way */
export declare const MoveByHandDown: PartElementComponent<'move-by-hand', 'button'>;
/** an empty p. The library writes each move in it, and a screen reader says it; nobody sees it. Its words are of the app: data-taken, data-text for each step, data-put, data-back, with {name}, {at}, {total}, and {from} in data-put */
export declare const MoveByHandTold: PartElementComponent<'move-by-hand', 'p'>;
