// Made by ui/react.mjs from instruments/task-cards.json and instruments/task-cards.html. Do not edit.
import type { fill } from '../instruments/task-cards.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-address: the first word of the address of a card; the head of the card has it as its id, and its scroll-margin-top says how far from the top it stops. data-scroll: the part stands in a box with a height, and the cards scroll in it. data-heading="3": the name of a card is a heading of that level */
export declare const TaskCards: PartComponent<'task-cards', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** empty: the library writes the cards in it */
export declare const TaskCardsCards: PartElementComponent<'task-cards', 'ul'>;
/** optional: script type=application/json with what fill() takes */
export declare const TaskCardsData: PartElementComponent<'task-cards', 'script'>;
