// Made by ui/react.mjs from parts/comments.json and parts/comments.html. Do not edit.
import type {  } from '../comments.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with a name (aria-label or aria-labelledby); it is the part. data-gone: what stands in the place of words that went while answers to them are there. Not in another form: it has forms of its own */
export declare const Comments: PartComponent<'comments', 'section'>;
/** optional: h2, the name of the list */
export declare const CommentsTitle: PartElementComponent<'comments', 'h2'>;
/** optional: a p with hidden. The library shows it while there is no comment */
export declare const CommentsNone: PartElementComponent<'comments', 'p'>;
/** an ol with role="list": the comments, the oldest first */
export declare const CommentsList: PartElementComponent<'comments', 'ol'>;
/** an li: one comment, and after it the answers */
export declare const CommentsEntry: PartElementComponent<'comments', 'li'>;
/** an article with data-value, its id in the app: who, when, the words and the buttons */
export declare const CommentsComment: PartElementComponent<'comments', 'article'>;
/** round by and when */
export declare const CommentsHead: PartElementComponent<'comments', 'div'>;
/** h3: who says it. The part person stands in it, with the role as its second line. In an answer aria-level is one more */
export declare const CommentsBy: PartElementComponent<'comments', 'h3'>;
/** the day and the time, in a time element */
export declare const CommentsWhen: PartElementComponent<'comments', 'span'>;
/** optional, in when: a word with hidden. The library shows it after a change */
export declare const CommentsEdited: PartElementComponent<'comments', 'span'>;
/** optional: a p that says who else can read this one */
export declare const CommentsOnly: PartElementComponent<'comments', 'p'>;
/** a p with what was said, as text. Its line breaks stay */
export declare const CommentsWords: PartElementComponent<'comments', 'p'>;
/** round the buttons */
export declare const CommentsActs: PartElementComponent<'comments', 'div'>;
/** optional: a native button. Without it nobody can answer here */
export declare const CommentsAnswer: PartElementComponent<'comments', 'button'>;
/** optional: a native button, for the person's own words */
export declare const CommentsChange: PartElementComponent<'comments', 'button'>;
/** optional: a native button, for the person's own words */
export declare const CommentsRemove: PartElementComponent<'comments', 'button'>;
/** an ol with role="list" in each entry of list, with hidden while it is empty. One level: an answer to an answer goes to the end of the same thread */
export declare const CommentsAnswers: PartElementComponent<'comments', 'ol'>;
/** a native form: label, field, send and said. One stands in the part, for a new comment */
export declare const CommentsWrite: PartElementComponent<'comments', 'form'>;
/** the label of the field. In form: data-answer, with {name} for who is answered, and data-change */
export declare const CommentsLabel: PartElementComponent<'comments', 'label'>;
/** a native textarea. maxlength on it works as always */
export declare const CommentsField: PartElementComponent<'comments', 'textarea'>;
/** round the buttons of a form */
export declare const CommentsFoot: PartElementComponent<'comments', 'div'>;
/** a native submit button. In form: data-answer and data-change, its words for each of the two */
export declare const CommentsSend: PartElementComponent<'comments', 'button'>;
/** optional: in form, a native button that closes the field and throws its words away */
export declare const CommentsCancel: PartElementComponent<'comments', 'button'>;
/** a p with role="status" and two spans with hidden: start, it is on its way, and failed. In each write, and in each comment that has remove */
export declare const CommentsSaid: PartElementComponent<'comments', 'p'>;
/** see said */
export declare const CommentsStart: PartElementComponent<'comments', 'span'>;
/** see said */
export declare const CommentsFailed: PartElementComponent<'comments', 'span'>;
/** a template with one entry, as a comment of the person who writes: name, picture, the word for now, all three buttons, no words */
export declare const CommentsNew: PartElementComponent<'comments', 'template'>;
/** a template with one write, for an answer and for a change */
export declare const CommentsForm: PartElementComponent<'comments', 'template'>;
