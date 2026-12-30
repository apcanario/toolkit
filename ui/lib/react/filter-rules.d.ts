// Made by ui/react.mjs from parts/filter-rules.json and parts/filter-rules.html. Do not edit.
import type {  } from '../filter-rules.js';
import type { PartComponent, PartElementComponent } from './part.js';

/** any element with role="group" and a name (aria-label); it is the part */
export declare const FilterRules: PartComponent<'filter-rules', 'div'>;
/** a p with role="status": the whole filter in words. data-text: the sentence, with {rules} in the place of the rules. data-none: what it says with no rule. In the markup it has the words of the rules that are there */
export declare const FilterRulesSentence: PartElementComponent<'filter-rules', 'p'>;
/** round all groups; empty when there is no rule */
export declare const FilterRulesGroups: PartElementComponent<'filter-rules', 'div'>;
/** rules that all must be true. Two groups: one of them must be */
export declare const FilterRulesGroup: PartElementComponent<'filter-rules', 'div'>;
/** in each group, first: the word between two groups. The library hides it in the first one */
export declare const FilterRulesOr: PartElementComponent<'filter-rules', 'p'>;
/** one line: a word, what it is about, the test and the value, and the button that takes it away */
export declare const FilterRulesRule: PartElementComponent<'filter-rules', 'div'>;
/** the word before the first rule of a group */
export declare const FilterRulesWhere: PartElementComponent<'filter-rules', 'span'>;
/** the word before each other rule. The sentence takes it, and or, from here */
export declare const FilterRulesAnd: PartElementComponent<'filter-rules', 'span'>;
/** a native select with a name: what the rule is about. data-say on an option: how it stands in the sentence, "the price" */
export declare const FilterRulesWhat: PartElementComponent<'filter-rules', 'select'>;
/** a span round test and value: the library puts those of the kind there */
export declare const FilterRulesRest: PartElementComponent<'filter-rules', 'span'>;
/** a native select with a name. data-say on an option, as in what; data-alone: this test asks for no value, as "has no name" */
export declare const FilterRulesTest: PartElementComponent<'filter-rules', 'select'>;
/** a native input or select with a name. autocomplete="off" on it, on what and on test: on the way back in the history the browser would mix old values with other tests */
export declare const FilterRulesValue: PartElementComponent<'filter-rules', 'input'>;
/** a native button in the rule with a name: takes the rule away */
export declare const FilterRulesRemove: PartElementComponent<'filter-rules', 'button'>;
/** a native button in the group: one more rule here, joined with and */
export declare const FilterRulesMore: PartElementComponent<'filter-rules', 'button'>;
/** round the two buttons under the groups */
export declare const FilterRulesFoot: PartElementComponent<'filter-rules', 'div'>;
/** a native button: one more group, joined with or */
export declare const FilterRulesOther: PartElementComponent<'filter-rules', 'button'>;
/** a native button with hidden: it stands there alone while there is no rule */
export declare const FilterRulesFirst: PartElementComponent<'filter-rules', 'button'>;
/** a template with one group and one rule in it, and an empty rest: each new one is a copy of it */
export declare const FilterRulesNew: PartElementComponent<'filter-rules', 'template'>;
/** a template for each option of what, with its value in data-value: the test and the value that go with it */
export declare const FilterRulesKind: PartElementComponent<'filter-rules', 'template'>;
