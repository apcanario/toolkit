// Made by ui/react.mjs from parts/contents.json and parts/contents.html. Do not edit.
import type {  } from '../contents.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element round the links, best a nav or an ol with a name; it is the part */
export declare const Contents: PartComponent<'contents', 'nav'>;
/** an a with href="#<id of the place>", in the order of the page, 2 or more */
export declare const ContentsLink: PartElementComponent<'contents', 'a'>;
/** optional: what scrolls, when it is not the page: any element round the places */
export declare const ContentsPane: PartElementComponent<'contents', 'div'>;
