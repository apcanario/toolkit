---
name: component-library
description: "Choose, take, draw and check a part of the component library. It has buttons, inputs, navigation, sheets, lists, status, parts to read with, and parts to make music with. Use it when a page needs a control, or when a look for the parts is drawn."
---

# How to use the library

The library is behaviour on native HTML, with no look. A look draws it. Your app gives the words, the values and the sound. A link in this file is relative to the place on the site that you have it from: keep that address when you copy the file.

## 1. Choose

Start from what the person does, not from the name of a control. Read the line of the part, then the cases where it is wrong. `none` means that the library has nothing for it: do not bend a part.

{{choose}}

All needs in one list: [Which part do I need?](which.md). One page for each part is `parts/<part>.md`. One part as data is `parts/<part>.json`; all of them are in [parts.json](parts.json), which is large.

## 2. Take

{{take}}

1. Copy the first good example of the page. It has its styles, its markup and its script, and it works in an empty page.
2. Keep each `data-part` and `data-el`. Change the words, the values and the ids.
3. Give what stands under "Your app gives".
4. Listen for what stands on the page of the part under "Events". For most parts that is `partchange`, with its `e.detail`, and not the click. A slider has the native `input`, a sheet the native `close`.
5. Serve the page. A browser loads no module from a file that is opened by itself.
6. Never edit a file of the library in the app.

## 3. Draw

- Style the state that is there: `[aria-checked="true"]`, `:focus-visible`, `:disabled`. The page of the part lists them under "States".
- Draw all of "A look draws". Chosen differs in more than its colour.
- Never move or size what a finger hits in an instrument: its places belong to the part.
- With less motion nothing goes from place to place.
- A whole look: [Make a look](make-a-look.md).

## 4. Check

- Use the part with keys only. The page has the keys.
- Look at it at 320 px, light and dark, and with less motion.
- `python3 <toolkit>/ui/take.py --check lib` names each file that was edited by hand.
- For a whole look: `node <toolkit>/ui/front-check.mjs <folder of the look>`.
- Say what you did not test. No person has tested a part with a screen reader, unless its page has a date.
