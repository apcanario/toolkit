# AR-28: one-time code, skip link, menu bar

Three components that other kits have and this one did not, or not as a component of its own. The first slice of AR-24.9 (`docs/plans/ar-24/README.md`, "The rows").

## What was there already

- **Skip link:** the element `skip` of `top-bar`, for a page with that bar and for no other. What it does is now in `ui/lib/skip.js`, and both use it: `skip-link` is the same for a page with a side menu, a head of its own or no bar at all. The markup and the look of `top-bar` did not change.
- **Menu bar:** nothing, but `menu` has all that a menu does. It refused a third level and kept the arrows to itself. Inside a `menu-bar` it now opens as many levels as are written, and hands the arrow on where there is no level. Outside of a bar nothing changed.
- **One-time code:** nothing. It stands in a `field`, which has the label, the hint and the error.

`site-header`, which the row names, is not in the library; `top-bar` is the head of an app, and it has its own link.

## The cases

- **One-time code.** A person signs in, and a code comes in a message or stands in an app for codes. The second case: a person proves that an address or a number is theirs, before a first order.
- **Skip link.** A page whose navigation comes first: a menu at the side, or a head with links. The rule 2.4.1 of WCAG asks for a way past what is the same on each page.
- **Menu bar.** A program with many commands, which a person looks for by their kind: an editor, a drawing tool, a desk for a warehouse.

## What was decided, and what lost

| Question | Decision | What lost, and why |
|---|---|---|
| How is a code drawn in boxes? | One native input, unseen over a row of cells; the library writes each character into its cell | Six inputs: a screen reader hears six fields, the phone fills one. One input with wide letters over a drawn row: each theme has another font, and a letter would leave its box |
| Who makes the cells? | The app writes them, and their number is the length | The library makes them: it makes no node anywhere else |
| A wrong digit in the middle | It is typed over | As a native input, which is full and takes nothing: a person presses and sees no change |
| Small and capital letters | All become capitals | To keep both: a person on a phone would get it wrong, and a code need not have both |
| Send the form when the code is whole? | The library says so one time (`partchange`), the app sends | The library sends: an app may ask for more in the same form |
| Three levels in a menu bar | `menu` opens them in a bar alone | For each `menu`: its guide says that a third level is lost under a hand, and that is still so |
| A narrow window | The names go on in the next line | A button that folds them: that is `top-bar`, and on a phone it would be a second navigation |

## Pictures

`docs/plans/ar-28/pictures.mjs` makes them: `node docs/plans/ar-28/pictures.mjs`. `node docs/plans/ar-18/faults-ar28.mjs` plants the faults that the tests must find: it stands where the tests look for such a table.
