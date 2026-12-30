// Made by ui/react.mjs from parts/sheet.json and parts/sheet.html. Do not edit.
import type {  } from '../sheet.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native dialog with an id; it is the part */
export declare const Sheet: PartComponent<'sheet', 'dialog', { shown?: boolean }>;
/** h1 to h3: it names the sheet */
export declare const SheetHeading: PartElementComponent<'sheet', 'h2'>;
/** a button, 1 or more */
export declare const SheetClose: PartElementComponent<'sheet', 'button'>;
/** scrolls */
export declare const SheetBody: PartElementComponent<'sheet', 'div'>;
