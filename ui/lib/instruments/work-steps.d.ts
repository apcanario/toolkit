// Made by ui/types.mjs from instruments/work-steps.json. Do not edit.
import type { OneOf, Plural } from '../core.js';
export type WorkWords = { lang: string, steps: Plural, failed: Plural, begins: string, stopped: Plural, bad: string };
/** { phase: "stop", by }: before a tap on stop does it; preventDefault() lets the work go on. The fold sends the event of the disclosure, { open }: look at e.target */
export type WorkStepsDetail = OneOf<
  | { phase: 'stop', by: 'hand' | 'key' }
  | { open: boolean }
> & { until?: PromiseLike<unknown> };
declare module '../core.js' {
  interface Parts { 'work-steps': { element: HTMLElement, detail: WorkStepsDetail } }
}
export declare const WORDS: WorkWords;
/** step(part, words): the step of now; the first one begins the work, and one after done() begins new work: so none may come late */
export declare const step: (part: Element, words: string) => void;
/** failed(part, why): the step of now failed; the work goes on */
export declare const failed: (part: Element, why?: string) => void;
/** done(part): the answer is there; the steps fold away */
export declare const done: (part: Element) => void;
/** stopped(part): the app stopped the work for a person */
export declare const stopped: (part: Element) => void;
/** start(part): new work; needed only after a stop, for a late step does not begin it again */
export declare const start: (part: Element) => void;
/** fill(part, data): steps that were done before, and the words */
export declare const fill: (part: Element, data?: { steps?: (string | { text: string, failed?: true | string })[], stopped?: boolean, words?: Partial<WorkWords> }) => void;
export {};
