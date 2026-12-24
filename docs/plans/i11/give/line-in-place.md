# line-in-place: one line of a long text, with what stands before and after it

An app of the same person that is not public has it. The example is the log of a lighthouse; all of it is invented.

**Is:** one found line, marked, with a few lines round it, and a button that brings more on both sides.

**Take it when** a search finds one line of a long record (a log, minutes, a talk) and the line alone says too little. **Not when** the whole text is short: show all of it and scroll to the line. Not for pages in an order (`pager`).

**What a person does**
- Sees the line that was found, marked by a line at its side and not by colour alone, with three lines before it and three after.
- Taps "More": ten more on each side. **The found line stays at the same height under the eye:** what comes above it does not push it down. This is the part that is hard to do right.
- Reads who and when over each line, and the words as they were written, with their own line breaks.
- At the first or the last line of the record that side does not grow; when neither side can grow, the button goes away.

**States:** first view, more, all of it, the line is not there any more (one sentence).

**Keys:** Tab to "More"; after a tap on it the focus stays there. **Told by a screen reader:** the found line has `aria-current="true"`; new lines are not read out by themselves: a live region says "10 more on each side".

**The app gives:** `lines(id, before, after)` with `{ before: [], line, after: [], first, last }`. **The library never** reads the record itself and never cuts a line.

```html
<section data-part="line-in-place" aria-label="Log of the lighthouse">
  <p data-el="line"><em>1931-02-11 · Marta</em>Fog since noon.</p>
  <p data-el="line" aria-current="true"><em>1931-02-11 · Rui</em>The horn is broken. I ring the bell by hand.</p>
  <p data-el="line"><em>1931-02-12 · Marta</em>A boat came with the part.</p>
  <button type="button" data-el="more">More of the log</button>
</section>
```

**Size:** S, about 45 lines. The height is kept in one task: read the top of the line, put the new lines in, read it again, move the scroll by the difference, before the next picture.
