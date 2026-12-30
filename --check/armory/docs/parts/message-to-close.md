[Feedback and status](../components.md#feedback-and-status)

# Message to close

(In progress)

A message in the page, near the thing it is about, that a person reads, acts on and closes.

It works, but not each theme draws it yet.

## The component

### An order that is not saved

**Good.** It stands over the order, says that nothing is lost, and tries again on the spot. The first try fails, and the message says so; the second one works, and it goes.

message-to-close.order.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/message-to-close.css">
<style>[data-el="message"] { border: 1px solid; max-width: 560px; } [data-el="words"] { padding: 10px 12px; } [data-el="message"] button { min-width: 44px; min-height: 44px; }</style>
<div data-part="message-to-close" data-el="message-to-close" id="not-saved"><div data-el="message" data-kind="fault" hidden><div data-el="body"><div data-el="words"><p data-el="title">Order 1042 is not saved</p><p data-el="text">Your changes are still here.</p><p data-el="again" hidden>That did not work either. Your changes are still here.</p></div><button type="button" data-el="action">Try again</button></div><button type="button" data-el="shut" aria-label="Close">×</button></div></div>
<p><label>Bags of flour <input type="text" inputmode="numeric" value="12"></label> <button type="button" id="save">Save</button></p>
<p id="how">Not saved yet</p>
<script type="module">
  import "./lib/message-to-close.js";
  import { mount } from "./lib/core.js";
  const place = document.getElementById("not-saved"), message = place.querySelector('[data-el="message"]'), how = document.getElementById("how");
  let tries = 0;
  // your own code: it writes the order, and gives true when it is there. Here the first two do not work
  const write = () => new Promise(done => setTimeout(() => { const good = ++tries > 2; if (good) how.textContent = "Saved"; done(good); }, 600));
  document.getElementById("save").addEventListener("click", async () => {
    // away with the old one first: then the next one is heard, also when it says the same
    message.hidden = true;
    message.hidden = await write();
  });
  place.addEventListener("partchange", e => {
    if (e.detail.action) e.detail.until = write();
    // the cross: keep it, if the message must not come back on the next visit
    else console.log("closed");
  });
  mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Message to close from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py message-to-close --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`message-to-close.js`](../try/lib/message-to-close.js)
- [`message.js`](../try/lib/message.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`message-to-close.css`](../try/lib/message-to-close.css)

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

- Something went wrong in one part of the page, and the person can try again right there (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Message in the page": a message near the thing it is about, that stays until it is solved or closed)
- A person must know something before going on with this one record, and after reading it once wants it out of the way (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "Message to close": in the page)

### Not when

- It is true for the whole app, such as "No network"
  
  **Then: [App message](../parts/app-message.md)**. Beside one order it looks as if only that order had the trouble.
- Something is done, and there is nothing to read twice
  
  **Then: [Toast](../parts/toast.md)**. It goes away by itself. This one must be closed by hand, each time.
- Nobody may close it, for it is still so
  
  **Then: [Alert](../parts/alert.md)**. It has no cross, and it stands there as long as the app says so.
- One value in a field is wrong
  
  **Then: [Field](../parts/field.md)**. The words belong to the input, and they are read with it.
- The person must decide before anything goes on
  
  **Then: [Dialog](../parts/dialog.md)**. A message can be passed by.

**Other components send you here when**

- It is news, or something to buy (Rather than [Tour](tour.md): it stops nobody, and stays until it is closed)
- The app itself says something (Rather than [Comments](comments.md): it goes away when it was read)
- A person may close it, or can try again right there (Rather than [Alert](alert.md): it has a cross and a button, and gives the focus on when it goes)
- It is about one record or one part of the page (Rather than [App message](app-message.md): over the whole app nobody knows which thing is meant)
- One thing in the page did not work, and the rest is there (Rather than [Error page](error-page.md): a person keeps the page, and reads the words beside the thing)

## How to use it

### Your app gives

- The place, in the page from the start, with the message in it and hidden
- The words and the kind, written before the message is shown
- What the button does, as a promise in `e.detail.until`
- A memory: a message that was closed and comes back on the next visit is a nuisance. Listen for the event and keep it
- Hidden on it when it is no longer so, also when nobody closed it

**The markup alone, with no script**

message-to-close.html:

```html
<div data-el="group">
<div data-part="message-to-close" data-el="message-to-close" id="not-saved"><div data-el="message" data-kind="fault"><div data-el="body"><div data-el="words"><p data-el="title">Order 1042 is not saved</p><p data-el="text">Your changes are still here.</p><p data-el="again" hidden>That did not work either. Your changes are still here.</p></div><button type="button" data-el="action">Try again</button></div><button type="button" data-el="shut" aria-label="Close"></button></div></div>
<div data-part="message-to-close" data-el="message-to-close" id="price"><div data-el="message" data-kind="warning"><div data-el="body"><div data-el="words"><p data-el="title">The price of flour has changed</p><p data-el="text">This order still has the old one.</p></div></div><button type="button" data-el="shut" aria-label="Close"></button></div></div>
<div data-part="message-to-close" data-el="message-to-close" id="closed"><div data-el="message" data-kind="info"><div data-el="body"><div data-el="words"><p data-el="title">Mill Bakery is closed on Monday</p></div></div><button type="button" data-el="shut" aria-label="Close"></button></div></div>
<div data-part="message-to-close" data-el="message-to-close" id="sent"><div data-el="message" data-kind="success"><div data-el="body"><div data-el="words"><p data-el="title">The invoice is on its way</p><p data-el="text">A copy is in your mail.</p></div></div><button type="button" data-el="shut" aria-label="Close"></button></div></div>
</div>
```

## Get the most out of it

### Words

- The title says what is so, with the name of the thing: "Order 1042 is not saved"
- The text says what became of the person's work, or what to do: "Your changes are still here."
- The button is a verb: "Try again"
- Not "Error", "Attention" or "Oops"

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- One that is in the page from the start is read in its place, and not said
- More than three in one place, and nobody reads them: join them, or show the worst
- A person who closed it cannot get it back, unless the app has a place for that
- No person has tested it with a screen reader

### A place that comes with its words

**Not so.** The place is made in the same moment as the words, so a screen reader says nothing. And the title says only that something is wrong.

message-to-close.bad-late.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/message-to-close.css">
<style>[data-el="message"] { border: 1px solid; max-width: 560px; } [data-el="words"] { padding: 10px 12px; } button { min-width: 44px; min-height: 44px; }</style>
<main id="page"><p><button type="button" id="save">Save</button></p>
<div data-part="message-to-close" data-el="message-to-close"><div data-el="message" data-kind="fault"><div data-el="body"><div data-el="words"><p data-el="title">Attention!</p></div></div><button type="button" data-el="shut" aria-label="Close">×</button></div></div></main>
<script type="module">
  import "./lib/message-to-close.js";
  import { mount } from "./lib/core.js";
  mount(document);
  const page = document.getElementById("page"), whole = page.querySelector('[data-part]').cloneNode(true);
  // the place and its words come in one go: nobody was listening there
  document.getElementById("save").addEventListener("click", () => page.append(whole.cloneNode(true)));
</script>
```

### Beside it

[Error page](../parts/error-page.md), [Alert](../parts/alert.md), [App message](../parts/app-message.md), [Toast](../parts/toast.md), [Nothing here](../parts/nothing-here.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the button and to the cross |
| `Enter, Space` | on the cross: closes the message, and the focus goes on to the next thing, as Tab does. On the button: tries again |

- It is heard when it comes, and the person stays where they are
- The cross has the title in its name: with three messages one knows which one goes
- After it is closed by key the focus is on the next thing in the page, so the way goes on from there
- A try that did not work is said again, also the second time

## What it is made of

### Elements

- **message-to-close**: a div; it is the component and the place. It is in the page from the start, also when there is nothing to say: what comes into it is heard. For a fault that stops the person the app writes `role="alert"` on it
- **message**: in it, one: a div with `data-kind`. The app writes hidden on it, and takes it away when it is so
- **body**: in a message: a div round the words and the button
- **words**: in body: a div round the texts
- **title**: what is so, in two to six words: it says the kind with no colour and no sign
- **text**: optional: what it means for the person, or what to do now
- **again**: optional, hidden: other words, that stand in the place of text after a try that did not work
- **action**: optional, in body: one button that tries again, or a link
- **shut**: a button with `aria-label="Close"`. Its name is not `close`: in a dialog that name closes the dialog
- **group**: optional: what holds some of them, the worst one first

#### Layout

`message-to-close.css`: the button stands at the end of the words, and under them where there is no room

#### Order

- **body, shut**: left to right

#### The rule

it goes when a person closes it or when it is no longer so, and never after a time. It does not take the focus when it comes

### States

- **information**: `[data-kind="info"]`
- **success**: `[data-kind="success"]`
- **warning**: `[data-kind="warning"]`
- **fault**: `[data-kind="fault"]`
- **closed**: `message[hidden]`: the place is there and takes no room
- **hover**: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **busy**: `action[aria-busy="true"]`: it tries again
- **tried in vain**: `again:not([hidden])`, and `text[hidden]`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open: false, message} when the cross is pressed, {action: true, message} when the button is, each before anything changes. `preventDefault()` leaves it to the app. With `e.detail.until`, a promise, the button is busy; when it is good the message goes, when it fails or gives false the message says so. An app that draws the page again after the listener sets the focus itself

### Rules

#### The library never

- takes it away after a time: toast does that
- remembers that it was closed: the app does
- takes the focus when it comes
- makes a node

#### The library writes

- hidden on the message, when it is closed
- role status, when the app wrote no other
- `aria-labelledby` on the cross: its own name and the title
- `aria-busy` on the button while the app tries
- hidden on text and on again

#### When your app draws the state (data-controlled)

the app writes hidden and `aria-busy`. The library sends `partchange`, and moves the focus only when the app takes the message out of the page in its listener

#### A theme draws

- a sign for each kind with a form of its own, so that one knows it with no colour, at 3:1
- a hit area of 44 by 44 px or more for the button and the cross, 24 or more when dense
- a focus mark with 3:1 against the ground
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`b3782183`](https://github.com/apcanario/toolkit/commit/b3782183), 2026-12-28
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)
- Version 0.5.0 (2026-12-28)
- Version 0.4.0 (2026-12-28)

**Where it comes from**

The line "Message in the page" of docs/plans/ar-17/README.md, the pattern alert of WAI-ARIA, and the inline notification of Carbon. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
