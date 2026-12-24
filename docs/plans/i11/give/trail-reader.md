# trail-reader: a reader that opens one note from another, and knows the way back

An app of the same person that is not public has it. The example is a cookbook; all of it is invented.

**Is:** one place where a page is read, in which a link changes the page, and a button goes back through what was read.

**Take it when** things point to each other and a person walks from one to the next, beside a map or a list that stays. **Not when** each page has an address of its own and the back of the browser does it (`native:a`). Not for steps in an order (`pager`).

**What a person does**
- Opens a page from anywhere: the reader comes in from the side, or from the foot on a phone, and what is behind it stays and can be tapped.
- Taps a link in the page: the next page is there, at its top.
- Taps "Back": the page before, **at the place where it was left**. In the app that it comes from it begins at the top: that is a fault of it.
- At the first page "Back" is off, and keeps the focus (`aria-disabled`, not `disabled`).
- Closes it: the way is forgotten, and the focus goes back to what opened the reader.

**Keys:** the focus goes to the head of a new page; Alt and ArrowLeft goes back; Escape closes. **Told by a screen reader:** a region with the name of the page; the count of the way is not told.

**The back of the phone:** one step back in the way, and at the first page it closes the reader. The app decides, for only it hears the button: `back(part)` gives false when there is nothing to go back to.

**The app gives:** `draw(id, body)`, which may be late (a promise), and the name of the page. **The event:** `partchange { id, from, by: "link" | "back" | "app" }`.

```html
<aside data-part="trail-reader" aria-label="Recipe" data-at="bread">
  <header><button type="button" data-el="back" aria-label="Back" aria-disabled="true">←</button><span data-el="kind">Dough</span><button type="button" data-el="close" aria-label="Close">✕</button></header>
  <div data-el="body"><h1>White bread</h1><p>Begin with the <a href="#leaven" data-el="link">leaven</a>, a day before.</p></div>
</aside>
```

**Size:** M, about 90 lines. **Limits:** the way is kept while the page is open, 50 steps.
