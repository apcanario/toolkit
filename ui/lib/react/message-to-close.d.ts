// Made by ui/react.mjs from parts/message-to-close.json and parts/message-to-close.html. Do not edit.
import type {  } from '../message-to-close.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a div; it is the part and the place. It is in the page from the start, also when there is nothing to say: what comes into it is heard. For a fault that stops the person the app writes role="alert" on it */
export declare const MessageToClose: PartComponent<'message-to-close', 'div'>;
/** in it, one: a div with data-kind. The app writes hidden on it, and takes it away when it is so */
export declare const MessageToCloseMessage: PartElementComponent<'message-to-close', 'div'>;
/** in a message: a div round the words and the button */
export declare const MessageToCloseBody: PartElementComponent<'message-to-close', 'div'>;
/** in body: a div round the texts */
export declare const MessageToCloseWords: PartElementComponent<'message-to-close', 'div'>;
/** what is so, in two to six words: it says the kind with no colour and no sign */
export declare const MessageToCloseTitle: PartElementComponent<'message-to-close', 'p'>;
/** optional: what it means for the person, or what to do now */
export declare const MessageToCloseText: PartElementComponent<'message-to-close', 'p'>;
/** optional, hidden: other words, that stand in the place of text after a try that did not work */
export declare const MessageToCloseAgain: PartElementComponent<'message-to-close', 'p'>;
/** optional, in body: one button that tries again, or a link */
export declare const MessageToCloseAction: PartElementComponent<'message-to-close', 'button'>;
/** a button with aria-label="Close". Its name is not `close`: in a dialog that name closes the dialog */
export declare const MessageToCloseShut: PartElementComponent<'message-to-close', 'button'>;
/** optional: what holds some of them, the worst one first */
export declare const MessageToCloseGroup: PartElementComponent<'message-to-close', 'div'>;
