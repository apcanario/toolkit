---
version: "alpha"
name: "rlx"
description: "An arcade by the sea with no words: two pixel games and a sunset."
omitted:
  - section: rounded
    reason: "The look has no token for a corner."
  - section: spacing
    reason: "The look has no token for a space."
colors:
  light:
    primary: "{colors.light.coral}"
    surface: "{colors.light.sky-top}"
    on-surface: "{colors.light.ink}"
    outline: "{colors.light.keel}"
    sky-top: "#FFF7EC"
    sky-bottom: "#FFCDC0"
    coral: "#F05A68"
    blue: "#436495"
    ink: "#30486B"
    card: "#A0D0E8"
    sail: "#A0D0E8"
    keel: "#241E38"
    glint: "#FFA2CE"
    ink-cloud: "#483080"
    sun: "#FFF4D6"
    cloud: "#FFFFFF"
    white: "#FFFFFF"
    edge-target: "#783C5A"
    sand: "#FFE6D2"
    wet-sand: "#FFCFBA"
    foam: "#FFFAF3"
    shallow: "#84C4DE"
    deep: "#3A5A8C"
    trap-tint: "#FFA38C"
    sand-wall: "#F4A98C"
    court-line: "#F4A98C"
    pool-ring: "#A17588"
    sea-1: "#96D0E6"
    sea-2: "#84C4DE"
    sea-3: "#74B8D6"
    brick-1: "#F05A68"
    brick-2: "#F77476"
    brick-3: "#FF8C7A"
    brick-4: "#FFA38C"
    brick-5: "#FF96B2"
    brick-6: "#F57DA8"
    brick-7: "#FFA2CE"
    brick-8: "#78B4D8"
    brick-9: "#A0D0E8"
    shade-target: "#783C5A"
    star: "#FFFFFF"
    dusk-sky-top: "#CDB8E0"
    dusk-sky-bottom: "#F0A9A6"
    dusk-sea-1: "#6FA3C4"
    dusk-sea-2: "#5F93B8"
    dusk-sea-3: "#5083AB"
    dusk-sand: "#E6CBD8"
    dusk-shallow: "#A6BCDD"
    on-body: "#241e38"
    body-blue: "#78b4d8"
  dark:
    primary: "{colors.dark.coral}"
    surface: "{colors.dark.sky-top}"
    on-surface: "{colors.dark.ink}"
    outline: "{colors.dark.keel}"
    sky-top: "#141026"
    sky-bottom: "#3A2152"
    coral: "#FF7385"
    blue: "#6C8AB1"
    ink: "#CDD6FF"
    card: "#A0D0E8"
    sail: "#A0D0E8"
    keel: "#8B898F"
    glint: "#FFA2CE"
    ink-cloud: "#4F2A8F"
    sun: "#FFE9C9"
    cloud: "#463566"
    white: "#FFFFFF"
    edge-target: "#0A0714"
    sand: "#2B2142"
    wet-sand: "#3B2C58"
    foam: "#CDD6FF"
    shallow: "#24406B"
    deep: "#05060D"
    trap-tint: "#7A1E3A"
    sand-wall: "#56437F"
    court-line: "#CDD6FF"
    pool-ring: "#CDD6FF"
    sea-1: "#24406B"
    sea-2: "#1F3760"
    sea-3: "#1C2F55"
    brick-1: "#F05A68"
    brick-2: "#F77476"
    brick-3: "#FF8C7A"
    brick-4: "#FFA38C"
    brick-5: "#FF96B2"
    brick-6: "#F57DA8"
    brick-7: "#FFA2CE"
    brick-8: "#78B4D8"
    brick-9: "#A0D0E8"
    shade-target: "#0A0714"
    star: "#FFFFFF"
    dusk-sky-top: "#0C0918"
    dusk-sky-bottom: "#241436"
    dusk-sea-1: "#1A2F52"
    dusk-sea-2: "#162849"
    dusk-sea-3: "#132140"
    dusk-sand: "#1E1730"
    dusk-shallow: "#1A2F52"
    on-body: "#241e38"
    body-blue: "#78b4d8"
typography:
  t1:
    fontFamily: "\"Jersey 10\", ui-monospace, monospace"
    fontSize: "18.29px"
  t15:
    fontFamily: "\"Jersey 10\", ui-monospace, monospace"
    fontSize: "27.43px"
  t2:
    fontFamily: "\"Jersey 10\", ui-monospace, monospace"
    fontSize: "36.57px"
  t3:
    fontFamily: "\"Jersey 10\", ui-monospace, monospace"
    fontSize: "54.86px"
  t6:
    fontFamily: "\"Jersey 10\", ui-monospace, monospace"
    fontSize: "109.7px"
motion:
  time-step:
    duration: "320ms"
    timingFunction: "steps(8)"
  time-tide:
    duration: "450ms"
    timingFunction: "steps(8)"
components:
  button:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t2}"
  card-meta:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t1}"
  disclosure-summary:
    typography: "{typography.t15}"
  field-label:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t15}"
  field-input:
    textColor: "{colors.light.ink}"
    typography: "{typography.t3}"
  field-hint:
    typography: "{typography.t1}"
  field-error:
    typography: "{typography.t1}"
  pager-step:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t15}"
  row-current:
    textColor: "{colors.light.on-body}"
  sheet-opener:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t15}"
  sheet:
    textColor: "{colors.light.ink}"
    typography: "{typography.t1}"
  sheet-heading:
    typography: "{typography.t2}"
  sheet-close:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t15}"
  sheet-text:
    typography: "{typography.t1}"
  sheet-label:
    typography: "{typography.t1}"
  sheet-field:
    backgroundColor: "{colors.light.sky-top}"
    textColor: "{colors.light.ink}"
    typography: "{typography.t15}"
  sheet-next:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t15}"
  tabs-tab:
    textColor: "{colors.light.on-body}"
  tabs-tab-chosen:
    backgroundColor: "{colors.light.foam}"
  toast-opener:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t2}"
  toast-note:
    textColor: "{colors.light.ink}"
    typography: "{typography.t1}"
  toast-text:
    typography: "{typography.t15}"
  toast-action:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t15}"
  toast-close:
    textColor: "{colors.light.on-body}"
    typography: "{typography.t15}"
---

# rlx

## Overview

An arcade by the sea with no words: two pixel games and a sunset.

An arcade by the sea, in pixels. One unit (--u) is one dot, and each thing is made of whole dots: a body has a dark rim with stepped corners, a light line under its top edge and a dark one at its foot; a sky goes from band to band over a row of dither; what moves goes in steps. The app is a canvas with no word, so all twelve parts are new, made of its own things: the paddle, the bricks, the balls and the pockets, the tide, the boat, the crab, the sun and the moon.

The look: https://github.com/apcanario/toolkit/tree/main/ui/fronts/rlx
The app that it comes from: https://apcanario.github.io/4rk4d3/

Made by `design/md/make.py` from the files of the look. Do not edit it here: change the look, then make it again.

## Colors

- **primary** is `coral`, the accent: the one colour that people remember.
- **surface** is `sky-top`, the ground: the colour behind everything.
- **on-surface** is `ink`, the text: the words.
- **outline** is `keel`, the line: rules and edges.

Each colour has a value by day (`light`) and one by night (`dark`), under the same name. The roles have a second name here, the one that the format recommends.

Contrast of the pairs that the look names:

- `ink` on `sky-top`: 8.72:1 (light), 12.95:1 (dark)
- `ink` on `sky-bottom`: 6.5:1 (light), 9.64:1 (dark)
- `ink` on `sand`: 7.72:1 (light), 10.47:1 (dark)
- `ink` on `foam`: 8.92:1 (light), 1:1 (dark, too low, do not pair them there)
- `ink` on `sea-1`: 5.5:1 (light), 7.25:1 (dark)
- `ink` on `dusk-sky-top`: 5.08:1 (light), 13.72:1 (dark)
- `on-body` on `coral`: 4.83:1 (light), 6.1:1 (dark)
- `on-body` on `brick-8`: 7.07:1 (light), 7.07:1 (dark)

## Typography

- `font`: "Jersey 10", ui-monospace, monospace. Set most often in the parts as `400 t1/1.1`, `400 t1/1.2`, `400 t15/1`.

The font files and their licences are in the folder `fonts` of the look.

## Layout

A part takes the width of the place that your page gives it. The order of the parts on a page is yours.

The look has no token for a space.

Other lengths:

- `u`: `3px`

## Elevation & Depth

The look has no token for a shadow.

## Shapes

One unit (--u) is one dot, and each thing is made of whole dots: a body has a dark rim with stepped corners, a light line under its top edge and a dark one at its foot; a sky goes from band to band over a row of dither; what moves goes in steps.

The look has no token for a corner.

## Motion & Micro-interaction

One unit (--u) is one dot, and each thing is made of whole dots: a body has a dark rim with stepped corners, a light line under its top edge and a dark one at its foot; a sky goes from band to band over a row of dither; what moves goes in steps.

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

Markup: https://github.com/apcanario/toolkit/tree/main/ui/fronts/rlx/markup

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

Markup: https://github.com/apcanario/toolkit/tree/main/ui/fronts/rlx/instruments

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

- `lit`: `52%` (light), `76%` (dark)
- `dark-line`: `62%`
- `rim`: `30%`
- `drop`: `80%`

## Do's and Don'ts

Each part of the look has:

- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

Don't use a colour that is not a token.
