# cited-answer: a text with small numbers that open where it comes from

An app of the same person that is not public has it. The example is a museum guide; all of it is invented.

**Is:** an answer in which each fact has a mark, and a tap on the mark opens the page that the fact comes from.

**Take it when** a machine or a person sums up other texts and the reader must be able to check. **Not when** there is one source for all: write it one time under the text. Not for a link to another site: that is a link (`native:a`).

**What a person does**
- Reads. A mark stands after the fact, on the line, and is 44 by 44 px for a finger and small for the eye.
- Taps a mark: the source opens over the answer (`sheet`), at the place, and closes back to the same mark.
- Reads one mark for each source, also when a fact has three of them, and the same source has the same mark in the whole text.

**States:** a mark; a mark whose source is not there any more (it is plain text, and no button); the source is open (`aria-expanded` is wrong here, for it is a dialog: `aria-haspopup="dialog"`).

**Keys:** each mark is a stop for Tab, in the order of the text; Enter and Space open; Escape in the source goes back to the mark.

**Told by a screen reader:** "source 2, letter of the painter", and not "R2": the app gives the name of a source, and the library writes it as the name of the button. In the app that it comes from only the letter and the number are told: that is a fault of it.

**The app gives:** the text as nodes or as safe HTML, with the marks as `[2]`, or `[2, 5]`; `name(id)` for a source; what a tap opens. **The library never** makes HTML of a text: the app makes the text safe first. It never invents a mark for a number that the app does not know.

**The event:** `partchange { id, mark }` before it opens; `preventDefault()` keeps it.

```html
<article data-part="cited-answer" aria-label="Answer">
  <p>The blue room was painted in <b>1911</b> <button type="button" data-el="mark" value="s2" aria-label="source 2, letter of the painter">2</button>,
     and the ceiling two years later <button type="button" data-el="mark" value="s2" aria-label="source 2, letter of the painter">2</button>
     <button type="button" data-el="mark" value="s5" aria-label="source 5, bill of the workshop">5</button>.</p>
</article>
```

**Size:** S, about 50 lines. **Trap:** the box of 44 px must not push the lines apart: it has a margin of -10 px above and below, and two marks that follow each other must not cover each other.
