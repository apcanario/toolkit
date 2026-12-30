// Made by ui/react.mjs from parts/app-message.json and parts/app-message.html. Do not edit.
import type {  } from '../app-message.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a div; it is the part and the place, one for a page, the first thing in body. It is in the page from the start, also when there is nothing to say */
export declare const AppMessage: PartComponent<'app-message', 'div'>;
/** in it, one or more: a div with data-kind. All that can be said stands in the page, and the library shows one */
export declare const AppMessageMessage: PartElementComponent<'app-message', 'div'>;
/** in a message: a div round the words and the button */
export declare const AppMessageBody: PartElementComponent<'app-message', 'div'>;
/** in body: a div round the texts */
export declare const AppMessageWords: PartElementComponent<'app-message', 'div'>;
/** what is so, in two to six words: it says the kind with no colour and no sign */
export declare const AppMessageTitle: PartElementComponent<'app-message', 'p'>;
/** optional: what it means for the person, or what to do now */
export declare const AppMessageText: PartElementComponent<'app-message', 'p'>;
/** optional, hidden: other words, that stand in the place of text after a try that did not work */
export declare const AppMessageAgain: PartElementComponent<'app-message', 'p'>;
/** optional, in body: one button that tries again, or a link that says more */
export declare const AppMessageAction: PartElementComponent<'app-message', 'button'>;
/** optional: a button with aria-label="Close", for news alone. What is still so has none */
export declare const AppMessageShut: PartElementComponent<'app-message', 'button'>;
