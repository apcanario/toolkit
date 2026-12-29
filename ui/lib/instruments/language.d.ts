// Made by ui/types.mjs from instruments/language.json. Do not edit.
import type { OneOf } from '../core.js';
export type LanguageWords = { [key: string]: string };
/** { phase: "change", lang, from, by } before it; preventDefault() keeps the language. An app that draws the page does it in this listener, or sets e.detail.until to a promise; when that gives an object it is the words, when it gives a function it is called at the moment of the change. { phase: "changed", lang, from, by } after it. { phase: "fail", lang, from, by }: the promise did not hold, and the page is as it was */
export type LanguageDetail = OneOf<
  | { phase: 'change' | 'changed' | 'fail', lang: string, from: string, by: 'hand' | 'key' | 'app' }
> & { until?: PromiseLike<LanguageWords | (() => void) | void | unknown> };
declare module '../core.js' {
  interface Parts { 'language': { element: HTMLElement, detail: LanguageDetail } }
}
/** fill(part, data): the languages and the words; the same call again keeps the one that is on, a change that waits, and words that came later */
export declare const fill: (part: Element, data: { languages: { id: string, name: string, group?: string, said?: string }[], at?: string, words?: { [lang: string]: LanguageWords } | null }) => void;
/** change(part, lang): as a tap does; a promise */
export declare const change: (part: Element, lang: string) => Promise<boolean>;
/** best(ids, asked, kept): the language for a person: what the app kept, else what navigator.languages says, else the first one */
export declare const best: (ids: string[], asked?: readonly string[], kept?: string | null) => string;
/** at(part): the one that is on */
export declare const at: (part: Element) => string | undefined;
export {};
