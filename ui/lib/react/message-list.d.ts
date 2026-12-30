// Made by ui/react.mjs from parts/message-list.json and parts/message-list.html. Do not edit.
import type {  } from '../message-list.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const MessageList: PartComponent<'message-list', 'div'>;
/** in it: the box that scrolls, with role="log", aria-live="off" and a name (aria-label) */
export declare const MessageListLog: PartElementComponent<'message-list', 'div'>;
/** in the log: an ol with role="list" */
export declare const MessageListList: PartElementComponent<'message-list', 'ol'>;
/** optional: in the list, where a day begins: an li with a time */
export declare const MessageListDay: PartElementComponent<'message-list', 'li'>;
/** in the list: an li for each message, the oldest first. data-mine: it is from the person who reads. data-value: your id for it. data-is: how it stands */
export declare const MessageListMessage: PartElementComponent<'message-list', 'li'>;
/** in a message: who and when */
export declare const MessageListHead: PartElementComponent<'message-list', 'p'>;
/** in the head: the name of the writer, also for a message of the reader ("You") */
export declare const MessageListBy: PartElementComponent<'message-list', 'span'>;
/** in a message: the text. Write it with textContent */
export declare const MessageListWords: PartElementComponent<'message-list', 'p'>;
/** optional: in a message of the reader: the line with the three words and the button */
export declare const MessageListState: PartElementComponent<'message-list', 'p'>;
/** optional: in the state: the words for a message that went out */
export declare const MessageListSent: PartElementComponent<'message-list', 'span'>;
/** optional: in the state: the words for one that is on its way */
export declare const MessageListWaits: PartElementComponent<'message-list', 'span'>;
/** optional: in the state: the words for one that did not go out. A screen reader hears them */
export declare const MessageListFailed: PartElementComponent<'message-list', 'span'>;
/** optional: in the state: a button that sends it again */
export declare const MessageListAgain: PartElementComponent<'message-list', 'button'>;
/** a button after the log, hidden: new messages are under what the person reads */
export declare const MessageListMore: PartElementComponent<'message-list', 'button'>;
/** a p with role="status": what a screen reader hears. It is not seen */
export declare const MessageListSaid: PartElementComponent<'message-list', 'p'>;
