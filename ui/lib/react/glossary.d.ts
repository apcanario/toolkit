// Made by ui/react.mjs from instruments/glossary.json and instruments/glossary.html. Do not edit.
import type { fill, choose } from '../instruments/glossary.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with data-finder and an aria-label; it is the part */
export declare const Glossary: PartComponent<'glossary', 'div', { fill?: Parameters<typeof fill>[1], choose?: Parameters<typeof choose>[1] }>;
/** what holds head and list */
export declare const GlossaryBox: PartElementComponent<'glossary', 'div'>;
/** what stays when the list scrolls. In a page that scrolls it stays at --finder-top, for a bar of the site */
export declare const GlossaryHead: PartElementComponent<'glossary', 'div'>;
/** the field with its sign and its button */
export declare const GlossaryFind: PartElementComponent<'glossary', 'div'>;
/** an input: the search */
export declare const GlossarySearch: PartElementComponent<'glossary', 'input'>;
/** the button in the field that makes it empty */
export declare const GlossaryEmpty: PartElementComponent<'glossary', 'button'>;
/** role=status: how many there are, how many a search found, or that it found nothing */
export declare const GlossaryLeft: PartElementComponent<'glossary', 'p'>;
/** empty: groups or letters. Away when there are no groups */
export declare const GlossaryOrder: PartElementComponent<'glossary', 'div'>;
/** empty: the name of each section, to go there */
export declare const GlossaryStrip: PartElementComponent<'glossary', 'div'>;
/** empty: the sections with their terms */
export declare const GlossaryList: PartElementComponent<'glossary', 'div'>;
/** optional: script type=application/json with what fill() takes */
export declare const GlossaryData: PartElementComponent<'glossary', 'script'>;
