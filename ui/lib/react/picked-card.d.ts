// Made by ui/react.mjs from instruments/picked-card.json and instruments/picked-card.html. Do not edit.
import type {  } from '../instruments/picked-card.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, and the place in which the card stands */
export declare const PickedCard: PartComponent<'picked-card', 'div'>;
/** the card itself, hidden at the start */
export declare const PickedCardCard: PartElementComponent<'picked-card', 'div'>;
/** what kind of thing it is */
export declare const PickedCardKind: PartElementComponent<'picked-card', 'p'>;
/** its name: a heading of the level that the page needs */
export declare const PickedCardName: PartElementComponent<'picked-card', 'h3'>;
/** one line about it */
export declare const PickedCardLine: PartElementComponent<'picked-card', 'p'>;
/** the place of the tags, with an aria-label */
export declare const PickedCardNear: PartElementComponent<'picked-card', 'div'>;
/** up to six buttons with a text in each: a near thing */
export declare const PickedCardTag: PartElementComponent<'picked-card', 'button'>;
/** the place of the actions */
export declare const PickedCardActions: PartElementComponent<'picked-card', 'div'>;
/** up to three buttons with a text in each */
export declare const PickedCardAction: PartElementComponent<'picked-card', 'button'>;
/** the button that closes the card, with an aria-label */
export declare const PickedCardBack: PartElementComponent<'picked-card', 'button'>;
/** optional: what is there while nothing is chosen */
export declare const PickedCardEmpty: PartElementComponent<'picked-card', 'p'>;
/** an element with role="status" */
export declare const PickedCardSaid: PartElementComponent<'picked-card', 'p'>;
