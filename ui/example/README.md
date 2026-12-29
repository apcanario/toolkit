# An app that changes its theme

One page with 20 components: a list of invoices that one searches, ticks, opens, deletes and adds to. The people, the firms and the numbers in it are examples.

In a copy of this folder, with the folder of the library beside it:

```sh
python3 ../toolkit/ui/take.py top-bar side-nav breadcrumbs page-head large-number state tag count person table-bar pick-rows pagination side-panel record-facts history small-question dialog form field switch-field several-notes --look minimal --into lib
python3 -m http.server 8000
```

Open `http://localhost:8000`. Then another theme:

```sh
python3 ../toolkit/ui/take.py --look tube --into lib
```

It writes in `lib/look/`, and in `lib/lock.json`. At its end it names five files with another markup: `field`, `search`, `sheet`, `table` and `toast`. That is for a page that has one of them alone. Here they stand in `form`, `table-bar` and `work-table`, or are there for their script, so there is nothing to do: `index.html`, `app.css` and `app.js` stay as they are, for they know no theme: `app.css` says where things stand, and takes its colours and letters from the names of the base (`--a-page`, `--a-ink`, `--a-font`).

**A theme of your own** begins with the values of one that is there. Put them after `look.css`, in a file of yours:

```css
:root, [data-mode], [data-size] { --a-accent: #0a5c36; --a-on-accent: #fff; --a-corner: 6px; --a-corner-control: 6px; }
```

All the names, with what each one is: `ui/lib/draw/names.css`. Look at the contrast yourself.

`ui/tests/lib-example.spec.ts` does the same work on this page in each of the 14 themes that the base draws. `rstr` is not one of them: it prints by chance, with a script of its own.
