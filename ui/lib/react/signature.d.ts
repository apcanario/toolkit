// Made by ui/react.mjs from parts/signature.json and parts/signature.html. Do not edit.
import type {  } from '../signature.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a fieldset; it is the part. disabled when nobody may sign now */
export declare const Signature: PartComponent<'signature', 'fieldset'>;
/** its legend */
export declare const SignatureLabel: PartElementComponent<'signature', 'legend'>;
/** round the two ways, each in a label with its word in a span */
export declare const SignatureWays: PartElementComponent<'signature', 'div'>;
/** two native radios of one name, with the values draw and type, and form="", so that they do not go out with a form. The library adds a number to the name, so that two signatures in one page do not share a choice. The one that is checked is the way it begins */
export declare const SignatureWay: PartElementComponent<'signature', 'input'>;
/** an svg with viewBox="0 0 600 300" and role="img". What it is called when it is empty, drawn and typed: data-empty, data-drawn, data-typed with {words} */
export declare const SignaturePaper: PartElementComponent<'signature', 'svg'>;
/** a path in it: what is drawn */
export declare const SignatureLine: PartElementComponent<'signature', 'path'>;
/** a text in it, in the middle: what is typed */
export declare const SignatureWords: PartElementComponent<'signature', 'text'>;
/** round the hint, the name and the button */
export declare const SignatureFoot: PartElementComponent<'signature', 'div'>;
/** a p: what one does, while one draws */
export declare const SignatureHint: PartElementComponent<'signature', 'p'>;
/** a label round the input */
export declare const SignatureName: PartElementComponent<'signature', 'label'>;
/** a native text input: the name as it is to stand there. With a name it goes out with a form */
export declare const SignatureInput: PartElementComponent<'signature', 'input'>;
/** a native button: takes away what one sees, and not that of the other way */
export declare const SignatureClear: PartElementComponent<'signature', 'button'>;
/** an empty p with role="status": a screen reader hears in it that a drawing is there, and that it is gone. Nobody sees it */
export declare const SignatureTold: PartElementComponent<'signature', 'p'>;
