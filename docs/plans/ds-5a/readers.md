## What the readers did

Three readers who had never seen the library, each with an empty folder, the page and a local server. Then the page was repaired, and three new ones began again. A last one read the final page.

| Reader | First round | Second round |
|---|---|---|
| plain HTML | first part after 3 commands, 17 faults | nothing stopped it, 12 smaller ones |
| Vite and TypeScript | first part after 4 commands, the instrument was broken, 15 faults | nothing stopped it, 13 smaller ones |
| Preact, and React once | first part after 6 commands, the example broke at the first saved edit, 17 faults | nothing stopped it, 10 smaller ones |

### What they could not do, and what changed

- **A style of the page won over the look.** `button { … }` of the reader made the tabs unreadable. Now the look wins, when it is linked last. For words the page says: use classes.
- **An instrument was a flat ellipse.** Two more style sheets were not linked. Now `look.css` brings all that it stands on: one link.
- **Another look broke the page.** The markup is another one too, and nothing said so. Now `take.py` and the page say it, with the steps.
- **A saved edit stopped Preact.** The page had `mount` in the file of a component. Now it is in the file that starts the app.
- **The drawings were huge in JSX.** `take.py` had written `viewbox`. Now it keeps `viewBox`.
- **No colour could be changed** from the reader's own CSS. Now it is one line.
- **Nobody could see what an update changed:** the markup was one long line. Now it has one element on a line.
- **A fourth tab breaks the row**, in the last round. A look is drawn for the number in its demo. This is a fault of the looks and is not repaired: the page says it.
- **The words were missing** for a sheet, for the values of each event, for a file that was edited, for what in the demo may go.

