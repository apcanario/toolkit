// Made by ui/types.mjs from parts/continue.json. Do not edit.
import type {} from './core.js';
declare module './core.js' {
  interface Parts { 'continue': { element: HTMLElement } }
}
/** resume(part, {href, words}): there is a place to go back to; null: there is none */
export declare const resume: (part: Element, place: { href: string, words: string } | null) => void;
export {};
