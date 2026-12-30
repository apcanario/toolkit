// Made by ui/react.mjs from instruments/facets.json and instruments/facets.html. Do not edit.
import type { fill } from '../instruments/facets.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-wide-from: from how many px the groups stand beside the list, 680 when it is not there */
export declare const Facets: PartComponent<'facets', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** the line over the list */
export declare const FacetsBar: PartElementComponent<'facets', 'div'>;
/** the button of the sheet; the library names it and opens the sheet */
export declare const FacetsOpener: PartElementComponent<'facets', 'button'>;
/** role=status: how many are left */
export declare const FacetsLeft: PartElementComponent<'facets', 'p'>;
/** role=status in the sheet: the same words, for a screen reader alone */
export declare const FacetsTold: PartElementComponent<'facets', 'p'>;
/** empty: what is on, and clear all */
export declare const FacetsChips: PartElementComponent<'facets', 'ul'>;
/** optional, empty: here the groups stand in a wide place */
export declare const FacetsSide: PartElementComponent<'facets', 'div'>;
/** the app's own list */
export declare const FacetsResults: PartElementComponent<'facets', 'div'>;
/** its head */
export declare const FacetsTop: PartElementComponent<'facets', 'div'>;
/** clear all, in the sheet */
export declare const FacetsClear: PartElementComponent<'facets', 'button'>;
/** empty: the library writes the groups in it */
export declare const FacetsGroups: PartElementComponent<'facets', 'div'>;
/** its foot */
export declare const FacetsFoot: PartElementComponent<'facets', 'div'>;
/** optional: script type=application/json with what fill() takes */
export declare const FacetsData: PartElementComponent<'facets', 'script'>;
