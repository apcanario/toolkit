// Made by ui/react.mjs from parts/form-steps.json and parts/form-steps.html. Do not edit.
import type {  } from '../form-steps.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a div round the steps and the form. It is the part. With an id when the app draws it again in its listener: by that the library finds the new one and brings the focus to its step */
export declare const FormSteps: PartComponent<'form-steps', 'div'>;
/** a native nav with a name (aria-label), a child of the part, before the form */
export declare const FormStepsSteps: PartElementComponent<'form-steps', 'nav'>;
/** optional: a native button with popovertarget="<id>" of the fold, and data-away in the markup. It says where one is when the steps have no room: "Step 2 of 4: Delivery", from its data-text */
export declare const FormStepsOpen: PartElementComponent<'form-steps', 'button'>;
/** an ol with an id: the steps in their order */
export declare const FormStepsFold: PartElementComponent<'form-steps', 'ol'>;
/** an li, one for each page, 3 or more */
export declare const FormStepsStep: PartElementComponent<'form-steps', 'li'>;
/** a native button in it, with a value. aria-current="step" at the one of now; disabled at each that is still to come */
export declare const FormStepsGo: PartElementComponent<'form-steps', 'button'>;
/** its name, one or two words */
export declare const FormStepsName: PartElementComponent<'form-steps', 'span'>;
/** the word that says it is done, with hidden where it is not */
export declare const FormStepsDone: PartElementComponent<'form-steps', 'span'>;
/** the word that says something in it must be repaired, with hidden where nothing must */
export declare const FormStepsWrong: PartElementComponent<'form-steps', 'span'>;
/** a section, a child of the form, one for each step and in the same order: the fields of the step, and any other part. hidden on each that is not there now */
export declare const FormStepsPage: PartElementComponent<'form-steps', 'section'>;
/** its heading; it takes the focus when the step comes */
export declare const FormStepsTitle: PartElementComponent<'form-steps', 'h2'>;
/** what holds the two buttons, a child of the form, after the pages */
export declare const FormStepsFoot: PartElementComponent<'form-steps', 'div'>;
/** a button with type="button": to the step before */
export declare const FormStepsBack: PartElementComponent<'form-steps', 'button'>;
/** the button that sends the form, and the first one of its kind in it, so that Enter in a field does the same. It holds two words */
export declare const FormStepsAhead: PartElementComponent<'form-steps', 'button'>;
/** its word on each step but the last one */
export declare const FormStepsOnward: PartElementComponent<'form-steps', 'span'>;
/** its word on the last step: what is done then */
export declare const FormStepsLast: PartElementComponent<'form-steps', 'span'>;
