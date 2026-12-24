# find-all: one field that looks through different kinds of things

An app of the same person that is not public has it. The example below is a garden club; all of it is invented.

**Is:** a field and, under it, all that fits, in groups by kind, while a person types.

**Take it when** a person does not know in which place a thing is: a plant, a letter or a date. **Not when** there is one kind of thing and less than 30 of them: a list with a filter says more (`field`, `row`). Not for a command: that is a menu.

**What a person does**
- Types. The list follows 140 ms after the last letter, and the field keeps the focus and its letters.
- Puts words in quotes: then they must stand together.
- Reads the count of each group before its rows. A group with nothing is not there. With nothing at all one line says what to try: "Nothing here. Fewer words, or no filter, find more."
- Opens a group that is folded. Opens the filters: they stay when the words change, and the fold says that one is on.
- Asks for more: 30 rows at a time, at the end of the list, and the scroll stays.
- Opens a row, and comes back to the same row at the same place.

**States:** nothing typed (what can be typed, with two examples); the data is not there yet (how far it is); one part of the data did not load (it is named, the rest works); results; no result; no result for all words, but some for one of them (it says so).

**Keys:** ArrowDown from the field to the first row, arrows from row to row, ArrowUp from the first row back to the field, Enter opens, Escape empties the field and then closes. The app that it comes from has only Tab, Enter and Escape.

**Told by a screen reader:** the counts, one time after a rest of half a second, in a live region that is always there: "12 plants, 3 letters". Not each row.

**The app gives:** `find(words, filters, limit)` with `{ groups: [{ id, name, total, rows: [{ id, title, kind, date, place }] }] }`; the words; what a tap opens. **A row says where the thing is and not what is in it, when that is private:** the text comes only when the row is opened.

**The library never** looks by itself, never marks a word in a text that the app did not give, never sends anything.

**A look draws:** the field, the head of a group with its count, a row, the fold of the filters, the line for nothing. A focus mark with 3:1, rows of 44 px or more.

```html
<div data-part="find-all" aria-label="Look through the club">
  <input data-el="input" type="search" placeholder="What am I looking for?">
  <p data-el="count" role="status">2 plants, 1 letter</p>
  <section data-el="group"><h3 data-el="name">Plants <small>2</small></h3>
    <button type="button" data-el="row" value="p7"><b>Blue iris</b><span>bed 4 · planted 2024-03-02</span></button>
    <button type="button" data-el="row" value="p9"><b>Yellow iris</b><span>pond · planted 2025-09-14</span></button></section>
  <section data-el="group"><h3 data-el="name">Letters <small>1</small></h3>
    <button type="button" data-el="row" value="l3"><b>From Ines, about the iris</b><span>2026-05-08</span></button></section>
  <button type="button" data-el="more">30 more</button>
</div>
```

**Why it is worth it:** a second app has a search field over lessons and notes and draws all again at each letter. **Size:** M, about 120 lines with the keys. **Limits:** up to 100 rows in the page at one time.
