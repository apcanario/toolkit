// Made by ui/types.mjs from instruments/breath-ring.json. Do not edit.
import type { OneOf } from '../core.js';
export type BreathNow = { at?: number, key?: string, word?: string, text?: string, run?: unknown, level?: number };
/** { phase, word } at each new phase of a run, in the frame that shows it, before the word is written. Not for the first phase of a run. phase: the key that the app gave */
export type BreathRingDetail = OneOf<
  | { phase: string, word?: string }
>;
declare module '../core.js' {
  interface Parts { 'breath-ring': { element: HTMLElement, detail: BreathRingDetail } }
}
/** follow(part, read): the clock of the app, and a look at it now. read() gives { at, key, word, text, run } while the breath runs: at 0 to 1, key a name of the phase that differs from the last one, run a value that changes when a new run begins. At rest it gives { text }. level, 0 to 1, in either: the level in the ring; without it the level stays. The app calls follow() again at each change of its own state: a ring at rest reads then, a ring that runs goes on */
export declare const follow: (part: Element, read: () => BreathNow) => void;
/** phase(part, kind): the halo: the phase that begins now; null: rest */
export declare const phase: (part: Element, kind: 'in' | 'out' | 'hold' | null) => void;
export {};
