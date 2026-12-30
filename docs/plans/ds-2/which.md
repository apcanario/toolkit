# Which part do I need?

The table comes from the guides (`ui/lib/*/<part>.guide.json`), and `docs/plans/ds-2/prove.mjs` holds the two together: a pair that is here stands in both guides. `docs/plans/ds-2/build.py` makes the way in of the page from it. A name with a colon is a form (`dial:fader`) or an element of the browser (`native:a`).

## What does a person do?

| A person | Take |
|---|---|
| starts something, now | button |
| goes to another page or another address | link |
| does what cannot be taken back | danger |
| picks one of some actions behind one button | menu |
| looks for one of twenty or more commands of a program, by its kind | menu-bar |
| comes to a page by keyboard, and wants to be past its links | skip-link |
| types a short code that came in a message | one-time-code |
| takes a piece of code or a command into their own program | code-block |
| does the usual thing with one press, and sees that there are other ways | split-button |
| does something with one of many things, with the right button of the mouse | right-click |
| opens a small box beside its button, and goes on with the page | popover |
| wants to know what a picture on a button means | tooltip |
| does not know a word at a field, and wants it explained | help-button |
| takes one of some tools again and again | toolbar |
| turns one thing on or off, and it acts at once | switch |
| turns one thing on or off, and it acts at the next bar | queued-switch |
| picks one of a few named values, or some of them | choice |
| picks one of many named values, or of a list that grows | select |
| picks one of a few answers in a form, with words beside each | radio |
| ticks a box, or some of a few, in a form that is sent later | checkbox |
| sets a level in a list of settings | slider |
| turns a level while it sounds, with others close beside it | dial |
| sets the level of a voice and sees it sound | dial:fader |
| drags a number up and down, or types it | dial:number |
| sets two levels with one finger | touch-pad |
| plays notes of a chord by sliding over lanes | touch-pad:harmony-pad |
| hits the notes of one scale | handpan |
| plays runs of one scale with a finger that slides | bands |
| follows a breath: in, hold, out | breath-ring |
| looks at a slow picture that fills the screen | scenes |
| looks at what is under the controls | hidden-controls |
| draws what comes when, in rows of steps | step-grid |
| sees how loud it is | meter |
| turns places of a loop on and off, and sees what passes them | radar |
| sees how some values go from one state to the next, and picks a state | bloom |
| sees which notes are held now, side by side on one scale | strip |
| goes between two to five named views | tabs |
| goes one on or one back in an order | pager |
| goes between more named views than the row has room for | many-tabs |
| goes through a long list page by page, and to a page that is far | pagination |
| opens more in the place where it is | disclosure |
| does one task over the page, then comes back | sheet |
| answers a question, or fills in a few fields, in the middle of a wide window | dialog |
| looks at one row after the other, beside the list | side-panel |
| hears that something is done, and can take it back | toast |
| types words | field |
| types a number with a unit, or a password that one can look at | field-extras |
| types how many, or goes one more or one less | number-field |
| turns a setting on or off in a form, and saves it with the rest | switch-field |
| gives a first and a last day | date-range |
| gives a least and a most, as of a price | range-slider |
| reads a value, and changes it in its place now and then | edit-in-place |
| adds files, and sees how far each one is | upload |
| sees what a page is about, how it stands, and what one can do there | page-head |
| fills in a long form, one step after the other | form-steps |
| is asked one time if a thing may go, beside the button that was pressed | small-question |
| sees more of one record under its row, and stays in the table | open-rows |
| makes the columns of a table wider, moves them, or takes some away | own-columns |
| types in the cells of a table, one after the other | cells-to-edit |
| goes through thousands of rows with no pages, and ticks some of them | huge-table |
| chooses one row of a list, and sees beside it what it is about | list-to-select |
| puts the rows of a list in an order of their own | move-by-hand |
| sees on a button or a link how many are new there | count |
| sees who did it or who has it, by a small picture or by letters | person |
| reads the first lines of a long note, and all of it when it matters | cut-words |
| takes back one of some things that were just done | several-notes |
| makes a thing in many steps, and goes back over them and forward again | undo |
| sees where the things will stand before they are there | grey-forms |
| reads what went wrong with one thing in the page, tries again there, and closes it | message-to-close |
| hears that something is so for the whole app, such as "No network" | app-message |
| answers one question with one of two or three buttons | button-group |
| gives a time of the day, typed or taken from those that are free | time-field |
| finds a command or a page by typing, from anywhere, with no mouse | commands |
| is here for the first time, and is shown round | tour |
| comes to a page that is not there, or that they may not see, and wants to go on | error-page |
| sees how full a place is, before nothing more goes in | used-space |
| takes one thing that stands under others: a street in a town in a country | pick-in-levels |
| goes to another product of the same firm | product-menu |
| looks for a thing in folders that are in folders | tree |
| asks what a sum is made of, and compares across | table-in-levels |
| works in two parts of a page side by side, and gives one of them more room | two-panes |
| fills in many fields, in groups, and sends them together | form |
| picks one of hundreds by typing some letters | combobox |
| picks some of hundreds in one field of a form | multiselect |
| picks some, sees each one in the field, and takes one back with one press | tag-field |
| goes between the main pages of an app, and finds the search and the account on each | top-bar |
| goes between many main pages of an app, in groups, and wants their width back at times | side-nav |
| sees where a record stands in an app, and goes back up | breadcrumbs |
| takes away one of some short words, or reads them | tag |
| sees how far a longer job is | progress |
| waits, and nobody knows how long | waiting |
| comes to a place with nothing in it, and wants to know what to do | nothing-here |
| sees how a thing stands: open, late, done | state |
| looks for words in a list or a site | search |
| reads that it worked, or that it failed, and it stays there | alert |
| sees one thing, with a title and some words | card |
| looks for one line in a list | row |
| compares numbers in columns | table |
| works with some hundred records: sorts them, and does something with one | work-table |
| looks for records in a table, and sees which filters are on | table-bar |
| builds a filter from rules, with "and" and "or" | filter-rules |
| says something about a record, and answers what others said | comments |
| must see a small detail of a picture, or turn a scan | large-picture |
| reads all that is known of one record | record-facts |
| does the same thing with many records at once | pick-rows |
| has ticked some things, and wants to do something with all of them | act-on-many |
| goes from one thing to what is linked to it | sphere |
| goes down many years in order | thread |
| asks who changed a record, and when | history |
| wants to read again what the app said while they were away | old-notes |
| names a person or an order in the middle of a message | at-name |
| writes a longer text with headings, lists and links, or pastes one from a mail | text-editor |
| goes through things beside each other, some in view | picture-row |
| reads on a large screen or on paper, and goes on with the phone | qr-code |
| looks into a few rooms, floors or steps one after the other, and sees the row of them | doors |
| sees one thing before and after a change, from the same place | compare |
| reads the small print of a page, a slide or a poster that lies in the page | stage |
| puts a logo, a stamp or a text on a page, or chooses what stays of a picture | handles |
| knows a file by how it looks, and opens it | file-preview |
| puts the pages of a scan in order, turns some and deletes others | page-strip |
| writes their name under something, by hand or typed | signature |
| goes between the three to five main places of an app on a phone | foot-bar |
| picks a colour that nobody could foresee, or types its code | any-colour |
| says how good a thing was, or reads what others said of it | stars |
| begins the usual new thing from any place of a long page on a phone | floating-button |
| gives one day: types it, or picks it from a month | date |
| looks for a day that suits, and sees which ones are free | month |
| takes some of many things into a list of their own, and puts them in order | two-lists |
| sees at once how things stand: sales, late invoices | large-number |
| sees how some numbers went over a year, and where one line crosses another | chart |
| compares what five shops sold, or the parts of a whole month by month | chart |
| sees if two numbers of each thing go together, and which thing stands apart | chart |
| sees who works when over some weeks, and moves a piece of work to other days | plan |
| does a thing from a list of recipes, repairs or lessons, step by step | task-cards |
| sees who does what, and how hard it is for each | role-rows |
| makes a long list short with several conditions at the same time | facets |
| sees where they stand on a way of stages, and what the next one asks | ladder |
| ticks off what is done | tick-row |
| looks for the newest lines of some groups | grouped-list |
| keeps a list of names: writes, moves, takes out | edit-list |
| sees a few things of a shop in one look, and opens one of them under the row | tiles |
| looks at several pictures of one thing, one of them large | gallery |
| wants a second, rarer action on a thing that a tap already uses | long-press |
| reads a name that another person wrote, in a place of a fixed width | fit |
| sets a level and feels how far it went | slider:ticks |
| goes between two balls of linked things, with both in sight | sphere-swap |
| reads what the chosen thing is, while the rest stays in view | picked-card |
| puts some of five to twelve groups away, and sees all the time which are on | filter-rail |
| looks for what a word means | glossary |
| saw a sign and looks for its name | picture-dictionary |
| sees in a film what the text beside it says | film |
| reads the page in another language | language |
| reads a page, goes on by a word in it, and comes back to where they were | trail-reader |
| looks for a thing by a word, and does not know of which kind it is | find-all |
| wants to see where a fact in a text comes from | cited-answer |
| wants to know which words or numbers a machine made, and how | machine-mark |
| wants to read what stands round one line that was found | line-in-place |
| waits for the answer of a machine, and wants to know what it does | work-steps |
| finds the way through a site with many pages | drawer |
| reads a long text in steps, and comes back to it | reader |
| jumps between the headings of a long page, and sees where they are | contents |
| comes back after days, and goes on where they were | continue |
| looks at a drawing that is wider than the phone | wide |
| takes a text to another program | copy |
| turns the page from dark to light | theme |
| tries to answer, and then looks | questions |

## Two that look alike

Ask the question. The first answer is the part at the left.

| Pair | Ask | If so | If not |
|---|---|---|---|
| choice, switch | Does each value have a name of its own? | choice: "Light, Dark" | switch: "Rain sounds", on or off |
| choice, tabs | Is it only a value, with no panel under it? | choice | tabs: the panel changes with it |
| dialog, sheet | Is it an app for a wide window, with a question or a few fields? | dialog: in the middle, its buttons always in view | sheet: from below on a phone, for one task |
| side-panel, dialog | Does the page stay in use? | side-panel | dialog: a person must answer |
| side-panel, sheet | Does a person go from row to row meanwhile? | side-panel: the list stays in use beside it | sheet: the page waits until it closes |
| side-panel, trail-reader | Do links in it lead from page to page? | side-panel: one thing, and its buttons | trail-reader: it knows the way back |
| disclosure, sheet | Can the rest of the page be read and used meanwhile? | disclosure: it opens in its place | sheet: the page waits until it closes |
| sheet, toast | Must a person answer before anything goes on? | sheet | toast: it goes away by itself, and nothing is lost |
| slider, dial | Does it stand in a list of settings, one to a line? | slider: a tap on the track goes there | dial: some of them side by side, turned while it sounds; a touch alone changes nothing |
| many-tabs, tabs | Do all names fit in one row at 320 px? | many-tabs: the rest is in a menu | tabs: all names are in sight |
| pagination, pager | Is it a long list, and does a person go to a page that is far? | pagination: numbers, a field, the rows on a page | pager: one on, one back |
| pager, tabs | Do the views come in an order, or are there too many to name? | pager | tabs: all names are in sight, and any order is right |
| queued-switch, choice | Is it on or off, and does it wait for a clock? | queued-switch | choice: named values, at once |
| queued-switch, switch | Does it wait for a clock? | queued-switch | switch: at once |
| step-grid, choice | Are there rows of the same steps, in the order of time? | step-grid: a stroke draws over many | choice: one group of things with no order |
| touch-pad, dial | Does one finger change two values at the same time? | touch-pad | dial: one value, or two that are set one by one |
| button, switch | Is it something to do, or a tool that stays in the hand? | button | switch: a setting that has a name and is on or off |
| checkbox, switch | Does it count only when a form is sent? | checkbox | switch: at once |
| checkbox, radio | Can more than one be on, or none? | checkbox | radio: always one of them |
| choice, radio | Are the words short, and is one chosen at the start? | choice: beside each other; it acts at once, and a form can send it | radio: one to a line, and `required` |
| choice, select | Are there about seven or fewer? | choice: all in sight | select: the browser opens the list |
| radio, select | Are there about seven or fewer in a form? | radio: all in sight | select |
| button, link | Does the address stay the same? | button | link |
| button, danger | Can it be taken back? | button | danger: another form, another place |
| field, search | Are the words kept? | field | search: it is emptied with one tap |
| alert, toast | Must it stay until it is no longer so? | alert | toast: it goes away by itself |
| alert, field | Is it about more than one value? | alert | field: the error stands at its input |
| row, table | Is there one fact for each thing? | row | table: two or more, with a head |
| card, row | Is each one looked at by itself? | card | row: the lines are compared, and the eye goes down |
| card, choice | Does a tap open it or start it? | card, as a link or a button | choice: one of them stays chosen |
| disclosure, tabs | Can all of it be closed, or all of it be open? | disclosure | tabs: one panel always shows |
| field, dial | Does a person know the value and write it? | field | dial (as `dial:number`): it is found by ear or by eye |
| meter, slider | Does the app alone change it? | meter | slider: a person sets it |
| sphere, thread | Is it about what is linked to what? | sphere | thread: it is about when |
| picked-card, card | Is there one, and does it change with what a person chose? | picked-card | card: one of many, and nobody chose it |
| filter-rail, choice | Are there more groups than one line has room for? | filter-rail: small marks, and the names in a list that opens | choice: all names are in sight |
| step-grid, radar | Does each row have its own steps? | step-grid | radar: one ring of marks for all, and each thing turns at its own speed |
| meter, strip | Is it one level? | meter | strip: some values on one scale, and which steps of it are right now |
| bloom, strip | Must one see where the values go next? | bloom | strip: only now counts |
| tick-row, switch | Is it a thing to do, and over then? | tick-row: "Send the letter" | switch: a setting that works from now on |
| edit-list, tick-row | Does a person change the names or the order? | edit-list | tick-row: one tap says that it is done |
| tiles, disclosure | Does the panel stand under all of them, and not under its own button? | tiles | disclosure: it opens under its own heading |
| tiles, tabs | Can all of them be closed? | tiles | tabs: one panel always shows |
| tiles, card | Does a tap open the whole of it in this page? | tiles | card: it leads to a page, or starts something |
| gallery, choice | Does the chosen one show large? | gallery | choice: a value, and no place for a picture |
| gallery, pager | Do the pictures come in any order? | gallery | pager: one after the other |
| grouped-list, disclosure | Are the first lines always in sight? | grouped-list | disclosure: closed, it shows nothing of the list |
| hidden-controls, sheet | Do the controls go away while nobody touches them? | hidden-controls: a touch anywhere brings them back | sheet: it waits until it is closed |
| bands, handpan | Does the finger slide over the notes? | bands: wide fields, low at the foot | handpan: single hits, in the places of the real one |
| breath-ring, meter | Does a person follow it? | breath-ring: it says "in" and "out" | meter: it shows how loud it is |
| glossary, picture-dictionary | Does the person have the word? | glossary: it says what the word means | picture-dictionary: the person has only what they saw |
| handpan, touch-pad | Is each place one note with a name? | handpan | touch-pad: the pitch goes smoothly, or a finger holds two values |
| task-cards, disclosure | Does each one have steps, a length or a level? | task-cards: it says them while it is closed | disclosure: one text that folds |
| task-cards, ladder | Is any order right? | task-cards | ladder: one comes after the other, and a person stands on one of them |
| facets, choice | Are there several groups at the same time, over a long list? | facets: each choice says how many are left | choice: one group, with two to five values |
| ladder, pager | Must all stages be in view, and the place where one stands? | ladder | pager: one page at a time, now |
| trail-reader, pager | Do words in the page lead to the next one, in no order? | trail-reader | pager: one on, one back |
| trail-reader, sheet | Does what is behind it stay in use? | trail-reader | sheet: the page waits until it closes |
| find-all, facets | Does a person have a word, and there are several kinds of things? | find-all | facets: one long list, made short by what its things have |
| find-all, field | Does something that was found stand under it, of more than one kind? | find-all | field: it only takes the words |
| line-in-place, pager | Was one line found, and does it count more than the others? | line-in-place | pager: the pages come in an order |
| work-steps, disclosure | Does a machine work for it now, or did it a moment ago? | work-steps | disclosure: one text that folds |
| drawer, sheet | Is it the way through the site, and a list in the page on a wide screen? | drawer | sheet: one task, and the page waits for it |
| contents, tabs | Is all of the text on the page at once? | contents: a list that goes along | tabs: one view at a time |
| reader, pager | Is it one text, with a list of its steps? | reader | pager: it counts, and knows no text |
| questions, disclosure | Must the question stay in view? | questions | disclosure: the line that one taps opens |
| menu, popover | Are there items alone, and no field and no text? | menu | popover: anything can stand in it |
| menu, toolbar | Does a person take them again and again, and is there a row for them? | toolbar: what does not fit is in its menu | menu: one button for all |
| menu, menu-bar | Is it one thing with a few actions, and not a whole program? | menu | menu-bar: a row of names, with a menu behind each |
| toolbar, button | Are there three or more, side by side? | toolbar: one stop of the keyboard | button |
| combobox, select | Does a person type to find it, among more than about thirty? | combobox: the list gets shorter | select: the browser shows all of them |
| multiselect, combobox | Can more than one be right? | multiselect: a tick each, and the list stays open | combobox: the list closes, and its words stand in the field |
| tag-field, multiselect | Must each one be seen, with a cross, while one picks? | tag-field: the field grows with the tags | multiselect: one line, and the number in it |
| tag-field, tag | Does one type to find the next one? | tag-field | tag: the words stand alone, over a list or at a record |
| multiselect, checkbox | Are there more than about ten? | multiselect | checkbox: all of them are in sight |
| top-bar, drawer | Are there seven pages or less, and no groups? | top-bar: seen at once, and folded when there is no room | drawer: a list at the side, with groups that fold |
| top-bar, menu-bar | Are they pages, and not commands? | top-bar: a page is a link | menu-bar: it does something |
| top-bar, skip-link | Does the page have that bar? | top-bar: the link is in it | skip-link: for a page with no such bar |
| field, one-time-code | Did the value come a minute ago in a message, and is it used one time? | one-time-code | field: for all else that one types |
| side-nav, top-bar | Are there more than seven main pages, or groups of them? | side-nav | top-bar: a row takes no width from the page |
| side-nav, drawer | Has each main page a picture that people know? | side-nav: it folds to them | drawer: a site or a course, with words alone |
| breadcrumbs, ladder | Do the steps stand one in the other? | breadcrumbs: the way up | ladder: one is done after the other |
| top-bar, toolbar | Is it the same on each page? | top-bar: pages, search, account | toolbar: the tools for the thing that is open |
| combobox, search | Does a picked value stay and go out with a form? | combobox | search: the words look for something on the page |
| tag, choice | Is it gone after a tap? | tag: it was a word about the thing | choice: all of them stay, on or off |
| progress, waiting | Does the app know how much there is, or does the job go on beside other work? | progress | waiting: a sign and a line, gone at the end |
| waiting, work-steps | Does the app tell each step of an answer? | work-steps | waiting: one line for the whole wait |
| waiting, toast | Is it still going on? | waiting | toast: it is done |
| progress, meter | Does it go one way, to its end? | progress | meter: it goes up and falls |
| form, field | Do many values go out together? | form: groups, and a list of what is wrong | field: one value |
| menu, select | Does a tap do something, and no value stays? | menu | select: the value goes out with the form |
| menu, sheet | Is there a mouse, and are the words short? | menu | sheet: on a phone, and when an action needs a line |
| popover, sheet | Can the page be used meanwhile? | popover | sheet: a person must answer |
| popover, disclosure | May it cover what is under it? | popover | disclosure: it pushes the rest down |
| help-button, tooltip | Does a finger need it too, or is there a link in it? | help-button: it opens with a click and stays | tooltip: it comes with the mouse or the focus |
| machine-mark, help-button | Did a machine make it? | machine-mark: it says from what, and how wrong it can be | help-button: it explains a word |
| help-button, popover | Are there words alone, about one name? | help-button | popover: settings, or something to do |
| help-button, field | Can a person fill in the field without it? | help-button | field: its hint is always there |
| split-button, menu | Do most people want the same one? | split-button: one press for it | menu: all of them are equal |
| split-button, button | Are there three ways or more to do the one thing? | split-button | button: two of them, side by side |
| popover, tooltip | Is there something to press in it? | popover: it opens with a click | tooltip: it comes with the mouse or the focus |
| work-table, table | Do the rows load, or can a person do something with each? | work-table: the wait, a menu for each row, nothing here | table: it is there from the start, and it is read |
| work-table, pagination | Are there more than 500 rows? | work-table: it draws each row that it gets | pagination: under the table, and the server sorts |
| pick-rows, work-table | Does a person do the same thing with many rows? | pick-rows: ticks, and one line for all of them | work-table: the menu of each row |
| pick-rows, tick-row | Does a tap do its work at once? | pick-rows: no, it is collected first | tick-row: yes |
| pick-rows, multiselect | Is it records, with facts to compare? | pick-rows | multiselect: words, in one field of a form |
| act-on-many, toolbar | Is it for what is ticked? | act-on-many: it says how many, and waits for the first tick | toolbar: for the page, and always there |
| comments, history | Does somebody answer? | comments: words of people, with a field | history: what happened, and nobody answers |
| large-picture, gallery | Does it open over the page? | large-picture: one comes nearer and turns it | gallery: the large one stands beside the text of the thing |
| filter-rules, table-bar | Does the question need an "or"? | filter-rules: each group is one way to be in the list | table-bar: all that is on is true together |
| table-bar, search | Is there a table under it, with filters or tools? | table-bar: it has the search in it | search: a list, and words are enough |
| table-bar, toolbar | Is there a search, or are there filters that are on? | table-bar: the tools stand in it | toolbar: tools and no more |
| table-bar, filter-rail | Does a person see which filters are on, or pick them? | table-bar: each that is on, with a cross; a box or a panel has the choice | filter-rail: all of them stay in view beside the list |
| record-facts, row | Is it one thing with many facts? | record-facts | row: many things with one fact each |
| record-facts, table | Is it one record? | record-facts | table: more than one, and one compares them |
| record-facts, form | Does a person write in it now? | form | record-facts: it is read, and a button opens the form |
| table-bar, act-on-many | Is something ticked? | act-on-many: what one can do with the ticked rows. It can stand in the place that the bar has for it | table-bar: it is for all rows |
| nothing-here, waiting | Is it known that there is nothing? | nothing-here | waiting: it is still on its way |
| nothing-here, alert | Did it fail? | nothing-here: all is well, and it is empty | alert: it did not work, and what to do |
| history, thread | Does the hour matter, or the day? | history: each event has its time | thread: a year is a place on a line |
| history, ladder | Is all of it over? | history | ladder: it shows what is still to come |
| history, work-table | Does a person read it from top to bottom? | history | work-table: one sorts it and looks for one kind |
| large-number, record-facts | Does this one count more than the others? | large-number | record-facts: all are of the same weight |
| large-number, table | Are there six or fewer? | large-number | table: the digits stand under each other |
| state, tag | Does it say how the thing stands? | state: a sign says good or bad with it | tag: it sorts the thing, or it can be taken away |
| state, alert | Is one word enough? | state: in a row, or beside a name | alert: what happened, and what to do |
| right-click, menu | Are there many things, and a mouse? | right-click: round them, and the menu opens at the mouse too | menu: its button alone |
| right-click, long-press | Does it open the menu of a button? | right-click | long-press: the app hears a hold and does one thing |
| field-extras, field | Does a unit or a button stand beside what one types? | field-extras: in the field, round its input | field |
| number-field, field | Is one more or one less a likely answer? | number-field: "Guests, 4" | field: a phone, a post code, a year of birth |
| number-field, field-extras | Does a person press to get the number? | number-field: a minus and a plus | field-extras: typed, with its unit in the line |
| number-field, slider | Does the exact number matter? | number-field | slider: about the right amount |
| date-range, date | Are there two days, a first and a last? | date-range: one calendar for both | date: one field, and one press |
| date, month | Is it one field of many? | date: the month waits behind a button | month: the day is the main thing, and it is open |
| date, field | Is what one gives a day? | date | field: any other value |
| range-slider, slider | Is there a least and a most? | range-slider: two thumbs that do not cross | slider: one amount |
| range-slider, number-field | Is about right enough? | range-slider | number-field: two of them, for exact numbers |
| range-slider, facets | Is it an amount, from this to that? | range-slider | facets: answers that are on or off |
| range-slider, date-range | Are the two ends days? | date-range | range-slider: amounts |
| edit-in-place, field | Is the value read more often than it is changed? | edit-in-place: words, and one press makes a field of them | field: open at once, in a form |
| edit-in-place, edit-list | Is it one value with a name of its own? | edit-in-place | edit-list: a list of names, with rows that move and go |
| edit-in-place, form | Is each value saved alone? | edit-in-place: as one leaves it | form: all of them, with one button |
| upload, progress | Does a person pick the files? | upload: a row for each, with this part in it | progress: one job of the app |
| page-head, top-bar | Is it another one on each page? | page-head: the name and the actions of this page | top-bar: the app, the same on each page |
| page-head, toolbar | Are there two to five actions, for the whole page? | page-head | toolbar: tools that one uses again and again on what is under them |
| form-steps, form | Are there three steps or more, that come in an order? | form-steps: one step at a time | form: all groups under each other |
| form-steps, ladder | Does a person type in it, now? | form-steps | ladder: a way of months, which the app marks |
| form-steps, reader | Does a person give answers? | form-steps: holds them back until the answers are right | reader: a text, step by step |
| form-steps, tabs | Is there an order? | form-steps | tabs: any of them first |
| small-question, dialog | Is one sentence enough to know what is lost? | small-question: a click beside it is a no, and the page stays in use | dialog: the page waits, with room for all that goes |
| small-question, danger | Is it one thing of many, with its button in a line? | small-question | danger: it stands in the page, and nothing opens |
| small-question, popover | Is it a yes or a no? | small-question | popover: settings, or anything else |
| table-in-levels, tree | Are there columns? | table-in-levels: numbers stand under numbers | tree: names, and one is chosen |
| table-in-levels, open-rows | Has what opens the same columns? | table-in-levels: they are rows as the others | open-rows: words, facts, a button |
| open-rows, disclosure | Does the heading have columns? | open-rows: a row of a table | disclosure: one line of words |
| open-rows, side-panel | Does a person look at more than one at once? | open-rows: each under its own row | side-panel: one at a time, and the table does not move |
| open-rows, tree | Is what is below of another form than the row? | open-rows: words, facts, a button | tree: names, as many levels as there are |
| own-columns, work-table | Do people use the table for different work? | own-columns: each one keeps its own columns | work-table: the app knows which columns are right |
| own-columns, table-bar | What does a person want less of? | own-columns: columns | table-bar: rows, with a search or a filter |
| cells-to-edit, edit-in-place | Is it one value, or a column of them? | cells-to-edit: Enter goes on to the next row | edit-in-place: one value on a page, with its label over it |
| cells-to-edit, side-panel | Does a change ask for one value alone? | cells-to-edit | side-panel: a form with room for all of a record |
| huge-table, work-table | Are there more than 500 rows? | huge-table: only the rows that one sees are drawn, all of one height | work-table: all of them are in the page, and long words can stand whole |
| huge-table, pagination | Does a person go through all of it by eye? | huge-table: one long scroll | pagination: a page has a number, and one comes back to it |
| move-by-hand, edit-list | Does a person change the words of the rows too? | edit-list: a field in each row, and two buttons | move-by-hand: the order alone, by drag, by press or by key |
| move-by-hand, work-table | Does the order follow from a value? | work-table: a press on a head sorts | move-by-hand: a person decides it |
| count, large-number | Is the number what one came for? | large-number | count: a small number on a thing that one opens |
| count, state | Is it a number? | count: "3 new" | state: a word, "Late" |
| person, tag | Can one take it away or filter by it? | tag: a word with a cross | person: a face with a name |
| person, state | Is it about who, or about how it stands? | person: who has it | state: a word, "Late" |
| several-notes, toast | Can a second one come while the first is there? | several-notes: each keeps its Undo | toast: one at a time |
| several-notes, act-on-many | Is it one act for many things? | act-on-many: one note is for all | several-notes: some acts, one after the other |
| chart, large-number | Does a person ask how it went? | chart: each month is a point | large-number: how it stands now, and one trend |
| chart, table | Is the shape of it the point, and not each number? | chart: it brings its table with it | table: one looks for a number and compares it |
| plan, move-by-hand | Does each row have its days? | plan: a bar from the first day to the last | move-by-hand: the order alone |
| plan, date-range | Are there many pieces of work, seen together? | plan | date-range: one first and one last day, picked in a calendar |
| plan, chart | Is the question when, or how much? | plan: when | chart: how much |
| chart, bloom | Are they numbers of the past, with a unit? | chart | bloom: values of this moment that go together to the next state |
| text-editor, field | Does the text need headings, lists or links? | text-editor: a report, a guide | field: a few sentences, or one line |
| text-editor, comments | Is it one text, or what some people said? | text-editor: one text | comments: who said it, and when |
| doors, tabs | Does the row itself say something: what is before, what is after? | doors | tabs: names that lie, over one panel |
| doors, disclosure | Is one always open? | doors | disclosure: none, one or more |
| compare, gallery | Do two pictures lie on each other, point on point? | compare | gallery: one after the other |
| file-preview, card | Is it a file? | file-preview | card: a thing with a title and words of its own |
| file-preview, gallery | Does the name of the file say something? | file-preview | gallery: pictures that one looks through |
| file-preview, upload | Is the file there already? | file-preview | upload: a place that takes files, and shows this tile when there is one |
| compare, large-picture | Are there two states? | compare | large-picture: one picture, over the whole page |
| stage, large-picture | Is the work what the page is for? | stage: it stays in the page | large-picture: it opens over all of it, and closes again |
| stage, compare | Is there one thing? | stage | compare: two states of it |
| stage, file-preview | Is the file chosen already? | stage: one works on it | file-preview: one looks for it |
| handles, stage | Does a person change something on the work? | handles: it has a box with a place and a size | stage: one only looks |
| handles, move-by-hand | Is it a place in px? | handles | move-by-hand: a place in a list |
| page-strip, move-by-hand | Does one know them by how they look? | page-strip: small pages in a grid | move-by-hand: rows with a name |
| page-strip, pick-rows | Are they pages, or records with values? | page-strip: pages | pick-rows: records in a table |
| page-strip, stage | Is it about the order, or about what is in one? | page-strip: all of them, small | stage: one, to read |
| signature, field | Must it be a picture of the name? | signature: for a paper | field: the name as text |
| signature, checkbox | Is a yes enough? | checkbox | signature |
| qr-code, copy | On which device does the person need it? | qr-code: on the phone | copy: on this one |
| picture-row, gallery | Do the pictures show one thing? | gallery: one is large, a small one brings it | picture-row: each is a thing of its own |
| picture-row, pager | Do some stand in view beside each other? | picture-row | pager: one page at a time, in an order |
| at-name, combobox | Is there a text round the name? | at-name: a message for somebody | combobox: the name is the whole answer |
| at-name, tag-field | Is there a text round the names? | at-name: a message for some people | tag-field: a line of names and nothing else |
| foot-bar, side-nav | Are there five places or less, on a phone? | foot-bar | side-nav: more places, in groups, or a wide window |
| foot-bar, tabs | Does it go to another page? | foot-bar | tabs: another part of the same page |
| foot-bar, floating-button | Is it a place or an act? | foot-bar: a place | floating-button: the one act |
| any-colour, choice | Are there a few colours, and no other one is right? | choice: all are in sight | any-colour: each colour there is |
| stars, radio | Is it more or less of one thing? | stars: from poor to very good | radio: answers with no order |
| stars, slider | Are five steps enough? | stars | slider: ten, or a hundred |
| floating-button, page-head | Is the window wide, or the page short? | page-head: the action stands at the title | floating-button: a long page on a phone |
| floating-button, menu | Is it the one thing that most people come for? | floating-button | menu: a few actions of the same weight |
| two-lists, multiselect | Must one see all that is chosen, or its order? | two-lists: it takes half a page | multiselect: a field and a count |
| two-lists, own-columns | Is it about the columns of the table beside it? | own-columns: the table changes at once | two-lists: a choice that goes out with a form |
| two-lists, move-by-hand | Can a thing also be left out? | two-lists | move-by-hand: the order alone, by drag too |
| old-notes, history | Is it of one record? | history: it stands at the record, for all who see it | old-notes: what the app told this person |
| undo, several-notes | Are the steps of one work, in an order? | undo: the last one goes back first | several-notes: each brings back its own thing, in any order |
| undo, text-editor | Does a person only type? | text-editor: the browser takes back the typing | undo: all else that the tool does |
| undo, history | Is it for later days, or for others? | history: it tells who did what | undo: it is gone with the page |
| old-notes, several-notes | Does it lie over the page by itself? | several-notes: it comes, and can be taken back | old-notes: a person opens it, to read |
| several-notes, history | Must one find it next week? | history | several-notes: a note that is closed is gone |
| button-group, choice | Does one of them stay chosen? | choice | button-group: a press does something, and it is over |
| button-group, toolbar | Are there more than three? | toolbar: one stop of the keyboard | button-group |
| button-group, split-button | Does nearly everybody press the same one? | split-button: the others are in its menu | button-group: each of them is likely |
| time-field, field | Are there times that are offered, and others that are not? | time-field: they stand in a box | field: a native time input alone, for any minute |
| time-field, number-field | Is it how long, and not when? | number-field: 45 minutes | time-field: at 14:30 |
| time-field, choice | Are there more than seven times? | time-field | choice: all of them in one row |
| pick-in-levels, combobox | Does the person know its name? | combobox: they type three letters | pick-in-levels: they know the way to it |
| pick-in-levels, tree | Does it stay on the page while one works? | tree | pick-in-levels: it closes, and the value goes with a form |
| pick-in-levels, select | Is there more than one level? | pick-in-levels | select |
| product-menu, top-bar | Do the links stay in this app? | top-bar: its pages are always in view | product-menu |
| product-menu, menu | Do the entries lead to another place? | product-menu: links, by Tab | menu: actions, by the arrows |
| commands, combobox | Is something done, or is a value given to a form? | commands: it is done, and the list is gone | combobox: the value stands in its field |
| commands, menu | Is it about the whole app? | commands | menu: about the thing that it hangs on |
| commands, side-nav | Does a person know the name of what they want? | commands: a few letters are enough | side-nav: it shows what there is |
| tour, help-button | Is it said one time? | tour | help-button: it stays beside its field |
| tour, dialog | Must a person answer? | dialog | tour: one reads, and goes on |
| grey-forms, waiting | Is the place empty, and is the form of what comes known? | grey-forms | waiting: a sign and a line |
| grey-forms, progress | Is it known how much is done? | progress | grey-forms: only that it comes |
| cut-words, disclosure | Has what is away a title of its own? | disclosure: the title is the button | cut-words: one sees how the text begins |
| cut-words, fit | Is there room for a button? | cut-words: all of it can be read | fit: a name on a button or a tile gets smaller |
| cut-words, work-table | Is it a cell of a table? | work-table: one button shows all the long words | cut-words: one text with its own button |
| message-to-close, app-message | Is it true for the whole app? | app-message: one strip over all pages | message-to-close: beside the thing it is about |
| message-to-close, alert | May a person take it away? | message-to-close | alert: it stands there as long as it is so |
| message-to-close, toast | Must it wait until a person has read it? | message-to-close | toast: it goes away by itself |
| app-message, toast | Is it still so? | app-message: until it is over | toast: it is done |
| error-page, nothing-here | Is the page itself there? | nothing-here: it is there, and empty | error-page: it does not open |
| error-page, message-to-close | Is the rest of the page there? | message-to-close: beside the thing that did not work | error-page: in the place of all of it |
| error-page, app-message | Is it so for each page? | app-message: "No network" | error-page: this page alone |
| used-space, progress | Is a full bar good? | progress: the job is done | used-space: nothing more goes in |
| used-space, meter | Does it move many times in a second? | meter: how loud it is | used-space: how full it is |
| used-space, large-number | Is there a limit? | used-space | large-number: a number with no end |
| list-to-select, tree | Are there levels? | tree | list-to-select: one column |
| list-to-select, choice | Is it a list beside what it is about? | list-to-select: each row has room for a second line | choice: two to seven short values |
| list-to-select, row | Does one of them stay chosen? | list-to-select | row: read, or a link to a page |
| tree, side-nav | Are the levels as many as the things ask for? | tree: things of a person, and one is chosen | side-nav: pages of the app, two levels, each a link |
| tree, grouped-list | Can a group hold a group? | tree | grouped-list: one level, with the first rows always in view |
| tree, disclosure | Is it a list of names, to choose from? | tree | disclosure: one block with anything in it |
| two-panes, side-panel | Are both there all the time? | two-panes: a person says how large each is | side-panel: it comes for one thing, and goes |
| two-panes, tabs | Must a person see both at once? | two-panes | tabs: one at a time, with all of the room |
| upload, field | Is it a file? | upload: some files, with how far each is | field: words and numbers; also round one native file input |
| switch-field, switch | Is it saved with a form? | switch-field: nothing happens before Save | switch: at once |
| switch-field, checkbox | Would one say that it is on? | switch-field: "Messages, on" | checkbox: "I have read it", or some of a list |
| wide, table | Is it a drawing, with no rows and columns? | wide | table: the head and the names stay in view |
| stack, grid | Should all columns be as wide as each other? | grid: cells of one kind | stack: each thing as wide as it needs |
| grid, table | Has a column a name? | table | grid: cards or tiles |
| stack, prose | Is it running text? | prose | stack: blocks and components |

## Nothing here for it

| A person | Take | |
|---|---|---|
| picks a colour | native:input[type=color] | |
| picks one of some named values, and it waits for the bar | none | the queued switch knows only on and off |
| looks for a command by typing | none | a few commands behind a button are a menu |
| plays a keyboard of more than one octave | none | the handpan holds twelve notes |
