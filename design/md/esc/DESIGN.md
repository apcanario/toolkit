---
version: "alpha"
name: "esc"
description: "A generative handpan that plays slow music for a break."
colors:
  light:
    primary: "{colors.light.accent}"
    on-surface: "{colors.light.fg}"
    outline: "{colors.light.line}"
    c1: "#8cc4f2"
    c2: "#7fdcd8"
    c3: "#9fe6c4"
    c4: "#8cc4f2"
    b1: "#cfe8f6"
    b2: "#d2f0e4"
    fg: "#07303f"
    accent: "#00594c"
    line: "rgba(255, 255, 255, 0.9)"
    line-sunk: "rgba(255, 255, 255, 0.55)"
    scrim: "rgba(8, 52, 72, 0.34)"
    focus: "#07303f"
    ring: "rgba(12, 122, 128, 0.7)"
    lit: "rgba(9, 112, 112, 0.96)"
    on-lit: "#ffffff"
    switch-on: "#0c7a80"
    alert: "#96281b"
    sweep: "rgba(255, 255, 255, 0.95)"
    slider-fill: "#0c7a80"
    slider-track: "rgba(6, 74, 96, 0.2)"
  dark:
    primary: "{colors.dark.accent}"
    on-surface: "{colors.dark.fg}"
    outline: "{colors.dark.line}"
    c1: "#2a7fd0"
    c2: "#19b3b0"
    c3: "#35c48e"
    c4: "#2a7fd0"
    b1: "#0b3558"
    b2: "#0f5a4c"
    fg: "#ffffff"
    accent: "#c6ffee"
    line: "#ffffff57"
    line-sunk: "#ffffff24"
    scrim: "#0216228c"
    focus: "#ffffff"
    ring: "rgba(220, 255, 245, .8)"
    lit: "rgba(225, 255, 246, .95)"
    on-lit: "#07303f"
    alert: "#ffc49a"
    sweep: "rgba(220, 255, 245, .5)"
    slider-fill: "#ffffffd9"
    slider-track: "#03233266"
typography:
  text-s:
    fontSize: "12px"
  text-m:
    fontFamily: "\"Inter\", system-ui, sans-serif"
    fontSize: "13px"
  text-l:
    fontFamily: "\"Inter\", system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  font-display:
    fontFamily: "\"Instrument Serif\", serif"
rounded:
  radius: "16px"
  radius-pill: "99px"
  card-radius: "24px"
  more-radius: "18px"
  slider-track-radius: "9px"
spacing:
  gap: "6px"
  gap-wide: "12px"
motion:
  time-press:
    duration: "120ms"
    timingFunction: "ease-out"
  time-release:
    duration: "260ms"
    timingFunction: "ease"
  time-morph:
    duration: "220ms"
    timingFunction: "ease"
  time-slide:
    duration: "280ms"
    timingFunction: "cubic-bezier(.3, .8, .3, 1)"
  time-state:
    duration: "320ms"
    timingFunction: "ease"
  time-palette:
    duration: "2500ms"
  motion-release:
    duration: "260ms"
    timingFunction: "cubic-bezier(.2, .9, .3, 1.2)"
  motion-sheet:
    duration: "320ms"
    timingFunction: "cubic-bezier(.3, .8, .3, 1)"
  time-sweep:
    duration: "400ms"
    timingFunction: "ease-in-out"
  time-step:
    duration: "700ms"
components:
  button:
    backgroundColor: "{colors.dark.lit}"
    textColor: "{colors.dark.on-lit}"
    rounded: "{rounded.radius-pill}"
    typography: "{typography.text-l}"
  card-meta:
    rounded: "{rounded.radius-pill}"
  choice-item:
    rounded: "{rounded.radius}"
    typography: "{typography.text-m}"
  disclosure-summary:
    rounded: "{rounded.more-radius}"
    typography: "{typography.text-l}"
  field:
    textColor: "{colors.dark.fg}"
  field-label:
    textColor: "{colors.dark.fg}"
  field-input:
    rounded: "{rounded.radius}"
  field-error:
    textColor: "{colors.dark.fg}"
  row:
    backgroundColor: "{colors.dark.slider-track}"
    typography: "{typography.text-l}"
  row-current:
    backgroundColor: "{colors.dark.lit}"
    textColor: "{colors.dark.on-lit}"
    typography: "{typography.text-l}"
  sheet-opener:
    rounded: "{rounded.radius-pill}"
    typography: "{typography.text-l}"
  sheet:
    textColor: "{colors.dark.fg}"
    typography: "{typography.text-m}"
  sheet-heading:
    typography: "{typography.text-l}"
  sheet-close:
    rounded: "{rounded.radius-pill}"
    typography: "{typography.text-m}"
  sheet-field:
    rounded: "{rounded.radius}"
  sheet-next:
    backgroundColor: "{colors.dark.lit}"
    textColor: "{colors.dark.on-lit}"
    rounded: "{rounded.radius-pill}"
    typography: "{typography.text-l}"
  switch:
    rounded: "{rounded.radius}"
    typography: "{typography.text-l}"
  tabs:
    rounded: "{rounded.radius-pill}"
  tabs-tab:
    rounded: "{rounded.radius-pill}"
    typography: "{typography.text-m}"
  toast-note:
    textColor: "{colors.dark.fg}"
    typography: "{typography.text-m}"
  toast-text:
    typography: "{typography.text-l}"
  toast-action:
    rounded: "{rounded.radius-pill}"
    typography: "{typography.text-m}"
---

# esc

## Overview

A generative handpan that plays slow music for a break.

Lagoon glass (colour, translucency) with soft relief (depth, shadows). Two materials: raised and sunk. What is chosen sinks and its words glow. A press sinks to .96 and springs back. No backdrop blur.

The look: https://github.com/apcanario/toolkit/tree/main/ui/fronts/esc
The app that it comes from: https://apcanario.github.io/esc/

Made by `design/md/make.py` from the files of the look. Do not edit it here: change the look, then make it again.

## Colors

- **primary** is `accent`, the accent: the one colour that people remember.
- `c2` is the ground: the colour behind everything. `surface` is a colour of the look itself here, and no second name of a role.
- **on-surface** is `fg`, the text: the words.
- **outline** is `line`, the line: rules and edges.

Each colour has a value by day (`light`) and one by night (`dark`), under the same name. The roles have a second name here, the one that the format recommends.

Contrast of the pairs that the look names:

- `fg` on `b1`: 10.99:1 (light), 12.61:1 (dark)
- `fg` on `b2`: 11.52:1 (light), 8.11:1 (dark)
- `accent` on `b1`: 6.52:1 (light), 11.38:1 (dark)
- `accent` on `b2`: 6.83:1 (light), 7.32:1 (dark)

## Typography

- `font`: "Inter", system-ui, sans-serif. Set most often in the parts as `400 text-m/1.4`, `500 text-l/1.3`, `400 16px/1.2`.
- `font-display`: "Instrument Serif", serif. Set most often in the parts as `400 28px/1.02`, `400 17px/1.2`, `400 38px/1`.

Weights:

- `control-weight`: `500`
- `display-weight`: `400`

The font files and their licences are in the folder `fonts` of the look.

## Layout

A part takes the width of the place that your page gives it. The order of the parts on a page is yours.

Other lengths:

- `border`: `1px`
- `page-width`: `440px`
- `slider-track-size`: `12px`
- `slider-thumb-size`: `30px`

## Elevation & Depth

Lagoon glass (colour, translucency) with soft relief (depth, shadows). Two materials: raised and sunk. What is chosen sinks and its words glow.

Shadows:

- `shadow`: `-6px -6px 16px rgba(255, 255, 255, .6), 9px 13px 26px rgba(8, 72, 98, .3), inset 0 1px 0 rgba(255, 255, 255, .95), inset 0 -10px 18px rgba(8, 90, 110, .09)` (light), `-6px -6px 16px rgba(190, 255, 245, .14), 9px 13px 26px rgba(3, 30, 45, .48), inset 0 1px 0 rgba(255, 255, 255, .55), inset 0 -10px 18px rgba(3, 40, 55, .16)` (dark)
- `shadow-sunk`: `inset 5px 6px 12px rgba(8, 66, 90, .28), inset -4px -4px 10px rgba(255, 255, 255, .65)` (light), `inset 5px 6px 12px rgba(3, 30, 45, .5), inset -4px -4px 10px rgba(200, 255, 245, .16)` (dark)
- `shadow-pressed`: `inset 5px 6px 12px rgba(8, 66, 90, .34), inset -4px -4px 10px rgba(255, 255, 255, .65)` (light), `inset 5px 6px 12px rgba(3, 30, 45, .55), inset -4px -4px 10px rgba(200, 255, 245, .16)` (dark)
- `chip-glow`: `none` (light), `0 0 12px rgba(160, 255, 230, .7)` (dark)
- `slider-glow`: `0 0 14px 3px rgba(20, 160, 150, .5), 0 0 4px rgba(12, 122, 128, .7)` (light), `0 0 14px 3px rgba(170, 255, 232, .75), 0 0 4px rgba(255, 255, 255, .9)` (dark)
- `disc-shadow`: `-8px -8px 22px rgba(255, 255, 255, .7), 12px 18px 36px rgba(8, 72, 98, .28), inset 0 2px 1px rgba(255, 255, 255, .95)` (light), `-8px -8px 22px rgba(190, 255, 245, .14), 12px 18px 36px rgba(3, 30, 45, .5), inset 0 2px 1px rgba(255, 255, 255, .5)` (dark)
- `lit-glow`: `0 0 26px 4px rgba(20, 160, 150, .4)` (light), `0 0 30px 6px rgba(180, 255, 235, .45)` (dark)
- `seg-on-shadow`: `4px 6px 12px rgba(8, 66, 90, .3), inset 0 1px 0 rgba(255, 255, 255, .95)` (light), `4px 6px 12px rgba(3, 30, 45, .5), inset 0 1px 0 rgba(255, 255, 255, .55)` (dark)
- `slider-track-shadow`: `inset 3px 4px 8px rgba(8, 66, 90, .3), inset -2px -2px 6px rgba(255, 255, 255, .6)` (light), `inset 3px 4px 8px rgba(3, 30, 45, .5), inset -2px -2px 6px rgba(200, 255, 245, .16)` (dark)
- `slider-thumb-shadow`: `5px 7px 14px rgba(8, 66, 90, .4), -3px -3px 8px rgba(255, 255, 255, .7)` (light), `5px 7px 14px rgba(3, 30, 45, .55), -3px -3px 8px rgba(190, 255, 245, .2)` (dark)

## Shapes

Corners:

- `radius`: `16px`
- `radius-pill`: `99px`
- `card-radius`: `24px`
- `more-radius`: `18px`
- `slider-track-radius`: `9px`
- `sheet-radius`: `30px 30px 0 0`

## Motion & Micro-interaction

A press sinks to .96 and springs back.

Curves:

- `ease-slide`: `cubic-bezier(.3, .8, .3, 1)`

With `prefers-reduced-motion` no motion other than opacity.

## Voice & Content Strategy

A look has no words: they are the words of your product. These rules are the same in each look.

- **button**: a verb, or a verb and a noun, in one to three words: "Save day"; a button that stays on keeps its word: "Repeat", and not "Repeat on" and "Repeat off"; no "OK": say what it does.
- **card**: the title is the name of the thing, and it is the link: no "Read more" under it; one sentence of up to fifteen words, or none; one small fact, of the same kind on each card: "40 min".
- **choice**: one or two words for a value, of the same kind: "Low, Mid, High", and not "Low, Loud, On"; the name of the group is a noun, and it is not said again in each item; the item that takes a filter away is the first one, and its word is "All".
- **disclosure**: the heading says what is in it, not that there is more: "Shoes and bags", and not "More"; the heading is the same when it is open: the mark of the theme shows the state; a number or a date that decides if a person opens it stands in the heading.
- **field**: the label is a noun: "Locker"; the hint says what a good answer looks like, and it stays: "Three digits, on the door"; the error says what to write: "Write three digits, as 042.", and not "Invalid value"; the words in an empty input (placeholder) are no label and no hint: they go away at the first letter.
- **pager**: the names of the buttons say what comes: "Day after", and not "Next"; the place is short, "2 of 5", or it is the name of the page, "Tue 5 May".
- **row**: the name comes first, and its first word is the one that a person looks for; the fact is short, and in the same form in each line: "07:30", "2 d"; no full stop.
- **sheet**: the heading says the task or the thing: "Name of the list"; the button that closes says what it leaves: "Done" when all is saved already, "Cancel" when nothing is; a question is one sentence with the thing in it, and its buttons are verbs: "Throw away" and "Keep", and not "Yes" and "No".
- **slider**: the name is a noun: "Background", and not "Set the background"; the value has its unit, "40 min", or it is one word, "soft"; a word and a number are not mixed on one line: "off" at the lowest place is the one that may be.
- **switch**: the name of the thing, one to three words: "Weekends too"; the name is the same in both states: no "on" or "off" in it; say what is there when it is on: "Sound", and not "Mute".
- **tabs**: one or two words for a tab, a noun and no verb; no number in the name: write the count in the panel.
- **toast**: what is done, in up to six words: "Milk is off the list"; the action is one verb: "Undo"; no "successfully", and no thanks.
- **alert**: the title in two to four words: "Not saved"; the text says what to do now: "No network. Try again."; not "Error" or "Attention": say what it is.
- **danger**: the button says the verb and the thing, with their number, and not "OK" or "Yes"; the way back says what stays: "Keep them", and not "Cancel"; the line over them says if it can come back.
- **select**: the label is a noun: "Sound"; the first option asks: "Choose a sound". It is no answer; the options have an order that a person knows: by letters, by size, or the most used one first; the error says what to do: "Choose one of the sounds.".

## Components

Each part is native HTML with a small script that has no look. This look draws the parts below.

The tokens under `components` are only what the CSS of a part takes from a token at rest or when chosen. The rest is in the CSS. They name the colours of one mode; the other mode has the same names.

### Standard parts

Markup: https://github.com/apcanario/toolkit/tree/main/ui/fronts/esc/markup

- **bands**: The notes of one scale as a strip of wide fields, low at the foot, that a person plays with a finger that slides.
- **breath-ring**: A ring that grows and shrinks with a breath, with the word of the phase in its middle.
- **act-on-many**: One line that says how many are ticked, and has what can be done with all of them at once.
- **alert**: A short message that stays in the page: good to know, done, be careful, or it failed.
- **any-colour**: A field for any colour: one types its code or its name, or picks it by hand in a box beside it.
- **app-message**: One strip over the whole app for a thing that touches everybody in it, such as "No network".
- **at-name**: A field where a person names somebody or something while they write: a sign opens a list, and the name stands in the text.
- **breadcrumbs**: Where a page stands in an app, and the way back up, in one line over its heading.
- **button-group**: Two or three actions for one thing, side by side as one, and only one of them at a time.
- **button**: Something to do here and now, or a tool that stays on while a person works with it.
- **card**: One thing on a ground of its own: a title, some words, one small fact. It is looked at by itself.
- **cells-to-edit**: A table in which one types as in a sheet: go to a cell, write, and go on to the next one.
- **chart**: Numbers of a table as lines, bars or points: a person sees their shape, and reads each one.
- **checkbox**: A thing in a form that is on or off, or some of a few things. It counts when the form is sent.
- **choice**: A few named values, all in sight: a person picks one of them, or some of them, and it counts at once or goes with a form.
- **combobox**: One of many known answers, found by typing some letters of it.
- **commands**: One field that finds each command and each page of an app and runs it, opened by a key from anywhere.
- **comments**: What people said about one thing, with the answers under it, and a field to say something.
- **compare**: Two states of one thing lie on each other, and a person slides the line between them.
- **contents**: A list of links to the places of one page, that marks the place where a person reads.
- **continue**: A link back to the last page that a person read, or a way to begin when there is none.
- **copy**: A text with a button that puts all of it on the clipboard.
- **count**: A small number on a button, a link or a tab: how many are new there, or a point when the number does not matter.
- **cut-words**: A text that is cut after some lines, with a button that shows all of it.
- **danger**: The button for what cannot be taken back, with what goes away and the way back beside it.
- **date-range**: A first and a last day: two fields to type in, and one calendar where two presses pick both.
- **date**: One day: typed as in any field, or picked from a month that opens beside it.
- **dialog**: A box in the middle that stops the page until a person answers or closes it.
- **disclosure**: A heading that opens more under it, in the place where it is, while the rest of the page stays in use.
- **doors**: A few panels side by side: one is open, and the others stay in view as strips with their names.
- **drawer**: The menu of a site with many pages: a panel at the side on a phone, a list that is always there on a wide screen.
- **edit-in-place**: A value that stands in the page as words: a press makes a field of it, and one key gives the old value back.
- **edit-list**: A short list that a person keeps: each row is renamed in its place, moved, removed, and a new one is added at the end.
- **error-page**: What stands in the place of a page that cannot be shown: what happened, and the way on.
- **field-extras**: A field with something fixed beside what one types: a unit as € or kg, or a button that shows the password.
- **field**: Words or a number that a person types, with its name, a hint, and an error that says how to repair it.
- **file-preview**: One file as a tile: its picture or its first page, its name and its size, and a plain word when there is no picture.
- **filter-rules**: A filter that a person builds from rules with "and" and "or", and reads as one sentence.
- **fit**: A name of one line that gets smaller until it is in its box, and is cut only at the smallest size that can be read.
- **floating-button**: The one thing that most people come to a page for, always in reach at the foot of the window.
- **foot-bar**: The three to five main places of an app, in a bar at the foot of a phone.
- **form-steps**: A long form in three steps or more, one after the other, with a line that says which are done.
- **form**: Many fields that go out together, in groups, with a list at the top of what is missing or wrong.
- **gallery**: Several pictures of one thing: one is large, and a tap on a small one brings that one into the large place.
- **grey-forms**: The shape of what comes, in grey and in its own place, until the data is there. Then nothing on the page jumps.
- **grouped-list**: Rows under their headings, the first few of each group in view, and one button for each group that brings the older ones.
- **handles**: A box on a stage that a person places, sizes and turns, by hand or by number: a picture, a text, or the frame of a crop.
- **help-button**: A small sign beside a name that opens a few words about it on a click, and keeps them there.
- **hidden-controls**: A surface whose controls go away so that a person sees what is under them, and come back at a touch.
- **history**: What happened to one thing, in the order of time: who did what, and when.
- **huge-table**: A table for thousands of rows, with no pages and no wait: only the rows that one sees are drawn.
- **large-number**: One number that matters, large, with its name and how it changed.
- **large-picture**: A small picture that opens over the whole page, where one comes nearer, turns it and goes to the next.
- **link**: Words that take a person to another place: a page, a part of a page, another site.
- **list-to-select**: A list in which one row is chosen, and the page shows what that row is about.
- **long-press**: Hold a thing for half a second to get what else can be done with it; a key does the same.
- **machine-mark**: A mark on words or a value that a machine made. A press opens how it came to them, and how wrong they can be.
- **many-tabs**: Tabs that are more than the row has room for: the rest is in a menu at its end, and the chosen one is always seen.
- **menu-bar**: A row of names with a menu behind each: all that a program can do, in one place.
- **menu**: A few actions for one thing, behind one button.
- **message-to-close**: A message in the page, near the thing it is about, that a person reads, acts on and closes.
- **month**: The days of one month in the page, to pick one from.
- **move-by-hand**: A list whose order a person makes: each row is dragged by its handle, or moved by a press or by key.
- **multiselect**: Some of many known answers in one field, each with a tick, found by typing some letters.
- **nothing-here**: Words in the place where a thing would be: what is not here, why, and the one step that a person can do now.
- **number-field**: A field for a number that a person types, or changes a little with minus and plus.
- **old-notes**: What the app has told, to read again: a box at a button, the newest on top, with those that are new marked.
- **one-time-code**: A field for the short code that comes in a message or from an app.
- **open-rows**: Rows of a table that show more below them: an arrow before the name opens the row, and one stays in the table.
- **own-columns**: The columns of a table as one person wants them: wider or narrower, in another order, and some of them away.
- **page-head**: The top of one page: its name, how the thing on it stands, and what one can do with it.
- **page-strip**: The pages of a document, small and beside each other, to put in order, to turn and to delete.
- **pager**: One on, one back: a person goes through things in their order and sees at which one they are.
- **pagination**: The pages of a long list: one on, one back, the numbers, a page that is far, and how many rows a page has.
- **person**: A person or a firm as a small picture, or as the letters of the name when there is no picture.
- **pick-in-levels**: One thing that stands under others, such as a street in a town in a country: a person goes in level by level.
- **pick-rows**: Rows that a person ticks, one, some or all of them, to do one thing with all of the ticked ones.
- **picture-row**: Pictures or cards in one row, some in view, and a person goes on to the rest.
- **plan**: Pieces of work as bars on a line of time: a person sees what comes when, and moves a bar to other days.
- **popover**: A small box that hangs on its button, with more about it or some settings, while the page stays in use.
- **product-menu**: A button in the head of an app that leads to the other products of the same firm.
- **progress**: How far a longer job is, and what became of it.
- **qr-code**: A link or a short text as a code, so that a phone gets it with its camera.
- **questions**: Questions that a person answers in their head, and then opens the answer.
- **radio**: One of a few answers, with all of them in sight and words beside each.
- **range-slider**: A least and a most on one line, each with a thumb of its own.
- **reader**: A long text that a person reads one step at a time, or whole, with a bar that says where they are.
- **record-facts**: All that is known of one thing, as names with their values: one customer, one order.
- **right-click**: The menu of a thing opens where the mouse is, with a right click, a key or a hold.
- **row**: One line of a list: a name, and one small fact at the other side. The eye goes down the names to find one.
- **search**: Words that a person looks for in a list or a site, with a button that takes them away again.
- **select**: One of many known answers, from a list that the browser opens.
- **several-notes**: Short notes over the page that something is done, one over the other, each with its own way back.
- **sheet**: One task or one question over the page, which waits under it until a person is done.
- **side-nav**: The main menu of an app at its side: in full, as a rail of pictures, or over the page on a phone.
- **side-panel**: More about one thing at the side, while the page beside it stays in use.
- **signature**: A person writes their name by hand, or types it, and the app gets a picture of it.
- **skip-link**: The first link of a page: by keyboard it leads past the navigation to the content.
- **slider**: One amount between a least and a most, which a person sets on a line, in a list of settings.
- **small-question**: A small box beside the button that was pressed: it asks one time if a person means it.
- **split-button**: One main action, and an arrow beside it with the other ways to do the same thing.
- **stage**: One piece of work lies in a place of the page, and a person moves it and comes nearer.
- **stars**: One to five stars: a person gives them, or reads what others gave.
- **state**: How a thing stands, in one or two words with a sign: open, late, done.
- **switch-field**: A setting in a form that is on or off, and is saved when the form is sent.
- **switch**: One setting with a name that is on or off, and that acts at once.
- **table-bar**: What stands over a table: the search, the tools, how many rows there are, and which filters are on.
- **table-in-levels**: Rows that hold other rows, with the same columns for all: a person opens one and still compares across.
- **table**: Facts about some things in columns, so that a person can compare them.
- **tabs**: Two or more views of the same thing, one at a time, in one place of the page.
- **tag-field**: Some of many known answers in one field, each as a tag with a cross in the field itself.
- **tag**: A short word about a thing, or a set of them; some can be taken away.
- **text-editor**: A field for a longer text with headings, lists, bold words and links, with its tools in a bar over it.
- **theme**: A button that turns a page from dark to light and back, and begins at what the system asks for.
- **tick-row**: One thing to do: a tap crosses it out at once, and it goes back by itself when the app cannot write it.
- **tiles**: A few things side by side; one tap opens the whole of one in the same page, under all of them.
- **time-field**: A time of the day: typed as in any field, or taken with one press from the times that are free.
- **toast**: A short note that something is done, over the page for some seconds, with one button that can take it back.
- **toolbar**: The tools that a person needs often for one thing, in one row; what does not fit is in a menu at its end.
- **tooltip**: A few words about a control, while the mouse or the focus of the keyboard is on it.
- **top-bar**: The head of an app: its name, its main pages, a search and some tools, in one row that stays.
- **tour**: Small boxes that show a new person round: each stands beside one thing of the page and says what it is for.
- **tree**: A list with levels: a person opens branches to see what is inside, and chooses one thing.
- **two-lists**: What is there on one side, what a person chose from it on the other, and the way between them.
- **two-panes**: Two parts of a page side by side, and a bar between them that a person moves to give one of them more room.
- **undo**: The steps of a whole tool go back and come again, one by one, by two buttons and by the keys.
- **upload**: A place for files, to pick or to drop, and a row for each one that says how far it is and what became of it.
- **used-space**: How much of a place is full, and how much there is: 8 of 10 GB. It says when it gets tight.
- **waiting**: The app works on something, and nobody knows how long: a sign, a line of words, and a word at the end.
- **wide**: A frame for a drawing that is wider than the screen: it scrolls sideways and says that there is more.
- **work-table**: Many records in rows and columns to work with: they load, they sort, and each row has its actions.

### Instruments

Markup: https://github.com/apcanario/toolkit/tree/main/ui/fronts/esc/instruments

- **bloom**: Lines that move through stages of time, past a playhead in the middle; a tap picks a stage, and a line when one is near.
- **cited-answer**: A text with small numbers after its facts: a tap on one opens the source that the fact comes from, over the text.
- **dial**: One amount that a finger drags up and down while something sounds or moves: a knob, a number that one can type too, or a fader.
- **facets**: A filter over a list: several groups at once, with how many things are left at each choice before one taps it.
- **film**: A film beside its text: a still picture until a tap, then the film in the same place, and words that say where it comes from.
- **filter-rail**: Which groups are seen, in one short row of marks; a tap opens the list in which one turns them on and off.
- **find-all**: One field that looks through different kinds of things, and shows what fits in groups by kind while a person types.
- **glossary**: Words with their reading and their meaning, in groups or from A to Z, with a search that marks what it finds.
- **handpan**: A round instrument, one field in the middle and a ring of fields round it, that a person hits to play the notes of one scale.
- **ladder**: Stages in a fixed order: one sees all of them, where one stands, and what the next one asks.
- **language**: Two to five languages of one page: a tap changes all words at once, and the line that a person reads stays where it is.
- **line-in-place**: One found line of a long record with its lines round it, and a button that brings more while it stays in view.
- **picked-card**: What one of many things is, in a card beside them: its kind, name and line, what is near it, and what one can do.
- **picture-dictionary**: Finds a sign by how it looks: small pictures in groups, a search, and a large view with back and next.
- **queued-switch**: On or off, but not yet: a tap chooses, one sees that it waits, and it turns at the next bar (measure) of the music.
- **radar**: A round loop with dots that turn on rings, and marks on the rim that a person turns on and off to say where a dot sounds.
- **role-rows**: Who does what in a thing that people do together, and how hard each one works, on one scale for all.
- **scenes**: One canvas that shows one of many slow pictures of the app, fades from one set of colours to the next, and goes on when one picture fails.
- **sphere-swap**: Two balls of linked things in one place: one is large, the other waits small in a corner, and a tap changes them.
- **sphere**: A ball of linked things in a few groups, that a person turns by hand to walk from one thing to the next.
- **step-grid**: Rows of the same steps in the order of time: a person taps or draws what comes when. A clock of the app can play them.
- **strip**: A low ruler that shows which notes, or other values on one scale, are held now.
- **task-cards**: A list of things to do: closed, a card says what it is and how long it takes; open, it says how to do it.
- **thread**: A line of years down the page: it shows which were full and which were empty, and each year opens in its place.
- **touch-pad**: A surface on which a finger sets two amounts at the same time, or slides over lanes, one for each note.
- **trail-reader**: One place to read a page, go on by its links and come back, beside a list or a map that stays.
- **work-steps**: One line that says what a machine does now for an answer, and after it a fold with the steps that it took.

### Other tokens

Tokens that this format has no place for:

- `muted-opacity`: `0.82`
- `surface`: `linear-gradient(145deg, rgba(255, 255, 255, .78), rgba(255, 255, 255, .3))` (light), `linear-gradient(145deg, rgba(255, 255, 255, .30), rgba(255, 255, 255, .07))` (dark)
- `surface-sunk`: `linear-gradient(145deg, rgba(6, 74, 96, .13), rgba(255, 255, 255, .4))` (light), `linear-gradient(145deg, rgba(3, 35, 50, .36), rgba(255, 255, 255, .10))` (dark)
- `page-gap`: `clamp(8px, 1.7vh, 16px)`
- `press-scale`: `0.96`
- `disabled-opacity`: `0.42`
- `surface-calm`: `linear-gradient(145deg, rgba(255, 255, 255, .78), rgba(255, 255, 255, .3))` (light), `linear-gradient(145deg, rgba(255, 255, 255, .11), rgba(255, 255, 255, .01))` (dark)
- `sheet-light`: `linear-gradient(145deg, rgba(255, 255, 255, .6), rgba(255, 255, 255, .2))` (light), `linear-gradient(145deg, rgba(255, 255, 255, .11), rgba(255, 255, 255, .02))` (dark)
- `disc`: `radial-gradient(circle at 34% 26%, rgba(255, 255, 255, .85), rgba(255, 255, 255, .3) 58%, rgba(8, 90, 110, .1))` (light), `radial-gradient(circle at 34% 26%, rgba(255, 255, 255, .24), rgba(255, 255, 255, .05) 58%, rgba(3, 40, 55, .16))` (dark)
- `switch-on`: `#0c7a80` (light), `linear-gradient(90deg, #19b3b0, #35c48e)` (dark)
- `chip-on-bg`: `linear-gradient(145deg, rgba(6, 74, 96, .17), rgba(255, 255, 255, .4))` (light), `linear-gradient(145deg, rgba(3, 35, 50, .42), rgba(255, 255, 255, .12))` (dark)
- `chip-on-border`: `1px solid rgba(255, 255, 255, .6)` (light), `1px solid rgba(255, 255, 255, .18)` (dark)
- `seg-on-bg`: `linear-gradient(145deg, rgba(255, 255, 255, .95), rgba(255, 255, 255, .55))` (light), `linear-gradient(145deg, rgba(255, 255, 255, .24), rgba(255, 255, 255, .09))` (dark)
- `button-pad`: `11px 26px`
- `sheet-height`: `92%`
- `more-pad`: `13px 18px`
- `slider-thumb`: `radial-gradient(circle at 35% 30%, #fff, #dff3f0)` (light), `radial-gradient(circle at 35% 30%, #fff, #cfeee9)` (dark)
- `slider-thumb-border`: `2px solid #0c5f6c` (light), `1px solid rgba(255, 255, 255, .7)` (dark)

## Do's and Don'ts

Each part of the look has:

- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

The look says of itself:

- No backdrop blur.

Don't use a colour that is not a token.
