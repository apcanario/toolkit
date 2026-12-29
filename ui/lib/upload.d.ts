// Made by ui/types.mjs from parts/upload.json. Do not edit.
import type { OneOf } from './core.js';
export type UploadItem = { file: File | null, row: HTMLElement | null, why: string };
export type UploadShare = (share?: number) => void;
/** {what: "add", items, refused, left, replaces}, before the files are there: items are those that get in, refused those that do not (row is null when none was free), left is how many right ones had no place, replaces is a list: the old item when only one can be there, else it is empty. {what: "save", items}, before they are saved. {what: "remove", item} and {what: "again", item}, before it happens. An item is {file, row, why}. preventDefault() leaves it as it is */
export type UploadDetail = OneOf<
  | { what: 'add', items: UploadItem[], refused: UploadItem[], left: number, replaces: UploadItem[] }
  | { what: 'save', items: UploadItem[] }
  | { what: 'remove' | 'again', item: UploadItem }
>;
declare module './core.js' {
  interface Parts { 'upload': { element: HTMLElement, detail: UploadDetail } }
}
/** went(item, share): so much of it is sent, 0 to 1; with no share nobody knows how much there is */
export declare const went: (item: UploadItem, share?: number) => boolean;
/** arrived(item): it is there */
export declare const arrived: (item: UploadItem) => boolean;
/** failed(item, why): it did not arrive. why: words for this one, or those of data-failed. All three give false when the file is not in the list any more */
export declare const failed: (item: UploadItem, why?: string) => boolean;
/** itemsOf(part): the items of the rows, in the order of the page */
export declare const itemsOf: (part: Element) => UploadItem[];
/** saves(part, one, all): the app says how files are saved, on a server or on the device. one(item, share, signal) takes one, all(items, share, signal) takes them all in one go; with one of the two both buttons use it. Each gives a promise: false or an error is a bad end. share(0.4) says how far it is, and signal is aborted when the files are taken away, and the others go on also when the function does not look at it. A save goes on when the part leaves the page */
export declare const saves: (part: Element, one: ((item: UploadItem, share: UploadShare, signal: AbortSignal) => PromiseLike<unknown>) | null, all?: ((items: UploadItem[], share: UploadShare, signal: AbortSignal) => PromiseLike<unknown>) | null) => void;
/** saveAll(part): as a press on save-all. Called while it is at work, it goes on with what came in since then */
export declare const saveAll: (part: Element) => void;
export {};
