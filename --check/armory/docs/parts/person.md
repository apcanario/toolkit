[Lists and data](../components.md#lists-and-data)

# Person

(In progress)

A person or a firm as a small picture, or as the letters of the name when there is no picture.

It works, but not each theme draws it yet.

## The component

### Six on one order

**Good.** Three faces have room, and the button opens all six with their names. Those with no picture have letters. With the component popover the list hangs at the button; here the browser puts it in the middle.

person.order.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/person.css">
<style>[data-part="person"] { gap: 12px; } [data-el="face"] { width: 44px; height: 44px; background: #101014; color: #fff; } [data-el="group"] { gap: 4px; } [data-el="rest"] { min-width: 44px; min-height: 44px; } #all ul { margin: 0; padding: 12px; list-style: none; display: grid; gap: 8px; }</style>
<ul data-el="group" role="list" aria-label="On order 1042">
<li data-el="entry"><span data-part="person" data-el="person" data-alone><span data-el="face" aria-hidden="true"><span data-el="letters"></span><img data-el="picture" alt="" width="88" height="88" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88'%3E%3Cpath fill='%23d8433f' d='M0 0h88v88H0z'/%3E%3Cpath fill='%23101014' d='M60 30a19 19 0 1 1-38 0a19 19 0 0 1 38 0zM6 88V60h70v28z'/%3E%3C/svg%3E"></span><span data-el="text"><span data-el="name">Pedro</span></span></span></li>
<li data-el="entry"><span data-part="person" data-el="person" data-alone><span data-el="face" aria-hidden="true"><span data-el="letters"></span></span><span data-el="text"><span data-el="name">Night Shift</span></span></span></li>
<li data-el="entry"><span data-part="person" data-el="person" data-alone><span data-el="face" aria-hidden="true"><span data-el="letters"></span></span><span data-el="text"><span data-el="name">Front Desk</span></span></span></li>
<li data-el="entry"><button type="button" data-el="rest" popovertarget="all" aria-label="+3, show all 6">+3</button></li>
</ul>
<div id="all" popover role="dialog" aria-label="All on order 1042"><ul role="list">
<li><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters"></span><img data-el="picture" alt="" width="88" height="88" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88'%3E%3Cpath fill='%23d8433f' d='M0 0h88v88H0z'/%3E%3Cpath fill='%23101014' d='M60 30a19 19 0 1 1-38 0a19 19 0 0 1 38 0zM6 88V60h70v28z'/%3E%3C/svg%3E"></span><span data-el="text"><span data-el="name">Pedro</span><span data-el="more">Owner</span></span></span></li>
<li><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters"></span></span><span data-el="text"><span data-el="name">Night Shift</span><span data-el="more">Bakes</span></span></span></li>
<li><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters"></span></span><span data-el="text"><span data-el="name">Front Desk</span><span data-el="more">Answers the phone</span></span></span></li>
<li><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters"></span></span><span data-el="text"><span data-el="name">Mill Bakery</span><span data-el="more">Customer</span></span></span></li>
<li><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters"></span></span><span data-el="text"><span data-el="name">River Transport</span><span data-el="more">Drives</span></span></span></li>
<li><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters"></span></span><span data-el="text"><span data-el="name">Store Room</span><span data-el="more">Packs</span></span></span></li>
</ul></div>
<script type="module">
  import "./lib/person.js";
  import { mount } from "./lib/core.js";
  mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Person from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py person --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`person.js`](../try/lib/person.js)
- [`lib.css`](../try/lib/lib.css)
- [`person.css`](../try/lib/person.css)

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

- A list or a record says who did it or who has it, and one looks for the same face again (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Person as a small picture": stands for a person or a thing with a small picture, letters or an icon)
- Some people are on one thing, and there is no room for all the names (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Person as a small picture": a group, and +n for the rest that opens a list)

### Not when

- The name alone is enough, as in a table with one name in each row
  
  **Then: Nothing here**. Write the name: letters beside it say it a second time.
- The picture is what one came for
  
  **Then: [Gallery](../parts/gallery.md)**. Here it is as small as a button.
- It says how a thing stands
  
  **Then: [State](../parts/state.md)**. That is a word with a sign, and nobody's face.
- One can take it away or filter by it
  
  **Then: [Tag](../parts/tag.md)**. A tag has a button for that.

## How to use it

### Your app gives

- The name as text, also where only the face is seen
- The picture, small and square, with an empty alt
- A list with all the names where a group shows only faces
- The link round it, when it leads to the person

**The markup alone, with no script**

person.html:

```html
<span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">P</span><img data-el="picture" alt="" width="88" height="88" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88'%3E%3Cpath fill='%23d8433f' d='M0 0h88v88H0z'/%3E%3Cpath fill='%23101014' d='M60 30a19 19 0 1 1-38 0a19 19 0 0 1 38 0zM6 88V60h70v28z'/%3E%3C/svg%3E"></span><span data-el="text"><span data-el="name">Pedro</span><span data-el="more">Owner of the shop</span></span></span>
<span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">MB</span></span><span data-el="text"><span data-el="name">Mill Bakery</span><span data-el="more">Customer</span></span></span>
<span data-part="person" data-el="person" data-nobody><span data-el="face" aria-hidden="true"></span><span data-el="text"><span data-el="name">Nobody yet</span><span data-el="more">Who takes this order?</span></span></span>
<ul data-el="group" role="list" aria-label="On this order">
<li data-el="entry"><span data-part="person" data-el="person" data-alone><span data-el="face" aria-hidden="true"><span data-el="letters">P</span><img data-el="picture" alt="" width="88" height="88" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88'%3E%3Cpath fill='%23d8433f' d='M0 0h88v88H0z'/%3E%3Cpath fill='%23101014' d='M60 30a19 19 0 1 1-38 0a19 19 0 0 1 38 0zM6 88V60h70v28z'/%3E%3C/svg%3E"></span><span data-el="text"><span data-el="name">Pedro</span></span></span></li>
<li data-el="entry"><span data-part="person" data-el="person" data-alone><span data-el="face" aria-hidden="true"><span data-el="letters">NS</span></span><span data-el="text"><span data-el="name">Night Shift</span></span></span></li>
<li data-el="entry"><span data-part="person" data-el="person" data-alone><span data-el="face" aria-hidden="true"><span data-el="letters">FD</span></span><span data-el="text"><span data-el="name">Front Desk</span></span></span></li>
<li data-el="entry"><button type="button" data-el="rest" aria-label="+3, show all 6">+3</button></li>
</ul>
```

## Get the most out of it

### Words

- The name as the person writes it
- Under it one short line: "Customer", "Answers the phone"
- For nobody a word and no empty place: "Nobody yet"

### Limits

- No app has it yet, and only the theme rcl draws it (`ui/lib/undrawn.json`)
- Two people can have the same letters: only the name says who it is
- Before the script runs the letters are what the server wrote
- In a script that joins its letters, and in a firm with a word in brackets at the end, write `data-letters` yourself
- An svg as a picture needs its own width and height, or the browser says that it is not there
- No person has tested it with a screen reader

### Letters alone

**Not so.** Nobody knows who NS is: the title comes for a mouse alone. Write the name beside it, or give a list that has it.

person.bad-alone.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/person.css">
<style>[data-part="person"] { gap: 12px; } [data-el="face"] { width: 44px; height: 44px; background: #101014; color: #fff; }</style>
<p>Who bakes tonight?</p>
<span data-part="person" data-el="person" data-alone title="Night Shift"><span data-el="face" aria-hidden="true"><span data-el="letters">NS</span></span><span data-el="text"><span data-el="name">Night Shift</span></span></span>
<script type="module">
  import "./lib/person.js";
  import { mount } from "./lib/core.js";
  mount(document);
</script>
```

### Beside it

[Comments](../parts/comments.md), [Popover](../parts/popover.md), [Tag](../parts/tag.md), [State](../parts/state.md), [History](../parts/history.md), [List to select](../parts/list-to-select.md), [File preview](../parts/file-preview.md)

## Keys and access

- The name is heard one time: the picture and the letters are hidden from a screen reader
- A group is heard as a list with its name and how many are in it
- The button for the rest says what it opens

## What it is made of

### Elements

- **person**: a span; it is the component. With an id when the app draws all of it again
- **face**: a span with `aria-hidden="true"`: the place of the picture and of the letters
- **letters**: in the face: a span. The library writes it from the name: the first letter of the first word and of the last one. A server can write it too. One that stands for nobody has none
- **picture**: optional, in the face: an img with `alt=""`, for the name is beside it, and with a width and a height. With none, with one that did not come, and until it is there, one sees the letters
- **text**: a span round the name and what is under it
- **name**: the name as text, always, also when only the face is seen
- **more**: optional: one short line under the name: what the person does, or since when
- **group**: optional: a ul round some of them, with a name (`aria-label`) and `role="list"`
- **entry**: optional: the li of one in a group
- **rest**: optional: at the end of a group a button, "+3", that opens the list of all of them (component popover)

#### Takes

- **`data-letters`**: on the component: other letters than those of the name, one or two. After `mount()`: then call `sync(part)`
- **`data-alone`**: on the component: only the face is seen, and the name is heard
- **`data-large`**: on the component: the size for the head of a page
- **`data-nobody`**: on the component: nobody has it yet. The name says it: "Nobody yet"

#### Layout

`person.css`

#### Order

- **face, text**: left to right

#### Roles

none of its own, and it takes no focus. In a link or a button it is a piece of its name. The rest is a native button whose name begins with what one sees: "+3, show all 6"

### States

- **picture**: `[data-is="picture"]`
- **letters**: `[data-is="letters"]`: there is no picture, or it is not there yet, or it did not come
- **alone**: `[data-alone]`
- **large**: `[data-large]`
- **nobody**: `[data-nobody]`
- **hover**: `rest:hover`
- **focus**: `rest:focus-visible`
- **pressed**: `rest:active`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

None.

### Rules

#### The library never

- loads a picture from another place
- picks a colour from the name: a colour says nothing about a person, and two with the same one look like one
- says who is there now: that is a word of the app
- takes a press or the focus: the link round it does
- makes a node

#### The library writes

- the text of letters
- `data-is` on the component

#### When your app draws the state (data-controlled)

the app writes the letters and `data-is`

#### A theme draws

- a face of one size with a picture and with letters, so that nothing moves when the picture comes
- the letters at 4.5:1, two wide ones in their face too
- one with nobody, told with no colour
- the rest as something that one can press, with 44 by 44 px or more, 24 or more when dense, and a focus mark at 3:1

### Status

- **State**: (In progress)
- **Since**: [`3b02da72`](https://github.com/apcanario/toolkit/commit/3b02da72), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Person as a small picture" of docs/plans/ar-17/README.md: the name as text is of Atlassian, the list for the rest of Fluent 2 and Atlassian. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
