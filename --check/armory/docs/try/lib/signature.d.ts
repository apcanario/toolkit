// Made by ui/types.mjs from parts/signature.json. Do not edit.
import type { OneOf } from './core.js';
export type Signature = { is: 'empty' | 'drawn' | 'typed', words: string, path: string };
/** {is, words}, at the end of each stroke, at each letter, after clear and when the way changes. is: empty, drawn or typed. It stops nothing */
export type SignatureDetail = OneOf<
  | { is: 'empty' | 'drawn' | 'typed', words: string }
>;
declare module './core.js' {
  interface Parts { 'signature': { element: HTMLElement, detail: SignatureDetail } }
}
/** picture(el, {wide, ink, ground, type, air}): a promise of a Blob, or of null when it is empty: a PNG cut to its ink, black, with nothing behind it. wide: px for the whole paper, 1200 with none; ink and ground: colours; type: "image/jpeg" with a ground; air: what is free round it */
export declare const picture: (el: Element, how?: { wide?: number, ink?: string, ground?: string, type?: string, air?: number }) => Promise<Blob | null>;
/** signatureOf(el): {is, words, path}: for an app that lets a person come back to a page that is not sent. The app keeps it, or does not */
export declare const signatureOf: (el: Element) => Signature;
/** put(el, that): puts one there with no event. With nothing it is empty */
export declare const put: (el: Element, that?: Partial<Signature> | null) => void;
export {};
