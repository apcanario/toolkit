// Made by ui/react.mjs from parts/chart.json and parts/chart.html. Do not edit.
import type {  } from '../chart.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a figure with data-kind="lines", "bars" or "points", named by aria-labelledby or aria-label; it is the part */
export declare const Chart: PartComponent<'chart', 'figure'>;
/** a figcaption round the name and what it says */
export declare const ChartHead: PartElementComponent<'chart', 'figcaption'>;
/** a native heading, the name: what is counted, and of when */
export declare const ChartHeading: PartElementComponent<'chart', 'h3'>;
/** optional: one or two sentences that say what one sees in it. For many people this is the chart */
export declare const ChartText: PartElementComponent<'chart', 'p'>;
/** with `hidden` in the markup: round all that needs the script */
export declare const ChartStage: PartElementComponent<'chart', 'div'>;
/** empty: the library writes the row that is read now */
export declare const ChartAt: PartElementComponent<'chart', 'p'>;
/** an empty ul with role="list": the library writes a line for each column, with its stroke, its bar or its point, its name and its number at that row. For points, first where the row stands along the foot */
export declare const ChartKey: PartElementComponent<'chart', 'ul'>;
/** what the scale counts, in words: "Orders", "Euros for a kilogram" */
export declare const ChartUnit: PartElementComponent<'chart', 'p'>;
/** in unit, with `hidden`: the library shows it when the scale does not start at 0 */
export declare const ChartFrom: PartElementComponent<'chart', 'span'>;
/** optional, in unit, with `hidden`: the library shows it when some rows have no number for their place along the foot, so they stand in the table alone. Write it wherever a row can lack its place: without it the console says that it is missing */
export declare const ChartLost: PartElementComponent<'chart', 'span'>;
/** the place of the picture. The library draws in it */
export declare const ChartPlot: PartElementComponent<'chart', 'div'>;
/** in plot: a native input type="range" with aria-label, the word for what a row is: "Month". It lies over the plot and nobody sees it, but for its focus */
export declare const ChartHand: PartElementComponent<'chart', 'input'>;
/** with `hidden`: what stands here when there is no number at all */
export declare const ChartNone: PartElementComponent<'chart', 'p'>;
/** optional: what a screen reader hears, with the three lines below */
export declare const ChartSaid: PartElementComponent<'chart', 'p'>;
/** in said, with `hidden`: new numbers are on their way */
export declare const ChartStart: PartElementComponent<'chart', 'span'>;
/** optional, in said, with `hidden`: they are there */
export declare const ChartDone: PartElementComponent<'chart', 'span'>;
/** in said, with `hidden`: they did not come, and which ones stand here */
export declare const ChartFailed: PartElementComponent<'chart', 'span'>;
/** a native details with `open`, round the table. The library closes it when the picture is there */
export declare const ChartNumbers: PartElementComponent<'chart', 'details'>;
/** its native summary */
export declare const ChartSummary: PartElementComponent<'chart', 'summary'>;
/** round the table, with role="group" and a name: a long table scrolls in it */
export declare const ChartScroll: PartElementComponent<'chart', 'div'>;
/** a native table, and the only place of the numbers. A row is a place along the chart, its th scope="row" is its name; a column is a line or a kind of bar, its th scope="col" is its name */
export declare const ChartTable: PartElementComponent<'chart', 'table'>;
