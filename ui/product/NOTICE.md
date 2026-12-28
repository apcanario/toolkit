# Notice

The library is under the [MIT licence](LICENSE), Copyright (c) 2026 Pedro Canário. These things in it are by others, or have a licence of their own.

## Typefaces

Each file is in the folder `fonts/` of its theme, with its licence beside it. When you take a theme, `take.py` brings both. Keep the licence with the file. The same files are in `docs/looks/`, for the documentation.

| Theme | Typeface | By | Licence |
|---|---|---|---|
| fantasy | EB Garamond | The EB Garamond Project Authors | SIL Open Font License 1.1, `OFL-EBGaramond.txt` |
| minimal | Inter Tight | The Inter Project Authors | SIL Open Font License 1.1, `OFL-InterTight.txt` |
| scifi | Saira | The Saira Project Authors | SIL Open Font License 1.1, `OFL-Saira.txt` |
| starter | Inter | The Inter Project Authors | SIL Open Font License 1.1, `OFL-Inter.txt` |
| eightbit | Eightbit Slim, Block, Tall and Great | drawn for this library | MIT, `LICENSE-eightbit.txt` |
| tube | Beam | drawn for this library | MIT, `LICENSE-Beam.txt` |

| academy | DM Sans, Space Mono | The DM Sans, The Space Mono Project Authors | SIL Open Font License 1.1, `OFL-DMSans.txt`, `OFL-SpaceMono.txt` |
| esc | Instrument Serif, Inter | The Instrument Serif, The Inter Project Authors | the same, `OFL-InstrumentSerif.txt`, `OFL-Inter.txt` |
| grv | DM Sans | The DM Sans Project Authors | the same, `OFL-DMSans.txt` |
| portfolio, rcl | Archivo, Space Mono | The Archivo, The Space Mono Project Authors | the same, `OFL-Archivo.txt`, `OFL-SpaceMono.txt` |
| ram | Anton, Newsreader | The Anton, The Newsreader Project Authors | the same, `OFL-Anton.txt`, `OFL-Newsreader.txt` |
| rdr | Space Mono | The Space Mono Project Authors | the same, `OFL-SpaceMono.txt` |
| rlx | Jersey 10 | The Soft Type Project Authors | the same, `OFL-Jersey10.txt` |
| rstr | DM Sans, DM Mono; and as outlines in `letters.js`: Archivo Black, Anton, Unbounded, Inter Tight, Instrument Serif, DM Mono | the Project Authors of each | the same, `OFL-DMSans.txt`, `OFL-DMMono.txt`, `OFL-ArchivoBlack.txt`, `OFL-Anton.txt`, `OFL-Unbounded.txt`, `OFL-InterTight.txt`, `OFL-InstrumentSerif.txt` |
| wado | DM Sans, Space Mono, Noto Serif JP (24 signs) | The DM Sans, The Space Mono Project Authors; Adobe | the same, `OFL-DMSans.txt`, `OFL-SpaceMono.txt`, `OFL-NotoSerifJP.txt` |

The files of the open typefaces hold the letters that a theme needs, mostly the Latin ones.

## Code and data

- `engines/random/random.js` uses the known method mulberry32, which its author gave to the public domain.
- `ui/docs/data/browsers.json` is made from [browser-compat-data](https://github.com/mdn/browser-compat-data) of MDN, CC0 1.0.

## Pictures

There are no photos. The pictures in the themes are drawn for the library or for the apps, with two exceptions:

| Theme | What | By | Licence |
|---|---|---|---|
| academy | twelve objects in contour lines | Lorc and Delapouite, [game-icons.net](https://game-icons.net); changed: each icon is drawn as contour lines | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), `LICENSE-outlines.txt` |
| grv | the icons on keys and tabs | Material Symbols, Google | Apache License 2.0, `LICENSE-icons.txt` |

**If you take `academy`, the credit must stay.** Each drawing carries it in the attribute `data-credit`. Keep that attribute, or write the credit in another place of your page.

The names of the themes are those of apps. `wado` is the theme of the handbook of one person. It does not speak for a style of karate or for a club.

## Not in here

The check of a theme uses [Playwright](https://github.com/microsoft/playwright) (Apache License 2.0). `npm ci` brings it. It is not a part of this folder, and your page does not need it.
