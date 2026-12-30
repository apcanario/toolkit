[Lists and data](../components.md#lists-and-data)

# Page strip

(In progress)

The pages of a document, small and beside each other, to put in order, to turn and to delete.

It works, but not each theme draws it yet.

## The component

### The pages of a scan

**Good.** Two pages lie on their side and one is empty. Each is told by its picture, and each step can be taken back.

page-strip.scan.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/page-strip.css">
<style>
/* a theme draws it. With no theme these lines do */
body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; color: #161616; background: #fff; }
[data-part="page-strip"] { gap: 12px; } [data-el="bar"] { gap: 8px; padding: 8px 0; border-bottom: 1px solid #161616; background: #fff; } [data-el="tools"], [data-el="to"] { gap: 6px; }
button, [data-el="place"] { box-sizing: border-box; min-width: 44px; min-height: 44px; padding: 0 10px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } [data-el="place"] { width: 64px; } button[data-sign]::before { content: attr(data-char); } button[aria-disabled="true"] { border-color: #bbb; color: #757575; } button[aria-pressed="true"] { background: #161616; color: #fff; }
[data-el="tile"] { border: 1px solid #bbb; } [data-el="view"] { padding: 8px; background: #eee; } [data-el="foot"] { min-height: 44px; padding-inline-start: 10px; } [data-el="grip"] { display: grid; place-items: center; width: 44px; height: 44px; } [data-el="grip"]::before { content: "\2807"; font-size: 20px; }
[data-el="tick"]::before { content: ""; position: absolute; top: 6px; inset-inline-start: 6px; box-sizing: border-box; width: 22px; height: 22px; border: 1px solid #161616; background: #fff; } [data-el="tick"]:checked { box-shadow: inset 0 0 0 3px #161616; } [data-el="tick"]:checked::before { border: 6px solid #161616; }
:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } [data-held] [data-el="tile"] { outline: 2px dashed #161616; } [data-held="lead"] [data-el="tile"] { background: #fff; } [data-drop]::before { background: #d9480f; }
</style>

<main>
<div data-part="page-strip" data-el="page-strip" data-name="Page {at}">
<div data-el="bar">
<p data-el="said" role="status" data-total="{count} pages" data-total-one="{count} page" data-ticked="{count} of {total} ticked" data-moved="{count} pages are at {at} to {end} now" data-moved-one="Page {from} is page {at} now" data-left="{count} pages are turned to the left" data-left-one="Page {at} is turned to the left" data-right="{count} pages are turned to the right" data-right-one="Page {at} is turned to the right" data-deleted="{count} pages are deleted, {total} are left" data-deleted-one="Page {from} is deleted, {total} are left" data-undone="The last step is taken back" data-back="Nothing has moved" data-failed="That did not work. All is as before">1 of 6 ticked</p>
<div data-el="tools" role="group" aria-label="For the ticked pages"><button type="button" data-part="button" data-el="every" aria-pressed="false">All</button><button type="button" data-part="button" data-el="earlier" data-sign="earlier" data-char="←" aria-label="Move earlier"></button><button type="button" data-part="button" data-el="later" data-sign="later" data-char="→" aria-label="Move later"></button><button type="button" data-part="button" data-el="left" data-sign="left" data-char="↺" aria-label="Turn to the left"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="↻" aria-label="Turn to the right"></button><button type="button" data-part="button" data-el="undo" data-kind="quiet" aria-disabled="true">Undo</button><button type="button" data-part="button" data-el="delete" data-kind="danger">Delete</button><div data-el="to"><label>To place <input type="number" data-el="place" form="" min="1" inputmode="numeric" autocomplete="off"></label><button type="button" data-part="button" data-el="go">Move</button></div></div>
</div>
<ol data-el="list" role="list" aria-label="Pages of the scan">
<li data-el="page" data-value="cover"><label data-el="tile"><input type="checkbox" data-el="tick" value="cover" aria-label="Page 1"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Cpath fill='%23d9480f' d='M0 0h210v190H0z'/%3E%3Cpath fill='%23fff' d='M55 170V90l50-40 50 40v80z'/%3E%3Cpath fill='%23161616' d='M92 170v-45h26v45z'/%3E%3Ctext x='24' y='232' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe roof%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 250h162v5h-162zM24 264h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">1</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="letter" data-turned="90"><label data-el="tile"><input type="checkbox" data-el="tick" value="letter" aria-label="Page 2"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">2</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="plan"><label data-el="tile"><input type="checkbox" data-el="tick" value="plan" aria-label="Page 3" checked><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe plan%3C/text%3E%3Cpath fill='none' stroke='%23161616' stroke-width='4' d='M26 70h158v120H26zM26 130h90M116 70v120M150 130h34'/%3E%3Cpath fill='%238a8a8a' d='M24 212h162v5h-162zM24 226h162v5h-162zM24 240h162v5h-162zM24 254h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">3</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="sums" data-turned="90"><label data-el="tile"><input type="checkbox" data-el="tick" value="sums" aria-label="Page 4"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe sums%3C/text%3E%3Cpath fill='%23161616' d='M30 200v-60h24v60zM68 200v-90h24v90zM106 200v-40h24v40zM144 200V80h24v120z'/%3E%3Cpath fill='%23161616' d='M24 200h162v3H24z'/%3E%3Cpath fill='%238a8a8a' d='M24 222h162v5h-162zM24 236h162v5h-162zM24 250h162v5h-162zM24 264h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">4</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="photo"><label data-el="tile"><input type="checkbox" data-el="tick" value="photo" aria-label="Page 5"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Cpath fill='%237fb3d5' d='M0 0h210v297H0z'/%3E%3Cpath fill='%234b3621' d='M0 190h210v107H0z'/%3E%3Cpath fill='%23b5442a' d='M30 150 105 80l75 70z'/%3E%3Cpath fill='%23f4e7d0' d='M45 150h120v75H45z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">5</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="end"><label data-el="tile"><input type="checkbox" data-el="tick" value="end" aria-label="Page 6"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThank you%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h108v5h-108z'/%3E%3Cpath fill='none' stroke='%23161616' stroke-width='3' d='M30 215c20-50 25 30 45-10s15 25 35 0 20 10 45-8'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">6</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
</ol>
<p data-el="none" tabindex="-1" hidden>No page is left</p>
</div>
</main>

<script type="module">
import './lib/page-strip.js';
import { mount } from './lib/core.js';

mount(document);
// the app writes the document again from this, and says no when it could not
document.addEventListener('partchange', ({ detail }) => { if (detail.what !== 'tick') console.log(detail.what, detail.order, detail.turned); });
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Page strip from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py page-strip --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`page-strip.js`](../try/lib/page-strip.js)
- [`plural.js`](../try/lib/plural.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`lib.css`](../try/lib/lib.css)
- [`page-strip.css`](../try/lib/page-strip.css)

Then put an example into an empty page beside `lib/`, and serve the folder: `python3 -m http.server`. A browser loads no module from a file that is opened by itself. “Copy a whole page”, over the live component, has this page round the example already.

index.html:

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A page</title>
</head>
<body>
<!-- the example -->
</body>
</html>
```

## Why use it

### Use it when

- A scan or a document has pages in the wrong order, upside down, or too many (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Page strip": small pages in a grid, to tick, move, turn, delete)
- A person knows a page by how it looks, and does one thing with some of them (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-23/README.md), the line "Page strip": what is ticked goes together)

### Not when

- The rows are words, and each goes up or down
  
  **Then: [Move by hand](../parts/move-by-hand.md)**. A list says more of each, and it needs no picture.
- Records are ticked, and compared by their values
  
  **Then: [Pick rows](../parts/pick-rows.md)**. A table has their columns, and it can sort.
- One page is to be read
  
  **Then: [Stage](../parts/stage.md)**. A small page says which one it is, and not what is in it.
- Pictures that one only looks at
  
  **Then: [Gallery](../parts/gallery.md)**. Nothing is moved or deleted there.
- The files are still to come
  
  **Then: [Upload](../parts/upload.md)**. The strip has pages that are there already.

**Other components send you here when**

- The rows are pages, and one knows them by how they look (Rather than [Move by hand](move-by-hand.md): small pages stand beside each other there, and are turned and deleted too)

## How to use it

### Your app gives

- A picture for each page, with its size; for a PDF the app draws it
- A value for each page that is its own, and stays the same when the page moves
- The words for each step, with a form for one page and for many
- The new document: it writes the pages in the order and with the turns that the event says
- A place for the strip where the window scrolls, or a box that does
- With many pages, pictures that come when they are near

**The markup alone, with no script**

page-strip.html:

```html
<div data-part="page-strip" data-el="page-strip" data-name="Page {at}">
<div data-el="bar">
<p data-el="said" role="status" data-total="{count} pages" data-total-one="{count} page" data-ticked="{count} of {total} ticked" data-moved="{count} pages are at {at} to {end} now" data-moved-one="Page {from} is page {at} now" data-left="{count} pages are turned to the left" data-left-one="Page {at} is turned to the left" data-right="{count} pages are turned to the right" data-right-one="Page {at} is turned to the right" data-deleted="{count} pages are deleted, {total} are left" data-deleted-one="Page {from} is deleted, {total} are left" data-undone="The last step is taken back" data-back="Nothing has moved" data-failed="That did not work. All is as before">1 of 6 ticked</p>
<div data-el="tools" role="group" aria-label="For the ticked pages"><button type="button" data-part="button" data-el="every" aria-pressed="false">All</button><button type="button" data-part="button" data-el="earlier" data-sign="earlier" aria-label="Move earlier"></button><button type="button" data-part="button" data-el="later" data-sign="later" aria-label="Move later"></button><button type="button" data-part="button" data-el="left" data-sign="left" aria-label="Turn to the left"></button><button type="button" data-part="button" data-el="right" data-sign="right" aria-label="Turn to the right"></button><button type="button" data-part="button" data-el="undo" data-kind="quiet" aria-disabled="true">Undo</button><button type="button" data-part="button" data-el="delete" data-kind="danger">Delete</button><div data-el="to"><label>To place <input type="number" data-el="place" form="" min="1" inputmode="numeric" autocomplete="off"></label><button type="button" data-part="button" data-el="go">Move</button></div></div>
</div>
<ol data-el="list" role="list" aria-label="Pages of the report on the roof">
<li data-el="page" data-value="cover"><label data-el="tile"><input type="checkbox" data-el="tick" value="cover" aria-label="Page 1"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Cpath fill='%23d9480f' d='M0 0h210v190H0z'/%3E%3Cpath fill='%23fff' d='M55 170V90l50-40 50 40v80z'/%3E%3Cpath fill='%23161616' d='M92 170v-45h26v45z'/%3E%3Ctext x='24' y='232' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe roof%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 250h162v5h-162zM24 264h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">1</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="letter"><label data-el="tile"><input type="checkbox" data-el="tick" value="letter" aria-label="Page 2"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">2</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="plan"><label data-el="tile"><input type="checkbox" data-el="tick" value="plan" aria-label="Page 3" checked><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe plan%3C/text%3E%3Cpath fill='none' stroke='%23161616' stroke-width='4' d='M26 70h158v120H26zM26 130h90M116 70v120M150 130h34'/%3E%3Cpath fill='%238a8a8a' d='M24 212h162v5h-162zM24 226h162v5h-162zM24 240h162v5h-162zM24 254h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">3</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="sums"><label data-el="tile"><input type="checkbox" data-el="tick" value="sums" aria-label="Page 4"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThe sums%3C/text%3E%3Cpath fill='%23161616' d='M30 200v-60h24v60zM68 200v-90h24v90zM106 200v-40h24v40zM144 200V80h24v120z'/%3E%3Cpath fill='%23161616' d='M24 200h162v3H24z'/%3E%3Cpath fill='%238a8a8a' d='M24 222h162v5h-162zM24 236h162v5h-162zM24 250h162v5h-162zM24 264h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">4</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="photo"><label data-el="tile"><input type="checkbox" data-el="tick" value="photo" aria-label="Page 5"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Cpath fill='%237fb3d5' d='M0 0h210v297H0z'/%3E%3Cpath fill='%234b3621' d='M0 190h210v107H0z'/%3E%3Cpath fill='%23b5442a' d='M30 150 105 80l75 70z'/%3E%3Cpath fill='%23f4e7d0' d='M45 150h120v75H45z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">5</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="end"><label data-el="tile"><input type="checkbox" data-el="tick" value="end" aria-label="Page 6"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EThank you%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h108v5h-108z'/%3E%3Cpath fill='none' stroke='%23161616' stroke-width='3' d='M30 215c20-50 25 30 45-10s15 25 35 0 20 10 45-8'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">6</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
</ol>
<p data-el="none" tabindex="-1" hidden>No page is left</p>
</div>
```

## Get the most out of it

### Words

- The word for taking pages out says that they go from the document
- The line names the page and its new place: "Page 5 is page 2 now"
- No sentence on how to drag: the buttons say what can be done

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- It is made for up to 200 pages
- It does not read or write a document: the app does
- It does not bring pages from another document, and does not cut one in two
- The pages that go together stand beside each other then, also when others stood between them
- No person has tested it with a screen reader, and no hand on a real phone

### A list of chapters

**Not so.** All the pages look the same: they are chapters with a name, and nobody sees which is which. move-by-hand shows the names.

page-strip.bad-words.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/page-strip.css">
<style>
/* a theme draws it. With no theme these lines do */
body { margin: 16px; font: 16px/1.35 system-ui, sans-serif; color: #161616; background: #fff; }
[data-part="page-strip"] { gap: 12px; } [data-el="bar"] { gap: 8px; padding: 8px 0; border-bottom: 1px solid #161616; background: #fff; } [data-el="tools"], [data-el="to"] { gap: 6px; }
button, [data-el="place"] { box-sizing: border-box; min-width: 44px; min-height: 44px; padding: 0 10px; border: 1px solid #161616; background: #fff; color: #161616; font: inherit; } [data-el="place"] { width: 64px; } button[data-sign]::before { content: attr(data-char); } button[aria-disabled="true"] { border-color: #bbb; color: #757575; } button[aria-pressed="true"] { background: #161616; color: #fff; }
[data-el="tile"] { border: 1px solid #bbb; } [data-el="view"] { padding: 8px; background: #eee; } [data-el="foot"] { min-height: 44px; padding-inline-start: 10px; } [data-el="grip"] { display: grid; place-items: center; width: 44px; height: 44px; } [data-el="grip"]::before { content: "\2807"; font-size: 20px; }
[data-el="tick"]::before { content: ""; position: absolute; top: 6px; inset-inline-start: 6px; box-sizing: border-box; width: 22px; height: 22px; border: 1px solid #161616; background: #fff; } [data-el="tick"]:checked { box-shadow: inset 0 0 0 3px #161616; } [data-el="tick"]:checked::before { border: 6px solid #161616; }
:focus-visible { outline: 2px solid #161616; outline-offset: 2px; } [data-held] [data-el="tile"] { outline: 2px dashed #161616; } [data-held="lead"] [data-el="tile"] { background: #fff; } [data-drop]::before { background: #d9480f; }
</style>

<main>
<div data-part="page-strip" data-el="page-strip" data-name="Chapter {at}">
<div data-el="bar">
<p data-el="said" role="status" data-total="{count} pages" data-total-one="{count} page" data-ticked="{count} of {total} ticked" data-moved="{count} pages are at {at} to {end} now" data-moved-one="Page {from} is page {at} now" data-left="{count} pages are turned to the left" data-left-one="Page {at} is turned to the left" data-right="{count} pages are turned to the right" data-right-one="Page {at} is turned to the right" data-deleted="{count} pages are deleted, {total} are left" data-deleted-one="Page {from} is deleted, {total} are left" data-undone="The last step is taken back" data-back="Nothing has moved" data-failed="That did not work. All is as before">1 of 6 ticked</p>
<div data-el="tools" role="group" aria-label="For the ticked pages"><button type="button" data-part="button" data-el="every" aria-pressed="false">All</button><button type="button" data-part="button" data-el="earlier" data-sign="earlier" data-char="←" aria-label="Move earlier"></button><button type="button" data-part="button" data-el="later" data-sign="later" data-char="→" aria-label="Move later"></button><button type="button" data-part="button" data-el="left" data-sign="left" data-char="↺" aria-label="Turn to the left"></button><button type="button" data-part="button" data-el="right" data-sign="right" data-char="↻" aria-label="Turn to the right"></button><button type="button" data-part="button" data-el="undo" data-kind="quiet" aria-disabled="true">Undo</button><button type="button" data-part="button" data-el="delete" data-kind="danger">Delete</button><div data-el="to"><label>To place <input type="number" data-el="place" form="" min="1" inputmode="numeric" autocomplete="off"></label><button type="button" data-part="button" data-el="go">Move</button></div></div>
</div>
<ol data-el="list" role="list" aria-label="Chapters of the book">
<li data-el="page" data-value="cover"><label data-el="tile"><input type="checkbox" data-el="tick" value="cover" aria-label="Page 1"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">1</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="letter"><label data-el="tile"><input type="checkbox" data-el="tick" value="letter" aria-label="Page 2"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">2</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="plan"><label data-el="tile"><input type="checkbox" data-el="tick" value="plan" aria-label="Page 3" checked><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">3</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="sums"><label data-el="tile"><input type="checkbox" data-el="tick" value="sums" aria-label="Page 4"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">4</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="photo"><label data-el="tile"><input type="checkbox" data-el="tick" value="photo" aria-label="Page 5"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">5</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
<li data-el="page" data-value="end"><label data-el="tile"><input type="checkbox" data-el="tick" value="end" aria-label="Page 6"><span data-el="view"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='210' height='297' viewBox='0 0 210 297'%3E%3Cpath fill='%23fff' d='M0 0h210v297H0z'/%3E%3Ctext x='24' y='44' font-family='sans-serif' font-size='22' font-weight='700' fill='%23161616'%3EDear all%3C/text%3E%3Cpath fill='%238a8a8a' d='M24 66h162v5h-162zM24 80h162v5h-162zM24 94h162v5h-162zM24 108h162v5h-162zM24 122h162v5h-162zM24 136h162v5h-162zM24 150h162v5h-162zM24 164h162v5h-162zM24 178h162v5h-162zM24 192h162v5h-162zM24 206h162v5h-162zM24 220h162v5h-162zM24 234h162v5h-162zM24 248h108v5h-108z'/%3E%3C/svg%3E" alt="" width="210" height="297" loading="lazy"></span><span data-el="foot"><span data-el="number">6</span><span data-el="grip" aria-hidden="true"></span></span></label></li>
</ol>
<p data-el="none" tabindex="-1" hidden>No page is left</p>
</div>
</main>

<script type="module">
import './lib/page-strip.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Move by hand](../parts/move-by-hand.md), [Pick rows](../parts/pick-rows.md), [Stage](../parts/stage.md), [File preview](../parts/file-preview.md), [Gallery](../parts/gallery.md)

## Keys and access

| Key | What it does |
|---|---|
| `Tab` | native: one stop for all pages, one at each tool |
| `ArrowLeft, ArrowRight, ArrowUp, ArrowDown` | on a page: to the one beside it, over it, under it |
| `Home, End` | to the first, to the last |
| `Space` | native: ticks |
| `Shift+Space` | ticks all from the last one that was pressed |
| `Shift+ArrowLeft, Shift+ArrowRight, Shift+ArrowUp, Shift+ArrowDown, Shift+Home, Shift+End` | ticks on the way |
| `Control+A, Command+A` | ticks all |
| `Escape` | takes the ticks away; in a drag nothing moves |
| `Alt+ArrowLeft, Alt+ArrowRight, Alt+ArrowUp, Alt+ArrowDown` | the page goes one place, or one row |
| `Alt+Home, Alt+End` | it goes to the front, to the end |
| `R, Shift+R` | turns it to the right, to the left |
| `Delete, Backspace` | deletes it |
| `Control+Z, Command+Z` | takes the last step back |
| `Enter` | in the place: they go there, and no form is sent |

| Gesture | What it does |
|---|---|
| press | anywhere on a page: ticks it; with Shift all from the last one |
| drag | with the mouse anywhere on a page, with a finger by its grip: the page goes with the pointer, and a line says between which two it goes. Near an edge the page scrolls |

- Nobody must drag: buttons move, turn and delete what is ticked, and a number sends it to a place
- With the keyboard all pages are one stop, and one goes on in the grid from there
- Each step is said aloud and stands in the bar to read
- The focus stays with the page that moves
- A finger on a page scrolls, and only its grip takes the page
- With less motion a page is turned at once

## What it is made of

### Elements

- **page-strip**: any element; it is the component. `data-name`: the name of a page for a screen reader, "Page {at}". With an id when the app draws all of it again in its listener
- **bar**: round the line and the tools. It stays in view over many pages
- **said**: a p with `role="status"`: what is ticked, and what was done last. One sees it and hears it. Its words are of the app: `data-total`, `data-ticked`, `data-moved`, `data-left`, `data-right`, `data-deleted`, `data-undone`, `data-back`, `data-failed`. Each can have one form for each number of the language: `data-moved-one`, `data-moved-few`. In them {count}, {total}, and where it makes sense {from}, {at} and {end}
- **tools**: a group with a name, round the buttons
- **every**: optional: a native button: ticks all, and with all ticked none
- **earlier**: a native button with a name; `aria-disabled="true"` when it can do nothing: what is ticked goes one place to the front
- **later**: the same, one place to the end
- **left**: a native button with a name; `aria-disabled="true"` when it can do nothing: turns what is ticked a quarter to the left
- **right**: the same, to the right
- **delete**: a native button with a name; `aria-disabled="true"` when it can do nothing: what is ticked goes
- **undo**: a native button: the last step is taken back, and then the one before. A delete with no way back is a trap, so it is needed
- **to**: round the place and its button
- **place**: a native number input with a label and `form=""`, so that it stops and joins no form round it: the place where the first of them goes. It is empty again after a move
- **go**: a native button with a name; `aria-disabled="true"` when it can do nothing: they go there
- **list**: an ol with a name (`aria-label`) and `role="list"`. The pages are its children
- **page**: an li. What it is for the app in `data-value`, each one its own. `data-turned="90"`, 180 or 270 when it is turned from the start
- **tile**: a label round all that is in the page, so a press anywhere ticks it
- **tick**: a native checkbox. disabled: this page is not ticked, moved, turned or deleted by a person, and the others go past it. With a name and a value it goes out with a form
- **view**: round the picture: a square, so a page that is turned has the same room
- **picture**: an img or a canvas with a width and a height, and `alt=""` when it says no more than its number. `loading="lazy"` with many
- **foot**: under it, round the number and the grip
- **number**: the place of the page; the library writes it
- **grip**: an empty element with `aria-hidden="true"`: a finger takes the page by it. A press on it ticks, as elsewhere on the page
- **none**: optional: a p with `tabindex="-1"`: what stands there when no page is left

#### Limit

- **pages**: 200
- **why**: Measured in docs/plans/ar-23/README.md. With more: a part of the document at a time

#### Takes

- **`--strip-tile`**: how wide a page is at the least, 88px with none
- **`--strip-gap`**: the room between two pages
- **`--strip-line`**: how thick the line is that says where they go
- **`--strip-top`**: what stands over the strip at the head of the window, so the bar stays under it
- **`--strip-turn`**: how a page turns, as a transition of rotate: of the theme. With none the time and the curve that the theme has for all

#### Layout

`page-strip.css`: the bar, and under it as many columns as have room

#### Order

- **earlier, later**: left to right, and from right to left turned round

#### The rule

what is ticked goes together, in its order; a page that is not ticked goes alone. What goes together comes together. Nothing moves under the hand until it is put down: the line says where. All that a drag does has a button and a key too, and each step is said and can be taken back

### States

- **rest**: as it is
- **hover**: `tick:hover`, a button: `:hover`
- **focus**: `tick:focus-visible`, `place:focus-visible`, a button: `:focus-visible`
- **pressed**: `tile:active`, a button: `:active`
- **on**: `tick:checked`; `every[aria-pressed="true"]` when all are
- **off**: `aria-disabled="true"` on a tool: nothing is ticked, or it is at the end already
- **held**: `data-held` on each page that goes, "lead" on the one under the pointer, with how many they are in `data-many`
- **between**: `data-drop="before"` or "after" on a page: they go there. ::before of it is the line
- **turned**: `data-turned` on the page
- **deleted**: hidden on the page, until the app takes it out
- **empty**: none is there: no page is left
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {what, values, order, turned, until}. what: "tick" with on; "move" with at, how many stand before them; "turn" with by, 90 or -90; "delete"; "undo" with of, what was taken back. order: the values as they stand then; turned: value -> 90, 180 or 270. It comes before the change: `preventDefault()` stops it. The listener sets `e.detail.until` to the promise of its write: when that fails, or gives false, this step is taken back and that is said; the steps after it stay

#### Calls

- **`pagesNow(el)`**: {order, turned}: the pages as they stand, to write the document from
- **`ticked(el)`**: the values that are ticked, in the order of the pages
- **tick(el, values)**: ticks these and no others, with no event
- **`sync(el)`**: of `core.js`, after the app has changed ticks or turns. Pages that come or go are seen by themselves

```js
import { ticked, tick, pagesNow } from './lib/page-strip.js';
import { sync } from './lib/core.js';
```

### Rules

#### The library never

- reads or writes the document
- takes a page out of the markup: a deleted one is hidden, so that it can come back
- takes the scroll of a finger that is on a page and not on its grip

#### The library writes

- the order of the pages, hidden on a deleted one, `data-turned` and rotate on its picture
- the number, the name of the tick from `data-name`, its tabindex, and the ticks
- the words of said
- `aria-disabled` on the tools, `aria-pressed` on every
- `data-held`, `data-many`, `data-drop` and translate while one drags

#### When your app draws the state (data-controlled)

the library sends `partchange` and moves the focus. The app draws the new order, turns and ticks in its listener, or before the promise in `e.detail.until` is done; then it is said. The way back is of the app too: undo sends {what: "undo"} alone

#### A theme draws

- a page that is ticked, in more than its colour
- the line where they go, with 3:1
- the pages in the hand
- a grip that looks as something that one can take
- a focus mark with 3:1
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1
- no motion with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`cfafccf2`](https://github.com/apcanario/toolkit/commit/cfafccf2), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-23/README.md, the line "Page strip", and WCAG 2.2, 2.5.7: a way with single presses for each thing that is dragged. No app has it yet. It stands beside move-by-hand, which is one row under the other, and pick-rows, which is a table

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
