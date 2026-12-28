# Foundations

## Three things, and each knows its own

| | It knows | It never has |
|---|---|---|
| **The library** | what a component does: its states, its keys, the focus, the words for a screen reader | a colour, a font, a sound, your data |
| **A theme** | how each component is drawn in each state, light and dark | a state, a word, a place or a size of what a finger hits |
| **Your app** | what the component is for: the words, the values, the sound | a copy of the library that was edited by hand |

A component is native HTML. `data-part` names the component and `data-el` names each element in it. One call, `mount(document)`, makes all components of the page live, also those that come later.

Most components send `partchange` before they change. Your listener reads `e.detail`. `e.preventDefault()` keeps the component as it is. A component that is one native control sends its native event: a slider has `input`, a sheet has `close`. The page of the component says which. The state is in ARIA and in native attributes, so your CSS and your code read it there.

## The use is the same always, the drawing adapts

A hand that knows a component in one theme knows it in all. The places, the sizes and the gestures of an instrument belong to the component. A theme decides the material, the colour, the line, the type and the light. It never moves a target.

## Tokens and the four roles

A theme is a folder: its tokens, its CSS, its markup for each component, its fonts with their licences. Each theme has token names of its own. Four roles have the same name in all themes, in the file `roles.json`:

- **ground**: what a tile stands on
- **text**: what a person reads
- **accent**: the one colour that says "here"
- **line**: edges and rules

## Two sizes: for a finger, and dense

A control is drawn for a finger: 44 px. A desktop app with long lists has a second size, for a mouse. Write `data-size="dense"` on `<html>`, or on a box round some components, and all in it is lower. Nothing else changes: no state, no key, no word.

- **You or the person choose.** The library does not look at the machine by itself, for a laptop can have both a mouse and a finger. A good beginning: `if (matchMedia('(pointer: fine)').matches) document.documentElement.dataset.size = 'dense'`, and a setting for the person that is stronger.
- **The least is 24 by 24 px,** as WCAG 2.2 asks (2.5.8). A theme draws more: `rcl` has rows of 28 px.
- A text field under 16 px makes Safari on a phone zoom into it. So dense is not for a phone.
- A theme that does not draw it yet shows the size for a finger. The state `dense` in the contract of a component says that it has one.

## Motion

A change of state is a short transition. Nothing moves at rest. When a person asks for less motion, nothing goes from place to place: a change is light only.

## Focus

The keyboard stops one time at a group, and moves in it from there. The mark of the focus has a contrast of 3:1 against its ground, in each theme. A sheet holds the focus and gives it back.

## Access

- Each component has live native elements under the drawing. A finger, a key and a screen reader use the same box.
- A place to tap is 44 by 44 px or more. In the dense size, for a mouse, it is 24 by 24 px or more. Text has a contrast of 4.5:1. Chosen differs in more than its colour. A program checks this for the standard components in each theme.
- **Not tested: a person with a screen reader.** Each page says when one tested the component.

## What the library does not have

It has no tree, no menu with more than one level below, no date picker of its own, no table for thousands of rows, and no words in any language. When you need these, take Carbon, Primer or React Aria. The components that each kit has are here so that the others have a page to live in.

## Engines

Small modules with no theme, for the work behind a component. An app takes them by copy, as it takes the components.

{{engines}}
