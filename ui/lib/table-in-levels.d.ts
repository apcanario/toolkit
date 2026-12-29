// Made by ui/types.mjs from parts/table-in-levels.json. Do not edit.
import type { OneOf } from './core.js';
/** {value, open, item}, at the part, before a row opens or closes. preventDefault() keeps it as it is. To bring its rows when it opens: put the promise into detail.until and write the rows after item, each with its aria-level. While it runs the row is on its way; when it fails or gives false, the row is closed again and says so, and the next opening asks once more. late: true, when the row is closed or opened again while its rows are on their way: they are asked for already, so do not ask again */
export type TableInLevelsDetail = OneOf<
  | { value: string, open: boolean, item: HTMLTableRowElement, late?: true }
> & { until?: PromiseLike<unknown> };
declare module './core.js' {
  interface Parts { 'table-in-levels': { element: HTMLElement, detail: TableInLevelsDetail } }
}
export {};
