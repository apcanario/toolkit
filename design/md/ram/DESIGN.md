---
version: "alpha"
name: "ram"
description: "A planner for one day with four slots and no more."
colors:
  light:
    primary: "{colors.light.work}"
    surface: "{colors.light.cream}"
    on-surface: "{colors.light.ink}"
    outline: "{colors.light.ink}"
    cream: "#F1E9DA"
    ink: "#0b0b0b"
    ground: "#F1E9DA"
    text: "#0b0b0b"
    line: "#0b0b0b"
    fill: "#0b0b0b"
    on-fill: "#F1E9DA"
    work: "#B6DB3F"
    personal: "#FF8F80"
    family: "#A98BF0"
    sports: "#5AA7F2"
    shomen: "#F2503F"
    coaching: "#FFC233"
    apps: "#3FD0AC"
    press: "#0b0b0b"
    stock: "#F1E9DA"
  dark:
    primary: "{colors.dark.work}"
    surface: "{colors.dark.cream}"
    on-surface: "{colors.dark.ink}"
    outline: "{colors.dark.ink}"
    cream: "#0b0b0b"
    ink: "#F1E9DA"
    ground: "#0b0b0b"
    text: "#F1E9DA"
    line: "#F1E9DA"
    fill: "#F1E9DA"
    on-fill: "#0b0b0b"
    work: "#B6DB3F"
    personal: "#FF8F80"
    family: "#A98BF0"
    sports: "#5AA7F2"
    shomen: "#F2503F"
    coaching: "#FFC233"
    apps: "#3FD0AC"
    press: "#0b0b0b"
    stock: "#F1E9DA"
typography:
  text-fine:
    fontSize: "14px"
  text-small:
    fontFamily: "\"Anton\", Impact, sans-serif"
    fontSize: "15px"
  text-body:
    fontFamily: "\"Newsreader\", Georgia, serif"
    fontSize: "17px"
  text-button:
    fontFamily: "\"Anton\", Impact, sans-serif"
    fontSize: "18px"
  text-item:
    fontFamily: "\"Anton\", Impact, sans-serif"
    fontSize: "19px"
  text-title:
    fontFamily: "\"Anton\", Impact, sans-serif"
    fontSize: "20px"
  text-lead:
    fontFamily: "\"Anton\", Impact, sans-serif"
    fontSize: "22px"
  text-read:
    fontSize: "24px"
  text-band:
    fontFamily: "\"Anton\", Impact, sans-serif"
    fontSize: "26px"
  text-tile:
    fontSize: "28px"
  text-name:
    fontSize: "30px"
  text-date:
    fontFamily: "\"Anton\", Impact, sans-serif"
    fontSize: "44px"
  text-focus:
    fontSize: "76px"
rounded:
  radius: "0px"
spacing:
  space-hair: "2px"
  space-line: "4px"
  space-gap: "6px"
  space-snug: "8px"
  space-inner: "10px"
  space-edge: "12px"
  space-head: "14px"
  space-part: "18px"
motion:
  time-draw:
    duration: "250ms"
    timingFunction: "ease-out"
  time-slide:
    duration: "220ms"
    timingFunction: "ease-out"
components:
  button:
    backgroundColor: "{colors.light.fill}"
    textColor: "{colors.light.on-fill}"
    rounded: "{rounded.radius}"
    height: "44px"
  card:
    textColor: "{colors.light.press}"
    padding: "{spacing.space-edge}"
    typography: "{typography.text-body}"
  choice:
    backgroundColor: "{colors.light.line}"
  choice-item:
    textColor: "{colors.light.press}"
    rounded: "{rounded.radius}"
  disclosure-summary:
    textColor: "{colors.light.press}"
    height: "44px"
    typography: "{typography.text-band}"
  field-label:
    typography: "{typography.text-small}"
  field-input:
    rounded: "{rounded.radius}"
    height: "44px"
  field-hint:
    typography: "{typography.text-small}"
  field-error:
    backgroundColor: "{colors.light.shomen}"
    textColor: "{colors.light.press}"
    typography: "{typography.text-small}"
  pager:
    textColor: "{colors.light.press}"
  pager-step:
    rounded: "{rounded.radius}"
    height: "44px"
  row:
    height: "44px"
  sheet-opener:
    backgroundColor: "{colors.light.ground}"
    rounded: "{rounded.radius}"
    typography: "{typography.text-lead}"
  sheet:
    backgroundColor: "{colors.light.ground}"
    textColor: "{colors.light.text}"
    typography: "{typography.text-body}"
  sheet-heading:
    typography: "{typography.text-date}"
  sheet-close:
    backgroundColor: "{colors.light.ground}"
    textColor: "{colors.light.text}"
    rounded: "{rounded.radius}"
    height: "44px"
    typography: "{typography.text-button}"
  sheet-text:
    typography: "{typography.text-item}"
  sheet-label:
    typography: "{typography.text-small}"
  sheet-field:
    backgroundColor: "{colors.light.ground}"
    textColor: "{colors.light.text}"
    rounded: "{rounded.radius}"
    height: "44px"
    typography: "{typography.text-body}"
  sheet-next:
    backgroundColor: "{colors.light.fill}"
    textColor: "{colors.light.on-fill}"
    rounded: "{rounded.radius}"
    height: "52px"
  slider-label:
    typography: "{typography.text-title}"
  switch:
    rounded: "{rounded.radius}"
    height: "44px"
  tabs-tab:
    rounded: "{rounded.radius}"
  tabs-tab-chosen:
    backgroundColor: "{colors.light.fill}"
    textColor: "{colors.light.on-fill}"
    rounded: "{rounded.radius}"
  toast-opener:
    backgroundColor: "{colors.light.fill}"
    textColor: "{colors.light.on-fill}"
    rounded: "{rounded.radius}"
    typography: "{typography.text-tile}"
  toast-note:
    backgroundColor: "{colors.light.ground}"
    textColor: "{colors.light.text}"
    typography: "{typography.text-body}"
  toast-text:
    typography: "{typography.text-title}"
  toast-action:
    backgroundColor: "{colors.light.fill}"
    textColor: "{colors.light.on-fill}"
    rounded: "{rounded.radius}"
    height: "44px"
    typography: "{typography.text-button}"
  toast-close:
    backgroundColor: "{colors.light.ground}"
    textColor: "{colors.light.text}"
    rounded: "{rounded.radius}"
    height: "44px"
    typography: "{typography.text-button}"
---

# ram

## Overview

A planner for one day with four slots and no more.

Pseudo-Swiss. Cream ground, one black ink, seven flat hues, 2 px rules. No radius, no shadow, no gradient, no grey. Chosen is black. Disabled is the same ink at 35 %. Two motions only: a line that draws, and a sheet that slides up.

The look: https://github.com/apcanario/toolkit/tree/main/ui/fronts/ram
The app that it comes from: https://apcanario.github.io/ram/

Made by `design/md/make.py` from the files of the look. Do not edit it here: change the look, then make it again.

## Colors

- **primary** is `work`, the accent: the one colour that people remember.
- **surface** is `cream`, the ground: the colour behind everything.
- **on-surface** is `ink`, the text: the words.
- **outline** is `ink`, the line: rules and edges.

Each colour has a value by day (`light`) and one by night (`dark`), under the same name. The roles have a second name here, the one that the format recommends.

Contrast of the pairs that the look names:

- `text` on `ground`: 16.31:1 (light), 16.31:1 (dark)
- `on-fill` on `fill`: 16.31:1 (light), 16.31:1 (dark)
- `press` on `work`: 12.36:1 (light), 12.36:1 (dark)
- `press` on `personal`: 8.89:1 (light), 8.89:1 (dark)
- `press` on `family`: 7.15:1 (light), 7.15:1 (dark)
- `press` on `sports`: 7.72:1 (light), 7.72:1 (dark)
- `press` on `shomen`: 5.61:1 (light), 5.61:1 (dark)
- `press` on `coaching`: 12.2:1 (light), 12.2:1 (dark)
- `press` on `apps`: 10.15:1 (light), 10.15:1 (dark)

## Typography

- `head`: "Anton", Impact, sans-serif. Set most often in the parts as `400 text-button/1`, `400 text-title/1.1`, `400 18px/1.25`.
- `body`: "Newsreader", Georgia, serif. Set most often in the parts as `400 text-body/1.35`, `400 text-body/1.2`, `400 17px/1.35`.

The font files and their licences are in the folder `fonts` of the look.

## Layout

A part takes the width of the place that your page gives it. The order of the parts on a page is yours.

Other lengths:

- `line-width`: `2px`
- `line-width-strong`: `3px`
- `target`: `44px`
- `target-wide`: `52px`
- `small-line`: `21px`

## Elevation & Depth

No radius, no shadow, no gradient, no grey.

The look has no token for a shadow.

## Shapes

No radius, no shadow, no gradient, no grey.

Corners:

- `radius`: `0px`

## Motion & Micro-interaction

Two motions only: a line that draws, and a sheet that slides up.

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

Markup: https://github.com/apcanario/toolkit/tree/main/ui/fronts/ram/markup

- **alert**: A short message that stays in the page: good to know, done, be careful, or it failed.
- **button**: Something to do here and now, or a tool that stays on while a person works with it.
- **card**: One thing on a ground of its own: a title, some words, one small fact. It is looked at by itself.
- **checkbox**: A thing in a form that is on or off, or some of a few things. It counts when the form is sent.
- **choice**: A few named values, all in sight: a person picks one of them, or some of them, and it counts at once or goes with a form.
- **contents**: A list of links to the places of one page, that marks the place where a person reads.
- **continue**: A link back to the last page that a person read, or a way to begin when there is none.
- **copy**: A text with a button that puts all of it on the clipboard.
- **danger**: The button for what cannot be taken back, with what goes away and the way back beside it.
- **disclosure**: A heading that opens more under it, in the place where it is, while the rest of the page stays in use.
- **drawer**: The menu of a site with many pages: a panel at the side on a phone, a list that is always there on a wide screen.
- **edit-list**: A short list that a person keeps: each row is renamed in its place, moved, removed, and a new one is added at the end.
- **field**: Words or a number that a person types, with its name, a hint, and an error that says how to repair it.
- **fit**: A name of one line that gets smaller until it is in its box, and is cut only at the smallest size that can be read.
- **gallery**: Several pictures of one thing: one is large, and a tap on a small one brings that one into the large place.
- **grouped-list**: Rows under their headings, the first few of each group in view, and one button for each group that brings the older ones.
- **hidden-controls**: A surface whose controls go away so that a person sees what is under them, and come back at a touch.
- **link**: Words that take a person to another place: a page, a part of a page, another site.
- **long-press**: Hold a thing for half a second to get what else can be done with it; a key does the same.
- **pager**: One on, one back: a person goes through things in their order and sees at which one they are.
- **questions**: Questions that a person answers in their head, and then opens the answer.
- **radio**: One of a few answers, with all of them in sight and words beside each.
- **reader**: A long text that a person reads one step at a time, or whole, with a bar that says where they are.
- **row**: One line of a list: a name, and one small fact at the other side. The eye goes down the names to find one.
- **search**: Words that a person looks for in a list or a site, with a button that takes them away again.
- **select**: One of many known answers, from a list that the browser opens.
- **sheet**: One task or one question over the page, which waits under it until a person is done.
- **slider**: One amount between a least and a most, which a person sets on a line, in a list of settings.
- **switch**: One setting with a name that is on or off, and that acts at once.
- **table**: Facts about some things in columns, so that a person can compare them.
- **tabs**: Two or more views of the same thing, one at a time, in one place of the page.
- **theme**: A button that turns a page from dark to light and back, and begins at what the system asks for.
- **tick-row**: One thing to do: a tap crosses it out at once, and it goes back by itself when the app cannot write it.
- **tiles**: A few things side by side; one tap opens the whole of one in the same page, under all of them.
- **toast**: A short note that something is done, over the page for some seconds, with one button that can take it back.
- **wide**: A frame for a drawing that is wider than the screen: it scrolls sideways and says that there is more.

### Instruments

Markup: https://github.com/apcanario/toolkit/tree/main/ui/fronts/ram/instruments

- **bands**: The notes of one scale as a strip of wide fields, low at the foot, that a person plays with a finger that slides.
- **bloom**: Lines that move through stages of time, past a playhead in the middle; a tap picks a stage, and a line when one is near.
- **breath-ring**: A ring that grows and shrinks with a breath, with the word of the phase in its middle.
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

- `rule`: `2px solid #0b0b0b` (light), `2px solid #F1E9DA` (dark)
- `dim`: `.35`
- `done`: `.5`

## Do's and Don'ts

Each part of the look has:

- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

The look says of itself:

- No radius, no shadow, no gradient, no grey.
- The app has no shade and no grey: a sheet is held by its rule, and what is behind it stays as it is.

Don't use a colour that is not a token.
