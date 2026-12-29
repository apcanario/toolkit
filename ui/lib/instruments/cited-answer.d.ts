// Made by ui/types.mjs from instruments/cited-answer.json. Do not edit.
import type { OneOf, Id } from '../core.js';
export type CitedSource = { n?: Id, id?: Id, name: string, gone?: boolean };
export type CitedWords = { mark: string, gone: string, here: string, failed: string };
/** before the source opens; preventDefault() keeps it closed. { id, mark, by }: the id of the source, the number, and hand or key */
export type CitedAnswerDetail = OneOf<
  | { id: string, mark: string, by: 'hand' | 'key' }
>;
declare module '../core.js' {
  interface Parts { 'cited-answer': { element: HTMLElement, detail: CitedAnswerDetail } }
}
export declare const WORDS: CitedWords;
/** fill(part, data): writes the text and the marks. Again with no text: other sources for the text that is there */
export declare const fill: (part: Element, data: { text?: string | Node | Node[], sources?: CitedSource[], show: (id: string, page: HTMLElement) => unknown, words?: Partial<CitedWords> }) => void;
/** open(part, id): opens a source, by the app; no event */
export declare const open: (part: Element, id: Id) => void;
export {};
