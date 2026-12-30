// Made by ui/react.mjs from parts/questions.json and parts/questions.html. Do not edit.
import type {  } from '../questions.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** an ol; it is the part */
export declare const Questions: PartComponent<'questions', 'ol'>;
/** li: the words of the question, then its answer */
export declare const QuestionsQuestion: PartElementComponent<'questions', 'li'>;
/** a native details. With data-part="disclosure" on it the app hears each one that opens */
export declare const QuestionsAnswer: PartElementComponent<'questions', 'details'>;
/** says what opens: "Answer" or "Model answer" */
export declare const QuestionsSummary: PartElementComponent<'questions', 'summary'>;
/** the answer */
export declare const QuestionsBody: PartElementComponent<'questions', 'div'>;
