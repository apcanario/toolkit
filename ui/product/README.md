# {{name}}

Free components for your website or app.

armory has the usual ones, such as buttons, tabs and tables, and uncommon ones: a handpan, a step grid, a sphere of linked things. Many of them come in 15 themes, in light and dark, and you can make your own theme. It's free, and it will keep growing.

See them live, on a phone too: https://apcanario.github.io/portfolio/systems/library/

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use armory to build: [what you want]
```

## The themes

Five are drawn for armory: `minimal`, `eightbit`, `fantasy`, `scifi` and `tube`. Ten are the themes of real apps: `academy`, `esc`, `grv`, `portfolio`, `ram`, `rcl`, `rdr`, `rlx`, `rstr` and `wado`.

Plain JavaScript and CSS. No package, no build step, no account, no request to a server. MIT licence.

> **Version {{version}}, a version 0.** Names can change from one version to the next, and the [changelog](CHANGELOG.md) says each time what you must do. No person with a screen reader has tested a component yet, and Firefox and real phones are not tested. [What you can rely on](VERSIONS.md).

## Put three components in a page

You need Python 3.9 or newer, and a browser. You have this folder, from a download or from `git clone`. Here it is called `{{name}}` and stands beside the folder of your page:

```
{{name}}/        this folder
my-page/          yours, empty
```

**1. Take the components.** In `my-page`:

```sh
python3 ../{{name}}/ui/take.py tabs switch slider --look minimal --into lib
```

The components and the theme are now in `my-page/lib/`, with a file `lock.json` that knows the version (or the commit, when you cloned) and each file. No network is needed.

**2. Write `index.html`** in `my-page`:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>My page</title>
<style>
  body { max-width: 480px; margin: 0 auto; padding: 16px; background: #fff }
  [data-mode="dark"] body { background: #000 }
  [data-cell] { margin-bottom: 16px }
</style>
<link rel="stylesheet" href="lib/look/look.css">

<!-- the markup of the parts comes here -->

<script type="module">
import './lib/tabs.js';
import './lib/switch.js';
import './lib/slider.js';
import { mount } from './lib/core.js';

mount(document);

// tabs and switch say what a person did with "partchange"; a slider is a native range and says "input"
document.addEventListener('partchange', e => console.log(e.target.dataset.part, e.detail));
document.querySelector('[data-part="slider"] input').addEventListener('input', e => console.log('slider', e.target.value));

// light and dark, as the system says
const dark = matchMedia('(prefers-color-scheme: dark)');
const follow = () => { document.documentElement.dataset.mode = dark.matches ? 'dark' : 'light'; };
dark.addEventListener('change', follow);
follow();
</script>
</html>
```

**3. Copy the markup.** Put all that is in these three files in the place of the comment, one after the other:

- `lib/look/markup/tabs.html`
- `lib/look/markup/switch.html`
- `lib/look/markup/slider.html`

The words in them are a demo. Change them: they are yours now. The fourth file, `slider-ticks.html`, is another form of the slider, for a few fixed values. Leave it out here.

The components paint their own ground, and the page round them is yours: that is why the page above has two colours for `body`.

**4. Look at it.** A browser loads no module from a file that is opened by itself, so start a server in `my-page`:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Tap the components, or use Tab, the arrow keys and Space.

## Is the copy as it was?

```sh
python3 ../{{name}}/ui/take.py --check lib
```

It names each file in `lib/` that somebody edited. Do not edit files there: an update does not write over them, and stops.

## Change the theme

```sh
python3 ../{{name}}/ui/take.py --look tube --into lib
```

The script and the head of your page stay as they are. What about the markup?

- **Most components of an app stay as they are too:** `work-table`, `form` with the fields in it, `menu`, `dialog`, `top-bar`. They have one markup for all themes but `rstr`, and it does not begin with `<div data-cell`. A theme changes how they look, and nothing in your page. In `ui/example/` there is an app of 20 of them: one command, and it has another theme.
- **The others have a markup for each theme,** because each theme draws them in its own way: `tabs`, `switch` and `slider` too, and a `field` or a `search` that you take alone. Copy the three files from `lib/look/markup/` into the page again, in the place of the old markup. Until then the page looks broken.

`rstr` prints its posters by chance. The markup has one print of each. To print a new one when a value changes, add this to the script of your page:

```js
import { start } from './lib/look/front.js';
start(document);
```

To see it dark while your system is light, write `data-mode="dark"` on `<html>` and take out the lines under "light and dark".

<!-- the place for a look generator, when there is one -->

## The documentation

It is in `docs/`, and it needs a server too. In this folder:

```sh
python3 -m http.server 8001 -d docs
```

Open `http://localhost:8001`. Each component has a page: it is live in each theme, and it says when to take the component, when to take another one, its keys, its events and its limits. The same pages are beside it as Markdown.

| You want to | Read |
|---|---|
| find the right component for a need | [Choose a component](docs/which.md) |
| know more about how to install: Vite, TypeScript, React, Preact, an update, a check | [Install](docs/install.md) |
| change a theme and download it | `docs/make-your-kit.html`: colours, corners, typeface, effects, and a zip that works |
| draw a theme of your own | [Make a theme](docs/make-a-look.md). It begins with `ui/concepts/starter/` |
| give the library to a coding agent | [SKILL.md](docs/SKILL.md), [llms.txt](docs/llms.txt) |
| give an agent the colours, sizes and rules of one theme | `design/md/`, one `DESIGN.md` for each theme: copy it to the first folder of your project |

## What is in this folder

| Place | What it is |
|---|---|
| `ui/take.py` | copies components and a theme into your project, and checks the copy |
| `ui/lib/` | the components: what they do, their contract and their guide |
| `ui/concepts/` | the themes that are drawn for the library, and `starter`, the plain one from which you begin your own |
| `ui/fronts/` | the themes of real apps |
| `ui/example/` | an app of 20 components that changes its theme with one command |
| `engines/` | small modules with no drawing, such as a clock for music and random numbers from a seed. `take.py --engines` copies them |
| `docs/` | the documentation |
| `ui/front-check.mjs`, `ui/front-check-live.py`, `ui/gallery/`, `tokens/` | the check of a theme, for a person who draws one |

## More

- [CHANGELOG.md](CHANGELOG.md): what is new, and what you must do
- [BACKLOG.md](BACKLOG.md): what is missing, and what may come
- [VERSIONS.md](VERSIONS.md): what a version number says
- [ACCESS.md](ACCESS.md): what was tested for each component, and what was not
- [CONTRIBUTING.md](CONTRIBUTING.md) and [SUPPORT.md](SUPPORT.md)
- [LICENSE](LICENSE) (MIT) and [NOTICE.md](NOTICE.md): the typefaces have a licence of their own
