[Lists and data](../components.md#lists-and-data)

# Comments

(In progress)

What people said about one thing, with the answers under it, and a field to say something.

It works, but not each theme draws it yet.

## The component

### Two people about one order

**Good.** The answer stands under its question, and a write that fails keeps the words in the field.

comments.order.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/person.css">
<link rel="stylesheet" href="./lib/comments.css">
<style>[data-el="comment"] { padding: 12px 0; border-top: 1px solid; } [data-part="person"] { gap: 12px; } [data-el="face"] { width: 44px; height: 44px; background: #222; color: #fff; } [data-el="acts"], [data-el="write"], [data-el="foot"] { gap: 8px; } button { min-width: 44px; min-height: 44px; font: inherit; } textarea { box-sizing: border-box; font: inherit; }</style>

<section data-part="comments" data-el="comments" id="talk" aria-label="Comments on order 1042" data-gone="These words were taken away">
<h2 data-el="title">Comments</h2>
<p data-el="none" hidden>Nobody has said anything yet</p>
<ol data-el="list" role="list">
<li data-el="entry"><article data-el="comment" data-value="c1">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">MB</span></span><span data-el="text"><span data-el="name">Mill Bakery</span><span data-el="more">Customer</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T10:12">24 December, 10:12</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="words">Can the rye come before six? The oven is full from seven on.</p>
<div data-el="acts"><button type="button" data-el="answer">Answer</button></div>
</article>
<ol data-el="answers" role="list" aria-label="Answers">
<li data-el="entry"><article data-el="comment" data-value="c2">
<div data-el="head"><h3 data-el="by" aria-level="4"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">P</span></span><span data-el="text"><span data-el="name">Pedro</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T10:40">24 December, 10:40</time><span data-el="edited">changed</span></span></div>
<p data-el="words">Yes. It leaves here at five.</p>
<div data-el="acts"><button type="button" data-el="answer">Answer</button><button type="button" data-el="change">Change</button><button type="button" data-el="remove">Take away</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>It goes away</span><span data-el="failed" hidden>It is still here: that did not work</span></p>
</article></li>
</ol></li>
<li data-el="entry"><article data-el="comment" data-value="c3">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">NS</span></span><span data-el="text"><span data-el="name">Night Shift</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T21:05">24 December, 21:05</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="only">Only the shop sees this</p>
<p data-el="words">The back door is the one that opens at that hour.</p>
<div data-el="acts"><button type="button" data-el="answer">Answer</button></div>
</article>
<ol data-el="answers" role="list" aria-label="Answers" hidden></ol></li>
</ol>
<form data-el="write"><label data-el="label">Say something</label><textarea data-el="field" rows="3" autocomplete="off"></textarea>
<div data-el="foot"><button data-el="send">Add comment</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>On its way</span><span data-el="failed" hidden>It did not go out. Your words are still here</span></p></form>
<template data-el="new"><li data-el="entry"><article data-el="comment">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">P</span></span><span data-el="text"><span data-el="name">Pedro</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time>Just now</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="words"></p>
<div data-el="acts"><button type="button" data-el="answer">Answer</button><button type="button" data-el="change">Change</button><button type="button" data-el="remove">Take away</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>It goes away</span><span data-el="failed" hidden>It is still here: that did not work</span></p>
</article>
<ol data-el="answers" role="list" aria-label="Answers" hidden></ol></li></template>
<template data-el="form"><form data-el="write"><label data-el="label" data-answer="Answer to {name}" data-change="Your words"></label><textarea data-el="field" rows="3" autocomplete="off"></textarea>
<div data-el="foot"><button data-el="send" data-answer="Answer" data-change="Save"></button><button type="button" data-el="cancel">Cancel</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>On its way</span><span data-el="failed" hidden>It did not go out. Your words are still here</span></p></form></template>
</section>
<script type="module">
import './lib/person.js';
import './lib/comments.js';
import { mount } from './lib/core.js';

mount(document);
// a server that takes a moment, and gives each new comment its id
let last = 3;
const write = () => new Promise(done => setTimeout(done, 700, `c${++last}`));
document.getElementById('talk').addEventListener('partchange', e => { if (e.detail.does !== 'open') e.detail.until = write(); });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Comments from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Person comes too: the examples have it. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py comments person --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`comments.js`](../try/lib/comments.js)
- [`person.js`](../try/lib/person.js)
- [`said.js`](../try/lib/said.js)
- [`lib.css`](../try/lib/lib.css)
- [`comments.css`](../try/lib/comments.css)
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

- People talk about one record, and the talk must stay beside it (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Comment and answers": shows what a person said about a thing, when, and the answers under it)
- Some words are for the own team alone, and the customer reads the others (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Comment and answers": limited to a group)

### Not when

- It is what happened, and nobody answers
  
  **Then: [History](../parts/history.md)**. A line for each thing that happened, with no field.
- One person writes one note about a record, and changes it later
  
  **Then: [Edit in place](../parts/edit-in-place.md)**. One text needs no names and no thread.
- The app itself says something
  
  **Then: [Message to close](../parts/message-to-close.md)**. It goes away when it was read.

**Other components send you here when**

- People talk about a thing, one after the other (Rather than [Text editor](text-editor.md): it has who said it, when, and the answers)

## How to use it

### Your app gives

- The comments of now, as markup, and the right buttons on each: change and take away only on a person's own
- Two templates: a new comment of this person, and a field
- The promise of each write, and the id of a new comment
- The question before one goes, when it cannot come back
- The same checks on the server: who may read, change and take away
- The comments that others write while the page is open

**The markup alone, with no script**

comments.html:

```html
<section data-part="comments" data-el="comments" aria-label="Comments on order 1042" data-gone="These words were taken away">
<h2 data-el="title">Comments</h2>
<p data-el="none" hidden>Nobody has said anything yet</p>
<ol data-el="list" role="list">
<li data-el="entry"><article data-el="comment" data-value="c1">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">MB</span></span><span data-el="text"><span data-el="name">Mill Bakery</span><span data-el="more">Customer</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T10:12">24 December, 10:12</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="words">Can the rye come before six? The oven is full from seven on.</p>
<div data-el="acts"><button type="button" data-part="button" data-el="answer">Answer</button></div>
</article>
<ol data-el="answers" role="list" aria-label="Answers">
<li data-el="entry"><article data-el="comment" data-value="c2">
<div data-el="head"><h3 data-el="by" aria-level="4"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">P</span></span><span data-el="text"><span data-el="name">Pedro</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T10:40">24 December, 10:40</time><span data-el="edited">changed</span></span></div>
<p data-el="words">Yes. It leaves here at five.</p>
<div data-el="acts"><button type="button" data-part="button" data-el="answer">Answer</button><button type="button" data-part="button" data-el="change">Change</button><button type="button" data-part="button" data-el="remove">Take away</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>It goes away</span><span data-el="failed" hidden>It is still here: that did not work</span></p>
</article></li>
</ol></li>
<li data-el="entry"><article data-el="comment" data-value="c3">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">NS</span></span><span data-el="text"><span data-el="name">Night Shift</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T21:05">24 December, 21:05</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="only">Only the shop sees this</p>
<p data-el="words">The back door is the one that opens at that hour.</p>
<div data-el="acts"><button type="button" data-part="button" data-el="answer">Answer</button></div>
</article>
<ol data-el="answers" role="list" aria-label="Answers" hidden></ol></li>
</ol>
<form data-el="write"><label data-el="label">Say something</label><textarea data-el="field" rows="3" autocomplete="off"></textarea>
<div data-el="foot"><button data-part="button" data-kind="main" data-el="send">Add comment</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>On its way</span><span data-el="failed" hidden>It did not go out. Your words are still here</span></p></form>
<template data-el="new"><li data-el="entry"><article data-el="comment">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">P</span></span><span data-el="text"><span data-el="name">Pedro</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time>Just now</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="words"></p>
<div data-el="acts"><button type="button" data-part="button" data-el="answer">Answer</button><button type="button" data-part="button" data-el="change">Change</button><button type="button" data-part="button" data-el="remove">Take away</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>It goes away</span><span data-el="failed" hidden>It is still here: that did not work</span></p>
</article>
<ol data-el="answers" role="list" aria-label="Answers" hidden></ol></li></template>
<template data-el="form"><form data-el="write"><label data-el="label" data-answer="Answer to {name}" data-change="Your words"></label><textarea data-el="field" rows="3" autocomplete="off"></textarea>
<div data-el="foot"><button data-part="button" data-kind="main" data-el="send" data-answer="Answer" data-change="Save"></button><button type="button" data-part="button" data-el="cancel">Cancel</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>On its way</span><span data-el="failed" hidden>It did not go out. Your words are still here</span></p></form></template>
</section>
```

## Get the most out of it

### Words

- The button says "Answer"; whom comes from the component
- The day as people say it: "24 December, 10:12"
- When it did not go out, say that the words are still there
- Who can read it, and not a word as "internal": "Only the shop sees this"

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- One level of answers. An answer to an answer stands at the end of the same thread
- Words alone: no picture in a comment, no bold letters, no names that one can press
- A draft is gone when the page is closed
- What others write meanwhile comes only when the app puts it there, and nobody hears it
- No person has tested it with a screen reader

### One list for all orders

**Not so.** Nobody knows which order "it" is. The talk belongs on the page of the thing.

comments.bad-far.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/person.css">
<link rel="stylesheet" href="./lib/comments.css">
<style>[data-el="comment"] { padding: 12px 0; border-top: 1px solid; } [data-part="person"] { gap: 12px; } [data-el="face"] { width: 44px; height: 44px; background: #222; color: #fff; } [data-el="acts"], [data-el="write"], [data-el="foot"] { gap: 8px; } button { min-width: 44px; min-height: 44px; font: inherit; } textarea { box-sizing: border-box; font: inherit; }</style>

<section data-part="comments" data-el="comments" aria-label="All comments" data-gone="These words were taken away">
<h2 data-el="title">All comments, all orders</h2>
<p data-el="none" hidden>Nobody has said anything yet</p>
<ol data-el="list" role="list">
<li data-el="entry"><article data-el="comment" data-value="c1">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">MB</span></span><span data-el="text"><span data-el="name">Mill Bakery</span><span data-el="more">Customer</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T10:12">24 December, 10:12</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="words">Can it come before six?</p>
<div data-el="acts"><button type="button" data-el="answer">Answer</button></div>
</article>
<ol data-el="answers" role="list" aria-label="Answers">
<li data-el="entry"><article data-el="comment" data-value="c2">
<div data-el="head"><h3 data-el="by" aria-level="4"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">P</span></span><span data-el="text"><span data-el="name">Pedro</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T10:40">24 December, 10:40</time><span data-el="edited">changed</span></span></div>
<p data-el="words">Yes, it can.</p>
<div data-el="acts"><button type="button" data-el="answer">Answer</button><button type="button" data-el="change">Change</button><button type="button" data-el="remove">Take away</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>It goes away</span><span data-el="failed" hidden>It is still here: that did not work</span></p>
</article></li>
</ol></li>
<li data-el="entry"><article data-el="comment" data-value="c3">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">NS</span></span><span data-el="text"><span data-el="name">Night Shift</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time datetime="2026-12-24T21:05">24 December, 21:05</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="only">Only the shop sees this</p>
<p data-el="words">It was at the wrong door.</p>
<div data-el="acts"><button type="button" data-el="answer">Answer</button></div>
</article>
<ol data-el="answers" role="list" aria-label="Answers" hidden></ol></li>
</ol>
<form data-el="write"><label data-el="label">Say something</label><textarea data-el="field" rows="3" autocomplete="off"></textarea>
<div data-el="foot"><button data-el="send">Add comment</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>On its way</span><span data-el="failed" hidden>It did not go out. Your words are still here</span></p></form>
<template data-el="new"><li data-el="entry"><article data-el="comment">
<div data-el="head"><h3 data-el="by"><span data-part="person" data-el="person"><span data-el="face" aria-hidden="true"><span data-el="letters">P</span></span><span data-el="text"><span data-el="name">Pedro</span><span data-el="more">The shop</span></span></span></h3><span data-el="when"><time>Just now</time><span data-el="edited" hidden>changed</span></span></div>
<p data-el="words"></p>
<div data-el="acts"><button type="button" data-el="answer">Answer</button><button type="button" data-el="change">Change</button><button type="button" data-el="remove">Take away</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>It goes away</span><span data-el="failed" hidden>It is still here: that did not work</span></p>
</article>
<ol data-el="answers" role="list" aria-label="Answers" hidden></ol></li></template>
<template data-el="form"><form data-el="write"><label data-el="label" data-answer="Answer to {name}" data-change="Your words"></label><textarea data-el="field" rows="3" autocomplete="off"></textarea>
<div data-el="foot"><button data-el="send" data-answer="Answer" data-change="Save"></button><button type="button" data-el="cancel">Cancel</button></div>
<p data-el="said" role="status"><span data-el="start" hidden>On its way</span><span data-el="failed" hidden>It did not go out. Your words are still here</span></p></form></template>
</section>
<script type="module">
import './lib/person.js';
import './lib/comments.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Person](../parts/person.md), [History](../parts/history.md), [Edit in place](../parts/edit-in-place.md), [Small question](../parts/small-question.md), [At name](../parts/at-name.md), [Text editor](../parts/text-editor.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: each button, the field |
| `Enter` | native: on a button it runs it, in the field it is a new line |
| `Ctrl+Enter, Cmd+Enter` | in the field: sends |
| `Escape` | in a field for an answer or a change: closes it when there is nothing new in it. With new words in it, or in the field for a new comment, nothing happens, also not to a dialog round it |

- Each comment has a heading with who says it, so one can go from one to the next
- "Answer" is heard with the name of the person
- After it went out the focus is on the new comment, and it is read
- That it did not go out is heard at once
- The focus is never lost when one goes

## What it is made of

### Elements

- **comments**: any element with a name (`aria-label` or `aria-labelledby`); it is the component. `data-gone`: what stands in the place of words that went while answers to them are there. Not in another form: it has forms of its own
- **title**: optional: h2, the name of the list
- **none**: optional: a p with hidden. The library shows it while there is no comment
- **list**: an ol with `role="list"`: the comments, the oldest first
- **entry**: an li: one comment, and after it the answers
- **comment**: an article with `data-value`, its id in the app: who, when, the words and the buttons
- **head**: round by and when
- **by**: h3: who says it. The component person stands in it, with the role as its second line. In an answer `aria-level` is one more
- **when**: the day and the time, in a time element
- **edited**: optional, in when: a word with hidden. The library shows it after a change
- **only**: optional: a p that says who else can read this one
- **words**: a p with what was said, as text. Its line breaks stay
- **acts**: round the buttons
- **answer**: optional: a native button. Without it nobody can answer here
- **change**: optional: a native button, for the person's own words
- **remove**: optional: a native button, for the person's own words
- **answers**: an ol with `role="list"` in each entry of list, with hidden while it is empty. One level: an answer to an answer goes to the end of the same thread
- **write**: a native form: label, field, send and said. One stands in the component, for a new comment
- **label**: the label of the field. In form: `data-answer`, with {name} for who is answered, and `data-change`
- **field**: a native textarea. maxlength on it works as always
- **foot**: round the buttons of a form
- **send**: a native submit button. In form: `data-answer` and `data-change`, its words for each of the two
- **cancel**: optional: in form, a native button that closes the field and throws its words away
- **said**: a p with `role="status"` and two spans with hidden: start, it is on its way, and failed. In each write, and in each comment that has remove
- **start**: see said
- **failed**: see said
- **new**: a template with one entry, as a comment of the person who writes: name, picture, the word for now, all three buttons, no words
- **form**: a template with one write, for an answer and for a change

#### Layout

`comments.css`: the words stand under the name, the answers one step further in (`--comments-in`). In 480 px or less the words begin at the edge

#### The rule

after a comment or an answer went out, the focus is on it. After a change it is on the button that opened the field. After one went it is on the next comment, or the one before, or the one above, or in the field. A person who went on to another place meanwhile stays there. With new words in a field under a comment that one does not go: the focus is on that field. When the app drew the comments again meanwhile, they are found by `data-value`. Spaces alone are not sent: the browser says so in its own words

### States

- **rest**: as it is
- **hover**: a button or the field: `:hover`
- **focus**: `:focus-visible`, also on a comment that takes the focus after it was sent
- **pressed**: a button: `:active`
- **none**: none has no hidden
- **answering**: a write in a comment with `data-for="answer"`
- **changing**: a write with `data-for="change"` in the place of the words
- **on its way**: `data-is="work"` on the write
- **failed**: `data-is="failed"` on the write: the words are still in the field
- **going**: `data-is="work"` on the comment
- **not gone**: `data-is="failed"` on the comment
- **gone**: `data-gone` on the comment: its words went, and its answers are there
- **new**: `data-new` on the comment: it was written here just now
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {does, ...}. "send": {text}, a new comment. "answer": {text, value}, to the comment with this value. "change": {text, value}. "remove": {value}. Set `e.detail.until` to the promise of your write: until it ends the words stay in the field, and nothing goes away. It gives back the id of the new comment: without one the app cannot tell a later change of it. When it breaks or gives false, the words are still there and failed says so. With no promise it counts as done. "open" and "close": {form, value}, before a field under a comment opens or closes. `preventDefault()` stops each of them, and then your code does it

### Rules

#### The library never

- stores a comment, or a draft
- writes HTML: words come in as text
- asks if a person is sure before one goes
- shows a comment that somebody else wrote meanwhile: the app puts its markup there

#### The library writes

- hidden on none, answers, edited, and on words and acts while they are changed
- `aria-labelledby` and `tabindex="-1"` on a comment, `aria-labelledby` on answer, `aria-describedby` on change and remove, for on a label that has none, and the ids for them
- required on the field
- `data-is`, `aria-busy`, `aria-disabled` and readonly while it is on its way
- `data-new`, `data-gone`, and copies of the templates

#### When your app draws the state (data-controlled)

the library sends `partchange`, and draws nothing: the app opens the fields, writes the comments and moves the focus

#### A theme draws

- where one comment ends and the next begins, and which words are an answer
- who, before the words, and the words as what one reads
- a field with an edge of 3:1
- that one of them is for some people only, with a sign and its words
- that something did not go out, in more than colour
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1

### Status

- **State**: (In progress)
- **Since**: [`c74ee47b`](https://github.com/apcanario/toolkit/commit/c74ee47b), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-17/README.md, the line "Comment and answers". No app has it yet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
