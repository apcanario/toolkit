// Made by ui/types.mjs from parts/questions.json. Do not edit.
import type { OneOf } from './core.js';
/** of the part disclosure on an answer: {open} */
export type QuestionsDetail = OneOf<
  | { open: boolean }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'questions': { element: HTMLElement, detail: QuestionsDetail } }
}
export {};
