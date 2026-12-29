// Made by ui/types.mjs from parts/file-preview.json. Do not edit.
import type {} from './core.js';
declare module './core.js' {
  interface Parts { 'file-preview': { element: HTMLElement } }
}
/** show(part, file, picture): puts a File in the tile: its name, its size and its picture. A file that is a picture is its own; for another one picture is the address of its first page, or a Blob. With no file the tile is empty */
export declare const show: (part: Element, file?: File | null, picture?: string | Blob | null) => void;
/** sizeOf(part, bytes): "2.4 MB", in the language of the page */
export declare const sizeOf: (part: Element, bytes: number) => string;
export {};
