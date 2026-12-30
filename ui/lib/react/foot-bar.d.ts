// Made by ui/react.mjs from parts/foot-bar.json and parts/foot-bar.html. Do not edit.
import type {  } from '../foot-bar.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a nav with an aria-label; it is the part. As a child of the body, there the page keeps its last row clear of it */
export declare const FootBar: PartComponent<'foot-bar', 'nav'>;
/** a ul with role="list", three to five places */
export declare const FootBarList: PartElementComponent<'foot-bar', 'ul'>;
/** an li */
export declare const FootBarEntry: PartElementComponent<'foot-bar', 'li'>;
/** a native link. aria-current="page" on the one that is open: the app writes it */
export declare const FootBarLink: PartElementComponent<'foot-bar', 'a'>;
/** in the link: round the sign, and a count when there is one */
export declare const FootBarMark: PartElementComponent<'foot-bar', 'span'>;
/** in the link: its name, one short word. It is always seen */
export declare const FootBarWords: PartElementComponent<'foot-bar', 'span'>;
