# AR-25: a theme builder that gives the whole code

**The aim.** A person who has never seen armory sets some values on a page, sees every component in them, and has them in a project with one command. Later the theme goes out and another one goes in, and no line of the app changes.

## What exists

| | Today, main 99608655 | What it lacks |
|---|---|---|
| "Make your kit" (`ui/make/`) | starts from a finished theme; colours, corners, lines, spaces, typeface, effects; an address and a seed; a zip that opens | the parts that a finished theme drew by hand: the ones of the base alone are not in it |
| The base (`ui/lib/draw/`) | draws each component from names, `--a-...`; ten looks use it with a `values.css` | the page does not know it for a theme that a person makes |
| `take.py` | puts components, a look, React and types into a folder, with a lock; takes a look from a folder too | no code of a theme; it does not look at the project round the folder |

## The rival: shadcn

**How it was tried.** `ui.shadcn.com` is closed for the session that wrote this (HTTP 403 of its network), so nobody clicked the page and no project was made with it. What ran: the program from npm, `shadcn@4.24.1`, `preset decode a0` and the help of its commands. What was read: its options, and a summary by a web search of its [notes on `apply`](https://ui.shadcn.com/docs/changelog/2026-04-shadcn-apply) and on [a part of a preset](https://ui.shadcn.com/docs/changelog/2026-04-partial-preset-apply). The steps below are counted from that, and AR-25.4 tries them by hand.

| What a person does | shadcn | armory on main | with AR-25.1 | the aim (.2 and .3) |
|---|---|---|---|---|
| A theme into an empty app | choose, copy the command, run it: 3, then `add` for the components | choose, download, unpack, link the CSS, copy the markup: 5, and not each component | the same 5, with each component | choose, copy the command, run it: 3 |
| Into an app that exists | choose, copy the code, `apply <code>`: 3, in a project with its `components.json` | the same 5 | the same 5 | 3 |
| Change the theme alone | choose, copy, `apply <code> --only theme`: 3 | a new zip over the old one, and a new look at the markup | choose, download, put `look/theme.css` in the place of the old one: 3 | 3 |

**What it does well, and we take:** a short code that is also an address; a command that can put in the theme alone.

**What is open there:** `preset decode` shows that a code is a choice from lists: a style, a base colour, a theme, a chart colour, icons, two typefaces, a radius, two of the menu. A colour of one's own is not in it. The full `apply` installs the components of the project again, so what a person changed in them is in danger; that is said by the notes, and was not tried.

## The parts

Each goes in alone, in this order.

| Part | What | Done means |
|---|---|---|
| **AR-25.1**, in this pull request | "Your own" in the page: a theme from values alone, and all components in it | the page shows each component by its group, by day and by night; the kit has each component that has a drawing; the words of all of them have their contrast, measured in pixels with hard colours; the same address gives the same bytes; the theme is one file, `look/theme.css`, with its `look/fonts/`, and the rest of the kit is the same with each theme |
| **AR-25.2** | the short code, and `take.py --theme <code>` | the page shows a code that a person can say and copy; `take.py` reads it with Python alone and writes the same `look/theme.css`, byte for byte; an unknown or old code says what is wrong and writes nothing |
| **AR-25.3** | one command for a project | an empty folder and one with an app (plain HTML, Vite with React) both run after it with no line copied by hand; it says what it will write before it does; run again with another code it changes `look/theme.css` alone; `--react` as in AR-24.3 |
| **AR-25.4** | the way of a person, and the comparison | somebody who has not seen armory does both ways with a clock, and the same with shadcn; the table above gets counted numbers; the page of the documentation tells the three steps |
| **AR-25.5**, after AR-24.4 | the same by npm: `npx ... add <code>` | the command of the page needs no clone |

**Left out on purpose:** the effects (gloss, glass, depth) on "Your own". They are drawn on the classes of the themes by hand, and his taste for this page is flat. The themes keep them.
