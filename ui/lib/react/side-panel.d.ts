// Made by ui/react.mjs from parts/side-panel.json and parts/side-panel.html. Do not edit.
import type {  } from '../side-panel.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native dialog with an id, after the page; it is the part */
export declare const SidePanel: PartComponent<'side-panel', 'dialog', { shown?: boolean }>;
/** any element with the page and the panel in it, and nothing else: it puts them in one row. Not in the part */
export declare const SidePanelFrame: PartElementComponent<'side-panel', 'div'>;
/** what stays in use: an element of the frame, before the panel. Not in the part */
export declare const SidePanelPage: PartElementComponent<'side-panel', 'div'>;
/** holds the heading and a close button. It stays in view */
export declare const SidePanelHead: PartElementComponent<'side-panel', 'div'>;
/** h2 or h3: it names the panel, and the focus goes there */
export declare const SidePanelHeading: PartElementComponent<'side-panel', 'h2'>;
/** what it says: it scrolls when there is no room */
export declare const SidePanelBody: PartElementComponent<'side-panel', 'div'>;
/** optional: a p in the body */
export declare const SidePanelText: PartElementComponent<'side-panel', 'p'>;
/** optional: the buttons. It stays in view */
export declare const SidePanelFoot: PartElementComponent<'side-panel', 'div'>;
/** a native button, 1 or more, with aria-label when it is a cross */
export declare const SidePanelClose: PartElementComponent<'side-panel', 'button'>;
/** optional: a native button in the foot */
export declare const SidePanelAct: PartElementComponent<'side-panel', 'button'>;
