// Made by ui/react.mjs from parts/skip-link.json and parts/skip-link.html. Do not edit.
import type {  } from '../skip-link.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native link to the id of the content (href="#content"), the first thing in the page that takes the focus. It is the part */
export declare const SkipLink: PartComponent<'skip-link', 'a'>;
/** not of the part: what the link names, as a rule a native main with that id. It needs no tabindex */
export declare const SkipLinkContent: PartElementComponent<'skip-link', 'div'>;
