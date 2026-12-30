// Made by ui/react.mjs from instruments/film.json and instruments/film.html. Do not edit.
import type { fill } from '../instruments/film.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part, and has the name of the film */
export declare const Film: PartComponent<'film', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** what holds the place and the text */
export declare const FilmBox: PartElementComponent<'film', 'div'>;
/** empty: the place of the film */
export declare const FilmFrame: PartElementComponent<'film', 'div'>;
/** what stands beside it */
export declare const FilmBeside: PartElementComponent<'film', 'div'>;
/** a heading: the name */
export declare const FilmName: PartElementComponent<'film', 'h3'>;
/** role=status: where the film comes from, that it is on its way, that it plays, that it does not come */
export declare const FilmSaid: PartElementComponent<'film', 'p'>;
/** empty: Stop, and the link to the page of the host */
export declare const FilmWays: PartElementComponent<'film', 'div'>;
/** the text; the library writes text and steps in it, or the app has its own markup there */
export declare const FilmText: PartElementComponent<'film', 'div'>;
/** optional: script type=application/json with what fill() takes */
export declare const FilmData: PartElementComponent<'film', 'script'>;
