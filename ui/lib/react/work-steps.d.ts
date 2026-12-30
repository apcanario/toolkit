// Made by ui/react.mjs from instruments/work-steps.json and instruments/work-steps.html. Do not edit.
import type { fill } from '../instruments/work-steps.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part */
export declare const WorkSteps: PartComponent<'work-steps', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** a details, the part disclosure, hidden at the start */
export declare const WorkStepsFold: PartElementComponent<'work-steps', 'details'>;
/** its summary; the library writes the count in it */
export declare const WorkStepsHead: PartElementComponent<'work-steps', 'summary'>;
/** empty: the library writes the steps in it */
export declare const WorkStepsSteps: PartElementComponent<'work-steps', 'ol'>;
/** the step of now, for the eye; hidden at the start */
export declare const WorkStepsNow: PartElementComponent<'work-steps', 'p'>;
/** optional: the button that stops the work, hidden at the start */
export declare const WorkStepsStop: PartElementComponent<'work-steps', 'button'>;
/** role=status: what a screen reader hears of the steps */
export declare const WorkStepsTold: PartElementComponent<'work-steps', 'p'>;
/** optional: the answer of the app, under the line */
export declare const WorkStepsAnswer: PartElementComponent<'work-steps', 'div'>;
/** optional: script type=application/json with what fill() takes */
export declare const WorkStepsData: PartElementComponent<'work-steps', 'script'>;
