// Made by ui/types.mjs from instruments/film.json. Do not edit.
import type { OneOf } from '../core.js';
export type FilmWords = { play: string, label: string, stop: string, page: string, rest: string, own: string, waits: string, plays: string, playsOwn: string, offline: string, back: string, late: string, lateOwn: string };
export type FilmData = { src: string, name: string, host?: string, page?: string, still?: string, length?: string, ratio?: string, text?: string | string[], steps?: string[], file?: boolean, words?: Partial<FilmWords>, lang?: string };
/** { phase: "play", by } and { phase: "stop", by } before the change; preventDefault() keeps it as it is. by: hand, key, app. { phase: "stop", by: "other" } comes after it, because another film began: it cannot be refused. { phase: "fail", why } after it: offline, late */
export type FilmDetail = OneOf<
  | { phase: 'play', by: 'hand' | 'key' | 'app' }
  | { phase: 'stop', by: 'hand' | 'key' | 'app' | 'other' }
  | { phase: 'fail', why: 'offline' | 'late' }
>;
declare module '../core.js' {
  interface Parts { 'film': { element: HTMLElement, detail: FilmDetail } }
}
export declare const WORDS: FilmWords;
/** fill(part, data): the film; the same call again with the same src, in another language, does not stop it */
export declare const fill: (part: Element, data: FilmData) => void;
/** play(part), stop(part): as a tap does. A browser plays with sound only after a tap */
export declare const play: (part: Element) => boolean;
/** play(part), stop(part): as a tap does. A browser plays with sound only after a tap */
export declare const stop: (part: Element) => boolean;
/** state(part): the word of data-state */
export declare const state: (part: Element) => string | undefined;
export {};
