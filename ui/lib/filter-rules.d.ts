// Made by ui/types.mjs from parts/filter-rules.json. Do not edit.
import type { OneOf } from './core.js';
export type FilterRule = { what: string, test: string, value?: string };
/** {does, rules, sentence}. does: "change", when the rules that count are other ones: rules is a list for each group, [[{what, test, value}]], and sentence the words. A letter that is typed counts after 600 ms, or when one leaves the field. does: "remove", with {group, rule} too, before one goes: rules and sentence are those without it. does: "add", with {group}, before an empty rule comes: it does not count until it has a value. does: "what", with data-controlled alone and with {group, rule, what}: the rule is about another thing now. Draw its tests; until then it does not count. preventDefault() on add and remove keeps things as they are; a value that is typed stays typed */
export type FilterRulesDetail = OneOf<
  | { does: 'change', rules: FilterRule[][], sentence: string }
  | { does: 'remove', group: number, rule: number, rules: FilterRule[][], sentence: string }
  | { does: 'add', group: number }
  | { does: 'what', group: number, rule: number, what: string, rules: FilterRule[][], sentence: string }
>;
declare module './core.js' {
  interface Parts { 'filter-rules': { element: HTMLElement, detail: FilterRulesDetail } }
}
/** read(el): the rules of now, [[{what, test, value}]]: those that are ready */
export declare const read: (el: Element) => FilterRule[][];
/** say(el): the same as a sentence */
export declare const say: (el: Element) => string;
/** fill(el, rules): puts these rules there, for a filter that was saved. No event comes. It gives back a list of the rules whose thing, test or value is not in the lists any more: they are left out, so say it to the person */
export declare const fill: (el: Element, rules: FilterRule[][]) => FilterRule[];
export {};
