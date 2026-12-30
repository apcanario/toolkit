// Made by ui/react.mjs from parts/dialog.json and parts/dialog.html. Do not edit.
import type {  } from '../dialog.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a native dialog with an id; it is the part. role="alertdialog" makes it a question that must be answered */
export declare const Dialog: PartComponent<'dialog', 'dialog', { shown?: boolean }>;
/** holds the heading, and best a close button. It stays in view */
export declare const DialogHead: PartElementComponent<'dialog', 'div'>;
/** h2 or h3: it names the dialog */
export declare const DialogHeading: PartElementComponent<'dialog', 'h2'>;
/** what it is about: it scrolls when there is no room. A form stands whole in it */
export declare const DialogBody: PartElementComponent<'dialog', 'div'>;
/** optional: a p in the body */
export declare const DialogText: PartElementComponent<'dialog', 'p'>;
/** optional: the buttons. It stays in view. A button here sends a form of the body with form="<id>" */
export declare const DialogFoot: PartElementComponent<'dialog', 'div'>;
/** a native button, 1 or more: the cross in the head (with aria-label), and the way out in the foot. Its value becomes returnValue */
export declare const DialogClose: PartElementComponent<'dialog', 'button'>;
/** optional: a native button in the foot that does it. The app hears its click and closes the dialog */
export declare const DialogAct: PartElementComponent<'dialog', 'button'>;
