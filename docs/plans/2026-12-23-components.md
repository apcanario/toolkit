# Plan: every component that the library does not have (step I1)

Date: 2026-12-23. The library has twelve standard parts. This is the rest of what Pedro's apps have: what one plays, what one reads, and the plain pieces of a page. The handpan is built, in all 13 looks (step I2), and the pads in four (step I3); the rest is a list and an order. File and line are of `main` on this date: esc 93614ef, rdr bbac844, groovebox (grv) 8d42b19, rstr 203f4c1, ram 2e309fa, wado-ryu (wado) b305f05, learning f81a4d8, portfolio (pf) 84de6b2, 4rk4d3 02e8f23. "Lines" are logic and CSS, about. One app is not public and is not read here.

**Looks** says what makes sense: **all** = each of the 13 looks draws its own; **beh.** = only the behaviour is worth sharing; **app** = it stays in its app. "Who" is a person outside these apps; "-" is nobody. A name in bold is in a batch of part 2.

## 1. What the apps have

### Played by hand

| Name | What a person does | Source | Drawn in, lines | Needs | Who | Looks |
|---|---|---|---|---|---|---|
| **handpan** | hits round fields to play notes | esc `engine/main.js:118` | DOM 47 | audio | music toys, classrooms | all |
| slide view | slides over bands to play notes | esc `engine/main.js:126` | DOM 18 | audio | children's instruments | all: a layout of the handpan |
| **touch pad** | drags for two values | rdr `index.html:265` (4 fingers), grv `src/ui/components.tsx:259` | canvas 36, DOM 237 | - | synths, colour, light, robots | all |
| **harmony pad** | drags over lanes that fit the chord | grv `src/ui/harmony.tsx:49`; its colour stops `:18` | DOM 440, 96 | chords | music lessons, stage | all |
| **dial** | drags to turn a value | grv `src/ui/components.tsx:193` | SVG 369 | - | audio, light, camera | all |
| **number to drag** | drags a number up or down | grv `src/ui/App.tsx:617` | DOM 88 | - | metronomes, quantities | all |
| **fader, meter, send bar** | sets a level and sees the sound | grv `src/ui/components.tsx:360`, `:578`, `:316` | DOM 156, 121, 187 | level | mixers, podcast tools | all |
| **punch pads** | holds or taps for an effect | grv `src/ui/punch.tsx:54` | DOM 242 | audio | sound boards | all |
| **step grid** | taps steps on and off in rows | grv `src/ui/tabs/InstrumentTab.tsx:193`, `tabs/DeskPads.tsx:70` | DOM 98, 302 | a beat | beats, week and shift plans | all |
| **queued switch** | taps; it waits for the next bar | grv `src/ui/components.tsx:398` | DOM 131 | a clock | lighting, planned changes | all |
| **transport, beat lights** | plays, records, sees the beat | grv `src/ui/App.tsx:606`, `:625` | DOM 217, 55 | a clock | recorders, timers | all |
| **play button** | starts and pauses; the shape changes | esc `engine/main.js:145`, grv `src/ui/App.tsx:608` | DOM 15 | - | players, timers | all |
| drop, morph | starts a build; lets the song change itself | grv `src/ui/drop.tsx:12`, `morph.tsx:12` | DOM 248, 228 | audio | - | app |
| section strip, chord editor | queues a section; edits a row of chords | grv `src/ui/App.tsx:86`, `tabs/ChordsTab.tsx:54` | DOM 288, 228 | song | song writers | app |
| pull to shoot, paddle drag | aims and lets go; drags anywhere | 4rk4d3 `games/pool/pool.js:187`, `games/bricks/bricks.js:296` | canvas 137, 81 | frames | small games | beh. |

### Seen, and touched a little

| Name | What a person reads | Source | Drawn in, lines | Needs | Who | Looks |
|---|---|---|---|---|---|---|
| **lane with a playhead** | the notes of a bar as they pass | grv `src/ui/lanes.tsx:50`, rdr `screen.js:48` (bloom) | DOM 291, canvas 39 | notes, a clock | sequencers, video, lessons | all |
| **radar** | rings that turn; taps the rim to add a hit | rdr `screen.js:91` | canvas 56 | notes, frames | loop makers | all |
| strip of held notes | which notes sound, on a ruler | rdr `screen.js:136` | canvas 9 | notes | tuners, singers | all |
| **breath ring** | a ring that grows and shrinks | esc `engine/main.js:173` | DOM 111 | a clock | sport, calm and sleep apps | all |
| background scenes | a slow picture | esc `engine/visual.js:25`, 4rk4d3 `shared/pixel.js:349` | canvas 471, 194 | frames | players, waiting screens | beh.: the loop; a scene is of one look |
| pixel screen | whole pixels at each size | 4rk4d3 `shared/pixel.js:44` | canvas 148 | - | pixel games | beh. |
| hidden controls | a tap brings the controls back | esc `engine/main.js:222` | DOM 16 | - | video, photo, reading | beh. |
| game launcher | living picture cards | 4rk4d3 `index.html:46` | canvas 625 | frames | - | app |

### Drawn from data

| Name | What a person reads | Source | Drawn in, lines | Needs | Who | Looks |
|---|---|---|---|---|---|---|
| **terrain map** | projects as peaks; taps one | pf `tools/topo.py:640` | SVG 690 | data | reports, team pages | all |
| contour lines | slow lines of height | learning `kit/viz.py:3432`, `:3601`, wado `index.html:4287` | SVG 426, 23 | data | outdoor, reading sites | beh.: the sum; the line is of the look |
| **flows, states, trees** | how a thing works | learning `kit/viz.py:1115`, pf `tools/viz.py:1729` | SVG 1351, 1850 | data | documentation | all |
| **charts** | lines, bars, points, ranges | learning `kit/viz.py:2632` | SVG 720 | data | reports, news | all |
| **timeline, era ribbon** | dates and periods in order | learning `kit/viz.py:741`, `kit/build.py:589` | SVG 403, DOM 30 | data | history, project plans | all |
| wide figure frame | scrolls a wide figure; an edge says more | learning `kit/shell.js:82` | DOM 42 | - | tables on phones | beh. |
| lineage chain | who followed whom | wado `index.html:2831` | DOM 25 | data | families, firms | all: a flow with one line |
| belt bar | the order of the belts | wado `index.html:4196` | DOM 4 | data | - | app |

### Pictures and files

| Name | What a person does | Source | Drawn in, lines | Needs | Who | Looks |
|---|---|---|---|---|---|---|
| poster canvas | sees the design, taps for the large one | rstr `src/app/App.tsx:1123` | canvas 46 | a scene | card and ticket makers | beh. |
| **large preview** | pinches, drags, swipes to the next | rstr `src/app/Preview.tsx:41` | canvas 363 | a picture | maps, plans, photos | all |
| **thumbnails, kept designs** | chooses a small real picture; a hold deletes | rstr `src/app/App.tsx:496`, `:1206` | canvas 85, 46 | a scene | templates, filters | all |
| **focus point** | taps the point that must stay in view | rstr `src/app/App.tsx:899` | canvas 63 | a photo | site editors, avatars | all |
| **screenshot strip** | swipes pictures that snap | pf `tools/build.py:1119` | DOM 74 | pictures | product pages | all |
| **picture tile, picture grid** | sees a picture with its facts; opens it | pf `tools/build.py:566`, wado `index.html:4376` | DOM 240, 21 | data | shops, galleries | all |
| **colour chips, swatches** | picks a palette or one colour | rstr `src/app/App.tsx:687`, `:797`, esc `engine/main.js:243`, ram `www/js/app.js:1013` | DOM 17, 12 | data | theme and drawing tools | all |

### Settings, lists and forms

| Name | What a person does | Source | Drawn in, lines | Needs | Who | Looks |
|---|---|---|---|---|---|---|
| **native select** | picks from the list of the phone | ram `www/js/app.js:630`, rdr `index.html:78` | DOM 12 | - | each form | all |
| **stepper** | goes on or back by one option or day | rstr `src/app/App.tsx:735`, ram `www/index.html:38` | DOM 10, 19 | data | bookings, quantities | all: a pager with no end |
| slider with Auto | sets a value or gives it back | rstr `src/app/App.tsx:749` | DOM 18 | - | photo tools | all: slider and switch together |
| **lock chips** | keeps a thing when all is shuffled | rstr `src/app/App.tsx:1137` | DOM 15 | data | generators | all |
| preset switcher, dice | steps through presets or rolls one | grv `src/ui/vibes.tsx:254`, rdr `index.html:250`, rstr `src/app/App.tsx:347` | DOM 123 | data | radio, recipes | all: a pager and a button |
| paged chips | "more" turns to the other chips | grv `src/ui/components.tsx:482` | DOM 155 | - | small screens | beh. |
| chord cards | picks a row of chords by its blocks | grv `src/ui/tabs/SimpleChords.tsx:44` | DOM 117 | chords | music lessons | all: a choice with a picture |
| **tick row, habit chips** | ticks; a line goes through | ram `www/js/app.js:200`, `:209` | DOM 90, 34 | data | lists, habits | all |
| **list to edit** | renames, moves, removes, adds | ram `www/js/app.js:962`, grv `src/ui/sheets.tsx:113` | DOM 43, 144 | data | playlists, settings | all |
| waiting list | opens an old note, moves it | ram `www/js/app.js:671` | DOM 80 | data | inboxes | all: rows in a disclosure |
| day board, text layer | the day's tiles; a line of a poster | ram `www/js/app.js:215`, rstr `src/app/App.tsx:611` | DOM 143, 55 | data | - | app |
| **speech capture** | speaks a note and sees the words | ram `www/js/app.js:817` | DOM 382 | microphone | notes, forms, access | all |
| **filter panel, live search** | narrows a list by pills or words | wado `index.html:3259`, `:4110` | DOM 77, 20 | data | shops, libraries | all |
| action toolbar, label of a group | the tools of a page; a heading with an icon | rstr `src/app/App.tsx:1144`, grv `src/ui/components.tsx:537` | DOM 13, 81 | - | editors, settings | all |

### The page

| Name | What a person does or reads | Source | Drawn in, lines | Needs | Who | Looks |
|---|---|---|---|---|---|---|
| **top bar, theme switch** | goes home, changes page and mode | pf `templates/base.html:17`, learning `kit/build.py:1644`, wado `index.html:2776` | DOM 23 | - | each site | all |
| **drawer** | opens the menu, unfolds groups | learning `kit/shell.js:42`, wado `index.html:2666` | DOM 111 | data | large sites | all: a sheet at the side |
| **breadcrumbs, contents** | sees the place; jumps to a part | learning `kit/build.py:260`, `kit/mdcourse.py:391`, pf `templates/deep.html:10` | DOM 26, 21 | data | shops, manuals | all |
| **reader bar, progress** | reads one part; sees how far | learning `kit/shell.js:131`, wado `index.html:4511` | DOM 95, 9 | data | long articles, courses | all |
| continue | goes back to the last page read | learning `kit/shell.js:249` | DOM 26 | store | books, video | beh. |
| **questions to oneself** | answers, then opens the answer | learning `kit/mdcourse.py:168` | DOM 35 | data | teachers, exams | all |
| **callout, pill** | a note beside the text; a short state | learning `kit/mdcourse.py:166`, `kit/build.py:680`, wado `index.html:3389`, `:3239` | DOM 5, 17 | - | articles, lists | all |
| **copy box** | copies a text with one tap | learning `kit/mdcourse.py:429`, rstr `src/app/App.tsx:374` | DOM 22 | - | code and coupon pages | all |
| **number band** | three large numbers | pf `tools/build.py:883`, learning `kit/build.py:601` | DOM 66 | data | reports, front pages | all |
| **comparison table** | compares in columns; stacks on a phone | pf `tools/build.py:1706` | DOM 50 | data | prices, products | all |
| **quote, dated list** | who said it; jobs beside dates | pf `tools/build.py:1518`, `:1824` | DOM 31, 94 | data | press pages, CVs | all |
| session plan | timed blocks and their drills | wado `index.html:3687` | DOM 16 | data | coaches, events | all: a dated list |
| **menu tile, need card** | a large tile that opens a page or starts | wado `index.html:2860`, learning `kit/build.py:661`, esc `engine/main.js:334` | DOM 98, 20 | - | handbooks, kiosks | all |
| ground, title, foot of a page | what stands round the parts | each app | DOM | - | - | app: it is the look itself |

### Behaviour with no look of its own

Long press (grv `src/ui/components.tsx:107`, ram `www/js/app.js:96`, rstr `src/app/App.tsx:1212`); words that fit (ram `www/js/fit.js:6`, rstr `src/app/fit.ts:8`, grv `src/ui/fit.ts:123`, pf `tools/build.py:809`); swipe away and swipe back (ram `www/js/app.js:763`, wado `index.html:2599`, rstr `src/app/gesture.ts:62`); vibration (esc `engine/haptic.js:30`, 4rk4d3 `shared/haptics.js:39`, rdr `index.html:264`). Each is in three apps or more: they are helpers beside `core.js`, not parts.

**Looked for and not there**: a calendar or a count of days in ram, a quiz with marks in learning, a score or pause part in 4rk4d3 (each game draws its own).

## 2. The order, a batch for each session

A session makes the behaviour, the contract, the tests, the look of the source app and two or three more looks. The other looks are drawn after Pedro has seen those. The order is by use for others, by how sure the source is, and one odd part early in each group.

| Batch | Parts | Why here |
|---|---|---|
| 0 | handpan | done: it proves the contract for a DOM look and a canvas look |
| 1 | touch pad, harmony pad | done (steps I3 and I4), in all 13 looks and on the switchboard: one part, `touch-pad`; lanes are data of it |
| 2 | dial, number to drag, fader and meter | done (step I5), in all 13 looks and on the switchboard: one part, `dial`, in three layouts, and `meter` |
| 3 | step grid, queued switch | done (step I6), in all 14 looks and on the switchboard; a week plan is the same grid with other words |
| 4 | lane with a playhead, transport, beat lights, play button | they show what batches 0 to 3 play, and share one clock |
| 5 | native select, stepper, lock chips, colour chips | the holes that a form meets first; small |
| 6 | tick row, list to edit (the filter with search is done: `facets`, step I9, with task cards, role rows and a ladder) | three apps have lists, each does the keys anew |
| 7 | top bar, drawer, breadcrumbs, contents, reader bar | a site needs them; drawer and sheet share the focus code |
| 8 | number band, comparison table, quote, dated list, callout, pill, copy box, menu tile | contract and look, nearly no behaviour: many in one session |
| 9 | terrain map | the most its own of the portfolio; the sum comes out of Python first |
| 10 | flows, states, trees | two generators do the same: one must win |
| 11 | charts, era ribbon (the timeline thread is done, step I7) | after 10, with its frame, words and widths |
| 12 | large preview, screenshot strip, thumbnails | pinch, drag and swipe, one time, well |
| 13 | breath ring; radar, strip and the lane that rdr calls bloom | the three of rdr are done (step LIB-R), in all 14 looks and on the switchboard |
| 14 | punch pads, focus point, questions to oneself, picture tile | each uses a part that is there by then: handpan, touch pad, disclosure, card |
| 15 | speech capture | last: each browser hears in its own way, and it needs a real phone |

Helpers (long press, words that fit, swipe, vibration) come with the first batch that needs them: 1, 7 and 12.

## 3. The rule of entry

A standard part needs two apps, or one app and a WAI-ARIA pattern. **For an instrument one app is enough, and it must have worked in that app first.** The other rules stay: behaviour only, with its tests and its contract in one pull request.

## 4. The contract, for all of them

A component has one of three depths, and the files are the same in each: a contract (`.json`), bare markup, a look in the folder of the look.

- **Read** (number band, quote, table, figure, map): no library code, as card and row today. The data is markup: a list, a table, links. A drawn one keeps its words and links as real elements, and a drawing goes under them, made by the build or by the script of the look.
- **Used** (select, drawer, list to edit): behaviour on native elements, `partchange`, state in ARIA. It is the contract of the twelve parts.
- **Played or drawn live** (handpan, pad, dial, step grid, radar, preview): the contract of "used", and this:

**The rule of the instruments (Pedro): the UX is the same always, the UI adapts.** The places, the sizes, the order and the gestures belong to the part, and a look never changes them. A person who plays one look plays all. It is held by three things:

- The layout is a file of the part, `ui/lib/instruments/<part>.css`, one for all looks. A look has no `left`, `top`, `width` or `height` for a target.
- A target never moves, grows, shrinks or changes its place: not at rest, not in a hit, not under a finger. What moves is drawn in it or round it.
- A hit is quiet. It is at its field or near it, thin and light, and gone soon. With eight notes in a second and with five fingers each name can be read, and the look does not fill up.

A look decides the material, the colour, the line, the type, the light, what is drawn in a field and round the instrument, and how a hit shows. The tests hold it (`ui/tests/lib-handpan.spec.ts`: the same places in all looks to 2 %, no box changes, and how much of the picture a hit may change; `lib-pads.spec.ts` for the pads).

**I think live buttons with the drawing under or in them is the way**: the eye, the finger and the screen reader use the same box; a DOM look and a canvas look use the same library file; and it is how esc works today.

1. **Fields.** Each thing that one can hit is a native element in the page, with its name: a `button`; for a value (pad, dial, fader) a native range for each axis; for a peak of the map a link. How many, their notes and their order are markup of the app. A hit is tested on the box as the look has it: round corners and `clip-path` count.
2. **Layout and behaviour**, `ui/lib/instruments/<part>.css` and `<part>.js`. The layout: the rule above. The behaviour: fingers, slides, keys, clicks of a screen reader, tab stop, state. It has no colour, no sound and no data of an app. It sends `partchange` in the task of the input, and `preventDefault()` keeps the hit from the screen, as in each part.
3. **State that a look can draw**: rest; `data-hit="hand"` or `"app"` with `--strength`; `data-down`; `:focus-visible`; `disabled`. For a value `--at`, as the slider has. Places of the handpan: `--turn`, `--rank`, `--fields`.
4. **Look**, `<look>/instruments/<part>.{html,css,js}`: markup with places, CSS with no layout of the targets, and when it moves a script with one or both of `hit(field, note, still)` and `frame(part, fields, still)`. `wear(part, look)` puts it on. A canvas is `aria-hidden` under the fields and reads their boxes. The library has the one frame loop: it runs while a field sounds and stops at rest.
5. **App**: the sound, in the listener of `partchange`; and `play(part, value, strength)` when it plays by itself. Less motion comes from the system or from `data-still`, and is told to the look as `still`.

**The option that lost**: a canvas that owns the places and does its own hit test, with hidden buttons beside it for a screen reader. It is the way of rdr and of most canvas instruments, and it draws any form. But it has two maps of one instrument, and they drift; the focus has no place to show; and each look would do the hit test again.

Files are in a folder of their own: the switchboard takes the twelve parts from `ui/lib/*.js` and `<look>/markup/`, and the instruments from `instruments/`.

## 5. The handpan in the 13 looks (steps I1 and I2)

One instrument, `ui/lib/instruments/handpan.css`: the round pan of esc (`style.css:45-53`). The low note is in the middle, 30 % of the pan; eight fields of 19 % are on one ring round it, the low ones at the foot and then up on both sides. The first drawings each had a layout of their own. Pedro played four and said it: one could not know where a target was, and the rings of rstr filled the screen.

| Look | Model (file and line of the app, at the commit in the first comment of the CSS) | Material | A hit |
|---|---|---|---|
| esc | `style.css:43-69`, `engine/main.js:138`, `:151` | a shell of glass with pressed fields | the field is lit; a thin ring leaves it and is gone at 1.3 of its size |
| grv | dial `src/ui/components.tsx:216`; caps and lamps `src/ui/tabs/DeskPads.tsx:66`, `src/style.css:2002` | round caps with a lamp in a well, the dial in the middle | the lamp, and a thin ring that runs out in the cap; the dial points |
| rstr | discs `src/engine/graphics/disc.ts`; third colour `graphics/overprint.ts`; stage `src/app/App.tsx:1123` | a poster of flat discs with its data line, on a canvas | an edge of the second ink from the side of the hand, and one hairline |
| minimal | its own button and slider, `ui/concepts/minimal/components.css` | nine black discs on white | a ring of one unit in the one red, which goes out at the right in five steps |
| academy | the relief of an object, learning `kit/viz.py:3601`, `:3530` | the round back of a tortoise, each plate with its rings of growth | a tint, and the lines get bold from the core out |
| portfolio | the land of the home, `tools/topo.py:640`, `:280`, `:600` | a round map with a peak in each field | its own contour lines are orange and draw a little nearer |
| ram | the day and its boxes, `www/js/app.js:200`, `www/css/app.css:482`, `:508` | flat discs in the hues of the app, each with a box | the box has its tick, and the line of the disc is bold to the inside |
| rdr | the radar, `screen.js:155`, `:163`, `:168` | a small radar at each place, a dot that waits on its ring | the dot runs one time round its ring, and the ring breathes |
| rlx | its own balls and table, `ui/fronts/rlx/markup/pager.html` | nine pixel balls on a round table | the rim of the ball in steps, and four dots of light |
| wado | the diagram of a kata and the feet of a stance, `index.html:2094`, `:2080` | white places on thin lines, one red sun | the line to the place is red, and a pale foot stands behind the name |
| fantasy | its own strand and flame, `ui/concepts/fantasy/components.css` | a carved wreath with eight eyes, and a knot | a flame in the eye, a little light on the strands beside it |
| scifi | its own ring, glass and lock, `ui/concepts/scifi/components.css` | discs of glass on a ring of light, from over it | the disc and its arc of the rim are lit, and brackets lock on it for a moment |
| eightbit | its own windows and people, `ui/concepts/eightbit/components.css` | a house with nine round windows | the blind goes up in part for three pictures, and one sees who lives there |

To play: `docs/plans/i2/handpans.html`, all 13. `docs/plans/i2/eight-notes-five-fingers.jpg` is the test of the quiet hit in all of them, and `*-beside-model*.jpg` has each beside its model. The pictures in `docs/plans/i1/` are of the first drawings of four looks and are not made again.

## 6. In the switchboard (step I2)

A group of its own after the standard parts, `"instruments"` in `ui/gallery/board.json`: the next instrument needs its name there, its file in `KINDS` of `board_instruments.js` and nothing else. `spread()` of `board.js` repeats the place of a field, a lane and a finger for each of them; the script of a look comes with its files and is put on with `wear()` after a swap; the tile is a square of two tracks on a phone. The sound is of the page (`board_sound.js`): one switch, off at the start. How it works: `ui/lib/README.md`.

## 7. The pads in the 13 looks (steps I3 and I4)

One layout, `ui/lib/instruments/touch-pad.css`. The first four are of step I3; the ram harmony pad is drawn again in I4. No pad moves anything by itself.

| Look | Touch pad, and its model | Harmony pad, and its model |
|---|---|---|
| esc | a basin of sunk glass and the pearl of its sliders, `front/parts.css:7`, `:15`; quiet lines of Tide, `engine/scenes/tide.js:38` | raised chips that sink, `front/parts.css:30` |
| ram | the four slots of a day, `www/js/app.js:346` | one slot, large, with a box to tick, `www/css/app.css:488` |
| wado | the floor of a kata; the red sun and the step to it, `index.html:3785`, `:2700` | the belts of the grades, `index.html:4196` |
| rdr | the plate, `screen.js:75` | the bloom, `screen.js:48` |
| academy | a scatter with contour lines round its point, `kit/viz.py:2810`, `:3432` | the spans of a timeline, `kit/viz.py:741` |
| rstr | a dot screen that is large where the value is, `src/engine/graphics/dots.ts:19`; the cross of the printer, `crosshairs.ts:33` | a poster of bars, `graphics/bars.ts:7` |
| rlx | its table, white ball and aim, `ui/fronts/rlx/components.css` "Choice" | its wall of bricks, "A body" |
| grv | its filter pad, `src/ui/components.tsx:259` | its lanes, `src/ui/harmony.tsx:53` |
| portfolio | a sheet of the map with the cross of a peak, `tools/topo.py:642` | the rows between rules and the orange band, `design/theme.css:200` |
| minimal | two bars and a square, "Slider" | black blocks in its two sizes, ".act" |
| fantasy | a bowl with a rope round it, and a boss of brass, "Field", "Slider" | slabs and ropes, "A slab", "Row" |
| scifi | a net of light | a harp of light |
| eightbit | the front of a house with one window lit, "Slider" | the house cut open, a floor for each note |

To play: `docs/plans/i4/pads.html`. `docs/plans/i4/four-fingers.jpg` has four fingers on all 26, `*-beside-model.jpg` each new look beside its model.

## 8. The dial, the number, the fader and the meter in the 13 looks (step I5)

**Two parts, not four.** `ui/lib/instruments/dial.js`: one value that a finger drags up and down. A dial, a number and a fader are three layouts of it (`data-form`), for all that a hand does is the same; the length of the way is not (220 px, 400 px, the track), and only a number is typed. `meter.js` is the other one: it is seen and not touched. The slider of the library does not stand up to be the fader: a tap on a native range jumps to the finger, and in groovebox a touch alone changes nothing (`src/ui/components.tsx:360`), so it has no fine drag and no standard value either.

What groovebox does is kept: from anywhere on it, up is more, never in a circle. What came: fine drag (72 px to the side, or Shift), two taps for the standard value, the wheel on the one with the focus, keys, typing, and the value beside a finger that covers it.

One CSS file for each look, `<look>/instruments/dial.css`, for all three and the meter. No look has a script: all is drawn on `--at`, `--level` and `--peak`, so a frame of a meter costs no layout.

| Look | Model (file and line of the app, at the commit in the first comment of the CSS) | Material |
|---|---|---|
| esc | the pan, `style.css:43`; the slider and its pearl, `front/parts.css:14` | glass with a groove, and light in the groove as far as the pearl |
| ram | hues held by a rule, `www/css/app.css:452`; the box that gets full, `:525` | a ring and a block of a hue, and ink comes over it |
| wado | the bar of the belts, `index.html:4196`; the diagram of a kata, `:2094` | what is reached is a tied belt, what is to come a thin line; a red step in the middle |
| rdr | one ring of the radar with its tail, `screen.js:117`, `:123`; the ruler, `:134`; the slider, `index.html:51` | a dot that draws its tail; a square on a line |
| academy | the relief, `kit/viz.py:3601`; the heat matrix, `:3039`; the estimate of a range, `:2930` | contour lines that get bold; cells with heat; a diamond |
| rstr | two inks and the third, `src/engine/graphics/overprint.ts:35`; dots, `graphics/dots.ts`; the range, `src/app/App.tsx:750` | a halftone that closes up behind the hand |
| rlx | its own ball, wall, paddle and aim, `ui/fronts/rlx/components.css` "Slider", "Choice", `markup/pager.html` | a ball with eleven dots round it; a wall of bricks with the paddle on it |
| grv | the dial, the tempo, the fader and the meter as they are, `src/ui/components.tsx:193`, `:360`, `:578`, `src/ui/App.tsx:617` | a flat cap, a dark window, a track in the colour of the instrument |
| portfolio | the land, `tools/topo.py:640`; the mark of a peak, `:600` | a hill and a slope: drawn in full as far as the orange square |
| minimal | its own slider and its two sizes, `ui/concepts/minimal/components.css` "Slider" | a black disc, a black block, a large number; red only under a hand |
| fantasy | its own oculus, flame, serpent and knob, `ui/concepts/fantasy/components.css` "Button", "Slider" | brass on stone, and the flame behind it |
| scifi | its own ring, glass, grip and lock, `ui/concepts/scifi/components.css` "Slider", "Three panes" | a beam in a ring; brackets lock on what is held |
| eightbit | its own windows and house, `ui/concepts/eightbit/components.css` "The slot", "Slider" | a clock with windows round it; a lift with a cat, and the floors under it are lit |

To play: `docs/plans/i5/dials.html`, one mixer in 13 looks with a sound. `all-day.jpg` and `all-night.jpg` have a finger on three parts of each; `*-beside-*.jpg` each look beside its model.

## 9. The step grid and the queued switch in the 14 looks (step I6)

**Two parts.** `ui/lib/instruments/step-grid.js` and `queued-switch.js`. From groovebox: the tap that turns a step, the mark of the step that plays, rows with their names, and "Next bar". Of the library: the stroke over many, the keys, the names for a screen reader, and several switches that share one bar.

What is decided, and is the same in each look:
- A step turns when the finger comes down, and the first step says what the stroke does. A stroke goes over rows too, so a finger that shakes can touch the next row; a way back puts nothing right in the same stroke.
- There is no hole between two steps. The number is on the first step of each beat, so one sees the beat also when a row has two lines, as on a phone.
- A switch shows what is on now and what comes, both at once. Nothing blinks while it waits.
- Neither part has a clock. On the switchboard the clock goes for two bars after a hand was there, and then nothing moves.

| Look | Step grid | Its model | Queued switch | Its model |
|---|---|---|---|---|
| esc | wells in the glass, full of light | `front/parts.css:14`, `style.css:43` | the pearl, and a ring of light where it will go | `front/parts.css:14`, `:5` |
| ram | a week ruled in ink; a hue and its tick | `www/css/app.css:452`, `:525` | a band with its box; dashes for a slot that is not taken | `www/css/app.css:452`, `:525` |
| wado | a belt for each row; off is the thin line of its way | `index.html:4196`, `:272` | the sun, and a line to the empty place | `index.html:2094`; its "Switch", `ui/fronts/wado/components.css:85` |
| rdr | a hollow or a full square on each lane | `screen.js:48`, `:134` | the square on its line, and a hollow one where it goes | `index.html:51`, `screen.js:48` |
| academy | the heat matrix; the diamond is under now | `kit/viz.py:3039`, `:2930` | a range with its estimate; dashes are what is planned | `kit/viz.py:2930`, `:1353` |
| rstr | a poster of dots, small or full; the mark of the printer is now | `src/engine/graphics/dots.ts:19`, `disc.ts:13`, `crosshairs.ts:33` | the knob, and a halftone where it goes | `src/app/app.css:80`, `graphics/dots.ts:19` |
| rlx | a wall of bricks; the paddle is under now | `ui/fronts/rlx/components.css:117`, "Slider" | the boat on its sea, and its wake | `ui/fronts/rlx/components.css:103`, "Switch" |
| grv | the keys of its own sequencer | `src/ui/tabs/InstrumentTab.tsx:193`, `src/style.css:1086` | its own hatched frame while it waits | `src/ui/components.tsx:398`, `src/style.css:134` |
| portfolio | bars in orange on a ruled plan | `design/theme.css:200`; `ui/fronts/portfolio/components.css`, "Tabs" | the half with the cross; an empty frame where it goes | `tools/topo.py:600`; `ui/fronts/portfolio/components.css:96` |
| rcl | far and near points on a thread; the red one is now | `ui/fronts/rcl/components.css`, "Choice", "Field" | the moon on its thread; the red point where it goes | `ui/fronts/rcl/components.css:67`, "Switch" |
| minimal | an empty square, a full block, a bar for now | `ui/concepts/minimal/components.css:66`, "Tabs" | two sizes of the name; now, a line, next | `ui/concepts/minimal/components.css:66` |
| fantasy | niches with a flame; a rim of brass is now | `ui/concepts/fantasy/components.css`, "Choice", "The flame" | the brass shutter, and a ring that glows | `ui/concepts/fantasy/components.css:66` |
| scifi | panes with the beam in them; the lock is on now | `ui/concepts/scifi/components.css:25` | the key runs into the ring; dotted while it waits | `ui/concepts/scifi/components.css:73` |
| eightbit | the house in the evening; a sill of light is now | `ui/concepts/eightbit/components.css`, "The slot", "Slider" | who lives there, or the blind; a sign up or down | `ui/concepts/eightbit/components.css:68` |

(The commit of each app is in the first comment of the CSS.) To play: `docs/plans/i6/steps.html`, one song in 14 looks with a sound, and one week plan in three. `phone-day.jpg` and `phone-night.jpg` have all of them with a step that plays and two switches that wait, `*-beside-*.jpg` looks beside their models, `faults.txt` the planted faults.

## 10. The data sphere and the timeline thread in the 14 looks (step I7)

Both come from rcl, an app that is not public. Until now it had only the look of the sphere here, not the part. **`sphere`**: points of a few groups on a ball that a hand turns; what is chosen comes to the front and its links grow. **`thread`**: a line down the page, a disc for each year, and the year opens in its place. How to use them: `ui/lib/README.md`. When, and when not: `ui/lib/instruments/<part>.guide.json`.

**The canvas of the ball is a rule of part 4 with a limit.** Fields that one can hit are native elements there; 3,000 points cannot be. So the ball has one map, that of the library: it works out each place, tests the tap, and gives the same places to the look, which only draws. What keys and a screen reader need are real elements: a list of the named points, and then of the links of the chosen one.

| Look | The ball is | The thread is |
|---|---|---|
| esc | a ball of glass, half full of the lagoon; the water stays level. `style.css:43-69`, `front/parts.css:14-15` | a groove with pearls; open, an empty shell |
| ram | a ball sewn from flat patches, a hue for each group. `www/css/app.css:452`, `:525-535` | flat discs on a thick rule; a box for each day |
| wado | a ball wound of white cloth with the belts round it. `index.html:4196`, `:2094` | a hanging belt; the open year is the red sun |
| rdr | a cage of lines in the scope; a point draws its tail. `screen.js:131-139`, `:163-168` | a ruler with small radars |
| academy | a globe on its brass foot, a land for each group. `kit/viz.py:3601`, `:3530` | hills with their lines on the rule of a chronicle |
| rstr | a printed ball: a dot screen that stands, with the tones going round under it. `src/engine/graphics/dots.ts:19-37`, `overprint.ts:35` | discs of the dot screen on a bar |
| rlx | the striped ball of the pool table, in dots of 3 px. Its own parts, "Pager", "Choice" | a ball for each year; open, the pocket |
| grv | a trackball in its well, with lamps; the ticks say how near it is. `src/ui/components.tsx:216`, `:259-311` | caps on a slot; open, a dark window |
| portfolio | the land of the home, all the way round. `tools/topo.py:110`, `:280`, `:640` | hills on the scale of a map; open, the orange plate |
| rcl | flat points, one hairline, one tilted ring: the source. Its own parts, "The sphere", "Card" | full discs on a hairline: the source |
| minimal | a black ball with holes in it | black discs on a bar; open, a ring |
| fantasy | a ball cut from the block with three ropes that go over and under | bosses of brass on a rope; open, the flame |
| scifi | a shell of triangles over its lamp | rings of light on a beam; open, the lock |
| eightbit | a round house with windows; one chosen, it is night | a lamp post with round windows |

A look has groups in colours, or, when it has few colours, in signs: `--sign` of the library, six of them. The commit of each model is in the first comment of the CSS. To play: `docs/plans/i7/world.html`.

**Speed.** Small points are written into one picture (`write()`, `dust()` in `sphere.js`), and a ball with a skin is worked out dot by dot (`skin()`). When frames come late, less is drawn in this order: small points at the back, fewer dots for a point of the screen, fewer links, half of the small points in front. At rest all is drawn again.

**The guide** of each: `sphere.guide.json`, `thread.guide.json` (the form: `ui/guide.md`). An example holds its data in the markup, so it shows something when it is copied. How much data a part bears is in `limits`: the form has no key for it. The app is not public, so the cases are in `docs/plans/i7/cases.md`.

## 11. The radar, the bloom and the strip in the 14 looks (step LIB-R)

**Three parts, as rdr wrote them.** `ui/lib/instruments/radar.js`, `bloom.js` and `strip.js` have the bytes of rdr at `e4bb2af`. They draw only when they are told to, for an app with a clock has a frame already; the switchboard and the page take `loop()` of `frames.js`.

What is decided, and is the same in each look:
- The square of the radar, its rings and its marks; six stages across the bloom with now in the middle; low left and high right on the strip.
- A hit is at its dot, gone with its note. Five at once change less than 6 % of the picture.
- On and off, what was and what comes, the stage and the line that are picked, and the bass differ with no colour. rdr alone has the 4 % tint of its app for a stage.
- Nothing goes by itself: the music goes for 16 s after a hand.
- One hero for each look: its own idea stands at full strength on one part, the radar in most (the bloom in eightbit and minimal), and by small means on the two others. Marks have 44 px for the finger, and 14 to 21 px of ink. scifi and fantasy may be drawn again; they are simple.

The file and the line of the app, at the commit in the first comment of each CSS. rdr was opened at its commit; the lines of the other apps are those that steps I2 to I6 found and wrote down.

| Look | Radar | Its model | Bloom and strip | Their model |
|---|---|---|---|---|
| esc | the pan of glass, a groove for each ring, pearls with their light behind them | `style.css:43-53`, `front/parts.css:14-28`, `engine/main.js:151` | troughs full of light up to the pearl; slim lights in a trough, the bass is the pearl | `front/parts.css:14-28`, `engine/scenes/tide.js:38` |
| ram | five hues held by round rules, black boxes that open when they sound | `www/css/app.css:452`, `:525` | bands with a hue, then thin rules; boxes under a rule | `www/css/app.css:88`, `:525` |
| wado | the floor of a kata; a belt behind each place, the red sun on a mark, a red ring on a hit | `index.html:2094`, `:4196`, `:2700` | ways in the colours of the grades; places on a way, the knot is the bass | `index.html:1584`, `:300` |
| rdr | as it is in the app | `screen.js:100-135` | as they are in the app | `screen.js:45-70`, `:137-144` |
| academy | an object as contour lines, bold behind a diamond; a small relief is a hit | `kit/viz.py:3601`, `:2930` | a chart, dashed where it is planned, with points; small diamonds on an axis | `kit/viz.py:2632`, `:1353`, `:2930` |
| rstr | a poster of rings, a seed deals each its pattern; red discs with a wedge | `src/engine/graphics/rings.ts`, `disc.ts:13`, `rulings.ts`, `crosshairs.ts:33` | bands, and a pattern from the seed for what comes; slips with a pattern of the seed | `graphics/bars.ts:7`, `rulings.ts`, `dots.ts:19` |
| rlx | balls on the pool table, a button of the arcade for each mark | `ui/fronts/rlx/components.css`, "Choice" | lines over the shore, dots where they will go; pegs on a shelf | the same, "Choice", "A body" |
| grv | a round window with the caps of the faders, the pads round it | `src/style.css:906`, `src/ui/tabs/DeskPads.tsx:66` | the window of the arranger; caps on a scale | `src/ui/lanes.tsx:50`, `src/style.css:4056` |
| portfolio | one peak of the map; points go round on its contours, orange plates are the marks | `tools/topo.py:642`, `:600` | a section through the land at an orange rule; slips on the edge of the map | `tools/topo.py:642`, `design/theme.css:200` |
| rcl | points of the sphere that get near and large; red sounds | `ui/fronts/rcl/components.css`, "The sphere" | threads, with points on the one that is picked; the moon is the bass | the same, "Slider", "Switch" |
| minimal | thin circles, black discs, a bar cut off square; a hit is large and red | `ui/concepts/minimal/components.css:66` | bars of one unit to four, a line for what comes; discs on a scale | the same, "Slider", "Tabs" |
| fantasy | a wheel of stone, brass in its grooves, the flame behind it | `ui/concepts/fantasy/components.css`, "Button", "The flame" | grooves with a flame up to the rail; brass in a slot | the same, "Slider" |
| scifi | rings of light, diamonds, the brackets lock on a hit | `ui/concepts/scifi/components.css`, "Slider", "Three panes" | beams through a scale; diamonds on a scale | the same, "A pane" |
| eightbit | the big wheel of the fair, its cabins are lamps, a window for each mark | `ui/concepts/eightbit/components.css`, "The slot" | gulls on wires over the street; chimneys on the roof | the same, "Slider" |

To play: `docs/plans/lib-r/parts.html`, one music in 14 looks. `rdr-beside-app.jpg` has the app at the left and the look at the right; `equal.mjs` counts the difference.

## 12. The task cards, the role rows, the full filter and the ladder in the 14 looks (step I9)

All four come from the handbook of karate (`wado-ryu`, public), and are for anybody: a recipe, a machine, a garden, a lesson, a course. **`task-cards`**: closed, a card says what it is, how long, how hard; open, it says how. **`role-rows`**: who does what, on one scale with marks and words. **`facets`**: several groups at once, with how many things are left at each choice before the tap. **`ladder`**: stages in their order, where one stands, what the next one asks. How to use them: `ui/lib/README.md`. When, and when not: `ui/lib/instruments/<part>.guide.json`. What the handbook does today and where it hurts: `docs/plans/i9/cases.md`.

- **They are made of the standard parts:** a card, a stage and a group are a `disclosure`, the choices are `choice`, the narrow filter is a `sheet`. `disclosure` alone lacked four things: the place under the finger, an address, the print, and what is in it as data.
- **The place under a finger** is one file for all, `place.js`: `hold()`. When the page gets shorter, the part gets empty room at its end, and it goes as the person scrolls away.
- **One drawing for the four**, `<look>/instruments/tasks.css`: they stand together in an app, and share their type, their marks and their buttons. The contract says so with `drawn_in`.
- `filter-rail` (step I8) and `facets` are two parts: the rail is one row of kinds beside a picture; `facets` is several groups over a list, with counts.

| Look | A card is | A step of the scale | The ladder | Drawn from |
|---|---|---|---|---|
| esc | glass on the water | a small glass, full of light | a groove with pearls, and the tube of water at its head | `front/parts.css:14-15`, `:29-40`, `:97-112`, `style.css:43-69` |
| ram | a row whose head is full of its hue | a box full of ink | a rule with boxes, one ticked | `www/css/app.css:317-328`, `:284-303`, `:525-535` |
| wado | a tile with the belt of its kind over it | a stripe on a belt | the way of the belts, and the red sun | `index.html:3271`, `:3251`, `:3154`, `:272`, `:4196` |
| rdr | a plate of one hairline | a line of the level | the ruler, with notes: held, sounding, waiting | `index.html:33-41`, `screen.js:131-139`, `:155-168` |
| academy | a course with its rule; open, its contour lines | a cell of the heat matrix | units: written is solid, planned is dashed | `design/theme.css:506-509`, `:331-333`, `:310-317` |
| rstr | a ticket; at its stub a small poster in three strips, one of eight by the id of the card: only its lines while the card is closed, printed when it is open | a bar with ink, or only its line | a pole on its side, a strip for each stage: printed up to where one stands, then only the lines | `src/app/App.tsx:1135`; in the look "Row", "Disclosure", "Choice", the wrong field, and `front.js` (`cards`, `way`) |
| rlx | a brick | a brick of the wall | the balls of the table, under a band of the sunset | its own parts, "Button", "Pager", "Choice" |
| grv | a key; open, a dark window | a lamp of the meter | lamps; now is a full key, the next one has its outline | `src/style.css:633`, `:91-103`, `:1102-1138`, `:134-164` |
| portfolio | a row of the index | the bar of a map | the scale of a map, and the orange plate of a peak | `design/theme.css:900-908`, `:397-459`, `tools/topo.py:600-625` |
| rcl | a row between hairlines | a disc on the thread | bodies on a thread, the red one is now | its own parts, "Choice", "Row", "Disclosure", "Tabs" |
| minimal | a rule and a name | a square | a bar and squares | its parts "Disclosure", "Choice", "Slider" |
| fantasy | a lid with its cut; open, the text lies deep under it | a small arch, full of ink or one line | one long cut down the margin, open as far as one has come, with stamps on it; now is the round cut with the lamp | its parts "The cut", "Disclosure", "Choice", "Toast" |
| scifi | a pane, and the lock on the open one | a beam, each one higher | a beam with rings | its parts "Disclosure", "Three panes", "Slider", "Pager" |
| eightbit | a sign on the wall | a window with its light | the storeys of a house; the door is where one stands | its parts "Disclosure", "The slot", "Choice", "Row" |
| tube | a plate; open, it stands near, with a thick line and a thick head | a post, each one longer | the beam with a gate at each stage: full, half, shut, broken | its parts "a plate", "Slider", "Switch" |

The signature of a look is at full strength on one part only, and small on the other three, so that four parts beside each other do not say the same thing four times. The commit of each app is in the first comment of `tasks.css`. To play: `docs/plans/i9/handbook.html`.

## 13. Arcs, the swap, the picked card and the filter rail in the 14 looks (step I8)

They come from an app that is not public. **Arcs** are an addition to `sphere` (`data-arcs`): a link with a word is an arc over the ball. **`sphere-swap`** holds two spheres in one place. **`picked-card`** says what is chosen. **`filter-rail`** says which groups are seen. How to use them: `ui/lib/README.md`. When, and when not: `ui/lib/instruments/<part>.guide.json`; the cases: `docs/plans/i8/cases.md`.

What is decided, and is the same in each look:
- A part needs no other part. The swap tells its two spheres their place with an event (`sphereplace`), and the sphere works out its own way. The card and the ball are tied by the app, which hears one and calls the other: 30 lines in `docs/plans/i8/page.js`.
- A state is a form: whole, a ring, a dashed ring, whole with a hole. The colour or the sign stays the one of the group.
- A quiet arc is a hair. It is strong when its point is chosen or pointed at, and then it has its word.
- The two balls stand beside each other in the middle of their way. So the one that is in front changes where nobody can see it, also when it is turned back.
- One voice: the card says the thing, and the words over the ball are silent (`aria-live="off"`, written by the app).
- A mark and a row that are on and off differ in grey too.
- A small thing is small: a tag of the card has a target of 44 px and ink of 34. Portfolio and minimal have none, for there a tag is a cell of a table or a word.
- The look is at full strength on the ball. The card and the rail show it at an edge, in a corner or in the type.
- rstr: a ball in three strips of three papers. A ball with arcs has no lines of its own; its arcs have the ink of the strip that they are over. A group has a sign and no colour, on the ball, the card and the rail. The seed deals the papers.

| Look | The small ball, the card, the rail | Where it is from |
|---|---|---|
| esc | a pearl of the same glass; a raised pane with chips that sink; pearls in a sunk groove | `style.css:43-69`, `front/parts.css:7`, `:14-15`, `:30`, `engine/main.js:334` |
| ram | a small sewn ball with a black label; a tile of the day in the hue of its group; patches in a rule, rows with a box | `www/css/app.css:452`, `:525-535`, `www/js/app.js:200`, `:209`, `:215` |
| wado | a ball of the same cloth; a tile with the belt of its group; knots that are tied or not | `index.html:4196`, `:3239`, `:2860`, `:3259` |
| rdr | a scope that is far off; a held voice with a frame of one pixel; square lamps on a rail | `index.html:78`, `:250`, `:51-55`, `screen.js:131-139` |
| academy | a second globe on its foot; an entry with a typed plate; diamonds, and cells of the heat matrix | `kit/viz.py:3601`, `:3039`, `kit/build.py:661`, `:680` |
| rstr | the same print, small, with its name on the plate of a name; a ticket cut from the ball, its stub in the three papers with the sign of the group through them; a key with the signs, with ink or only their line, and a drawer | `src/app/App.tsx:1123`, `:1135`; in the look "Card", "Row", "Switch", "Sheet", and `front.js` (`picked`) |
| rlx | another ball of the table; a card of the hub; a wall of small bricks | its own parts: "Pager", "Button", "Sheet", "Choice" |
| grv | a second trackball in its well; a dark window with keys; a row of lamps in a key | `src/ui/components.tsx:216`, `:482`, `src/style.css:842`, `:906-962`, `src/ui/tabs/DeskPads.tsx:66`, `src/ui/sheets.tsx:113` |
| portfolio | the key map in the corner; a band between two rules with the orange block; the legend of the map | `tools/topo.py:640`, `:600-625`, `design/theme.css:200-219`, `:359-373`, `tools/build.py:566` |
| rcl | the same ball far off, with its ring; a plate with one hairline; a square for each group | its own parts: "The sphere", "Card", "Button", "Choice", "Row" |
| minimal | small beside large; one word in the large size over a black block; a full or an empty sign | its own parts: "What one presses", "Card", "Choice" |
| fantasy | the same globe, far off, with fewer lines; a card of heavier paper with the line of the press, its first action in ink; the signs of the groups on a plate, a line for one that is away | its own parts: "The cut", "A plate", "Card", "Row", "Sheet" |
| scifi | a second shell over its lamp; a panel with the corners of the lock; signs of light in a pane | its own parts: "Three panes", "Sheet", "Choice" |
| eightbit | a house at the end of the street; a window with a stepped top; lamps, and windows with the light on | its own parts: "The slot", "Button", "Sheet" |
| tube | a globe far away; a plate that came near, with a thick head; a sign that is large when it is on, small when it is off | its own parts: "a plate", "Sheet", the globe of the sphere |

The commit of each line is in the first comment of the CSS. No app was opened in this step: the lines are those that the plan and the drawings before have, and the forms are those of the parts of the look (`components.css`), which were drawn from the app. To play: `docs/plans/i8/world2.html`.

**What it costs.** `node docs/plans/i8/speed.mjs`, and the result in `docs/plans/i8/speed.txt`. `node docs/plans/i8/faults.mjs`: the planted faults, `faults.txt`.

## 14. The book parts in the 14 looks (step I10)

**Four parts from the handbook of karate**: `glossary`, `picture-dictionary`, `film`, `language`, in `ui/lib/instruments/`. What a person meets in the handbook today, measured: `docs/plans/i10/cases.md`.

What is decided, and is the same in each look:
- The strip goes to a group and hides nothing; only the search hides. A group with nothing in it stays in its place and is off, so no target moves while one types.
- The glossary and the picture dictionary have one head: the search, how many there are, the strip. The search is in view at the start.
- A sign with two or three pictures is one sign. Its pictures stand in their order, the first one left or on top.
- A film is asked for by a tap and by nothing else, and the words under it say so before the tap. With no network the place stays and the words say that.
- A language is written in itself, never as a flag. The line that begins highest in the view is what stays.

One CSS file for each look, `<look>/instruments/book.css`, no script. The rule of the review: a picture says a value or a state, or it goes. So no look has a motif here; the pictures are the signs and the film.

| Look | What is its own | Where one reads (with no colour) |
|---|---|---|
| esc | a groove for the search, raised chips, italic names | the chip is full of light |
| ram | a slot with a band in its hue for each group | a black block |
| wado | the term large, in its own writing | a red pill, bold |
| rdr | hairlines on the lattice, a plate of the plotter | a full square and a thick edge |
| academy | the index of an atlas, a coloured pencil on what is found | the diamond |
| rstr | keys and plates of the round machine; a picture is a sheet of paper in its window, in the large view between the marks of the printer. From "Choice", "Field", "Card" | the key has ink |
| rlx | pixel keys on the sand | a dark key with a white edge |
| grv | the search is the dark window, the list a plate | a key in teal with an edge |
| portfolio | heavy capitals over black rules | orange with a thick foot |
| rcl | thin letters on hairlines | the red point |
| minimal | one face in two sizes | a black block |
| fantasy | prints: the edge of a plate pressed in bone paper; light under a word that was found | the cut of its plate is open |
| scifi | panes of glass; no ring, no bracket | a brighter pane with a beam at its foot |
| eightbit | signs on the wall; nobody looks out of a window | the lamp and a square |
| tube | the search stands on a plate that is near, the list goes away under it; a picture lies on a lamp plate | a lit plate with a thick line and a thick foot |

To use all of them: `docs/plans/i10/book.html`. `day.jpg`, `night.jpg` and `large.jpg` beside it show them; `faults.txt` has the planted faults.

## 15. The trail reader, find-all, the cited answer, the line in place and the work steps in the 14 looks (step I11)

All five come from an app that is not public; the descriptions that they were built from are in `docs/plans/i11/give/`, and what a person feels there in `docs/plans/i11/cases.md`. **`trail-reader`**: a page beside a list, on by its links and back to the place where it was left. **`find-all`**: one field over different kinds of things. **`cited-answer`**: a text with small numbers that open their source. **`line-in-place`**: a found line that stays while more comes round it. **`work-steps`**: what a machine does now, and after it the steps in a fold. How to use them: `ui/lib/README.md`. When, and when not: `ui/lib/instruments/<part>.guide.json`.

- **They are made of the standard parts:** a group, the filters and the steps are a `disclosure`, a choice of a filter is `choice`, a source is a `sheet`. The place under the eye is `place.js`.
- **Three things are not as in the descriptions.** `aria-busy` stands on the answer and not on the whole part: in something that is busy a screen reader can keep back what a live region says, and the steps would not be heard. What is said of the steps has a region of its own, for the line that one sees changes with each step. The reader stands in a `stage` with the list, so that the list can be scrolled free of it.
- **One drawing for the five**, `<look>/instruments/reading.css`, as with the handbook.

| Look | A number in a text is | The found line has | At work | Drawn from |
|---|---|---|---|---|
| esc | a pearl | a tube of light | a pearl breathes | `front/parts.css:14-15`, `:97-112`, `style.css:43-69` |
| ram | a black box | a bar of its hue in a black frame | a box fills with ink | `www/css/app.css:525-535`, `:452` |
| wado | the end of a belt | a belt with its stripes | the red sun rises | `index.html:272`, `:4196`, `:2094` |
| rdr | a square of one line | the ruler where it was triggered | a square sounds | `screen.js:131-139`, `:155-168` |
| academy | the number of a figure | the lines of a height | a lozenge turns | `design/theme.css:331-333`, `kit/viz.py:3601` |
| rstr | a small key with ink | the clamp that holds a locked strip | the three strips of a small sheet run, each its own way | `src/app/App.tsx:1135`, `src/engine/graphics/disc.ts:13`; in the look "Choice", "Sheet", "Field", and `front.js` (`work`) |
| rlx | a small brick | a wall of bricks | a ball jumps | its own parts, "Button", "Pager" |
| grv | the cap of a key | a row of lamps | three lamps run | `src/style.css:1102-1138`, `src/ui/tabs/DeskPads.tsx:66` |
| portfolio | a black plate | the bar of a map | the cross of a peak | `tools/topo.py:600-625`, `design/theme.css:359-373` |
| rcl | a circle of one line | the thread with the red body | a disc goes along its line | its own parts, "Choice", "Tabs" |
| minimal | a black square | the bar, and larger letters | a bar grows, in the colour of the hand | its parts "Slider", "What one presses" |
| fantasy | a small seal of paper | an open cut at its side, on a plate | a piece of the light goes along its cut | its parts "The cut", "A plate", "Row", "Sheet", "Toast" |
| scifi | a ring | a beam, in the brackets of the lock | a ring turns | its parts "Slider", "Three panes", "Pager" |
| eightbit | a window with its light | the storeys of a house, with light behind it | the light in a window goes on and off | its parts "The slot", "Disclosure" |
| tube | a small full plate | a lit plate that stands near, a bar at its side, and larger letters | a square comes out of the depth again and again | its parts "a plate", "Sheet", "Pager" |

The commit of each app is in the first comment of `reading.css`. To play: `docs/plans/i11/library.html`.
