// Made by ui/react.mjs from parts/cells-to-edit.json and parts/cells-to-edit.html. Do not edit.
import type {  } from '../cells-to-edit.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, round one `work-table`. Round `pick-rows` or `open-rows` when the rows have ticks or open */
export declare const CellsToEdit: PartComponent<'cells-to-edit', 'div'>;
/** optional: what holds the three lines below, under the table. Only for an app that gives `until` */
export declare const CellsToEditOutcome: PartElementComponent<'cells-to-edit', 'div'>;
/** in it: a screen reader hears when one of the lines comes */
export declare const CellsToEditSaid: PartElementComponent<'cells-to-edit', 'p'>;
/** in said: "Saving", with hidden */
export declare const CellsToEditStart: PartElementComponent<'cells-to-edit', 'span'>;
/** in said: "Saved", with hidden */
export declare const CellsToEditDone: PartElementComponent<'cells-to-edit', 'span'>;
/** in said: "Not saved. What you typed is still in its cell", with hidden */
export declare const CellsToEditFailed: PartElementComponent<'cells-to-edit', 'span'>;
/** beside the table: one element with popover="manual", for what is wrong: it hangs at the cell */
export declare const CellsToEditError: PartElementComponent<'cells-to-edit', 'p'>;
/** beside the table: one element with hidden: the fields stand in it while no cell is open */
export declare const CellsToEditFields: PartElementComponent<'cells-to-edit', 'div'>;
