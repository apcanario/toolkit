---
version: "alpha"
name: "grv"
description: "A phone groovebox: pick a vibe, switch sections, turn knobs while it plays."
colors:
  light:
    primary: "{colors.light.orange}"
    surface: "{colors.light.body}"
    on-surface: "{colors.light.ink}"
    outline: "{colors.light.led}"
    coral: "#e27a5e"
    teal: "#66ad97"
    blue: "#7aa2cc"
    purple: "#a48fd0"
    yellow: "#e2b04a"
    orange: "#e67d45"
    red: "#c9503f"
    body: "#d0cdc5"
    key: "#eeebe4"
    win: "#3c3b37"
    track: "#c2bfb7"
    ink: "#2b2a27"
    mut: "#524f49"
    wtx: "#e6e3da"
    wmut: "#b3b0a6"
    wline: "#4a4944"
    led: "#b3b0a8"
    shade: "rgba(0, 0, 0, 0.6)"
    "on": "#2b2a27"
    amount: "#3c3b37"
    rim: "#3c3b37"
    cap: "#eeebe4"
  dark:
    primary: "{colors.dark.orange}"
    surface: "{colors.dark.body}"
    on-surface: "{colors.dark.ink}"
    outline: "{colors.dark.led}"
    coral: "#e27a5e"
    teal: "#66ad97"
    blue: "#7aa2cc"
    purple: "#a48fd0"
    yellow: "#e2b04a"
    orange: "#e67d45"
    red: "#d65a48"
    body: "#2f2e2a"
    key: "#4e4c45"
    win: "#151411"
    track: "#1e1d1a"
    ink: "#eeebe4"
    mut: "#c9c5ba"
    wtx: "#e6e3da"
    wmut: "#b3b0a6"
    wline: "#34332e"
    led: "#858176"
    shade: "rgba(0, 0, 0, 0.6)"
    "on": "#2b2a27"
    amount: "#b3b0a8"
    rim: "#97938a"
    cap: "#eeebe4"
typography:
  type-11:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "11px"
  type-11-5:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "11.5px"
  type-12:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "12px"
  type-12-5:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "12.5px"
  type-13:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "13px"
  type-14:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "14px"
  type-15:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "15px"
  type-16:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "16px"
  type-17:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "17px"
  type-19:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "19px"
  type-20:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "20px"
  type-22:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "22px"
  type-24:
    fontFamily: "\"DM Sans\", sans-serif"
    fontSize: "24px"
rounded:
  r: "8px"
spacing:
  pad: "14px"
  gap: "6px"
  group: "12px"
  key-gap: "6px"
  area-gap: "12px"
  space-1: "1px"
  space-2: "2px"
  space-3: "3px"
  space-4: "4px"
  space-5: "5px"
  space-6: "6px"
  space-8: "8px"
  space-10: "10px"
  space-12: "12px"
  space-14: "14px"
motion:
  wipe:
    duration: "140ms"
    timingFunction: "linear"
  step:
    duration: "500ms"
    timingFunction: "linear"
components:
  button:
    backgroundColor: "{colors.light.orange}"
    textColor: "{colors.light.on}"
    rounded: "{rounded.r}"
    height: "48px"
  card:
    backgroundColor: "{colors.light.key}"
    rounded: "{rounded.r}"
  card-text:
    textColor: "{colors.light.mut}"
  card-meta:
    backgroundColor: "{colors.light.win}"
    textColor: "{colors.light.wtx}"
  choice-item:
    rounded: "{rounded.r}"
  choice-item-chosen:
    textColor: "{colors.light.on}"
    rounded: "{rounded.r}"
  disclosure-summary:
    backgroundColor: "{colors.light.key}"
    rounded: "{rounded.r}"
  disclosure-body:
    backgroundColor: "{colors.light.win}"
    textColor: "{colors.light.wtx}"
    rounded: "{rounded.r}"
  field:
    textColor: "{colors.light.ink}"
  field-label:
    textColor: "{colors.light.mut}"
    typography: "{typography.type-13}"
  field-input:
    backgroundColor: "{colors.light.key}"
  field-hint:
    textColor: "{colors.light.mut}"
  field-error:
    textColor: "{colors.light.ink}"
  pager-step:
    rounded: "{rounded.r}"
    height: "48px"
  pager-output:
    textColor: "{colors.light.wtx}"
  row-list:
    backgroundColor: "{colors.light.win}"
    textColor: "{colors.light.wtx}"
    rounded: "{rounded.r}"
  row-current:
    backgroundColor: "{colors.light.teal}"
    textColor: "{colors.light.on}"
  sheet-opener:
    rounded: "{rounded.r}"
    height: "48px"
  sheet:
    backgroundColor: "{colors.light.body}"
    textColor: "{colors.light.ink}"
  sheet-close:
    rounded: "{rounded.r}"
    height: "48px"
  sheet-text:
    textColor: "{colors.light.mut}"
  sheet-label:
    textColor: "{colors.light.mut}"
  sheet-field:
    backgroundColor: "{colors.light.key}"
    textColor: "{colors.light.ink}"
    rounded: "{rounded.r}"
    height: "48px"
  sheet-next:
    textColor: "{colors.light.on}"
    rounded: "{rounded.r}"
    height: "48px"
  slider-label:
    textColor: "{colors.light.mut}"
  slider-input:
    rounded: "{rounded.r}"
  switch:
    backgroundColor: "{colors.light.key}"
    rounded: "{rounded.r}"
    height: "48px"
  tabs-panel:
    backgroundColor: "{colors.light.win}"
    textColor: "{colors.light.wtx}"
    rounded: "{rounded.r}"
  tabs-text:
    textColor: "{colors.light.wmut}"
  tabs-tab:
    textColor: "{colors.light.mut}"
  tabs-tab-chosen:
    textColor: "{colors.light.ink}"
  toast-opener:
    rounded: "{rounded.r}"
  toast-note:
    backgroundColor: "{colors.light.win}"
    textColor: "{colors.light.wtx}"
    rounded: "{rounded.r}"
  toast-action:
    textColor: "{colors.light.ink}"
    rounded: "{rounded.r}"
    height: "48px"
  toast-close:
    textColor: "{colors.light.ink}"
    rounded: "{rounded.r}"
    height: "48px"
---

# grv

## Overview

A phone groovebox: pick a vibe, switch sections, turn knobs while it plays.

The faceplate of a groovebox. Three grounds, each with one meaning: the body is empty, a key can be pressed, a window shows something. One radius, no shadow, no gradient but the hatch. A pattern of notes and a playhead are in each window. A key that is held has the hatched frame of "next bar"; let it go and its colour runs in from the left.

The look: https://github.com/apcanario/toolkit/tree/main/ui/fronts/grv
The app that it comes from: https://apcanario.github.io/groovebox/

Made by `design/md/make.py` from the files of the look. Do not edit it here: change the look, then make it again.

## Colors

- **primary** is `orange`, the accent: the one colour that people remember.
- **surface** is `body`, the ground: the colour behind everything.
- **on-surface** is `ink`, the text: the words.
- **outline** is `led`, the line: rules and edges.

Each colour has a value by day (`light`) and one by night (`dark`), under the same name. The roles have a second name here, the one that the format recommends.

Contrast of the pairs that the look names:

- `ink` on `body`: 9.03:1 (light), 11.41:1 (dark)
- `ink` on `key`: 12.05:1 (light), 7.21:1 (dark)
- `mut` on `body`: 5.13:1 (light), 7.88:1 (dark)
- `mut` on `key`: 6.85:1 (light), 4.98:1 (dark)
- `wtx` on `win`: 8.73:1 (light), 14.35:1 (dark)
- `wmut` on `win`: 5.16:1 (light), 8.48:1 (dark)
- `on` on `coral`: 4.9:1 (light), 4.9:1 (dark)
- `on` on `teal`: 5.45:1 (light), 5.45:1 (dark)
- `on` on `blue`: 5.37:1 (light), 5.37:1 (dark)
- `on` on `purple`: 5.07:1 (light), 5.07:1 (dark)
- `on` on `yellow`: 7.2:1 (light), 7.2:1 (dark)
- `on` on `orange`: 5.04:1 (light), 5.04:1 (dark)

## Typography

- `sans`: "DM Sans", sans-serif. Set most often in the parts as `500 14px/1.3`, `500 34px/1`, `500 16px/1.2`.

Weights:

- `weight-regular`: `400`
- `weight-medium`: `500`
- `weight-semibold`: `600`
- `weight-bold`: `700`
- `weight-heavy`: `800`

The font files and their licences are in the folder `fonts` of the look.

## Layout

A part takes the width of the place that your page gives it. The order of the parts on a page is yours.

Other lengths:

- `hit`: `48px`
- `rowhead`: `76px`
- `stroke-hair`: `1px`
- `stroke-line`: `2px`
- `stroke-edge`: `4px`

## Elevation & Depth

One radius, no shadow, no gradient but the hatch.

The look has no token for a shadow.

## Shapes

One radius, no shadow, no gradient but the hatch.

Corners:

- `r`: `8px`

## Motion & Micro-interaction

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

Markup: https://github.com/apcanario/toolkit/tree/main/ui/fronts/grv/markup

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

Markup: https://github.com/apcanario/toolkit/tree/main/ui/fronts/grv/instruments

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

- `p16`: `-1`
- `p`: `0`
- `beat`: `0`

## Do's and Don'ts

Each part of the look has:

- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

The look says of itself:

- One radius, no shadow, no gradient but the hatch.

Don't use a colour that is not a token.
