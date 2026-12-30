[Lists and data](../components.md#lists-and-data)

# Row

(Done)

One line of a list: a name, and one small fact at the other side. The eye goes down the names to find one.

It works, each theme draws it, and no change is planned.

## The component

### A day, and where one is in it

**Good.** Names under each other, times under each other, and one line is now.

row.day.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
/* a theme draws the state. With no theme this line does */
[aria-current="true"] { font-weight: bold; }
</style>

<ul data-el="list" role="list">
<li data-part="row" data-el="row"><span data-el="name">Bread in the oven</span> <span data-el="meta">07:30</span></li>
<li data-part="row" data-el="row" aria-current="true"><span data-el="name">Market</span> <span data-el="meta">09:00</span></li>
<li data-part="row" data-el="row"><span data-el="name">Soup for six</span> <span data-el="meta">18:30</span></li>
</ul>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Row from armory to build: [what you want]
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

- A list of things of one kind, each with a time, an age or a count (Seen in [ram www/js/app.js](https://github.com/apcanario/ram/blob/95a79eb/www/js/app.js): `lookInParked()`, a list of tasks with the age of each and a button "+ add")
- The parts of a long thing, with a mark at the one where a person is (Seen in [learning kit/mdcourse.py](https://github.com/apcanario/learning/blob/9daef92f/kit/mdcourse.py): seclist, the sections of a unit; `kit/shell.js` writes `aria-current="step"` there)
- A word and what it means, in a long list (Seen in [wado-ryu site/index.html](https://github.com/apcanario/wado-ryu/blob/5b5b03a/site/index.html): `GlossaryView()`, a term over its meaning)

### Not when

- One of the lines is chosen, and the page beside it is about that one
  
  **Then: [List to select](../parts/list-to-select.md)**. It holds which one is chosen, and one goes through it with the arrows.
- There are a few things, and each needs a sentence
  
  **Then: [Card](../parts/card.md)**. A row has place for a name and one fact.
- There are two facts or more for each, and a person compares them
  
  **Then: [Table](../parts/table.md)**. A table says which number is what, and a screen reader reads the head of the column.
- A line opens and shows more under it
  
  **Then: [Disclosure](../parts/disclosure.md)**. A row has no body and does not say that it is open.
- A person drags the lines into another order
  
  **Then: [Edit list](../parts/edit-list.md)**. No component moves a line with a drag. That one has two buttons in the line, up and down, for a finger and for a keyboard.
- One of the lines is chosen, as a setting
  
  **Then: [Choice](../parts/choice.md)**. `aria-current` says where a person is, and not what they picked.
- A tap on the line says that it is done
  
  **Then: [Tick row](../parts/tick-row.md)**. A row is read; that component is a button that changes at once, and goes back when the app cannot write it.
- The list is long, and only the newest lines of each group matter
  
  **Then: [Grouped list](../parts/grouped-list.md)**. Rows alone are all in sight; that component shows the first of them and a button for the rest.
- A person changes the names, the order or the number of the lines
  
  **Then: [Edit list](../parts/edit-list.md)**. A row is read, and nothing in it can be written.

**Other components send you here when**

- There are many, and a person looks for one by its name or its number (Rather than [Card](card.md): in lines the names stand under each other, and the eye goes down; cards make it jump)
- The rows are there to be read (Rather than [Edit list](edit-list.md): a field says that the words can change)
- All rows have the same weight (Rather than [Grouped list](grouped-list.md): steps or an index must not hide their end)
- Each row leads to a page with an address (Rather than [List to select](list-to-select.md): that is a link: it opens in a new window too, and the browser knows the way back)
- There are many things with one fact each (Rather than [Record facts](record-facts.md): a list is read from top to bottom)
- Each row has one value and no scale (Rather than [Role rows](role-rows.md): with no scale the marks and the key say nothing)
- There are less than 30 things (Rather than [Sphere](sphere.md): all of them can be read in a list)
- There is one fact for each thing (Rather than [Table](table.md): a list is read faster, and it fits on a phone)
- There is one fact for each thing (Rather than [Work table](work-table.md): a list is read faster, and it fits on a phone)
- Each thing has more than a line, and opens (Rather than [Glossary](glossary.md): here nothing opens: all that one reads is in the list)

## How to use it

### Your app gives

- A native ul, or ol when the order counts, with li in it
- One link or one button in a line that does something: the line itself hears no tap
- `aria-current="true"` on the one line that is now
- A line of words in the place of the list, when it is empty

**The markup alone, with no script**

row.html:

```html
<ul data-el="list">
<li data-part="row" data-el="row"><span data-el="name">Stretch</span><span data-el="meta">07:30</span></li>
<li data-part="row" data-el="row" aria-current="true"><span data-el="name">Write</span><span data-el="meta">09:00</span></li>
<li data-part="row" data-el="row"><span data-el="name">Long run</span><span data-el="meta">18:30</span></li>
</ul>
```

## Get the most out of it

### Words

- The name comes first, and its first word is the one that a person looks for
- The fact is short, and in the same form in each line: "07:30", "2 d"
- No full stop

### Limits

- No code: no line that is chosen, moved or swiped
- A long name breaks or is cut as the theme says; two long words at both sides are not tried in each theme
- A list of some hundred lines is not tried: nothing here draws only the rows that one sees
- The themes are not tested from right to left
- No person has tested it with a screen reader

### Three numbers in one line

**Not so.** Nobody knows what 12, 3 and 40 are: that is a table with a head.

row.bad-table.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<ul data-el="list" role="list">
<li data-part="row" data-el="row"><span data-el="name">Apples</span> <span data-el="meta">12 · 3 · 40</span></li>
<li data-part="row" data-el="row"><span data-el="name">Pears</span> <span data-el="meta">8 · 5 · 25</span></li>
<li data-part="row" data-el="row"><span data-el="name">Plums</span> <span data-el="meta">30 · 2 · 60</span></li>
</ul>
```

### Beside it

[List to select](../parts/list-to-select.md), [Card](../parts/card.md), [Disclosure](../parts/disclosure.md), [Record facts](../parts/record-facts.md)

## Keys and access

- It is a native list: a screen reader says how many lines it has
- The line that is now is heard as current
- Safari does not say that a ul is a list when a theme takes its bullets away: write `role="list"` on it if the number of lines counts

## What it is made of

### Elements

- **list**: ul or ol
- **row**: li; it is the component. One that acts has one a or button in it
- **name**: the words
- **meta**: optional: a time or a count

#### Takes

- **`--row-move`**: how the colours of a row that acts change, as a transition of background-color and color: of the theme

### States

- **rest**: as it is
- **current**: `[aria-current="true"]`
- **when it holds an a or a button**: hover, focus, pressed and disabled as button
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

None.

### Rules

#### The library never

- has code for it: the contract is this file

#### A theme draws

- the line between rows, or the space
- current in more than its colour
- name and meta that do not meet at 320 px
- a hit area of 44 by 44 px or more for a row that acts
- text at 4.5:1

### Status

- **State**: (Done)
- **Since**: [`361cd11`](https://github.com/apcanario/toolkit/commit/361cd11), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
