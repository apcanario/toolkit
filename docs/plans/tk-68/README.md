# TK-68: the light of a hit went out between two pictures

**The fault was in the test, not in the part.** The test takes a picture of each component, lets React draw the page again, and takes a second one. A hit of `bands` shines for 1.4 s by a clock. When the clock ended between the two pictures, they differed, with or without React.

## The cause

Three causes were thought of, and each was tried alone, with the clocks in the hand of the test:

| | cause | tried | one would see | seen |
|---|---|---|---|---|
| A | the clock of the light ends between the pictures | the clocks end, React draws nothing | the light is lost | **yes** |
| B | the drawing of React takes the attribute away | the clocks stand, React draws | the light is lost | no: it stays |
| C | React or the library makes a new element | the same, and the element is asked for | the lit element is not in the page | no: it is the same one |

So an app that draws again in that moment keeps the light, and `bands.js` and the React wrapper stay as they are.

With each clock ended at the worst moment, `bands`, `handpan`, `copy` and `hidden-controls` differ. The second half of the components has none.

## The repair

`STAND` in `ui/tests/lib-react.spec.ts`: from the moment that the event of a component is heard, the clocks of the page that have begun stand still. Both pictures have what is there then.

- **It holds for all components,** and not for a list of names. No wait came to the test and no milliseconds are counted.
- **The test sees more than before.** `hidden-controls` was left out of the comparison and the words for a screen reader too, because of their clocks. Both are compared now. And a hit is always lit in the picture; before, a slow machine had it dark in both and saw nothing.
- **A clock that begins with the drawing itself runs,** so a fault that comes that way is still seen. None of the components begins one today.

## The proof

    node docs/plans/tk-68/prove.mjs          # about a minute
    node docs/plans/tk-68/prove.mjs 60 3     # 60 runs of each half, the CPU 3 times slower

