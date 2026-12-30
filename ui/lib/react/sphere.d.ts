// Made by ui/react.mjs from instruments/sphere.json and instruments/sphere.html. Do not edit.
import type { fill, select } from '../instruments/sphere.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-turn="off": it does not turn by itself. data-still: less motion. data-arcs: each link with a word is an arc */
export declare const Sphere: PartComponent<'sphere', 'div', { fill?: Parameters<typeof fill>[1], select?: Parameters<typeof select>[1] }>;
/** the name of the whole; the name of what is chosen */
export declare const SphereTitle: PartElementComponent<'sphere', 'p'>;
/** optional: one line of the app; for what is chosen its group and how many links it has */
export declare const SphereNote: PartElementComponent<'sphere', 'p'>;
/** the ball is in its middle */
export declare const SphereStage: PartElementComponent<'sphere', 'div'>;
/** the canvas that a look draws on */
export declare const SphereBall: PartElementComponent<'sphere', 'canvas'>;
/** the round place where a finger holds the ball */
export declare const SphereGrip: PartElementComponent<'sphere', 'div'>;
/** empty: the library writes the names in it, and with data-arcs the words of the strong arcs (data-word) and, where an arc goes over the edge, the name of its far end */
export declare const SphereNames: PartElementComponent<'sphere', 'div'>;
/** the ring of 44 px round the point that the arrows are at */
export declare const SphereMark: PartElementComponent<'sphere', 'i'>;
/** empty: the library writes the named points in it, as a listbox */
export declare const SphereList: PartElementComponent<'sphere', 'ul'>;
/** optional, empty: the library writes a button for each group */
export declare const SphereGroups: PartElementComponent<'sphere', 'div'>;
/** optional: script type=application/json with { points, links, groups, words }, for small data */
export declare const SphereData: PartElementComponent<'sphere', 'script'>;
