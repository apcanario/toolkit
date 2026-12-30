[Reading and media](../components.md#reading-and-media)

# Gallery

(Done)

Several pictures of one thing: one is large, and a tap on a small one brings that one into the large place.

It works, each theme draws it, and no change is planned.

## The component

### Five pictures of a tent

**Good.** The old picture fades first, each small one has its words, and the sheet has the one that does not fit.

gallery.tent.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<style>
[data-el="picture"] { display: block; width: 100%; max-width: 400px; height: auto; aspect-ratio: 4 / 3; object-fit: contain; transition: opacity .2s; } /* whole, in a place that keeps its size */
[data-changing] [data-el="picture"] { opacity: 0; }
[data-el="item"] { padding: 4px; border: 2px solid transparent; background: none; }
[data-el="item"][aria-checked="true"] { border-color: currentColor; }
:is([data-el="item"], [data-el="whole"]) img { display: block; width: 56px; height: auto; aspect-ratio: 1; object-fit: cover; } /* equal squares */
[data-el="all"] { display: flex; flex-wrap: wrap; gap: 8px; padding: 0; list-style: none; }
[data-el="whole"] { display: block; } [data-el="whole"] img { width: 120px; }
[data-el="more"], [data-el="close"] { min-height: 44px; }
</style>

<div data-part="gallery" data-el="gallery">
<a data-el="full" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" width="800" height="600"></a>
<div data-part="choice" data-el="choice" aria-label="The tent, pictures">
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" aria-checked="true"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" aria-checked="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" alt="The tent with its door open" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" aria-checked="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" alt="The tent in its bag" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" aria-checked="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent at night, with a light in it" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E" aria-checked="false" hidden><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E" alt="One peg and its line" width="100" height="100"></button>
</div>
<button type="button" data-part="button" data-el="more" data-opens="tent">All 5 pictures</button>
</div>
<dialog id="tent" data-part="sheet" data-el="sheet">
<h2 data-el="heading">The tent</h2>
<button type="button" data-part="button" data-el="close">Close</button>
<div data-el="body">
<ul data-el="all">
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" loading="lazy" width="400" height="400"></a></li>
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" alt="The tent with its door open" loading="lazy" width="400" height="400"></a></li>
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" alt="The tent in its bag" loading="lazy" width="400" height="400"></a></li>
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent at night, with a light in it" loading="lazy" width="400" height="400"></a></li>
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E" alt="One peg and its line" loading="lazy" width="400" height="400"></a></li>
</ul>
</div>
</dialog>

<script type="module">
import './lib/choice.js';
import './lib/gallery.js';
import './lib/sheet.js';
import { mount } from './lib/core.js';

// the old picture fades out first, and the new one comes when it is gone
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelector('[data-part="gallery"]').addEventListener('partchange', e => {
  if (e.target === e.currentTarget && !still) e.detail.until = new Promise(done => setTimeout(done, 200));
});
mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Gallery from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Choice and Sheet come too: the examples have them. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py gallery choice sheet --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`choice.js`](../try/lib/choice.js)
- [`gallery.js`](../try/lib/gallery.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`lib.css`](../try/lib/lib.css)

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

- A product has three to six pictures, and a person looks at them in any order beside its text (Seen in [shomen-sports index.html](https://github.com/apcanario/shomen-sports/blob/0722cd5/index.html): #prod-kit, .product__gallery, one large picture with its .thumbs)
- There are more pictures than fit beside the text, and a person wants to see all of them side by side (Seen in [shomen-sports index.html](https://github.com/apcanario/shomen-sports/blob/ff30b81/index.html): #galeria, a sheet with all pictures of a product as equal squares)

### Not when

- They are files, and one looks for the right one by its name too
  
  **Then: [File preview](../parts/file-preview.md)**. Each has its name and its size under it, and none is the large one.
- The pictures come in an order, as the pages of a story
  
  **Then: [Pager](../parts/pager.md)**. Small pictures say that any order is right.
- All pictures are of the same weight and there is room for them
  
  **Then: Nothing here**. A grid of pictures needs no script; the person needs only a link on each.
- They are different things, as what goes with a product
  
  **Then: [Picture row](../parts/picture-row.md)**. Each of them has a page of its own, and none is the large one.
- The choice sets a colour or a size of the thing
  
  **Then: [Choice](../parts/choice.md)**. That is a value; let the listener change the picture.
- A person must see a small detail
  
  **Then: [Large picture](../parts/large-picture.md)**. This component does not zoom; that one does, and turns it too.

**Other components send you here when**

- The items are small pictures, and the chosen one shows large (Rather than [Choice](choice.md): it is this choice with the large place, its words and its link)
- The pictures are there to be looked at (Rather than [Upload](upload.md): here one brings files. A picture is shown only to say which file it is)
- The pages are pictures of one thing, and any order is right (Rather than [Pager](pager.md): small pictures show all of them, and one tap goes to any)
- The pictures belong together and one looks through them (Rather than [File preview](file-preview.md): there the picture is all, and its file name says nothing to anybody)
- Pictures that one only looks at (Rather than [Page strip](page-strip.md): nothing is moved or deleted there)
- The picture is what one came for (Rather than [Person](person.md): here it is as small as a button)
- There are three states or more (Rather than [Compare](compare.md): a line has two sides. There one picture comes after the other in the same place)
- One compares pictures of a thing that is for sale, beside its text (Rather than [Large picture](large-picture.md): the large one stands in the page, and nothing opens)
- The pictures show one thing, and one of them is large (Rather than [Picture row](picture-row.md): a small one brings the large one, and the text beside it stays)
- Pictures that one looks through (Rather than [Stage](stage.md): it goes from one to the next. The stage has one work and no next)

## How to use it

### Your app gives

- For each small picture the file of the large one, its words, and the link to the whole file when there is one
- Hidden on each item that is not shown, for example after the first six, and a sheet that has all of them
- How the old picture goes: a rule for the change, and a promise with the same time
- A place with a fixed shape (aspect-ratio), or the page jumps with each picture
- The sheet with all pictures: its markup, or the fill of one sheet that serves several galleries, before it opens

**The markup alone, with no script**

gallery.html:

```html
<div data-part="gallery" data-el="gallery">
<a data-el="full" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" width="800" height="600"></a>
<div data-part="choice" data-el="choice" aria-label="The tent, pictures">
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" aria-checked="true"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" aria-checked="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" alt="The tent with its door open" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" aria-checked="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" alt="The tent in its bag" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" aria-checked="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent at night, with a light in it" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E" aria-checked="false" hidden><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E" alt="One peg and its line" width="100" height="100"></button>
</div>
<button type="button" data-part="button" data-el="more" data-opens="pictures">All 5 pictures</button>
</div>
<dialog id="pictures" data-part="sheet" data-el="sheet">
<h2 data-el="heading">The tent</h2>
<button type="button" data-part="button" data-el="close">Close</button>
<div data-el="body">
<ul data-el="all">
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" loading="lazy" width="400" height="400"></a></li>
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" alt="The tent with its door open" loading="lazy" width="400" height="400"></a></li>
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" alt="The tent in its bag" loading="lazy" width="400" height="400"></a></li>
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent at night, with a light in it" loading="lazy" width="400" height="400"></a></li>
<li data-el="shot"><a data-el="whole" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 6 6'%3E%3Cpath fill='%237c8f63' d='M0 0h6v6h-6z'/%3E%3Cpath fill='%23e2dccf' d='M2.7 1.2h.6v3l-.3.8-.3-.8z'/%3E%3Cpath fill='%233d2c22' d='M0 .6L3 1.7v.3L0 .9z'/%3E%3C/svg%3E" alt="One peg and its line" loading="lazy" width="400" height="400"></a></li>
</ul>
</div>
</dialog>
```

## Get the most out of it

### Words

- The words of a picture say what is on it, and not that it is a picture
- A name for the group: the thing on the pictures
- The button that opens the sheet says how many there are: "All 5 pictures"

### Limits

- With no script the first picture stays
- On a slow line the place is empty until the file is there, when the theme fades the old picture out
- The large picture can have no srcset: a small phone gets the same file as a desk
- A file that does not come leaves its words and the sign of the browser, and the component tells nobody
- No person has tested it with a screen reader

### Small pictures with no words

**Not so.** A button with a picture and no words has no name, and the large picture loses its words with it.

gallery.bad-no-words.html:

```html
<div data-part="gallery" data-el="gallery">
<a data-el="full" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img data-el="picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" width="800" height="600"></a>
<div data-part="choice" data-el="choice">
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" aria-checked="true"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" aria-checked="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" alt="" width="100" height="100"></button>
<button type="button" data-el="item" value="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" aria-checked="false"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" alt="" width="100" height="100"></button>
</div>
</div>

<script type="module">
import './lib/choice.js';
import './lib/gallery.js';
import { mount } from './lib/core.js';

// two small pictures have alt="": they are buttons with no name, and the large picture then has none too
mount(document);
</script>
```

### Beside it

[Choice](../parts/choice.md), [Sheet](../parts/sheet.md), [Pager](../parts/pager.md), [Large picture](../parts/large-picture.md), [Picture row](../parts/picture-row.md), [Compare](../parts/compare.md), [File preview](../parts/file-preview.md)

## Keys and access

| Key | What it does |
|---|---|
| `arrows, Home, End, Tab` | those of the choice: an arrow key chooses, so it changes the large picture too, and it passes over an item that is hidden |
| `Escape` | closes the sheet, as in the component sheet |

- The small pictures are one group with one stop, and the chosen one is said
- The large picture gets the words of the small one, but nothing reads them out by itself
- For less motion the app gives no promise, and the new picture is there at once
- The small pictures are cut to squares: the words, and not the cut, say what is on them
- In the sheet all pictures are a list of links, and each has its words

## What it is made of

### Elements

- **gallery**: any element; it is the component
- **picture**: an img with src and alt, and no srcset: the large place
- **full**: optional: a link round the picture or beside it, to the whole file
- **choice**: the component choice with its items, one of many, named by `aria-label` or `aria-labelledby`
- **item**: a button of the choice; its `value` is the file of the large picture, its `data-alt` (or the alt of the img in it) the words, its `data-full` the link
- **more**: optional: a button with `data-opens="<id>"` of the sheet with all pictures
- **sheet**: optional: the component sheet, anywhere in the same root; one sheet can serve many galleries when the app fills it before it opens
- **heading**: optional: of the sheet, and its name
- **close**: optional: of the sheet
- **body**: optional: of the sheet; it scrolls
- **all**: optional: a ul in the sheet
- **shot**: optional: a li of it, one for each picture, also for those that are hidden in the choice
- **whole**: optional: a link round the img of a shot, to the whole file

#### Takes

- **`--gallery-change`**: how the large picture goes and comes, as a transition of opacity: of the theme

### States

- **rest**: as it is
- **changing**: `gallery[data-changing]`: from the choice to the moment that the new picture is there, or that its file is known not to come. On a slow line that takes long: a front end can draw that it waits
- **hover**: `item:hover`
- **focus**: `item:focus-visible`
- **pressed**: `item:active`
- **chosen**: `item[aria-checked="true"]`
- **disabled**: `item:disabled`
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: { value, item, until } of the gallery itself (look at e.target: the one of its choice goes through it too), before the change. `preventDefault()` keeps the large picture; to keep the choice too, the app does the same on the event of the choice. A listener that wants the old picture to go first sets `e.detail.until` to a promise: the new file is asked for when it ends, also when it fails. Of two fast taps the second one counts. When the app has filled the gallery with other pictures before that, the old choice does nothing

#### Calls

- **show(el, item)**: brings the picture of an item, also of one that is chosen already

```js
import { show } from './lib/gallery.js';
```

### Rules

#### The library never

- loads a picture before a person asks for it
- makes the small pictures, or fills the sheet
- goes on by itself
- swipes or zooms
- hides an item: an item that is out of sight must have `hidden`, or an arrow key chooses it unseen

#### The library writes

- src and alt of the picture
- href of the link
- `data-changing`

#### When your app draws the state (data-controlled)

the app writes src, alt and href; the library sends `partchange`

#### A theme draws

- the small pictures as equal squares, also in the sheet, whatever the files are; the large one whole
- the picture while it changes: with no rule the old one stays until the new one is there
- the chosen item, in more than its colour
- a focus mark with 3:1 against the ground, also on the links
- a hit area of 44 by 44 px or more
- no motion with prefers-reduced-motion other than opacity

### Status

- **State**: (Done)
- **Since**: [`ead3d27`](https://github.com/apcanario/toolkit/commit/ead3d27), 2026-12-25
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.1.0 (2026-12-25)

**Where it comes from**

https://github.com/apcanario/shomen-sports at ff30b81: `docs/plans/sport-1/lib/gallery.js`, and `index.html`:634 (.product__gallery) and :929 (#galeria, the whole set). The small pictures are the component choice, the whole set is the component sheet: the gallery has no choice and no dialog of its own

## Themes

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
