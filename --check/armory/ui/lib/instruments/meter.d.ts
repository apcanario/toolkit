// Made by ui/types.mjs from instruments/meter.json. Do not edit.
import type {} from '../core.js';
declare module '../core.js' {
  interface Parts { 'meter': { element: HTMLElement } }
}
/** level(part, value, words): what sounds now, 0 to 1, as often as the app likes. It is drawn in the next frame; of more numbers in one frame the highest counts. words: what a screen reader finds, as "-6 dB" */
export declare const level: (part: Element, value: number, words?: string) => void;
export {};
