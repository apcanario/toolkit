// Made by ui/types.mjs from instruments/role-rows.json. Do not edit.
import type { OneOf, Id } from '../core.js';
export type RoleRow = { id?: Id, name: string, does?: string, at: number };
export type RoleStep = { name: string, about?: string };
export type RoleWords = { step: string, key: string };
/** before the key opens or closes; preventDefault() keeps it. { phase: "key", on, by }. by: hand, key */
export type RoleRowsDetail = OneOf<
  | { phase: 'key', on: boolean, by: 'hand' | 'key' }
>;
declare module '../core.js' {
  interface Parts { 'role-rows': { element: HTMLElement, detail: RoleRowsDetail } }
}
export declare const WORDS: RoleWords;
/** fill(part, { roles, scale, words }): the data; the same call again brings other data */
export declare const fill: (part: Element, data: { roles: RoleRow[], scale: RoleStep[], words?: Partial<RoleWords> }) => void;
/** mark(scale, at): the marks of one step alone, for a place in the app */
export declare const mark: (scale: (string | RoleStep)[], at: number) => HTMLElement;
/** build(data, name): a part in an element that is not in the page yet */
export declare const build: (data: { roles: RoleRow[], scale: RoleStep[], words?: Partial<RoleWords> }, name: string) => HTMLElement;
export {};
