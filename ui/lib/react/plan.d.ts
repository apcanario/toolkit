// Made by ui/react.mjs from parts/plan.json and parts/plan.html. Do not edit.
import type {  } from '../plan.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** a figure, named by aria-labelledby or aria-label; it is the part */
export declare const Plan: PartComponent<'plan', 'figure'>;
/** a figcaption round the name and what it says */
export declare const PlanHead: PartElementComponent<'plan', 'figcaption'>;
/** a native heading, the name: whose work, and of when */
export declare const PlanHeading: PartElementComponent<'plan', 'h3'>;
/** optional: one or two sentences that say what one sees, or what one can do */
export declare const PlanText: PartElementComponent<'plan', 'p'>;
/** with `hidden` in the markup: round all that needs the script */
export declare const PlanStage: PartElementComponent<'plan', 'div'>;
/** empty, with role="group" and aria-label: the library writes a button for each piece of work in it, the days over them, and the line of today */
export declare const PlanPlot: PartElementComponent<'plan', 'div'>;
/** under the plot: what is read now, and the tools */
export declare const PlanDesk: PartElementComponent<'plan', 'div'>;
/** round what, when, long and more */
export declare const PlanNow: PartElementComponent<'plan', 'p'>;
/** empty: the name of the work that is read now */
export declare const PlanWhat: PartElementComponent<'plan', 'b'>;
/** empty: its days */
export declare const PlanWhen: PartElementComponent<'plan', 'span'>;
/** empty: how many days, with the words for it */
export declare const PlanLong: PartElementComponent<'plan', 'span'>;
/** empty: who does it, and how it stands */
export declare const PlanMore: PartElementComponent<'plan', 'span'>;
/** with role="group", aria-label and `hidden`: the buttons for the bar in the hand. With no tools nobody can move a bar */
export declare const PlanTools: PartElementComponent<'plan', 'div'>;
/** in tools: two buttons that go together, with their word */
export declare const PlanPair: PartElementComponent<'plan', 'span'>;
/** in pair: the word for the two */
export declare const PlanWord: PartElementComponent<'plan', 'span'>;
/** a button with aria-label: a day earlier */
export declare const PlanEarlier: PartElementComponent<'plan', 'button'>;
/** a button with aria-label: a day later */
export declare const PlanLater: PartElementComponent<'plan', 'button'>;
/** a button with aria-label: a day shorter, at its end */
export declare const PlanShorter: PartElementComponent<'plan', 'button'>;
/** a button with aria-label: a day longer, at its end */
export declare const PlanLonger: PartElementComponent<'plan', 'button'>;
/** in tools: round put and back */
export declare const PlanEnds: PartElementComponent<'plan', 'span'>;
/** a button of the part button: the bar stays where it is */
export declare const PlanPut: PartElementComponent<'plan', 'button'>;
/** a button of the part button: the bar goes back to where it was */
export declare const PlanBack: PartElementComponent<'plan', 'button'>;
/** with `hidden`: what stands here when there is no work */
export declare const PlanNone: PartElementComponent<'plan', 'p'>;
/** empty: what a screen reader hears of a move */
export declare const PlanTold: PartElementComponent<'plan', 'p'>;
/** a native details with `open`, round the list. The library closes it when the bars are there */
export declare const PlanFacts: PartElementComponent<'plan', 'details'>;
/** its native summary */
export declare const PlanSummary: PartElementComponent<'plan', 'summary'>;
/** a native list, and the only place of the days */
export declare const PlanList: PartElementComponent<'plan', 'ul'>;
/** an li, one piece of work, with data-value and data-from */
export declare const PlanItem: PartElementComponent<'plan', 'li'>;
/** in item: what is done, in one to four words */
export declare const PlanName: PartElementComponent<'plan', 'b'>;
/** in item: its days in words. The library writes them again in the language of the page */
export declare const PlanDays: PartElementComponent<'plan', 'span'>;
/** optional, in item: who does it */
export declare const PlanWho: PartElementComponent<'plan', 'span'>;
/** optional, in item: how it stands, in one word */
export declare const PlanState: PartElementComponent<'plan', 'span'>;
