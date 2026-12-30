// Made by ui/react.mjs from parts/slider.json and parts/slider.html. Do not edit.
import type {  } from '../slider.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element; it is the part. data-ticks: into how many equal steps its values are cut, as "10"; with none it sends no tick and is never held */
export declare const Slider: PartComponent<'slider', 'div'>;
/** input type=range, named by a label or by aria-label */
export declare const SliderInput: PartElementComponent<'slider', 'input'>;
/** optional when the input has aria-label */
export declare const SliderLabel: PartElementComponent<'slider', 'label'>;
/** optional: the value in words. In the part, or anywhere in the page as <output for="the id of the input">, with no other id in `for`. The one in the part comes first */
export declare const SliderOutput: PartElementComponent<'slider', 'output'>;
