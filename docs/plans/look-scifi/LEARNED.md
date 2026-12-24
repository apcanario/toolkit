# What "Three sheets" taught, for any look

The look was built and not taken (2026-12-24): the brief had drifted away from the wish. These ten things do not depend on it.

1. **Depth with no canvas and no extra element:** stacked `box-shadow` layers with no blur (`6px -6px 0 0 var(--second), 11px -11px 0 -1px var(--third)`) draw the sheets behind a form, also round ones. Handpan, both pads, dial, step grid and queued switch need no canvas so. The tests ask for a canvas in radar, bloom and strip, and the sphere has one.
2. **Speed:** a change of look with the instruments in view took 132 ms at CPU 6x, the fastest of 14, the middle was 188 (`ui/tests/swap.spec.ts`, 20 parts, slow machine, corrected). The CSS and markup went from 59 to 32 kB. No filter, no blur, nothing runs at rest.
3. **Less motion:** `transition-property: opacity, display, overlay !important` on all elements, with `transition-behavior: allow-discrete`. A list of single rules forgets one: the front check lets a colour fade, `swap.spec.ts` does not.
4. **A move that is a jump:** a transition with `linear()` and hard steps (too far, back, there) does not run at load, and a swap of the look does not start it. An animation would run again.
5. **White on a day ground:** on is brighter than off by day only when the ground is a middle tone. White on it is under 3:1, so a dark layer behind the form brings the contrast.
6. **One look for "on", another for "press me".** An art director could not tell them apart while both were white. Clear against full solved it.
7. **A signal colour does several jobs until a test counts them:** give each job a token of its own and a form of its own, and hold it (`ui/test_scifi.py`).
8. **Green tests did not see four faults:** words of a chosen thing out of service, a held note that goes dark, a name that one cannot read while the light goes, heads that move under the finger. `ui/tests/board-scifi.spec.ts` holds them, each tried with a planted fault; it can be made for all looks.
9. **Count the lines, and sort with no names:** `lines.mjs` counted 1049 thin lines on the old board and 116 on this one. 16 shuffled pictures beside the nearest look, sorted by a fresh agent, say if two looks are too near.
10. **Show the built look to the person before the instruments.** The page of directions was picked and the build of it was not taken: eight parts on a page do not say how a whole board feels.
