// Made by ui/react.mjs from parts/search.json and parts/search.html. Do not edit.
import type {  } from '../search.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a form with the role search, or a search element; it is the part */
export declare const Search: PartComponent<'search', 'form'>;
/** an input of the type search */
export declare const SearchInput: PartElementComponent<'search', 'input'>;
/** a label */
export declare const SearchLabel: PartElementComponent<'search', 'label'>;
/** a button with a name of its own: it empties the input */
export declare const SearchClear: PartElementComponent<'search', 'button'>;
/** optional: how many there are, in words */
export declare const SearchFound: PartElementComponent<'search', 'p'>;
