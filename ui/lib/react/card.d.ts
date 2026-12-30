// Made by ui/react.mjs from parts/card.json and parts/card.html. Do not edit.
import type {  } from '../card.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. One that acts is an a or a button (then data-part="button" on it, or in it) */
export declare const Card: PartComponent<'card', 'article'>;
/** optional: a heading */
export declare const CardTitle: PartElementComponent<'card', 'h3'>;
/** optional */
export declare const CardText: PartElementComponent<'card', 'p'>;
/** optional: a small fact */
export declare const CardMeta: PartElementComponent<'card', 'p'>;
