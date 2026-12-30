// Made by ui/react.mjs from parts/small-question.json and parts/small-question.html. Do not edit.
import type {  } from '../small-question.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native popover with an id: the attribute popover, with no value. It is the part. One for all things of a kind: it hangs on the button that was pressed. For a button in a dialog it stands in that dialog */
export declare const SmallQuestion: PartComponent<'small-question', 'div'>;
/** a native button with popovertarget="<id>", one for each thing. value: which thing; data-name: its name in the words of the question. It stands outside the box */
export declare const SmallQuestionOpener: PartElementComponent<'small-question', 'button'>;
/** the question. With data-text="Delete {name}?" the library writes the name of the thing into it */
export declare const SmallQuestionAsk: PartElementComponent<'small-question', 'p'>;
/** optional: what is lost, in one sentence. It can have data-text too */
export declare const SmallQuestionText: PartElementComponent<'small-question', 'p'>;
/** optional, and needed when the write takes time: a line with role status that holds start and failed */
export declare const SmallQuestionSaid: PartElementComponent<'small-question', 'p'>;
/** in said, with hidden: it is being done */
export declare const SmallQuestionStart: PartElementComponent<'small-question', 'span'>;
/** in said, with hidden: it was not done, and what now */
export declare const SmallQuestionFailed: PartElementComponent<'small-question', 'span'>;
/** what holds the two buttons */
export declare const SmallQuestionFoot: PartElementComponent<'small-question', 'div'>;
/** a native button: nothing changes. It stands first */
export declare const SmallQuestionKeep: PartElementComponent<'small-question', 'button'>;
/** a native button: it does it */
export declare const SmallQuestionAct: PartElementComponent<'small-question', 'button'>;
