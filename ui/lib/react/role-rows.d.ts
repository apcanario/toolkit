// Made by ui/react.mjs from instruments/role-rows.json and instruments/role-rows.html. Do not edit.
import type { fill } from '../instruments/role-rows.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-inside: it stands in another part and has no edge of its own */
export declare const RoleRows: PartComponent<'role-rows', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** what scrolls when the part stands in a box with a height; in another part it is not there */
export declare const RoleRowsScroll: PartElementComponent<'role-rows', 'div'>;
/** empty: the library writes the rows in it */
export declare const RoleRowsRows: PartElementComponent<'role-rows', 'ul'>;
/** optional, empty: the library writes the key of the scale in it */
export declare const RoleRowsKey: PartElementComponent<'role-rows', 'div'>;
/** optional: script type=application/json with { roles, scale, words } */
export declare const RoleRowsData: PartElementComponent<'role-rows', 'script'>;
