# rcl: which part comes from where

rcl is the app of the second brain. The app draws the first form of each part; the tile of the gallery gives it more room. All example words are those of the grid that all looks share.

| Part | From |
|---|---|
| button | the quiet and the main button (`.btn`, `.pri`). Play: the disc that is full or a ring (`.disc`, `.orb`), with the tilted ring of the sphere |
| choice | of many: a line of the filter with its square (`.fl`, `.sq`, `#rail`). One of three: the stops of the flow (`.flow`), and the picked point of the sphere |
| switch | the circle of the mode switch that is half full and turns by half a turn (`#mode`), on the thread (`.stem`) |
| slider | new, from the thread with its points (`.stem`), the flow with the red point that travels (`.flow`) and the sphere |
| tabs | the bar of sections with the red point that beats (`#nav`); over it the bodies (`.disc`, `.orb`) |
| sheet | the reader (`#rd`, `#rdh`): from the right on a wide page, 92 % of the height from the foot on a phone. In the tile it covers half of the sphere |
| disclosure | the lines with + and – (`.cx details`), and the disc that turns from full to a ring (`.disc`) |
| pager | the line of the way back in mono (`.back`); the pages stand on the ring of the sphere |
| field | the line of the search (`#sh`, `#q`) and the label over a box (`.dp-l`) |
| card | what is said of the picked point (`#peek`), and the picked point with thin lines to other points |
| row | the list (`.ls`) with the small square (`.sq`) |
| toast | new, from the status line (`.dp-s`) and the loading point (`#load`); in the tile the flow (`.flow`) |

The app has no instrument. All six are new, from the sphere:

| Instrument | From |
|---|---|
| handpan | the sphere is the pan; the fields are discs in front of it (`.disc`); a hit goes small, as what is far is small |
| touch pad | the sphere that a hand turns; the value is the picked point |
| harmony pad | the circles of the sphere, one for each note, large points for the notes that fit |
| dial | the sphere, its ring as the pointer, the red point at the end of the ring |
| number to drag | the thin digits (`.n`) on the line of the search (`#sh`), the red point on a scale of points |
| fader, meter | a thread of points, near where the hand has passed; the hand is a small sphere with its ring; the meter is a column of hairlines |

## Values that are not those of the app

| What | In the app | Here | Why |
|---|---|---|---|
| muted words, light (`--mut`) | `rgba(16,16,20,.58)` | `rgba(16,16,20,.59)` | contrast on the ground was 4.43:1, now 4.58:1 |
| small words | 11 px | 14 px | 12.5 to 13 px until AR-20: too small to read |
| weight of letters under 18 px | 300 | 400 | AR-20: thin letters are for large words alone |
| height of a filter line and a tag | 36 and 28 px | 44 px or more | a finger |
| an option that is off | opacity .38 | the muted colour, and a small square | the words were under 4.5:1 |
| a wrong value | red words | words in the text colour, a red line and a red point | red words were under 4.5:1 by day |
| mark of the focus | 1 px | 2 px | it is seen on a hairline |
| the depth of the sphere | the alpha of a point goes from .2 to 1 | two solid tones: the text colour in front, 34 % of it behind | two design directors read the many greys as shading |
| ring and outline of the sphere | alpha .3 in front, .1 behind | 1 in front, the second tone behind | at 60 px across the ring was not seen |
| the red point, light (`--dot`) | `#ff6b6b` | `#d8433f`, the app's own `--red` | 2.39:1 on the ground, now 3.77:1; and one red for each mode |
| the beat of the chosen tab | a soft ring of 7 px | a hairline ring of 5 px | it was read as a glow |
| the mode switch as a switch | half full in both states | empty when off, full when on, half full on the way | on and off must be read with no other thing beside them |
