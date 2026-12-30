// Made by ui/react.mjs from parts/product-menu.json and parts/product-menu.html. Do not edit.
import type {  } from '../product-menu.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element, as the first or the last one in the head of the app; it is the part */
export declare const ProductMenu: PartComponent<'product-menu', 'div'>;
/** in it: a native button with type="button". With a sign alone it has a name (aria-label). The library ties it to the box */
export declare const ProductMenuOpener: PartElementComponent<'product-menu', 'button'>;
/** after the opener: a nav that is a native popover (the attribute popover). It takes the name of the opener, or its own aria-label */
export declare const ProductMenuBox: PartElementComponent<'product-menu', 'nav'>;
/** in the box: a ul with the products that a person has, each one in an entry */
export declare const ProductMenuList: PartElementComponent<'product-menu', 'ul'>;
/** in the list and in the rest: a li, one for each product */
export declare const ProductMenuEntry: PartElementComponent<'product-menu', 'li'>;
/** in the entry: a link to the product. aria-current="true" on the one that is open: the app writes it */
export declare const ProductMenuLink: PartElementComponent<'product-menu', 'a'>;
/** in the link: the name of the product */
export declare const ProductMenuName: PartElementComponent<'product-menu', 'span'>;
/** optional, in the link: what it is for, in two to four words */
export declare const ProductMenuAbout: PartElementComponent<'product-menu', 'span'>;
/** optional, after the list: a native button with type="button" that shows the rest */
export declare const ProductMenuMore: PartElementComponent<'product-menu', 'button'>;
/** optional, after more: a ul as the list, with hidden, for what one seldom needs */
export declare const ProductMenuRest: PartElementComponent<'product-menu', 'ul'>;
