# Shot list: one 10-second reel for esc

Vertical 1080 x 1920, 30 frames per second (300 frames), no sound. The same list for both engines.
`timeline.json` is this list in the form the two engines read.

## Rules of the reel

- Words come from esc's own `portfolio/` and `store/` texts. No claim about health, anxiety or relief. No user numbers. No "best".
- Colours: the Lagoon gradient of esc's `style.css`. Fonts: Instrument Serif and Inter, from esc's `fonts/`.
- Each text is fully visible for 1.5 seconds or more. Text stays inside x 90–990, y 220–1560.
- Calm motion: cross-fades of 0.4 s and a slow 2.5 % drift of the screen. No slides, no bounce, no flashes.

## Shots

| # | Frames | Seconds | Picture | Words | Source of the words |
|---|---|---|---|---|---|
| 1 | 0–57 | 0.0–1.9 | captured clip (Rings), from 0.0 s | esc / A handpan that plays itself / A free phone app | `portfolio/case.toml` `line`, `summary` |
| 2 | 57–120 | 1.9–4.0 | real shot `portfolio/shots/listen.jpg` | Six moods | `portfolio/case.md` |
| 3 | 120–183 | 4.0–6.1 | real shot `portfolio/shots/unwind.jpg` | Guided breathing | `portfolio/case.toml` `line` |
| 4 | 183–246 | 6.1–8.2 | real shot `portfolio/shots/settings.jpg` | Rain, birds and waves | `portfolio/case.toml` `line` |
| 5 | 246–300 | 8.2–10.0 | captured clip (Rings), from 3.5 s | esc / Scenes to watch / Free, no ads. | `portfolio/case.toml` `line`, `store/README.md` |

Words are on screen from frame 0: the first frame is a finished poster.

## Material

`prepare.sh <esc checkout>` copies it into `material/` (not committed):

- shots and fonts (SIL Open Font License) from `apcanario/esc` at `92eda08`;
- the clip `media/clips/esc-rings.mp4` from branch `restructure/F3-clip` of this repo (step F3: Relax, Rings, 6 s, 780 x 1688).
