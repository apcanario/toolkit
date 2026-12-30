[Navigation](../components.md#navigation)

# Link

(Done)

Words that take a person to another place: a page, a part of a page, another site.

It works, each theme draws it, and no change is planned.

## The component

### In a text, alone, and to another site

**Good.** Each says where it goes when it is read alone, and the last one says that it leaves.

link.places.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-el="group">
<p data-el="text">A handpan has nine fields. <a data-part="link" data-el="link" href="#tuning">How they are tuned</a></p>
<a data-part="link" data-el="link" href="#recordings">All recordings</a>
<a data-part="link" data-el="link" href="https://www.w3.org/WAI/" rel="external">Help for all at w3.org</a>
</div>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Link from armory to build: [what you want]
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

- A tap goes to a page with an address of its own (A pattern of [WAI-ARIA: link](https://www.w3.org/WAI/ARIA/apg/patterns/link/))
- A thing in a list has a page of its own (Seen in [learning kit/build.py](https://github.com/apcanario/learning/blob/9daef92f/kit/build.py): `card()`, a course whose card is the link to it)

### Not when

- It does something and the address stays
  
  **Then: [Button](../parts/button.md)**. A person opens a link in a new window, copies it and sends it: nothing of that works with "Save".
- It opens more in the place where it is
  
  **Then: [Disclosure](../parts/disclosure.md)**. A link goes away from here.
- It goes between views of one thing in one place
  
  **Then: [Tabs](../parts/tabs.md)**. The views have no address.
- It goes back to the page that a person left days ago
  
  **Then: [Continue](../parts/continue.md)**. The address changes with each page that is read, and before the first one there is another way.

**Other components send you here when**

- A tap goes to another page or another address (Rather than [Button](button.md): a link can be opened in a new window, copied and sent; a button cannot)
- Each button goes to another page (Rather than [Button group](button-group.md): a page can be opened in a new window, and a button cannot)
- Each page has its own address (Rather than [Pager](pager.md): two links do it with no script, and can be opened in a new window)
- Each view is a page with its own address (Rather than [Tabs](tabs.md): the library never changes the address; a row of links in a nav does)
- A tap goes to a page with the details (Rather than [Disclosure](disclosure.md): a page has an address and room for a long text)
- It is long, or somebody sends its address to another person (Rather than [Sheet](sheet.md): a page has an address, and the way back of the browser goes to the place before)
- The details are as long as a page, or somebody sends their address (Rather than [Side panel](side-panel.md): a page has an address and the whole width)
- A tap on it opens a page (Rather than [Tag](tag.md): a tag goes nowhere)

## How to use it

### Your app gives

- A native a with an href that is right with no script
- `rel="external"` on one that leaves the site
- `data-visited`, when the app itself knows what a person has read

**The markup alone, with no script**

link.html:

```html
<div data-el="group">
<p data-el="text">Rain and a handpan for a long evening, from <a data-part="link" data-el="link" href="#slow-water">Slow water</a></p>
<a data-part="link" data-el="link" href="#recordings">All recordings</a>
<a data-part="link" data-el="link" href="#start" data-visited>How to start</a>
<a data-part="link" data-el="link" href="https://www.w3.org/WAI/" rel="external">Help for all at w3.org</a>
</div>
```

## Get the most out of it

### Words

- The words say where it goes: "All recordings", and not "here" or "more"
- One that leaves the site has the name of the site in its words: "Help for all at w3.org"
- In a text two to five words, and not the whole sentence

### Limits

- No public app runs on this component yet
- A theme can give a visited link another colour and nothing more: browsers do not let a page find out where a person was
- A new window is not opened, and the component does not warn of one
- The themes are not tested from right to left
- No person has tested it with a screen reader

### Click here

**Not so.** In a list of the links of the page there are two times "here".

link.bad-here.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<p data-el="text">For the opening hours click <a data-part="link" data-el="link" href="#hours">here</a>.</p>
<p>For the prices click <a data-part="link" data-el="link" href="#prices">here</a>.</p>
```

### Beside it

[Button](../parts/button.md), [Row](../parts/row.md), [Card](../parts/card.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter` | goes there (native) |

- It is heard as a link with its words, and some screen readers say that it was visited
- The sign of a link that leaves the site is drawn, and nobody hears it: so the name of the site is in the words

## What it is made of

### Elements

- **link**: an a with an href; it is the component
- **text**: optional: a line of text with a link in it
- **group**: optional: what holds them

#### Visited

a browser lets :visited change a colour and no more, and it does not say what it is. An app that knows itself what was read writes `data-visited`

### States

- **rest**: as it is
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **visited**: :visited, `[data-visited]`
- **leaves the site**: [rel~="external"]
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **click**: native

### Rules

#### The library never

- has code for it: the contract is this file
- opens a new window

#### A theme draws

- a line under it in a text: colour alone does not say that it is a link
- visited in another colour, with 4.5:1
- a sign beside one that leaves the site
- alone: a height of 44 px or more. In a text it has the height of its line
- a focus mark with 3:1 against the ground
- text at 4.5:1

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
