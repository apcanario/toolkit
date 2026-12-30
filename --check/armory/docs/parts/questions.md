[Reading and media](../components.md#reading-and-media)

# Questions

(Needs an update)

Questions that a person answers in their head, and then opens the answer.

It works, and it has a known fault or a planned change: the first of its [limits](#limits) says it.

## The component

### Two questions

**Good.** The question stays, the answer waits.

questions.two.html:

```html
<style>
summary { padding: 12px 0; }
</style>

<ol data-part="questions" data-el="questions">
<li data-el="question">Where is the state of a component?<details data-el="answer"><summary data-el="summary">Answer</summary><div data-el="body">In ARIA and in native attributes.</div></details></li>
<li data-el="question">Who draws it?<details data-el="answer"><summary data-el="summary">Model answer</summary><div data-el="body">The theme. The library has no colour.</div></details></li>
</ol>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Questions from armory to build: [what you want]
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

- A unit ends, and a person wants to know what stayed (Seen in [learning kit/mdcourse.py](https://github.com/apcanario/learning/blob/9daef92/kit/mdcourse.py): `history_html()`, ol.quiz with a details for each answer)

### Not when

- The page says right or wrong
  
  **Then: [Choice](../parts/choice.md)**. A person must choose an answer then, and the app must know the right one.
- They are questions of visitors with the answers of the site
  
  **Then: [Disclosure](../parts/disclosure.md)**. The question itself opens then; here it stays in view and the answer is what one waits for.
- The answer is written
  
  **Then: [Field](../parts/field.md)**. A text needs a field.

**Other components send you here when**

- A person tries to answer before they look (Rather than [Disclosure](disclosure.md): the question stays in view and is not the thing that one taps)

## How to use it

### Your app gives

- The questions and the answers, in the page: they work with no script

**The markup alone, with no script**

questions.html:

```html
<ol data-part="questions" data-el="questions">
<li data-el="question">Which month brings the flood?<details data-part="disclosure" data-el="answer"><summary data-el="summary">Answer</summary><div data-el="body">The third.</div></details></li>
<li data-el="question">What is older, the walls or the name?<details data-part="disclosure" data-el="answer"><summary data-el="summary">Answer</summary><div data-el="body">The walls.</div></details></li>
</ol>
```

## Get the most out of it

### Words

- The summary is "Answer", or "Model answer" when more than one is right
- A question ends with a question mark, or asks for a list

### Limits

- Each "Answer" sounds the same in a list of buttons: the question before it says which one
- One app has it
- Nothing is counted: an app that counts puts the component disclosure on the answers and listens to it

### An answer in sight

**Not so.** A person reads the answer before they think.

questions.bad-open.html:

```html
<ol data-part="questions" data-el="questions">
<li data-el="question">Who draws a component?<details data-el="answer" open><summary data-el="summary">Answer</summary><div data-el="body">The theme.</div></details></li>
</ol>
```

### Beside it

[Disclosure](../parts/disclosure.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter, Space` | native, on a summary |

- The number says which question it is, and the native block says if its answer is open

## What it is made of

### Elements

- **questions**: an ol; it is the component
- **question**: li: the words of the question, then its answer
- **answer**: a native details. With `data-part="disclosure"` on it the app hears each one that opens
- **summary**: says what opens: "Answer" or "Model answer"
- **body**: the answer

#### With

- disclosure: the answer, when the app counts or refuses

### States

- **to be answered**: `answer:not([open])`
- **answered**: `answer[open]`
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: of the component disclosure on an answer: {open}

### Rules

#### The library never

- has code for it: the contract is this file
- says right or wrong: a person asks themselves

#### A theme draws

- the question larger than its answer
- the number of the question
- a mark that shows open and closed
- an answer that does not move its question when it opens
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Needs an update)
- **Since**: [`12b62dc`](https://github.com/apcanario/toolkit/commit/12b62dc), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/learning at 9daef92: `kit/mdcourse.py`, ol.quiz with a details for each answer

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
