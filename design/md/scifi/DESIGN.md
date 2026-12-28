---
version: "alpha"
name: "scifi"
description: "One centre and rings round it: thin and blue at rest, heavy where the value is, and red for what is on."
omitted:
  - section: rounded
    reason: "The look has no token for a corner."
colors:
  light:
    primary: "{colors.light.live}"
    surface: "{colors.light.air}"
    on-surface: "{colors.light.words}"
    outline: "{colors.light.rest}"
    air: "#f6f9fd"
    haze: "#dce6f2"
    glow: "#ffffff"
    hi: "#061026"
    words: "#16386f"
    rest: "#0a50c8"
    val: "#0a50c8"
    live: "#c20e27"
    warn: "#7a5200"
    flag: "#ffc814"
    on-flag: "#100c00"
    lens: "#07122b"
    on-lens: "#ffffff"
    lens-live: "#ff9aa4"
    solid: "#eef4fb"
    shade: "#0a1c3c80"
    soft: "#0a50c8ad"
    faint: "#0a50c857"
    veil: "#0a50c817"
    ember: "#c20e271a"
    lit: "#0a50c829"
    halo: "#c20e2700"
  dark:
    primary: "{colors.dark.live}"
    surface: "{colors.dark.air}"
    on-surface: "{colors.dark.words}"
    outline: "{colors.dark.rest}"
    air: "#02050d"
    haze: "#040b1c"
    glow: "#07183a"
    hi: "#f4f8ff"
    words: "#b9d6ff"
    rest: "#3d8fff"
    val: "#3d8fff"
    live: "#ff4655"
    warn: "#ffd23f"
    flag: "#ffd23f"
    on-flag: "#100c00"
    lens: "#050d20"
    on-lens: "#f4f8ff"
    lens-live: "#ff4655"
    solid: "#071129"
    shade: "#01030ac2"
    soft: "#3d8fffad"
    faint: "#3d8fff3d"
    veil: "#3d8fff1a"
    ember: "#ff465529"
    lit: "#3d8fff33"
    halo: "#ff465599"
typography:
  t-s:
    fontFamily: "\"Saira\", \"DIN Alternate\", sans-serif"
    fontSize: "12px"
  t-m:
    fontFamily: "\"Saira\", \"DIN Alternate\", sans-serif"
    fontSize: "15px"
  t-l:
    fontFamily: "\"Saira\", \"DIN Alternate\", sans-serif"
    fontSize: "19px"
spacing:
  brink: "14px"
motion:
  near:
    duration: "140ms"
    timingFunction: "cubic-bezier(.3, 0, .1, 1)"
  fold:
    duration: "320ms"
    timingFunction: "cubic-bezier(.3, 0, .1, 1)"
  turn:
    duration: "560ms"
    timingFunction: "cubic-bezier(.3, 0, .1, 1)"
components:
  button:
    textColor: "{colors.light.hi}"
  card-title:
    textColor: "{colors.light.hi}"
  card-meta:
    textColor: "{colors.light.hi}"
  choice-item-chosen:
    textColor: "{colors.light.hi}"
  disclosure-summary:
    textColor: "{colors.light.hi}"
  field-label:
    textColor: "{colors.light.hi}"
  field-input:
    textColor: "{colors.light.hi}"
  field-error:
    textColor: "{colors.light.warn}"
  pager-output:
    backgroundColor: "{colors.light.lens}"
    textColor: "{colors.light.on-lens}"
  row-current:
    textColor: "{colors.light.hi}"
  row-meta:
    textColor: "{colors.light.hi}"
  sheet-opener:
    textColor: "{colors.light.hi}"
  sheet:
    backgroundColor: "{colors.light.solid}"
    textColor: "{colors.light.words}"
    typography: "{typography.t-m}"
  sheet-heading:
    textColor: "{colors.light.hi}"
  sheet-label:
    textColor: "{colors.light.hi}"
  sheet-field:
    textColor: "{colors.light.hi}"
  sheet-next:
    textColor: "{colors.light.hi}"
  sheet-close:
    textColor: "{colors.light.hi}"
  slider-label:
    textColor: "{colors.light.hi}"
  slider-output:
    textColor: "{colors.light.hi}"
  switch:
    textColor: "{colors.light.hi}"
  tabs-title:
    textColor: "{colors.light.hi}"
  tabs-tab-chosen:
    textColor: "{colors.light.hi}"
  toast-note:
    backgroundColor: "{colors.light.solid}"
    textColor: "{colors.light.hi}"
    typography: "{typography.t-m}"
  toast-action:
    textColor: "{colors.light.hi}"
  toast-opener:
    textColor: "{colors.light.on-lens}"
---

# scifi

## Overview

One centre and rings round it: thin and blue at rest, heavy where the value is, and red for what is on.

Rings. One centre, thin rings that lie in one plane, and one heavy line that is the value. Grammar: a thing at rest is a pair of thin arcs that stand apart; a thing that is on closes, gets heavy and has a core. So no state needs its colour. Blue is what rests and each value, red is what is on, held or playing, white is the pointer. Red never touches blue: a dark gap or white is between them. A warning is yellow, with a sign and its word.

The look: https://github.com/apcanario/toolkit/tree/main/ui/concepts/scifi

Made by `design/md/make.py` from the files of the look. Do not edit it here: change the look, then make it again.

## Colors

- **primary** is `live`, the accent: the one colour that people remember.
- **surface** is `air`, the ground: the colour behind everything.
- **on-surface** is `words`, the text: the words.
- **outline** is `rest`, the line: rules and edges.

Each colour has a value by day (`light`) and one by night (`dark`), under the same name. The roles have a second name here, the one that the format recommends.

Contrast of the pairs that the look names:

- `hi` on `air`: 17.92:1 (light), 19.14:1 (dark)
- `hi` on `haze`: 14.99:1 (light), 18.43:1 (dark)
- `hi` on `solid`: 17.09:1 (light), 17.58:1 (dark)
- `words` on `air`: 10.87:1 (light), 13.71:1 (dark)
- `words` on `haze`: 9.09:1 (light), 13.2:1 (dark)
- `words` on `solid`: 10.36:1 (light), 12.59:1 (dark)
- `live` on `air`: 5.87:1 (light), 6.07:1 (dark)
- `live` on `haze`: 4.91:1 (light), 5.85:1 (dark)
- `live` on `solid`: 5.6:1 (light), 5.58:1 (dark)
- `warn` on `air`: 6.55:1 (light), 14.11:1 (dark)
- `warn` on `haze`: 5.48:1 (light), 13.59:1 (dark)
- `warn` on `solid`: 6.25:1 (light), 12.96:1 (dark)
- `on-lens` on `lens`: 18.57:1 (light), 18.17:1 (dark)
- `on-flag` on `flag`: 12.58:1 (light), 13.53:1 (dark)
- `rest` on `air`: 6.64:1 (light), 6.37:1 (dark); 3:1 is enough
- `rest` on `haze`: 5.55:1 (light), 6.14:1 (dark); 3:1 is enough
- `rest` on `solid`: 6.33:1 (light), 5.86:1 (dark); 3:1 is enough
- `val` on `air`: 6.64:1 (light), 6.37:1 (dark); 3:1 is enough
- `val` on `haze`: 5.55:1 (light), 6.14:1 (dark); 3:1 is enough
- `val` on `solid`: 6.33:1 (light), 5.86:1 (dark); 3:1 is enough
- `lens-live` on `lens`: 9.2:1 (light), 5.76:1 (dark); 3:1 is enough

## Typography

- `face`: "Saira", "DIN Alternate", sans-serif. Set most often in the parts as `600 12px/14px`, `450 15px/1.45`, `500 15px/1.3`.

The font files and their licences are in the folder `fonts` of the look.

## Layout

A part takes the width of the place that your page gives it. The order of the parts on a page is yours.

## Elevation & Depth

The look has no token for a shadow.

## Shapes

Rings. One centre, thin rings that lie in one plane, and one heavy line that is the value. Grammar: a thing at rest is a pair of thin arcs that stand apart; a thing that is on closes, gets heavy and has a core.

The look has no token for a corner.

## Motion & Micro-interaction

Curves:

- `glide`: `cubic-bezier(.3, 0, .1, 1)`
- `seat`: `cubic-bezier(.2, 1.3, .4, 1)`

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

Markup: https://github.com/apcanario/toolkit/tree/main/ui/concepts/scifi/markup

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

Markup: https://github.com/apcanario/toolkit/tree/main/ui/concepts/scifi/instruments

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

## Do's and Don'ts

Each part of the look has:

- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

The look says of itself:

- Red never touches blue: a dark gap or white is between them.

Don't use a colour that is not a token.
