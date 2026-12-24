# work-steps: what a machine did for an answer, folded away

An app of the same person that is not public has it. The example is a helper of a library; all of it is invented.

**Is:** one line that says what is done now, and after the work "3 steps", which opens to the list of them.

**Take it when** an answer takes more than two seconds and is made of steps that a person can understand. **Not when** the time is known: that is a bar (`native:progress`). Not for a log of errors.

**What a person does**
- Waits, and reads the step of now: "looks for: river maps…". It changes in its place; nothing moves.
- Gets the answer, with "3 steps" over it, folded. Opens it, reads what was done, in order, and closes it.
- Sees in the list also a step that failed, with a word for it, and the answer is there all the same.

**States:** at work (`aria-busy="true"` on the answer), done and folded, open, stopped by a person, failed.

**Told by a screen reader:** the first step, and then no more than one each five seconds: ten steps in ten seconds would be noise. At the end the answer, not the steps. The app that it comes from tells the whole talk again at each change: that is a fault of it.

**The app gives:** the words of a step, one short line, with no more in it than the person may see on this screen. **Calls:** `step(part, words)`, `done(part)`, `failed(part, words)`.

**It stands on** `disclosure` (native `details`): the fold, its keys and its state are there already.

```html
<div data-part="work-steps" aria-busy="false">
  <details data-part="disclosure"><summary>3 steps</summary>
    <ol data-el="steps"><li>looks for: river maps, 1780 to 1820</li><li>reads: map 14</li><li>looks for: the maker of map 14</li></ol></details>
  <p data-el="now" role="status" hidden></p>
</div>
```

**Size:** S, about 40 lines over `disclosure`. The line of the fold is 44 px high; in the app that it comes from it is 36 px.
