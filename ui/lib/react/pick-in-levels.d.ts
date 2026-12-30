// Made by ui/react.mjs from parts/pick-in-levels.json and parts/pick-in-levels.html. Do not edit.
import type {  } from '../pick-in-levels.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element in the field, round the input, the button and the box; it is the part */
export declare const PickInLevels: PartComponent<'pick-in-levels', 'div'>;
/** in it: a native text input with a name. Its value is that of the option that is taken. Nobody sees it, and a focus that comes to it goes on to the button */
export declare const PickInLevelsInput: PartElementComponent<'pick-in-levels', 'input'>;
/** a native button with type="button". The library ties it to the box */
export declare const PickInLevelsOpener: PartElementComponent<'pick-in-levels', 'button'>;
/** in the opener: the words while nothing is chosen */
export declare const PickInLevelsEmpty: PartElementComponent<'pick-in-levels', 'span'>;
/** in the opener: an empty element for the names of the levels above */
export declare const PickInLevelsWay: PartElementComponent<'pick-in-levels', 'span'>;
/** in the opener: an empty element for the name of what is taken. For a value whose level is not in the page yet, the app writes the words of way and last */
export declare const PickInLevelsLast: PartElementComponent<'pick-in-levels', 'span'>;
/** a native popover (the attribute popover) in the part */
export declare const PickInLevelsBox: PartElementComponent<'pick-in-levels', 'div'>;
/** first in the box: a native button with type="button", for a box with room for one level */
export declare const PickInLevelsBack: PartElementComponent<'pick-in-levels', 'button'>;
/** in back: an element for the name of the branch whose level one sees */
export declare const PickInLevelsUp: PartElementComponent<'pick-in-levels', 'span'>;
/** in the box: what holds all levels. It takes the name of the label, or its own aria-label */
export declare const PickInLevelsList: PartElementComponent<'pick-in-levels', 'div'>;
/** in the list, one for each branch, with data-of="<value of that branch>"; the first one has no data-of. An empty one says that its options come later */
export declare const PickInLevelsLevel: PartElementComponent<'pick-in-levels', 'div'>;
/** optional, first in a level: what stands in it, such as "Town". It names the level */
export declare const PickInLevelsHead: PartElementComponent<'pick-in-levels', 'p'>;
/** in a level: a native button with type="button" and a value that no other option of the part has. With a level of its own it is a branch, with none it is an end. aria-disabled="true" on one that cannot be taken */
export declare const PickInLevelsOption: PartElementComponent<'pick-in-levels', 'button'>;
/** optional, after the list: the place of the two lines below. It is heard when they change */
export declare const PickInLevelsSaid: PartElementComponent<'pick-in-levels', 'div'>;
/** in it: the words while a level is on its way */
export declare const PickInLevelsWait: PartElementComponent<'pick-in-levels', 'p'>;
/** in it: the words when nothing came */
export declare const PickInLevelsFault: PartElementComponent<'pick-in-levels', 'p'>;
