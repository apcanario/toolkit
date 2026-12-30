---
version: "alpha"
name: "wado"
description: "The handbook of a karate student: grades, kata, terms and drills."
colors:
  light:
    primary: "{colors.light.accent}"
    surface: "{colors.light.bg}"
    on-surface: "{colors.light.text-primary}"
    outline: "{colors.light.border-active}"
    border: "#e6e2db"
    border-active: "#d4d0c8"
    logo-body: "#1a1a1a"
    selection: "rgba(196,18,48,0.20)"
    accent-red-faint: "rgba(196,18,48,0.08)"
    accent-orange-faint: "rgba(196,125,58,0.10)"
    accent-teal-faint: "rgba(30,122,111,0.10)"
    accent-blue-faint: "rgba(53,98,128,0.10)"
    accent-purple-faint: "rgba(123,66,192,0.10)"
    accent-gold-faint: "rgba(165,139,61,0.10)"
    accent-aqua-faint: "rgba(11,117,128,0.10)"
    accent-red-glow: "rgba(196,18,48,0.14)"
    accent-orange-glow: "rgba(196,125,58,0.16)"
    accent-teal-glow: "rgba(30,122,111,0.16)"
    accent-gold-glow: "rgba(165,139,61,0.14)"
    accent-blue-glow: "rgba(53,98,128,0.16)"
    accent-purple-glow: "rgba(123,66,192,0.14)"
    accent-aqua-glow: "rgba(11,117,128,0.16)"
    accent-brown-faint: "rgba(122,68,40,0.10)"
    belt-red: "#ff6b6b"
    belt-blue: "#457b9d"
    belt-brown: "#a0522d"
    neutral-gray: "#8a8a96"
    bg: "#f7f5f0"
    bg-card: "#ffffff"
    bg-card-hover: "#f0ede7"
    bg-code: "#f0ede7"
    bg-glass: "rgba(247,245,240,0.92)"
    text-primary: "#1a1a1a"
    text-secondary: "#4a4a4a"
    text-muted: "#746f6a"
    text-dim: "#726d67"
    text-ghost: "#726d67"
    accent-red: "#c41230"
    accent-aqua: "#0b7580"
    accent-orange: "#a65f1c"
    accent-teal: "#1e7a6f"
    accent-blue: "#356280"
    accent-purple: "#7b42c0"
    accent-gold: "#876d1f"
    surface-bg: "#fafaf8"
    accent-brown: "#7a4428"
    code-bg: "#111114"
    accent: "#c41230"
    accent-ink: "#c41230"
    scrim: "rgba(0, 0, 0, 0.7)"
    on-accent: "#ffffff"
    belt-white: "#f0eeeb"
    belt-black: "#111114"
  dark:
    primary: "{colors.dark.accent}"
    surface: "{colors.dark.bg}"
    on-surface: "{colors.dark.text-primary}"
    outline: "{colors.dark.border-active}"
    border: "#1c2125"
    border-active: "#282d32"
    logo-body: "#f0eeeb"
    selection: "rgba(255,25,67,0.25)"
    accent-red-faint: "rgba(255,25,67,0.10)"
    accent-orange-faint: "rgba(244,162,97,0.12)"
    accent-teal-faint: "rgba(42,157,143,0.12)"
    accent-blue-faint: "rgba(69,123,157,0.12)"
    accent-purple-faint: "rgba(155,93,229,0.12)"
    accent-gold-faint: "rgba(233,196,106,0.12)"
    accent-aqua-faint: "rgba(0,212,232,0.12)"
    accent-red-glow: "rgba(255,25,67,0.22)"
    accent-orange-glow: "rgba(244,162,97,0.22)"
    accent-teal-glow: "rgba(42,157,143,0.22)"
    accent-gold-glow: "rgba(233,196,106,0.20)"
    accent-blue-glow: "rgba(69,123,157,0.22)"
    accent-purple-glow: "rgba(155,93,229,0.22)"
    accent-aqua-glow: "rgba(0,212,232,0.22)"
    accent-brown-faint: "rgba(183,105,68,0.12)"
    belt-red: "#ff6b6b"
    belt-blue: "#457b9d"
    belt-brown: "#a0522d"
    neutral-gray: "#8a8a96"
    bg: "#0a0d0e"
    bg-card: "#121618"
    bg-card-hover: "#181c20"
    bg-code: "#0e1214"
    bg-glass: "rgba(10,13,14,0.92)"
    text-primary: "#f0eeeb"
    text-secondary: "#b8b5b0"
    text-muted: "#8a9097"
    text-dim: "#82888f"
    text-ghost: "#7b818a"
    accent-red: "#FF1943"
    accent-aqua: "#00d4e8"
    accent-orange: "#f4a261"
    accent-teal: "#2a9d8f"
    accent-blue: "#4d83a5"
    accent-purple: "#9b5de5"
    accent-gold: "#e9c46a"
    surface-bg: "#131316"
    accent-brown: "#b76944"
    code-bg: "#111114"
    accent: "#FF1943"
    accent-ink: "#ff4d6b"
    scrim: "rgba(0, 0, 0, 0.7)"
    on-accent: "#f0eeeb"
    belt-white: "#f0eeeb"
    belt-black: "#111114"
typography:
  text-xs:
    fontSize: "0.65rem"
  text-sm:
    fontSize: "0.75rem"
  text-base:
    fontSize: "0.85rem"
  text-md:
    fontSize: "0.95rem"
  text-lg:
    fontSize: "1.1rem"
  text-xl:
    fontSize: "1.3rem"
  text-2xl:
    fontSize: "2rem"
  text-3xl:
    fontSize: "3rem"
  sans:
    fontFamily: "\"DM Sans\", system-ui, sans-serif"
  mono:
    fontFamily: "\"Space Mono\", ui-monospace, monospace"
  kanji:
    fontFamily: "\"Noto Serif JP\", \"Hiragino Mincho ProN\", \"Yu Mincho\", serif"
rounded:
  tile-radius: "14px"
spacing:
  sp-1: "0.15rem"
  sp-2: "0.3rem"
  sp-3: "0.5rem"
  sp-4: "0.75rem"
  sp-5: "1rem"
  sp-6: "1.5rem"
  sp-7: "2rem"
motion:
  spring-time:
    duration: "450ms"
    timingFunction: "cubic-bezier(.34,1.56,.64,1)"
  drawer-time:
    duration: "200ms"
    timingFunction: "ease-out"
components:
  button:
    backgroundColor: "{colors.dark.accent}"
    textColor: "{colors.dark.on-accent}"
    rounded: "{rounded.tile-radius}"
  card-text:
    textColor: "{colors.dark.text-secondary}"
  choice-item:
    textColor: "{colors.dark.text-secondary}"
  choice-item-chosen:
    textColor: "{colors.dark.text-primary}"
  disclosure:
    rounded: "{rounded.tile-radius}"
  disclosure-body:
    textColor: "{colors.dark.text-secondary}"
  field-input:
    textColor: "{colors.dark.text-primary}"
    rounded: "{rounded.tile-radius}"
  field-hint:
    textColor: "{colors.dark.text-secondary}"
  field-error:
    textColor: "{colors.dark.accent-ink}"
  pager-step:
    textColor: "{colors.dark.accent-ink}"
    height: "44px"
  row:
    rounded: "{rounded.tile-radius}"
    height: "44px"
  row-meta:
    textColor: "{colors.dark.text-secondary}"
  sheet-opener:
    backgroundColor: "{colors.dark.bg-glass}"
    textColor: "{colors.dark.text-primary}"
    rounded: "{rounded.tile-radius}"
  sheet:
    textColor: "{colors.dark.text-primary}"
  sheet-heading:
    textColor: "{colors.dark.accent-ink}"
  sheet-close:
    textColor: "{colors.dark.accent-ink}"
    height: "44px"
  sheet-text:
    textColor: "{colors.dark.text-secondary}"
  sheet-label:
    textColor: "{colors.dark.accent-ink}"
  sheet-field:
    textColor: "{colors.dark.text-primary}"
    rounded: "{rounded.tile-radius}"
  sheet-next:
    backgroundColor: "{colors.dark.accent}"
    textColor: "{colors.dark.on-accent}"
    rounded: "{rounded.tile-radius}"
  slider-label:
    textColor: "{colors.dark.text-secondary}"
  tabs-text:
    textColor: "{colors.dark.text-secondary}"
  tabs:
    backgroundColor: "{colors.dark.bg-glass}"
  tabs-tab:
    textColor: "{colors.dark.text-secondary}"
    height: "44px"
  tabs-tab-chosen:
    textColor: "{colors.dark.accent-ink}"
    height: "44px"
  toast-opener:
    backgroundColor: "{colors.dark.bg-glass}"
    textColor: "{colors.dark.text-primary}"
    rounded: "{rounded.tile-radius}"
  toast-note:
    backgroundColor: "{colors.dark.surface-bg}"
    textColor: "{colors.dark.text-primary}"
    rounded: "{rounded.tile-radius}"
  toast-action:
    textColor: "{colors.dark.accent-ink}"
  toast-close:
    textColor: "{colors.dark.accent-ink}"
---

# wado

## Overview

The handbook of a karate student: grades, kata, terms and drills.

The handbook of a karate student. Night-green ground, tiles with two faint colours that meet, a hairline that fades at both ends, waves behind. What makes it karate: the belts of the grades, the terms in Japanese, a red sun, the feet of a stance. A hand gets a spring and a sheen. The kanji are the app's or its terms: hajime (start), gedan, chudan, jodan (low, mid, high). They are drawing: nobody hears them.

The look: https://github.com/apcanario/armory/tree/main/ui/fronts/wado
The app that it comes from: https://apcanario.github.io/wado-ryu/

Made by `design/md/make.py` from the files of the look. Do not edit it here: change the look, then make it again.

## Colors

- **primary** is `accent`, the accent: the one colour that people remember.
- **surface** is `bg`, the ground: the colour behind everything.
- **on-surface** is `text-primary`, the text: the words.
- **outline** is `border-active`, the line: rules and edges.

Each colour has a value by day (`light`) and one by night (`dark`), under the same name. The roles have a second name here, the one that the format recommends.

Contrast of the pairs that the look names:

- `text-primary` on `surface-bg`: 16.65:1 (light), 16.01:1 (dark)
- `text-secondary` on `surface-bg`: 8.48:1 (light), 9.07:1 (dark)
- `text-muted` on `surface-bg`: 4.75:1 (light), 5.75:1 (dark)
- `accent-ink` on `surface-bg`: 5.78:1 (light), 5.76:1 (dark)
- `accent-gold` on `surface-bg`: 4.74:1 (light), 11.09:1 (dark)

Parts whose words have less than 4.5:1 on their ground. Only for large words, from 24 px, or 18.7 px bold:

- `button`: `on-accent` on `accent`, 3.31:1 (dark)
- `sheet-next`: `on-accent` on `accent`, 3.31:1 (dark)

## Typography

- `sans`: "DM Sans", system-ui, sans-serif. Set most often in the parts as `700 15px/1.25`, `400 16px/1.45`, `700 16px/1.35`.
- `mono`: "Space Mono", ui-monospace, monospace. Set most often in the parts as `700 13px/1`, `700 20px/1.2`, `700 20px/1`.
- `kanji`: "Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho", serif.

The font files and their licences are in the folder `fonts` of the look.

## Layout

A part takes the width of the place that your page gives it. The order of the parts on a page is yours.

Other lengths:

- `hit`: `44px`

## Elevation & Depth

Shadows:

- `surface-shadow`: `0 2px 12px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.5)` (light), `0 2px 12px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.02)` (dark)

## Shapes

Night-green ground, tiles with two faint colours that meet, a hairline that fades at both ends, waves behind.

Corners:

- `tile-radius`: `14px`

## Motion & Micro-interaction

A hand gets a spring and a sheen.

Curves:

- `spring`: `cubic-bezier(.34,1.56,.64,1)`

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

Markup: https://github.com/apcanario/armory/tree/main/ui/fronts/wado/markup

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

Markup: https://github.com/apcanario/armory/tree/main/ui/fronts/wado/instruments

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

- `surface-border`: `1px solid var(--border)`
- `scale`: `1.125`

## Do's and Don'ts

Each part of the look has:

- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more
- text at 4.5:1
- no motion with prefers-reduced-motion other than opacity

Don't use a colour that is not a token.
