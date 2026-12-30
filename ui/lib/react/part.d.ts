// The types of part.js. Written by hand; the others in this folder are made by ui/react.mjs.
import type { ComponentPropsWithoutRef, JSX, ReactElement, Ref } from 'react';
import type { PartChange, PartElement, PartName } from '../core.js';

export type Tag = keyof JSX.IntrinsicElements;
/** The element that a tag makes. */
type ElementOf<T extends Tag> = T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element;
type Shared<T extends Tag, N extends PartName, E> = Omit<ComponentPropsWithoutRef<T>, 'ref'> & {
  /** Another element for the same part, where its contract allows one: `as="a"`. */
  as?: T;
  ref?: Ref<E>;
  /** The types of React 18 do not know these two. */
  popoverTarget?: string | undefined;
  popoverTargetAction?: 'show' | 'hide' | 'toggle' | undefined;
  /** What the component tells before it changes. `e.preventDefault()` leaves it as it is. It hears the parts in it too: look at `e.target`. */
  onPartchange?: ((e: PartChange<N>) => void) | undefined;
  /** Attributes of the contract. true is "there", and false is "not there". */
  [data: `data-${string}`]: string | number | boolean | null | undefined;
};
/** The component itself. */
export interface PartComponent<N extends PartName, D extends Tag, Own = {}> {
  <T extends Tag = D>(props: Omit<Shared<T, N, PartElement<N>>, keyof Own> & Own): ReactElement | null;
  displayName?: string;
}
/** An element in it. */
export interface PartElementComponent<N extends PartName, D extends Tag> {
  <T extends Tag = D>(props: Shared<T, N, ElementOf<T>>): ReactElement | null;
  displayName?: string;
}
export declare function element(name: string, tag: Tag, fixed: Record<string, string>, calls?: Record<string, (el: never, value: never) => unknown>): PartComponent<PartName, Tag>;
/** `feed` of a component that draws when it is told to; loop is that of instruments/frames.js. */
export declare function feeds(feed: (el: never, ask: never) => void, draw: (el: never, now?: number) => void, loop: (el: never, draw: (now: number) => unknown) => { go(): void }): (el: never, ask: never) => void;
/** What runs in a canvas as long as it is there. */
export declare function runs(make: (el: never, how: never) => { run(shown: boolean): void, off(): void } | null): (el: never, how: never) => void;
export declare function shows(show: (el: HTMLDialogElement, opener: Element | null) => unknown, hide?: (el: HTMLDialogElement) => unknown): (el: HTMLDialogElement, on: boolean) => void;
