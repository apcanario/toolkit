// Made by ui/react.mjs from parts/compare.json and parts/compare.html. Do not edit.
import type {  } from '../compare.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with a name (aria-label or aria-labelledby); it is the part */
export declare const Compare: PartComponent<'compare', 'div'>;
/** round the two names, over the picture. No word stands on the picture, or the line would run through it */
export declare const CompareNames: PartElementComponent<'compare', 'div'>;
/** the name of the first state: a native button, which shows all of it, with data-controlled when it has data-part="button", for its state is that of the line. Or a span: then it only names */
export declare const CompareFirstName: PartElementComponent<'compare', 'button'>;
/** the same for the second state */
export declare const CompareSecondName: PartElementComponent<'compare', 'button'>;
/** round first, second and line, and only them */
export declare const CompareStage: PartElementComponent<'compare', 'div'>;
/** round one img, picture or svg with its words: the state that is seen before the line. It gives the stage its shape, so write width and height on the img */
export declare const CompareFirst: PartElementComponent<'compare', 'div'>;
/** the same for the state after the line. A picture of another size lies in the middle of the same place, as large as it can be there, and is not stretched */
export declare const CompareSecond: PartElementComponent<'compare', 'div'>;
/** a native input type="range" with a name: where the line stands, min all of the second, max all of the first */
export declare const CompareLine: PartElementComponent<'compare', 'input'>;
/** optional: round the buttons */
export declare const CompareFoot: PartElementComponent<'compare', 'div'>;
/** optional: a native button with a name: smaller */
export declare const CompareLess: PartElementComponent<'compare', 'button'>;
/** optional: a native output, how large it is: data-text, "{n} %". 100 is all of the picture */
export declare const CompareSize: PartElementComponent<'compare', 'output'>;
/** optional: a native button with a name: larger */
export declare const CompareMore: PartElementComponent<'compare', 'button'>;
/** needed with more: a group with a name and hidden, round left, up, down and right. The library shows it when only a piece is seen */
export declare const CompareMoves: PartElementComponent<'compare', 'div'>;
/** see moves: a native button with a name */
export declare const CompareLeft: PartElementComponent<'compare', 'button'>;
/** see moves: a native button with a name */
export declare const CompareUp: PartElementComponent<'compare', 'button'>;
/** see moves: a native button with a name */
export declare const CompareDown: PartElementComponent<'compare', 'button'>;
/** see moves: a native button with a name */
export declare const CompareRight: PartElementComponent<'compare', 'button'>;
