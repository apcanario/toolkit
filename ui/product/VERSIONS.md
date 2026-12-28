# Versions

There is one number for the whole library: components, themes, engines and `take.py`. This is version {{version}}. Its tag is `{{tag}}`. A tag never moves. The library is built from the folder `ui/` of [apcanario/toolkit](https://github.com/apcanario/toolkit): the commit in `ui/files.json`, and in your `lock.json` when you took a download or a tag, is a commit there.

The form is [Semantic Versioning](https://semver.org/). While the first number is 0:

| The number goes | When |
|---|---|
| from 0.1.0 to 0.1.1 | something is repaired, and you have nothing to do |
| from 0.1.1 to 0.2.0 | something is new, or something breaks |

## What a break is

A change is a break when a page that worked must be changed after an update:

- an element (`data-el`), a state, an event or a key of a component goes away or gets another name or meaning. The contract of the component, `<part>.json`, has them all;
- a function or a file that your page imports goes away or has another name;
- an option of `take.py` goes away or does another thing;
- a colour name at the top of a `look.css` goes away or has another name;
- a theme or a component goes away;
- a browser that worked does not work any more;
- the markup of a theme is another one, so that you must copy it into your page again. `take.py` names the files.

Not a break, but the changelog says it: a theme is drawn in another way and your markup stays.

Not promised at all: how a component works inside, a class name in the markup of a theme when you write CSS for it, a pixel, and all that is under `ui/gallery/` and `tokens/`.

## What you can rely on in version 0

- **Your copy does not change by itself.** You have the files. Nothing is loaded from here when your page runs.
- **`python3 take.py --check lib`** says if a file is not the one that you took.
- **Each break is in the [changelog](CHANGELOG.md)**, under "Breaks", with what you must do.
- **An update writes all files or none**, and it does not write over a file that you edited.
- **The licence of a version stays.** What you took under MIT is yours under MIT.

You can not rely on a date for the next version, on a repair of an old version, or on names that stay until version 1.

## When version 1 comes

When these three are true: a person outside has used a component and it worked; the access table has no empty column for the instruments; and no contract broke for two months.
