// Made by ui/react.mjs from instruments/radar.json and instruments/radar.html. Do not edit.
import type { feed } from '../instruments/radar.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with an aria-label; it is the part. data-swipe="page": it stands in a page that scrolls, so a swipe is of the page (gestures) */
export declare const Radar: PartComponent<'radar', 'div', { feed?: Parameters<typeof feed>[1] }>;
/** where a finger taps. It is the whole part and lies over what a look draws. A finger on it does not scroll the page; with data-swipe="page" it does */
export declare const RadarSurface: PartElementComponent<'radar', 'div'>;
/** a native button for each place on the rim, from the top round to the right, as many as the app wants. aria-pressed is its state, and its name is of the app. value: what the app hears; its number when there is none */
export declare const RadarMark: PartElementComponent<'radar', 'button'>;
