# Changelog



## 2026-12-29 — AR-24.2: a component writes its own markup from words (no version)
AR-24.2 · 2026-12-29 · 22:38 to 23:22 UTC · 44 min
- **`make(words)` of `dialog`, `combobox` and `breadcrumbs`** gives an element that the app puts into its page: a question from a title, a text and two buttons, with no HTML in the page. It writes the markup of `ui/lib/parts/<name>.html` and no other one, so each theme draws it as before.
- **Why these two beside `dialog`:** both have the one markup already, and in both the words of an app are a few of many lines. `combobox` has a list with an element for each answer, a field that is not seen with the value, and words that wait. `breadcrumbs` has an element for each page, and a list and a button that belong together by an id. Both also show what comes from people, as the names of customers, and `breadcrumbs` has addresses.
- **What a person wrote never becomes code.** `ui/lib/markup.js` makes elements by their names and puts words in as text; it reads no HTML. An address that would run a script (`javascript:`, `data:`) is left out, and its words stay. A test puts seven texts with markup and script into each word and value, and eleven bad addresses into the links.
- **The types come from the contract,** as in AR-24.1. `node ui/check.mjs` is red when the words in the code, in the types and in the text of the contract differ; four planted faults more in `ui/tests/types-kit.spec.ts`.
- **A page of today works as before:** no style sheet, no markup and no theme changed. In 14 themes at 390, 1024 and 1440 px the page from words and the page by hand have the same picture; where one differs it is by 1 of 255 at a round corner, and the same page opened two times has that too. That was looked at one time, in the browser of the session. The browser of GitHub drew one picture of 12 by up to 15 of 255 another way, so the test compares each box, word and style there, with no tolerance, in two themes.
- `tabs`, `button` and `sheet` are left to AR-22.2.
