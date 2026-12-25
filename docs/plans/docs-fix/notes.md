# DOCS-FIX: each point of the list

Found at 18bdd58; checked on f5986194 (LIB-SWIPE without FIX-E, and main at 5acf2535).

| Point | Result |
|---|---|
| 1 Filter rail in the documentation: rows broken | already repaired by LIB-SWIPE in `ui/docs/build.py`; a test holds it now |
| 2 Picked card and trail reader hold the page | repaired: it was `overscroll-behavior: contain` |
| 3 scifi slider: number over its name | repaired: the number takes the room between name and line, 43 to 64 px |
| 4 Sign of the date, dark device | repaired in `ui/gallery/frame.css` |
| 5 Frame of the focus through lens and words | repaired in minimal, rcl, portfolio: all 9 places |
| 6 Finger at the edge of 13 instruments | open: `docs/NEXT.md` |
| 7 17 pages with no live part | open: `docs/NEXT.md` |
| 8 Install: counts and drawings | corrected |
| 9 esc by day fades from dark | repaired in "Form", and in the grid of the version as files |
| 10 List of the rail stays open | closes when the rail is out of sight. While the rail is seen the list follows it. That it covers its own button was not seen here |
| 11 "2 of 14" whatever one types | counts now |
| 12 Cross of find all | as the sister parts have it |
| 13 "1 things" | repaired |
| 14 Danger, picked card: a tap does nothing | left, as asked |
| 15, 16 Size of the scripts | open: `docs/NEXT.md` |
| Edit list, item 40 of ram: a press on Add removes a row | repaired: a press counts for the control and the row on which it began, or for none |
| Handbook a, b, c, d, e | done. a: `data-controlled` does work with a disclosure, when the listener of `partchange` sets `open`; the guide says so |
| Handbook f, new places of `seen` | open: not checked here |

Proof in a WebKit: `touch-webkit.mjs`, WebKitGTK with real touches, 12 cases green; with the files from before, the end of the card, the rail that leaves and the press in the edit list are red. The WebKit of Playwright is not on this machine.
Pictures: `pictures.mjs`, `390.jpg`, `1280.jpg`.
