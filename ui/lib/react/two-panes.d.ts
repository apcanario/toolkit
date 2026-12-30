// Made by ui/react.mjs from parts/two-panes.json and parts/two-panes.html. Do not edit.
import type { place } from '../two-panes.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a div round the two panes and their bar. It is the part. With a height that the app gives when each pane is to scroll by itself, and with data-way="down" always */
export declare const TwoPanes: PartComponent<'two-panes', 'div', { place?: Parameters<typeof place>[1] }>;
/** a child of it: the pane whose size the bar says. With a name (aria-label or aria-labelledby): the bar takes it */
export declare const TwoPanesFirst: PartElementComponent<'two-panes', 'div'>;
/** an empty div between the two. aria-valuenow is where it stands at the start: the part of the whole that the first pane has, in hundredths. aria-disabled="true" when it does not move */
export declare const TwoPanesBar: PartElementComponent<'two-panes', 'div'>;
/** a child of it: the other pane, which has the rest */
export declare const TwoPanesSecond: PartElementComponent<'two-panes', 'div'>;
