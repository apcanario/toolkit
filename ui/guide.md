# How to write the guide of a part

The contract (`<part>.json`) says what a part does, and in `group` where it stands: one of the groups of `lib/groups.json`, by what a person does with it and not by the folder of its files (why these: `docs/plans/ds-groups/README.md`). The guide (`<part>.guide.json`, beside it) says when to take it, when not, and what the app must bring. A person reads it, and an agent that chooses a part. Models: `lib/parts/tabs.guide.json`, `lib/instruments/handpan.guide.json`.

```
node ui/guide-check.mjs                      # exit 0: no fault, 1: faults, 2: it could not run
cd ui && npx playwright test lib-guides      # each example mounts; the handpan sounds
```

**The words of a reader:** write "component" and "theme" in a guide, and not "part" and "look". The site says it so. The names in the code stay (`data-part`, `partchange`), and English keeps its own: "a part of the page", "a person looks for".

1. Open the apps that use the part, and write down the file and the commit. With no source there is no case.
2. Write the keys below. `guide.schema.json` is the form.
3. Name the part in the guide where a person looks first, in `instead` or `related` (rule 7), and put the pair into `docs/plans/ds-2/which.md` when the two look alike. The list of known gaps in `guide-known.json` is empty and stays empty.
4. Give the guide alone to a reader who does not know the part, with five cases. Repair each line that it did not understand.

## The keys

| Key | Good | Bad, and why |
|---|---|---|
| `is` | "Two or more views of the same thing, one at a time, in one place of the page." | "A flexible tabs component." It does not say what for. 140 letters at most |
| `forms` | `{ "name": "fader", "is": "One level that a finger drags up and down." }` | a form for each size: a form is a layout of the contract. Leave the key out when there is one layout |
| `use_when.say` | "one panel shows the settings of one voice at a time" | "you need tabs": true for each part |
| `use_when.seen` | "rdr index.html: #tabsL, five tabs with one #panel, at db0bd61" | "rdr has tabs": no file and no commit, so nobody can look |
| `not_when.say` | "the views are steps that come in an order" | "tabs are not right": no case |
| `not_when.instead` | `pager` | "a stepper": no part has this name |
| `not_when.why` | "tabs say that any order is right" | "pager is better": it gives no reason |
| `app_gives` | "a name for the group (aria-label)" | "the right markup": the contract has it |
| `words` | "one or two words for a tab, a noun and no verb" | "short, clear names": nobody can check it |
| `examples` | the first is good, and a person who copies it sees it work | markup with no script: it lies there and does nothing |
| `access` | "the panel has the name of its tab" | "fully accessible"; or the name of a key: the contract has the keys |
| `limits` | "before the script runs the tabs are buttons with no role" | an empty promise: "none". Each part has a limit |
| `related` | `["choice", "pager"]` | the part itself, or all parts |
| `status` | `{ "state": "progress", "since": "b9ce488", "reviewed": null }` | a date in `reviewed` for a test by a machine: it is for a person with a screen reader |

`state` says how far the part is. The site shows it in the menu, in the list and on the page, with the names and the lines of `lib/states.json`:

- `done`: each look draws it, and no change is planned. A part that `lib/undrawn.json` names is not `done` (`test_states.py`).
- `update`: it works, and it has a known fault or a planned change. The first line of `limits` says it, for the page sends a person there; `plan`, beside `state`, names the file that has it: `ui/product/BACKLOG.md` or one of `docs/plans/`.
- `progress`: it works, but not each look draws it yet. A new part begins here. When the last look draws it, the test asks for another state.

A part that is planned has no guide. It is a line under `coming` in `lib/states.json`, with the state `todo`, and it goes out of the list of the site when a contract with that name is there: then take the line out too. If no app runs on a part yet, a line in `limits` says that.

## What `seen` can be

- A file of a public app: `<repo> <file>: <what is there>, at <commit>`. The repos are in `guide-known.json`. Open the file at that commit before you write the line.
- A line of a plan here: `docs/plans/<file>.md, <where>: <what it says>`. For an app that is not public, write the case in a plan, with no name of the app, and name that line.
- A pattern of WAI-ARIA: `WAI-ARIA pattern tabs`.

The contract of the part is no source: it says what the part does, not that a person needed it.

## What `instead` can be

A part (`choice`), a form of a part that has its guide (`dial:fader`), a native element (`native:a`, `native:input[type=date]`), or `none`: the library has nothing for it, and `why` says what the person needs.

## An example

One file beside the guide, `<part>.<name>.html`: the styles that it needs, the markup, and one script that mounts it. It finds the library in `./lib/`, where `ui/take.py --into lib` puts it. It has each element that the contract does not call optional; a bad example too. An instrument needs a place with a height, and its first example makes a sound. It works on a page of its own. On a page with two parts one imports both and calls `mount(document)` one time: a second call throws. Say why a bad example is bad in `why`, and let it be a mistake that people make.

## The seven rules

1. Each contract has a guide. (The list of known gaps is empty; a part in it that has a guide is a fault.)
2. `instead` and `related` name something that is there.
3. Each case has a source of the right form. That it is true, only a reader can say.
4. No key of the contract, and no key of the keyboard in the text.
5. Each example mounts, with all its elements.
6. `is` is short, and the first example is a good one.
7. Another guide names the part, or nobody finds it. (With a name in the list of known gaps it is a note.)
