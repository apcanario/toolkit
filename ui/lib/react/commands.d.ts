// Made by ui/react.mjs from parts/commands.json and parts/commands.html. Do not edit.
import type {  } from '../commands.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native dialog with an id; it is the part */
export declare const Commands: PartComponent<'commands', 'dialog', { shown?: boolean }>;
/** optional, for the app can open it in code, and needed by each person with no keyboard: a native button outside it with data-opens="<id of the list>": for a finger, and for a person who does not know the key. More than one can open it */
export declare const CommandsOpener: PartElementComponent<'commands', 'button'>;
/** optional: a kbd in the opener or in an option: the keys as words, such as "Ctrl K". On a Mac the library writes ⌘ for Ctrl. It is told and not heard: the keys of a command are the app's work */
export declare const CommandsKeys: PartElementComponent<'commands', 'kbd'>;
/** in it: label, input and close */
export declare const CommandsHead: PartElementComponent<'commands', 'div'>;
/** a label: what can be found. It names the dialog, the input and the list */
export declare const CommandsLabel: PartElementComponent<'commands', 'label'>;
/** a native input with type="text" */
export declare const CommandsInput: PartElementComponent<'commands', 'input'>;
/** a native button with a name: a phone has no Escape */
export declare const CommandsClose: PartElementComponent<'commands', 'button'>;
/** what holds the groups */
export declare const CommandsList: PartElementComponent<'commands', 'div'>;
/** in the list: some options under one name */
export declare const CommandsGroup: PartElementComponent<'commands', 'div'>;
/** in a group: its name */
export declare const CommandsName: PartElementComponent<'commands', 'p'>;
/** in a group: one command, a native button with a value, or one page, a link with href. Its value is value, data-value, or its word. aria-disabled="true" on one that is not possible now */
export declare const CommandsOption: PartElementComponent<'commands', 'button'>;
/** in an option: its name. It is what the letters find */
export declare const CommandsWord: PartElementComponent<'commands', 'span'>;
/** optional, in an option that is off: why it is off */
export declare const CommandsWhy: PartElementComponent<'commands', 'span'>;
/** what holds the three lines below: a screen reader hears when one of them comes */
export declare const CommandsSaid: PartElementComponent<'commands', 'div'>;
/** optional, needed with data-asks: words for the time until the answers are there, with hidden in the markup */
export declare const CommandsWait: PartElementComponent<'commands', 'p'>;
/** words for no command with these letters, with hidden in the markup */
export declare const CommandsNone: PartElementComponent<'commands', 'p'>;
/** optional: how many there are. data-one, data-text and so on, with {count}, as in `count` */
export declare const CommandsFound: PartElementComponent<'commands', 'p'>;
