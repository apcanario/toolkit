// Made by ui/react.mjs from parts/tree.json and parts/tree.html. Do not edit.
import type {  } from '../tree.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a ul with a name (aria-label). It is the part. With an id when the app draws it again in its listener */
export declare const Tree: PartComponent<'tree', 'ul'>;
/** an li: the place of one thing, and of all that is in it */
export declare const TreeNode: PartElementComponent<'tree', 'li'>;
/** a div, the first child of the node: the thing itself, what one sees and presses. Its value in data-value. aria-expanded="true" on a branch that is open, aria-selected="true" on the one that is chosen, aria-disabled="true" on one that cannot be chosen. No button and no link in it */
export declare const TreeLine: PartElementComponent<'tree', 'div'>;
/** an empty span in it: the place of the arrow. It stands in a line with nothing under it too, so that all names begin in one line */
export declare const TreeTurn: PartElementComponent<'tree', 'span'>;
/** its name */
export declare const TreeName: PartElementComponent<'tree', 'span'>;
/** optional, on a branch whose things come later: the words for that, with hidden. They are there while the line has aria-busy="true" */
export declare const TreeWaits: PartElementComponent<'tree', 'span'>;
/** in a branch: a ul after the line, with the nodes that are in it. With nothing in it yet, it is a branch all the same */
export declare const TreeGroup: PartElementComponent<'tree', 'ul'>;
