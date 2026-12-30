// Made by ui/react.mjs from instruments/step-grid.json and instruments/step-grid.html. Do not edit.
import type { now } from '../instruments/step-grid.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. aria-label: its name. data-beat: how many steps are one beat, 4 when it is not there; a week is 5, so the weekend stands apart. data-text: the name of a step for a screen reader, "{row}, step {step}". data-names="over": the name of a row stands over it and not at its left */
export declare const StepGrid: PartComponent<'step-grid', 'div', { now?: Parameters<typeof now>[1] }>;
/** one row; data-value, for the app */
export declare const StepGridRow: PartElementComponent<'step-grid', 'div'>;
/** in the row: its name */
export declare const StepGridName: PartElementComponent<'step-grid', 'span'>;
/** in the row: a native button. aria-pressed is its state. Its words are of the app: the number of the beat, a day, or none. data-name: its name for {step}, when it is not its number ("Monday") */
export declare const StepGridStep: PartElementComponent<'step-grid', 'button'>;
