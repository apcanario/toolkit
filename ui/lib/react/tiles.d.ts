// Made by ui/react.mjs from parts/tiles.json and parts/tiles.html. Do not edit.
import type {  } from '../tiles.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round the tiles; it is the part */
export declare const Tiles: PartComponent<'tiles', 'div'>;
/** a button, 2 or more, with aria-controls="<id of its panel>"; its value is `value`, or that id. A picture in it has alt="": the name says it */
export declare const TilesTile: PartElementComponent<'tiles', 'button'>;
/** optional: the words of the tile */
export declare const TilesName: PartElementComponent<'tiles', 'span'>;
/** optional: the one element round all panels. A front end folds it */
export declare const TilesPlace: PartElementComponent<'tiles', 'div'>;
/** any element with that id, in the same root, one for each tile, in the part, with data-el="panel". The markup hides all but the open one. It can hold parts of its own, also tiles */
export declare const TilesPanel: PartElementComponent<'tiles', 'article'>;
/** optional: the heading of a panel, and its name with aria-labelledby */
export declare const TilesTitle: PartElementComponent<'tiles', 'h3'>;
/** optional: what is in the panel; the app writes it */
export declare const TilesText: PartElementComponent<'tiles', 'p'>;
/** optional: a button in a panel, after its words */
export declare const TilesClose: PartElementComponent<'tiles', 'button'>;
