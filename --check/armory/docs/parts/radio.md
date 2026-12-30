[Inputs and selection](../components.md#inputs-and-selection)

# Radio

(Done)

One of a few answers, with all of them in sight and words beside each.

It works, each theme draws it, and no change is planned.

## The component

### When to say it

**Good.** Three answers in sight, one of them is on, and the words can be tapped.

radio.remind.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<fieldset data-part="radio" data-el="set">
<legend data-el="label">Remind me</legend>
<label data-el="item"><input data-el="box" type="radio" name="when" value="0"><span data-el="words">When it starts</span></label>
<label data-el="item"><input data-el="box" type="radio" name="when" value="10" checked><span data-el="words">10 minutes before</span></label>
<label data-el="item"><input data-el="box" type="radio" name="when" value="60"><span data-el="words">1 hour before</span></label>
</fieldset>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Radio from armory to build: [what you want]
```

## Install

This component has no script: it is markup, and a theme draws it. It needs one file, [lib.css](../try/lib/lib.css).

Then put an example into an empty page beside `lib/`. “Copy a whole page”, over the live component, has this page round the example already.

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

- A person picks one of a few answers in a form, and each needs some words (A pattern of [WAI-ARIA: radio](https://www.w3.org/WAI/ARIA/apg/patterns/radio/))

### Not when

- The values are short, stand beside each other and act at once
  
  **Then: [Choice](../parts/choice.md)**. It is the same group with less place, and a tap acts now; radios have room for words, and `required`.
- There are more than about seven, or the list grows
  
  **Then: [Select](../parts/select.md)**. A long column of circles pushes the rest of the form away.
- More than one can be on
  
  **Then: [Checkbox](../parts/checkbox.md)**. A radio that is on goes off only when another one goes on.
- It is one thing that is on or off
  
  **Then: [Checkbox](../parts/checkbox.md)**. Two radios with yes and no are one box.

**Other components send you here when**

- Only one of them can be on (Rather than [Checkbox](checkbox.md): two boxes that turn each other off do what nobody expects of a box)
- A form must have an answer, and none is chosen at the start (Rather than [Choice](choice.md): radios have required, and the browser stops the form; a choice has no error of its own)
- Each answer needs some words before one can pick it (Rather than [Select](select.md): an option has one short line, and it is out of sight until one opens the list)
- The answers are no steps from bad to good (Rather than [Stars](stars.md): a star says more or less of one thing, and nothing else)
- The two values have names of their own (Rather than [Switch field](switch-field.md): "By post" and "by hand": nobody can say which of them is "on", and both go out with the form)
- It is an answer in a form (Rather than [List to select](list-to-select.md): radios go out with the form and can be required; this value is for the page alone)

## How to use it

### Your app gives

- A native input in a label, with its words: a tap on the words counts too
- A fieldset with a legend that asks the question
- One name for all inputs of the set, and a value on each
- One that is on at the start, when there is a good answer; if not, required and none

**The markup alone, with no script**

radio.html:

```html
<fieldset data-part="radio" data-el="set">
<legend data-el="label">Remind me</legend>
<label data-el="item"><input data-el="box" type="radio" name="when" value="0"><span data-el="words">When it starts</span></label>
<label data-el="item"><input data-el="box" type="radio" name="when" value="10" checked><span data-el="words">10 minutes before</span></label>
<label data-el="item"><input data-el="box" type="radio" name="when" value="60"><span data-el="words">1 hour before</span></label>
</fieldset>
```

## Get the most out of it

### Words

- The legend is the question: "Remind me"
- The answers have one form, and the usual one comes first
- No answer needs another one to be understood

### Limits

- No public app runs on this component yet
- Nobody can go back to none of them
- No error of its own: with required the browser shows one, in its own words
- The themes are not tested from right to left
- No person has tested it with a screen reader

### No name for the set

**Not so.** Each input has a name of its own: all three can be on, and nobody can turn one off.

radio.bad-name.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<fieldset data-part="radio" data-el="set">
<legend data-el="label">Remind me</legend>
<label data-el="item"><input data-el="box" type="radio" name="when-0" value="0"><span data-el="words">When it starts</span></label>
<label data-el="item"><input data-el="box" type="radio" name="when-10" value="10"><span data-el="words">10 minutes before</span></label>
<label data-el="item"><input data-el="box" type="radio" name="when-60" value="60"><span data-el="words">1 hour before</span></label>
</fieldset>
```

### Beside it

[Choice](../parts/choice.md), [Checkbox](../parts/checkbox.md), [Select](../parts/select.md), [Stars](../parts/stars.md)

## Keys and access

| Key | What it does |
|---|---|
| `all of them` | native: one tab stop, the arrows go and choose |

- It is heard as a radio button with its words, on or off, and how many there are
- The legend is read with it
- The set is one stop of the keyboard

## What it is made of

### Elements

- **set**: a fieldset; it is the component
- **label**: the legend: the question
- **item**: a label: it holds the box and its words, and all of it can be tapped
- **box**: an input of the type radio; all of one set have one name
- **words**: the name of the answer

### States

- **rest**: as it is
- **chosen**: `input:checked`
- **hover**: `item:hover`
- **focus**: `input:focus-visible`
- **pressed**: `item:active`
- **disabled**: `input:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **change**: native

### Rules

#### The library never

- has code for it: the contract is this file

#### A theme draws

- chosen and not chosen, so that one sees which is which without colour
- a mark that is not the one of the checkbox: it is round where the theme has round things, or it is full where the checkbox has a check
- a mark of 24 to 28 px, and an edge with 3:1
- a focus mark with 3:1 against the ground
- a height of 44 px or more for each item
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`ffec0da`](https://github.com/apcanario/toolkit/commit/ffec0da), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
