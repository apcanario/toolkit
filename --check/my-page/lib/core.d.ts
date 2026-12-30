// Made by ui/types.mjs from the contracts, and from its own text for core.js. Do not edit.
/** The parts that are in your project: the types of each one add its line here. */
export interface Parts {}
export type PartName = keyof Parts;
/** What a part tells you: `PartDetail<'tabs'>`. */
export type PartDetail<N extends PartName> = N extends unknown ? Parts[N] extends { detail: infer D } ? D : never : never;
/** The event of a part. A listener that hears more than one part says which: `(e as PartChange<'tabs'>).detail`. A part that sends none itself has that of any part in it. */
export type PartChange<N extends PartName = PartName> = CustomEvent<OneOf<[PartDetail<N>] extends [never] ? PartDetail<PartName> : PartDetail<N>>>;
/** The element of a part, as `document.querySelector('[data-part="tabs"]')` gives it. */
export type PartElement<N extends PartName> = PartListens<N> & Omit<Parts[N] extends { element: infer E } ? E : HTMLElement, keyof PartListens<N>>;
/** The events that a part knows: its own and those of the browser. Your own event: add it to HTMLElementEventMap. */
export type PartEvents<N extends PartName> = Omit<HTMLElementEventMap, 'partchange'> & { partchange: PartChange<N> };
export interface PartListens<N extends PartName> {
  addEventListener<K extends keyof PartEvents<N>>(type: K, listener: (this: HTMLElement, e: PartEvents<N>[K]) => unknown, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof PartEvents<N>>(type: K, listener: (this: HTMLElement, e: PartEvents<N>[K]) => unknown, options?: boolean | EventListenerOptions): void;
}
/** No part of this name is in your project: the name is wrong, or its file is not taken. */
export interface NoSuchPart<N extends string> { 'no part of this name': N }

/** The id of a thing of your data. */
export type Id = string | number;
/** Where a box hangs: at an element, or at a point. */
export type Place = Element | { getBoundingClientRect(): DOMRect };
/** The number of a colour of the look, and of a sign. */
export type Role = 1 | 2 | 3 | 4 | 5 | 6;
/** Words with a form for each plural of the language. */
export type Plural = { other: string } & { [form in 'zero' | 'one' | 'two' | 'few' | 'many' | 'none']?: string };

type KeysOf<T> = T extends unknown ? keyof T : never;
type Filled<T, K extends PropertyKey> = T extends unknown ? T & { [P in Exclude<K, keyof T>]?: undefined } : never;
/** One of some shapes. What a shape does not have is undefined in it, so each name can be asked for, and a wrong name is a fault. */
export type OneOf<T> = Filled<T, KeysOf<T>>;

/** Puts the listeners on the document or on a shadow root, one time, after all parts are imported. Gives back what takes them away. A second call for the same root throws. */
export declare function mount(root?: Document | ShadowRoot): () => void;
/** Brings an element, and every part in it, in line with its markup: after your code wrote a value itself. */
export declare function sync(el: Element | Document | ShadowRoot): void;

// ---- a selector that ends with a part gives the element of that part. Not a list of selectors, and not a part in brackets, as in :has(): what they find can be another element
type Last<S extends string> = S extends `${string}[data-part="${infer R}` ? R extends `${string}[data-part="${string}` ? Last<R> : R : never;
type Named<S extends string> = [Last<S>] extends [never] ? never : Last<S> extends `${infer N}"]${infer Rest}` ? Rest extends `${string}${' ' | '>' | '+' | '~' | ','}${string}` ? never : N : never;
type OfPart<S extends string> = S extends `${string},${string}` | `${string}(${string}[data-part="${string}` ? never : [Named<S>] extends [never] ? never : S;
type Found<S extends string> = Named<S> extends infer N ? N extends PartName ? PartElement<N> : N extends string ? NoSuchPart<N> : never : never;
declare global {
  interface ParentNode {
    querySelector<S extends string>(selectors: OfPart<S>): Found<S> | null;
    querySelectorAll<S extends string>(selectors: OfPart<S>): NodeListOf<Found<S> & Node>;
  }
  interface Element { closest<S extends string>(selector: OfPart<S>): Found<S> | null }
  interface GlobalEventHandlersEventMap { partchange: PartChange }
  interface ElementEventMap { partchange: PartChange }
  interface ShadowRootEventMap { partchange: PartChange }
}
