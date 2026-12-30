[Feedback and status](../components.md#feedback-and-status)

# App message

(In progress)

One strip over the whole app for a thing that touches everybody in it, such as "No network".

It works, but not each theme draws it yet.

## The component

### A day without a network

**Good.** It comes when the network goes, says that the text is kept, and says also that it is over. The news about Friday waits behind it, for only one is shown.

app-message.network.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/app-message.css">
<style>body { margin: 0; } [data-part="app-message"] { background: #101014; color: #fff; } [data-el="words"] { padding: 10px 16px; } [data-el="message"] :is(button, a) { min-width: 44px; min-height: 44px; color: inherit; background: none; border: 1px solid; } main { padding: 16px; }</style>
<div data-part="app-message" data-el="app-message" id="for-all">
<div data-el="message" data-kind="fault" data-when="offline" hidden><div data-el="body"><div data-el="words"><p data-el="title">No network</p><p data-el="text">What you write is kept on this computer.</p></div></div></div>
<div data-el="message" data-kind="info" data-is="on"><div data-el="body"><div data-el="words"><p data-el="title">Closed on Friday from 20:00 to 21:00</p></div></div><button type="button" data-el="shut" aria-label="Close">×</button></div>
<div data-el="message" data-kind="success" data-when="back" hidden><div data-el="body"><div data-el="words"><p data-el="title">The network is back</p></div></div></div>
</div>
<main><h1>Orders</h1><p><button type="button" id="cut">Act as if the network was gone</button></p><p><label>Note <input type="text" value="Two bags more"></label></p></main>
<script type="module">
  import "./lib/app-message.js";
  import { mount } from "./lib/core.js";
  mount(document);
  // turn the network of this computer off, and the strip comes by itself. The button does the same by hand, as an app does when its own server does not answer
  const gone = document.querySelector('[data-when="offline"]');
  document.getElementById("cut").addEventListener("click", () => { gone.dataset.is = gone.dataset.is === "on" ? "off" : "on"; });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use App message from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py app-message --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`app-message.js`](../try/lib/app-message.js)
- [`art.js`](../try/lib/art.js)
- [`message.js`](../try/lib/message.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`app-message.css`](../try/lib/app-message.css)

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

- The network is gone, and the person wonders if the work is lost (Seen in [short-list.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/short-list.md), the line "App message": "no network")
- A thing that all pages need does not work now, or will stop at a known hour (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Message over the whole app": one strip over the whole app for a serious thing that touches everybody)

### Not when

- It is about one record or one part of the page
  
  **Then: [Message to close](../parts/message-to-close.md)**. Over the whole app nobody knows which thing is meant.
- A person did something, and it worked
  
  **Then: [Toast](../parts/toast.md)**. It is over in a moment, and a strip pushes the whole page down for it.
- It is an offer, a tip or a new feature
  
  **Then: Nothing here**. After the second one nobody reads the strip, and then comes the one that counts. Put it on a page of its own.
- The person cannot go on at all until they decide
  
  **Then: [Dialog](../parts/dialog.md)**. Beside a strip the work goes on.

**Other components send you here when**

- It is true for the whole app (Rather than [Alert](alert.md): one strip stands over all pages, and nobody asks which thing is meant)
- There is no network (Rather than [Error page](error-page.md): it is so for each page, and the one that is open can still be read)
- It is true for the whole app, such as "No network" (Rather than [Message to close](message-to-close.md): beside one order it looks as if only that order had the trouble)

## How to use it

### Your app gives

- The place as the first thing in the page, with each message that can come, hidden
- `data-is="on"` on a message as long as it is so, and it taken away after
- For the network a message with `data-when`, and nothing more: it comes and goes by itself
- A question to its own server when it must be sure: a browser can say that there is a network when it leads nowhere. Then write `data-is="on"` on the same message
- A memory for news that a person closed

**The markup alone, with no script**

app-message.html:

```html
<div data-part="app-message" data-el="app-message" id="for-all">
<div data-el="message" data-kind="fault" data-when="offline" data-is="on"><div data-el="body"><div data-el="words"><p data-el="title">No network</p><p data-el="text">What you write is kept on this computer.</p><p data-el="again" hidden>Still no network. What you write is kept.</p></div><button type="button" data-el="action">Try again</button></div></div>
<div data-el="message" data-kind="warning" hidden><div data-el="body"><div data-el="words"><p data-el="title">Card payments do not work now</p><p data-el="text">Take cash until it is repaired.</p></div><a data-el="action" href="#cash">What to do</a></div></div>
<div data-el="message" data-kind="info" hidden><div data-el="body"><div data-el="words"><p data-el="title">Closed on Friday from 20:00 to 21:00</p><p data-el="text">We move to a new server.</p></div></div><button type="button" data-el="shut" aria-label="Close"></button></div>
<div data-el="message" data-kind="success" data-when="back" hidden><div data-el="body"><div data-el="words"><p data-el="title">The network is back</p></div></div></div>
</div>
```

## Get the most out of it

### Words

- The title is the thing itself: "No network"
- The text says what becomes of the work: "What you write is kept on this computer." Write it only when it is true
- With an hour when there is one: "Closed on Friday from 20:00 to 21:00"
- One line on a desktop: it stands over all pages

### Limits

- No app has it yet, and only rcl, esc, portfolio and grv draw it (`ui/lib/undrawn.json`)
- A browser knows only if there is a network, and not if your server answers
- While a dialog is open the strip lies behind it, and a screen reader may not say it: put a message-to-close into the dialog
- How many more wait behind the first one is not shown
- No person has tested it with a screen reader

### An offer over the whole app

**Not so.** Nothing is wrong, and it stands over each page. When the network goes, a person has learned to look past the strip.

app-message.bad-offer.html:

```html
<link rel="stylesheet" href="./lib/lib.css"><link rel="stylesheet" href="./lib/app-message.css">
<style>body { margin: 0; } [data-part="app-message"] { background: #101014; color: #fff; } [data-el="words"] { padding: 10px 16px; } [data-el="message"] button { min-width: 44px; min-height: 44px; color: inherit; background: none; border: 1px solid; }</style>
<div data-part="app-message" data-el="app-message">
<div data-el="message" data-kind="info" data-is="on"><div data-el="body"><div data-el="words"><p data-el="title">Try our new reports!</p><p data-el="text">Twenty percent off until Sunday.</p></div></div><button type="button" data-el="shut" aria-label="Close">×</button></div>
</div>
<main><h1>Orders</h1></main>
<script type="module">
  import "./lib/app-message.js";
  import { mount } from "./lib/core.js";
  mount(document);
</script>
```

### Beside it

[Error page](../parts/error-page.md), [Message to close](../parts/message-to-close.md), [Alert](../parts/alert.md), [Toast](../parts/toast.md), [Top bar](../parts/top-bar.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | to the button and to the cross: they come first in the page |
| `Enter, Space` | on the cross: closes the message, and the focus goes on, as Tab does. On the button: tries again |

- It is heard when it comes, after what the screen reader says just now, and the focus stays where it is
- It comes first in the page, so its button is the first stop
- What gets the focus is never under the strip
- In a low window, or with the page made very large, it goes away with the page and leaves the room to it

## What it is made of

### Elements

- **app-message**: a div; it is the component and the place, one for a page, the first thing in body. It is in the page from the start, also when there is nothing to say
- **message**: in it, one or more: a div with `data-kind`. All that can be said stands in the page, and the library shows one
- **body**: in a message: a div round the words and the button
- **words**: in body: a div round the texts
- **title**: what is so, in two to six words: it says the kind with no colour and no sign
- **text**: optional: what it means for the person, or what to do now
- **again**: optional, hidden: other words, that stand in the place of text after a try that did not work
- **action**: optional, in body: one button that tries again, or a link that says more
- **shut**: optional: a button with `aria-label="Close"`, for news alone. What is still so has none

#### Takes

- **`data-is`**: on a message: "on" as long as it is so. The app writes it
- **`data-when`**: on a message: "offline", and it comes by itself when the browser has no network; "back", and it says for 6 seconds that the network is there again

#### Layout

`app-message.css`: it pushes the page down and stays at the top. A bar of your own that stays there too has top: var(`--app-message`, 0px), as top-bar has. In a window of 420 px and lower it goes away with the page

#### Order

- **body, shut**: left to right

#### The rule

one at a time: fault, warning, info, success, and of two of one kind the first in the markup. When it is over, the next one comes. A network that is away for less than a second is not told. A try of the app that worked counts more than the browser, until the browser says something new

### States

- **information**: `[data-kind="info"]`
- **success**: `[data-kind="success"]`
- **warning**: `[data-kind="warning"]`
- **fault**: `[data-kind="fault"]`
- **none**: no message without hidden: the place is there and takes no room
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

- takes the focus
- shows two at once
- asks a server if it is there: the app does
- makes a node

#### The library writes

- hidden on each message
- `data-is="off"` on one that is closed
- `--app-message` on the page, or on the host of a shadow root: how high it stands
- role status, when the app wrote no other
- `aria-labelledby` on the cross: its own name and the title
- `aria-busy` on the button while the app tries
- hidden on text and on again

#### When your app draws the state (data-controlled)

the app writes hidden and `aria-busy`, and hears the network itself. The library sends `partchange`, and moves the focus only when the app takes the message out of the page in its listener

#### A theme draws

- a ground, for the page goes by under it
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

The line "Message over the whole app" of docs/plans/ar-17/README.md, the pattern alert of WAI-ARIA, and the banner of Atlassian. No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
