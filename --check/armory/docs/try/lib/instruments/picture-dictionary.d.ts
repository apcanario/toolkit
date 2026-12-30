// Made by ui/types.mjs from instruments/picture-dictionary.json. Do not edit.
import type { OneOf, Id, Plural } from '../core.js';
export type PictureSign = { id?: Id, name: string, group?: Id, pictures: string | string[], looks?: string, meaning?: string, also?: string[] };
export type PictureWords = { search: string, left: Plural, found: Plural, none: string, hint: string, all: Plural, empty: string, strip: string, to: string, steps: Plural, step: string, place: string, close: string, before: string, after: string };
/** before the change; preventDefault() keeps all as it is. { phase: "find", text, left, ids }, { phase: "go", to }, { phase: "open", id, at, of, by } for the first sign and for each next one, by: hand, key; { phase: "close", id } comes after it */
export type PictureDictionaryDetail = OneOf<
  | { phase: 'find', text: string, left: number, ids: string[] }
  | { phase: 'go', to: string }
  | { phase: 'open', id: string, at: number, of: number, by: 'hand' | 'key' }
  | { phase: 'close', id: string }
>;
declare module '../core.js' {
  interface Parts { 'picture-dictionary': { element: HTMLElement, detail: PictureDictionaryDetail } }
}
export declare const WORDS: PictureWords;
/** fill(part, data): the signs; the same call again, also in another language, keeps the search, the place, the focus and the sign that is open */
export declare const fill: (part: Element, data: { signs: PictureSign[], groups?: { id: Id, name: string, lang?: string }[], lang?: string, text?: string, level?: number, words?: Partial<PictureWords> }) => void;
/** show(part, id): opens a sign, with no event. false: it is not there, or the part cannot be seen */
export declare const show: (part: Element, id: Id) => boolean;
/** choose(part, text): a search, with no event */
export declare const choose: (part: Element, text: string) => void;
export {};
