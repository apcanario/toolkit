// Made by ui/react.mjs from instruments/language.json and instruments/language.html. Do not edit.
import type { fill } from '../instruments/language.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part */
export declare const Language: PartComponent<'language', 'div', { fill?: Parameters<typeof fill>[1] }>;
/** what holds the switch */
export declare const LanguageBar: PartElementComponent<'language', 'div'>;
/** empty: a button for each language */
export declare const LanguageChoices: PartElementComponent<'language', 'div'>;
/** role=status: heard and not seen */
export declare const LanguageSaid: PartElementComponent<'language', 'p'>;
/** optional: only this changes, and it scrolls under the switch. Without it the whole page changes; for a switch in a shadow root, all that is in that root, and its host has the lang */
export declare const LanguagePage: PartElementComponent<'language', 'div'>;
/** optional: script type=application/json with what fill() takes */
export declare const LanguageData: PartElementComponent<'language', 'script'>;
