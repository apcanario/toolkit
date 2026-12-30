// Made by ui/react.mjs from instruments/queued-switch.json and instruments/queued-switch.html. Do not edit.
import type {  } from '../instruments/queued-switch.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. aria-label: its name. data-words: "Off|On|Next bar", the three words */
export declare const QueuedSwitch: PartComponent<'queued-switch', 'div'>;
/** one switch with its words; data-value, for the app. data-waiting="on" or "off" in the markup: it waits from the start */
export declare const QueuedSwitchChannel: PartElementComponent<'queued-switch', 'div'>;
/** a native button. aria-checked is what is on now */
export declare const QueuedSwitchSwitch: PartElementComponent<'queued-switch', 'button'>;
/** holds label and state, beside the button: a button cannot hold a live region */
export declare const QueuedSwitchWords: PartElementComponent<'queued-switch', 'p'>;
/** the name */
export declare const QueuedSwitchLabel: PartElementComponent<'queued-switch', 'span'>;
/** the word of the state */
export declare const QueuedSwitchState: PartElementComponent<'queued-switch', 'span'>;
