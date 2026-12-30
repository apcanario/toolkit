[Feedback and status](../components.md#feedback-and-status)

# Alert

(Done)

A short message that stays in the page: good to know, done, be careful, or it failed.

It works, each theme draws it, and no change is planned.

## The component

### Not saved

**Good.** The title says what happened, the text what to do, and it is heard when it comes.

alert.not-saved.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<button type="button" id="save">Save</button>
<div role="alert" id="place"></div>
<template id="failed"><div data-part="alert" data-el="alert" data-kind="fault"><p data-el="title">Not saved</p><p data-el="text">No network. Try again.</p></div></template>

<div data-el="group">
<div data-part="alert" data-el="alert" data-kind="info">
<p data-el="title">Good to know</p>
<p data-el="text">Rain plays offline.</p>
</div>
</div>

<script type="module">
document.getElementById('save').addEventListener('click', () => {
  document.getElementById('place').replaceChildren(document.getElementById('failed').content.cloneNode(true));
});
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Alert from armory to build: [what you want]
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

- A note stands beside a text, and a person can miss it with no harm (Seen in [2026-12-23-components.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/2026-12-23-components.md), callout: learning and wado set a note beside the text)
- A form was not sent, and the reason stays until it is repaired (A pattern of [WAI-ARIA: alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/))

### Not when

- It can go away by itself after some seconds
  
  **Then: [Toast](../parts/toast.md)**. An alert keeps its place, and the page is longer for it.
- One value is wrong
  
  **Then: [Field](../parts/field.md)**. The words belong to the input: there they are read with it.
- The person must answer before anything goes on
  
  **Then: [Sheet](../parts/sheet.md)**. An alert can be passed by.
- A person may close it, or can try again right there
  
  **Then: [Message to close](../parts/message-to-close.md)**. It has a cross and a button, and gives the focus on when it goes.
- It is true for the whole app
  
  **Then: [App message](../parts/app-message.md)**. One strip stands over all pages, and nobody asks which thing is meant.
- It is a thing in a list with a title and some words
  
  **Then: [Card](../parts/card.md)**. A sign says "look here", and after three of them nobody does.

**Other components send you here when**

- It is about the whole form and about no single value (Rather than [Field](field.md): an error at one input says that this one is wrong)
- A whole sentence says that something worked or failed (Rather than [Tag](tag.md): a tag has one to three words and is not said aloud by itself)
- Nobody may close it, for it is still so (Rather than [Message to close](message-to-close.md): it has no cross, and it stands there as long as the app says so)
- It could not be loaded (Rather than [Nothing here](nothing-here.md): there may be a lot, and a person would believe that it is lost)
- A person must do something before the work goes on (Rather than [Old notes](old-notes.md): behind a button nobody sees it)
- It went wrong and the person must do something (Rather than [Several notes](several-notes.md): it must stand in the page, beside what went wrong, and stay there)
- A person must read what happened and what to do (Rather than [State](state.md): a sentence has no room in one word)
- It is always true, such as "no network" (Rather than [Toast](toast.md): it stays in the page as long as it is so)

## How to use it

### Your app gives

- `data-kind`: info, success, warning or fault
- A title that says it with no colour and no sign
- For one that comes later: an element that is in the page before, with `role="status"`, or `role="alert"` when a fault stops the person
- What takes it away again

**The markup alone, with no script**

alert.html:

```html
<div data-el="group">
<div data-part="alert" data-el="alert" data-kind="info"><p data-el="title">Good to know</p><p data-el="text">Rain plays offline.</p></div>
<div data-part="alert" data-el="alert" data-kind="success"><p data-el="title">Saved</p><p data-el="text">It is in your list.</p></div>
<div data-part="alert" data-el="alert" data-kind="warning"><p data-el="title">Be careful</p><p data-el="text">5 minutes are left.</p></div>
<div data-part="alert" data-el="alert" data-kind="fault"><p data-el="title">Not saved</p><p data-el="text">No network. Try again.</p></div>
</div>
```

## Get the most out of it

### Words

- The title in two to four words: "Not saved"
- The text says what to do now: "No network. Try again."
- Not "Error" or "Attention": say what it is

### Limits

- No button that closes it: `message-to-close` has one
- No public app runs on this component yet
- Four kinds and no more
- The themes are not tested from right to left
- No person has tested it with a screen reader

### Only a colour

**Not so.** "Attention" says nothing, and without its colour nobody knows how bad it is.

alert.bad-colour.html:

```html
<link rel="stylesheet" href="./lib/lib.css">

<div data-part="alert" data-el="alert" data-kind="fault" style="background: #fdd">
<p data-el="title">Attention</p>
</div>
```

### Beside it

[Message to close](../parts/message-to-close.md), [App message](../parts/app-message.md), [Toast](../parts/toast.md), [Field](../parts/field.md), [Card](../parts/card.md), [Nothing here](../parts/nothing-here.md), [State](../parts/state.md)

## Keys and access

- The title carries the kind: the sign is drawn and is not heard
- One that is in the page from the start is read in its place
- One that comes later is heard only when the element that takes it was there before

## What it is made of

### Elements

- **alert**: any element; it is the component, with `data-kind`
- **title**: what happened, in two to four words: it says the kind with no colour and no sign
- **text**: optional: what a person can do now
- **group**: optional: what holds them

#### Roles

one that is in the page from the start has none. For one that comes later the app has an element with `role="status"` (or `role="alert"` for a fault that stops the person) in the page first, and puts the alert into it: then it is heard

### States

- **information**: `[data-kind="info"]`
- **success**: `[data-kind="success"]`
- **warning**: `[data-kind="warning"]`
- **fault**: `[data-kind="fault"]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

None.

### Rules

#### The library never

- has code for it: the contract is this file
- takes it away after a time: toast does that

#### A theme draws

- a sign for each kind with a form of its own, so that one knows it with no colour
- text at 4.5:1, the sign at 3:1

### Status

- **State**: (Done)
- **Since**: [`ffec0da`](https://github.com/apcanario/toolkit/commit/ffec0da), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

## Themes

- **Drawn in**: minimal, esc, ram, wado, rdr, academy, rstr, rlx, grv, portfolio, rcl, fantasy, scifi, eightbit, tube

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
