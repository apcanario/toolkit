# TK-55: a press on the touch pad that makes no sound, one time in many runs

`ui/tests/board-instruments.spec.ts`, "sound: off until a person turns it on": after a press on the pad 12 tones were counted and not 20. Red in run 52220647116 (job 161485528846) and in run 52619187046 (job 162829009569).

## Three causes that were possible

| | Cause | One would see | Seen |
|---|---|---|---|
| A | The press goes beside the pad, for the board still moves | at the press, the pad at another place than the mouse, or a scroll after the question for its place | no |
| B | The sound is not on yet | the press on the pad, and its switch not pressed | no |
| C | The pad loses a first press | the press on the surface of the pad, and no tone | no |
| D | The browser leaves out what is in the tile (the fourth one, from the line in the backlog) | the press at the right place, and on the tile alone | **yes** |

The last part of the test, over and over with a log of each press and each scroll: 1 of 124 rounds was silent on the machine at its own speed, and none of 105 others, slowed or with the way through the view of all looks. In that one the mouse was in the middle of the pad, nothing scrolled after it, the sound was on, and the press landed on the tile.

## The cause

A tile has `content-visibility: auto`: far out of view the browser leaves out what is in it, and no press reaches it. Its size stays. When a tile leaves the view for a moment and a script brings it back with `scrollIntoView()`:

1. **At once** what is in it is there: the browser does that for the jump.
2. **One frame later** it is left out again. The browser still has the answer from the moment before, "out of view".
3. **Two frames later** it is there, and stays.

The test did just that. It pressed the other pad, went to the switch of the sound, 1,956 px away, and came straight back. If the press fell into the one frame, it landed on the tile. Most times it did not.

`node docs/plans/tk-55/window.mjs` brings it each time, with a real mouse (Chromium 159):

| Frames after the jump | Silent presses |
|---|---|
| 0 | 0 of 25 |
| **1** | **25 of 25** |
| 2 | 0 of 25 |
| 3 | 0 of 25 |

A tile that has the focus is never left out. So it does not come when the pad itself was the last thing that was pressed.

## Can a person meet it?

No. It takes a tile that goes far out of view, comes back by a jump within a frame or two, and a finger that comes down in the one frame after it, about 16 ms. The pad loses no press that reaches it. So the repair is in the test, and nothing in the library or the board changed.

## The repair

`see()` in the test brings a tile into view. It now waits for two frames, and then until what is in the tile lies under a finger. No fixed time, no second press, and no limit changed.

- **The question alone is not enough:** right after the jump the answer is yes, and one frame later it is no.
- **The frames alone are not enough:** a tile that is left out longer is missed.
- **The new test** ("a tile that the browser leaves out for some frames after a jump") holds the tile out for 20 frames. Red 12 of 12 with the old `see()`, and 12 of 12 with the frames alone. It does not find it when the frames are taken away and the question stays: that is seen in `window.mjs` alone.

## Runs after the repair

- "sound: off until a person turns it on", 100 times with the CPU 4 times slower, three at a time and with the rest of the file beside them: 100 green, none tried again. The row asked for it. It says little alone, for the fault came in 1 of 229 rounds before.
- The whole of `board-instruments.spec.ts`: 68 green.
