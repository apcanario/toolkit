[Lists and data](../components.md#lists-and-data)

# Filter rules

(In progress)

A filter that a person builds from rules with "and" and "or", and reads as one sentence.

It works, but not each theme draws it yet.

## The component

### Customers of a town

**Good.** The list follows each change, and the sentence says why these are there.

filter-rules.customers.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/filter-rules.css">
<style>[data-el="group"] { border-top: 2px solid; padding: 8px 0; } [data-el="rule"] { gap: 8px; padding: 4px 0; } select, input, button { min-height: 44px; min-width: 44px; box-sizing: border-box; font: inherit; } [data-el="remove"]::before { content: "×"; }</style>

<div data-part="filter-rules" data-el="filter-rules" id="rules" role="group" aria-label="Filter the customers">
<p data-el="sentence" role="status" data-text="Customers where {rules}" data-none="All customers">Customers where the town is Porto</p>
<div data-el="groups">
<div data-el="group">
<p data-el="or" hidden>or</p>
<div data-el="rule"><span data-el="where">Where</span><span data-el="and" hidden>and</span>
<select data-el="what" autocomplete="off" aria-label="What"><option value="town" data-say="the town" selected>Town</option><option value="last" data-say="the last order">Last order</option></select>
<span data-el="rest"><select data-el="test" autocomplete="off" aria-label="How"><option value="is">is</option><option value="not">is not</option></select><select data-el="value" autocomplete="off" aria-label="Town"><option>Porto</option><option>Braga</option></select></span>
<button type="button" data-el="remove" aria-label="Take away"></button></div>
<button type="button" data-el="more">And one more</button>
</div>
</div>
<div data-el="foot"><button type="button" data-el="other">Or something else</button><button type="button" data-el="first" hidden>Add a rule</button></div>
<template data-el="new"><div data-el="group">
<p data-el="or">or</p>
<div data-el="rule"><span data-el="where">Where</span><span data-el="and" hidden>and</span>
<select data-el="what" autocomplete="off" aria-label="What"><option value="town" data-say="the town">Town</option><option value="last" data-say="the last order">Last order</option></select>
<span data-el="rest"></span>
<button type="button" data-el="remove" aria-label="Take away"></button></div>
<button type="button" data-el="more">And one more</button>
</div></template>
<template data-el="kind" data-value="town"><select data-el="test" autocomplete="off" aria-label="How"><option value="is">is</option><option value="not">is not</option></select><select data-el="value" autocomplete="off" aria-label="Town"><option>Porto</option><option>Braga</option></select></template>
<template data-el="kind" data-value="last"><select data-el="test" autocomplete="off" aria-label="How"><option value="before">is before</option><option value="after">is after</option><option value="none" data-alone data-say="is not known">never came</option></select><input data-el="value" autocomplete="off" type="date" aria-label="Day"></template>
</div>
<ul id="found"></ul>
<script type="module">
import './lib/filter-rules.js';
import { mount } from './lib/core.js';

const CUSTOMERS = [['Mill Bakery', 'Porto', '2026-11-02'], ['Quay kiosk', 'Porto', ''], ['Harbour School', 'Braga', '2026-12-10'], ['West Clinic', 'Braga', '2025-06-01']].map(([name, town, last]) => ({ name, town, last }));
const TESTS = { is: (has, value) => has === value, not: (has, value) => has !== value, before: (has, value) => has !== '' && has < value, after: (has, value) => has > value, none: has => has === '' };
// one group must be true, and in it each rule. With no rule all of them are there
const show = rules => document.getElementById('found').replaceChildren(...CUSTOMERS.filter(one => !rules.length || rules.some(group => group.every(({ what, test, value }) => TESTS[test](one[what], value)))).map(one => { const li = document.createElement('li'); li.textContent = one.name; return li; }));

mount(document);
document.getElementById('rules').addEventListener('partchange', e => { if (e.detail.does !== 'add') show(e.detail.rules); });
show([[{ what: 'town', test: 'is', value: 'Porto' }]]);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Filter rules from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py filter-rules --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`filter-rules.js`](../try/lib/filter-rules.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`filter-rules.css`](../try/lib/filter-rules.css)

Then put an example into an empty page beside `lib/`, and serve the folder: `python3 -m http.server`. A browser loads no module from a file that is opened by itself. “Copy a whole page”, over the live component, has this page round the example already.

index.html:

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A page</title>
</head>
<body>
<!-- the example -->
</body>
</html>
```

## Why use it

### Use it when

- The question needs an "or": all that is open and large, and each one of this customer (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Filter rules": with "and" and "or")
- A filter is saved, and another person must understand what it does (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-18/README.md), under AR-18.34: a saved filter is read as a sentence)

### Not when

- A few filters are enough, and all of them are true together
  
  **Then: [Table bar](../parts/table-bar.md)**. One press for each, and what is on stands there as a tag.
- A person looks for one record by its name
  
  **Then: [Search](../parts/search.md)**. A word is quicker than a rule.
- There is one thing to filter by
  
  **Then: [Select](../parts/select.md)**. A list with "all" on top needs no rule.

**Other components send you here when**

- The filter needs an "or", or a person saves it (Rather than [Table bar](table-bar.md): it is built from rules, and it is read as one sentence)

## How to use it

### Your app gives

- For each thing one can ask about: its tests, and a field for the value
- How each of them stands in the sentence: "the price", and not "Price"
- The filter itself: the rules come as data, and the records are yours
- The same check on the server
- A place where a filter is saved, if it is

**The markup alone, with no script**

filter-rules.html:

```html
<div data-part="filter-rules" data-el="filter-rules" role="group" aria-label="Filter the invoices">
<p data-el="sentence" role="status" data-text="Invoices where {rules}" data-none="All invoices">Invoices where the price is more than 100 and the state is open, or the customer is Mill Bakery</p>
<div data-el="groups">
<div data-el="group">
<p data-el="or" hidden>or</p>
<div data-el="rule"><span data-el="where">Where</span><span data-el="and" hidden>and</span>
<select data-el="what" autocomplete="off" aria-label="What"><option value="price" data-say="the price" selected>Price</option><option value="state" data-say="the state">State</option><option value="customer" data-say="the customer">Customer</option></select>
<span data-el="rest"><select data-el="test" autocomplete="off" aria-label="How"><option value="more">is more than</option><option value="less">is less than</option></select><input data-el="value" autocomplete="off" type="number" min="0" step="any" aria-label="Price" value="100"></span>
<button type="button" data-part="button" data-sign="cross" data-el="remove" aria-label="Take away"></button></div>
<div data-el="rule"><span data-el="where" hidden>Where</span><span data-el="and">and</span>
<select data-el="what" autocomplete="off" aria-label="What"><option value="price" data-say="the price">Price</option><option value="state" data-say="the state" selected>State</option><option value="customer" data-say="the customer">Customer</option></select>
<span data-el="rest"><select data-el="test" autocomplete="off" aria-label="How"><option value="is">is</option><option value="not">is not</option></select><select data-el="value" autocomplete="off" aria-label="State"><option>open</option><option>paid</option><option>late</option></select></span>
<button type="button" data-part="button" data-sign="cross" data-el="remove" aria-label="Take away"></button></div>
<button type="button" data-part="button" data-el="more">And one more</button>
</div>
<div data-el="group">
<p data-el="or">or</p>
<div data-el="rule"><span data-el="where">Where</span><span data-el="and" hidden>and</span>
<select data-el="what" autocomplete="off" aria-label="What"><option value="price" data-say="the price">Price</option><option value="state" data-say="the state">State</option><option value="customer" data-say="the customer" selected>Customer</option></select>
<span data-el="rest"><select data-el="test" autocomplete="off" aria-label="How"><option value="is">is</option><option value="has">has in its name</option><option value="none" data-alone>has no name</option></select><input data-el="value" autocomplete="off" type="text" aria-label="Customer" value="Mill Bakery"></span>
<button type="button" data-part="button" data-sign="cross" data-el="remove" aria-label="Take away"></button></div>
<button type="button" data-part="button" data-el="more">And one more</button>
</div>
</div>
<div data-el="foot"><button type="button" data-part="button" data-el="other">Or something else</button><button type="button" data-part="button" data-el="first" hidden>Add a rule</button></div>
<template data-el="new"><div data-el="group">
<p data-el="or">or</p>
<div data-el="rule"><span data-el="where">Where</span><span data-el="and" hidden>and</span>
<select data-el="what" autocomplete="off" aria-label="What"><option value="price" data-say="the price">Price</option><option value="state" data-say="the state">State</option><option value="customer" data-say="the customer">Customer</option></select>
<span data-el="rest"></span>
<button type="button" data-part="button" data-sign="cross" data-el="remove" aria-label="Take away"></button></div>
<button type="button" data-part="button" data-el="more">And one more</button>
</div></template>
<template data-el="kind" data-value="price"><select data-el="test" autocomplete="off" aria-label="How"><option value="more">is more than</option><option value="less">is less than</option></select><input data-el="value" autocomplete="off" type="number" min="0" step="any" aria-label="Price"></template>
<template data-el="kind" data-value="state"><select data-el="test" autocomplete="off" aria-label="How"><option value="is">is</option><option value="not">is not</option></select><select data-el="value" autocomplete="off" aria-label="State"><option>open</option><option>paid</option><option>late</option></select></template>
<template data-el="kind" data-value="customer"><select data-el="test" autocomplete="off" aria-label="How"><option value="is">is</option><option value="has">has in its name</option><option value="none" data-alone>has no name</option></select><input data-el="value" autocomplete="off" type="text" aria-label="Customer"></template>
</div>
```

## Get the most out of it

### Words

- Read the sentence aloud, for each test once: "the price is more than 100"
- A test is a verb with its word: "is more than", and no sign as ">"
- With no rule it says what is there: "All invoices"
- The button that takes a rule away says so: "Take away". Which rule it is comes from the component

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- "and" stands in a group and "or" between groups. "A or B, and C" has to be written as two groups, with C in both
- The sentence has the order thing, test, value. A language that says it in another order needs its own sentence
- One value for each rule: "between 10 and 20" is two rules
- No way back for a rule that was taken away
- With no script the rules that are there can be read, and nothing changes
- No person has tested it with a screen reader

### One thing with two answers

**Not so.** Paid or not paid is one press. Here it takes three fields.

filter-rules.bad-one.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/filter-rules.css">
<style>[data-el="group"] { border-top: 2px solid; padding: 8px 0; } [data-el="rule"] { gap: 8px; padding: 4px 0; } select, input, button { min-height: 44px; min-width: 44px; box-sizing: border-box; font: inherit; } [data-el="remove"]::before { content: "×"; }</style>

<div data-part="filter-rules" data-el="filter-rules" id="rules" role="group" aria-label="Filter the invoices">
<p data-el="sentence" role="status" data-text="Invoices where {rules}" data-none="All invoices">Invoices where paid is yes</p>
<div data-el="groups">
<div data-el="group">
<p data-el="or" hidden>or</p>
<div data-el="rule"><span data-el="where">Where</span><span data-el="and" hidden>and</span>
<select data-el="what" autocomplete="off" aria-label="What"><option value="paid" data-say="paid" selected>Paid</option></select>
<span data-el="rest"><select data-el="test" autocomplete="off" aria-label="How"><option value="is">is</option></select><select data-el="value" autocomplete="off" aria-label="Paid"><option>yes</option><option>no</option></select></span>
<button type="button" data-el="remove" aria-label="Take away"></button></div>
<button type="button" data-el="more">And one more</button>
</div>
</div>
<div data-el="foot"><button type="button" data-el="other">Or something else</button><button type="button" data-el="first" hidden>Add a rule</button></div>
<template data-el="new"><div data-el="group">
<p data-el="or">or</p>
<div data-el="rule"><span data-el="where">Where</span><span data-el="and" hidden>and</span>
<select data-el="what" autocomplete="off" aria-label="What"><option value="paid" data-say="paid">Paid</option></select>
<span data-el="rest"></span>
<button type="button" data-el="remove" aria-label="Take away"></button></div>
<button type="button" data-el="more">And one more</button>
</div></template>
<template data-el="kind" data-value="paid"><select data-el="test" autocomplete="off" aria-label="How"><option value="is">is</option></select><select data-el="value" autocomplete="off" aria-label="Paid"><option>yes</option><option>no</option></select></template>
</div>
<script type="module">
import './lib/filter-rules.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Table bar](../parts/table-bar.md), [Tag](../parts/tag.md), [Form](../parts/form.md), [Select](../parts/select.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: field after field, the cross, the buttons |
| `Enter, Space` | native, on a button: adds a rule, or takes one away. A key that is held does it one time |

- The filter is heard as one sentence after each change, and not letter by letter
- Each rule is a group that has its own words as its name
- The button that takes a rule away says which one
- The focus is never lost: after a rule went it is on the next one

## What it is made of

### Elements

- **filter-rules**: any element with `role="group"` and a name (`aria-label`); it is the component
- **sentence**: a p with `role="status"`: the whole filter in words. `data-text`: the sentence, with {rules} in the place of the rules. `data-none`: what it says with no rule. In the markup it has the words of the rules that are there
- **groups**: round all groups; empty when there is no rule
- **group**: rules that all must be true. Two groups: one of them must be
- **or**: in each group, first: the word between two groups. The library hides it in the first one
- **rule**: one line: a word, what it is about, the test and the value, and the button that takes it away
- **where**: the word before the first rule of a group
- **and**: the word before each other rule. The sentence takes it, and or, from here
- **what**: a native select with a name: what the rule is about. `data-say` on an option: how it stands in the sentence, "the price"
- **rest**: a span round test and value: the library puts those of the kind there
- **test**: a native select with a name. `data-say` on an option, as in what; `data-alone`: this test asks for no value, as "has no name"
- **value**: a native input or select with a name. `autocomplete="off"` on it, on what and on test: on the way back in the history the browser would mix old values with other tests
- **remove**: a native button in the rule with a name: takes the rule away
- **more**: a native button in the group: one more rule here, joined with and
- **foot**: round the two buttons under the groups
- **other**: a native button: one more group, joined with or
- **first**: a native button with hidden: it stands there alone while there is no rule
- **new**: a template with one group and one rule in it, and an empty rest: each new one is a copy of it
- **kind**: a template for each option of what, with its value in `data-value`: the test and the value that go with it

#### Layout

`filter-rules.css`: a rule is one line in columns from 620 px on; with less room two lines: what it is about beside its word, and under them the test and the value

#### The rule

in a group all rules must be true, and of the groups one: so a sentence with "and" and "or" has one meaning, and nobody chooses which goes first. A rule with no value yet does not count and is not in the sentence. After a rule went the focus is on the cross of the next one; a new one has it in its first field. A reset of the form gives the fields of the markup their first values, and the app hears the rules of then; rules that came or went stay so

### States

- **rest**: as it is
- **hover**: a field or a button: `:hover`
- **focus**: `:focus-visible`
- **pressed**: a button: `:active`
- **no rule**: groups is empty, and first is there
- **no value**: value has hidden: the test asks for none
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {does, rules, sentence}. does: "change", when the rules that count are other ones: rules is a list for each group, [[{what, test, value}]], and sentence the words. A letter that is typed counts after 600 ms, or when one leaves the field. does: "remove", with {group, rule} too, before one goes: rules and sentence are those without it. does: "add", with {group}, before an empty rule comes: it does not count until it has a value. does: "what", with `data-controlled` alone and with {group, rule, what}: the rule is about another thing now. Draw its tests; until then it does not count. `preventDefault()` on add and remove keeps things as they are; a value that is typed stays typed

#### Calls

- **`read(el)`**: the rules of now, [[{what, test, value}]]: those that are ready
- **`say(el)`**: the same as a sentence
- **fill(el, rules)**: puts these rules there, for a filter that was saved. No event comes. It gives back a list of the rules whose thing, test or value is not in the lists any more: they are left out, so say it to the person

```js
import { read, say, fill } from './lib/filter-rules.js';
```

### Rules

#### The library never

- filters the records: the app does
- makes a field that is in no template
- writes a word that the app did not give, but for the day of a date
- stores the rules

#### The library writes

- hidden on or, where, and, value, other and first
- role and `aria-label` on a rule, its own words; `aria-describedby` on remove and more, and an id on a rule that has none
- the words of sentence
- copies of the templates in groups and in rest

#### When your app draws the state (data-controlled)

the app draws the rules from what `partchange` says, and writes all of these. The library sends `partchange`, and does not move the focus

#### A theme draws

- the sentence as what one reads first
- where one group ends and the next begins, in more than colour
- fields that look as fields, with an edge of 3:1
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`2811390c`](https://github.com/apcanario/toolkit/commit/2811390c), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-17/short-list.md, the line "Filter rules": with "and" and "or". No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
