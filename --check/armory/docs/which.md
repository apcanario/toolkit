# Choose a component

[Actions (12)](#actions) [Inputs and selection (38)](#inputs-and-selection) [Navigation (17)](#navigation) [Layout and overlays (17)](#layout-and-overlays) [Lists and data (35)](#lists-and-data) [Feedback and status (18)](#feedback-and-status) [Reading and media (16)](#reading-and-media) [Music (7)](#music)

## Actions

### [Button](parts/button.md)

Something to do here and now, or a tool that stays on while a person works with it.

- A tap starts something on this page
- A tool stays on while a person works, and its word does not change
- An action that each person knows by its picture, in a row that has no room for its word
- It is the usual end of a task (Rather than [Danger](parts/danger.md): a form that means danger each day means nothing after a week)
- It sends the form that one fills in (Rather than [Floating button](parts/floating-button.md): that one belongs at the end of the form, where a person is when it is full)
- It is the only way to something that a person needs (Rather than [Long press](parts/long-press.md): nobody sees that a thing can be held)
- There is room for the two or three buttons (Rather than [Menu](parts/menu.md): what is behind a menu is not seen, and costs one more tap)
- There is one action (Rather than [Right click](parts/right-click.md): a menu with one item is a tap too many)
- There are two actions (Rather than [Split button](parts/split-button.md): two buttons are both seen, and need one press each)
- There are one or two buttons (Rather than [Toolbar](parts/toolbar.md): a row of its own needs three or more; two buttons have their two stops and need no name for the group)
- It waits for a server (Rather than [Queued switch](parts/queued-switch.md): a button has `aria-busy` for work that takes a time that nobody knows)
- It is a tool in a row of tools, and a person puts it away after the work (Rather than [Switch](parts/switch.md): a button with `aria-pressed` is a tool in the hand; a switch is a setting that is still there tomorrow)
- It does something and the address stays (Rather than [Link](parts/link.md): a person opens a link in a new window, copies it and sends it: nothing of that works with "Save")
- It does something else than go (Rather than [Tag](parts/tag.md): a tag with a cross has one act, and its words have none)
- A button does something (Rather than [Grey forms](parts/grey-forms.md): it says itself that it is busy)
- A button does its work in a moment (Rather than [Progress](parts/progress.md): the button itself can say that it is busy)
- The wait belongs to one button, and is short (Rather than [Waiting](parts/waiting.md): the button can say that it is busy, and then nothing new comes into the page)

### [Button group](parts/button-group.md)

Two or three actions for one thing, side by side as one, and only one of them at a time.

- A person decides about one thing: approve it, send it back, or decline it
- A press takes a moment on the server, and a second press on its neighbour would do harm
- Two or three buttons answer one question, such as approve and decline (Rather than [Button](parts/button.md): while one of them works the others wait, and with no room all of them go under each other)

### [Copy](parts/copy.md)

A text with a button that puts all of it on the clipboard.

- A person takes a prompt or a command to another program
- A code is typed somewhere else, and a mistake costs time
- It copies a text that stands beside it (Rather than [Button](parts/button.md): that component says that it is done, and selects the text when the browser refuses)
- The text to copy is words and no code, as a prompt or a coupon (Rather than [Code block](parts/code-block.md): words wrap, and code does not)
- The person needs the text on the same computer (Rather than [Qr code](parts/qr-code.md): one press puts it on the clipboard)

### [Danger](parts/danger.md)

The button for what cannot be taken back, with what goes away and the way back beside it.

- A tap deletes a thing for good, and all that is in it
- What it does cannot be taken back (Rather than [Button](parts/button.md): it has another form and another place than the button that one taps each day)
- It is one action that cannot be taken back (Rather than [Button group](parts/button-group.md): it has a form and a place of its own, so nobody presses it by habit)
- The change cannot be taken back, as a price that all customers see (Rather than [Edit in place](parts/edit-in-place.md): here to leave the field is to save it)
- There is one such button on the page, at its end (Rather than [Small question](parts/small-question.md): the words stand in the page and nothing has to open)

### [Floating button](parts/floating-button.md)

The one thing that most people come to a page for, always in reach at the foot of the window.

- A list is long, people read it on a phone, and the usual next step is to begin a new one
- There are a few things to begin with, and each is as likely as the others
- It does something and goes nowhere (Rather than [Foot bar](parts/foot-bar.md): a person who looks for a place must not send or write something)

### [Long press](parts/long-press.md)

Hold a thing for half a second to get what else can be done with it; a key does the same.

- A tap has its meaning already, and a second, rarer one is needed on the same thing
- Small screens with no room for a button in each row
- One thing has a second, rarer action, and there is no room for another button (Rather than [Button](parts/button.md): a button does one thing at a tap; that component adds what a hold does)
- A hold does one single thing, and opens no menu (Rather than [Right click](parts/right-click.md): it says that a thing was held, and the app does the rest)

### [Menu](parts/menu.md)

A few actions for one thing, behind one button.

- One record has five things that one can do with it, and there is room for one button
- A view has some settings that are on or off, and one changes them now and then
- A button in a row of a table opens what one can do with that row
- One button stands for five actions (Rather than [Button](parts/button.md): each action has its word there, and the row stays short)
- There are five actions for one thing (Rather than [Menu bar](parts/menu-bar.md): one button is enough, and takes less room)
- No button in the thing opens the same menu (Rather than [Right click](parts/right-click.md): nobody sees that a right click does something. Write the button first; then this component comes round it)
- No way is more usual than the others (Rather than [Split button](parts/split-button.md): one button with one name opens all of them, and none looks like the right one)
- There is room for one button and not for a row (Rather than [Toolbar](parts/toolbar.md): a menu shows its words when one asks for them; a row shows them always)
- A tap does something, and no value stays (Rather than [Select](parts/select.md): a select keeps what one chose and sends it with the form)
- The commands are all about one thing on the page (Rather than [Commands](parts/commands.md): they hang on that thing, and there are few enough to read)
- The entries do something, and lead nowhere (Rather than [Product menu](parts/product-menu.md): those are actions, and a menu has the arrows for them)
- The entries do something and lead nowhere (Rather than [Side nav](parts/side-nav.md): an action has no page that one could be on)
- It opens a menu of commands that closes after a tap (Rather than [Disclosure](parts/disclosure.md): a details stays open after a tap in it, and has no role of a menu)
- It is a list of actions alone (Rather than [Popover](parts/popover.md): there the arrows go from item to item, and a screen reader says how many there are)
- It is a short list of what one can do with one thing, on a screen with a mouse (Rather than [Sheet](parts/sheet.md): the menu opens at its button and goes away with the choice; on a phone the sheet has more room)
- The actions are for one row (Rather than [Act on many](parts/act-on-many.md): it hangs on the button of that row)

### [Menu bar](parts/menu-bar.md)

A row of names with a menu behind each: all that a program can do, in one place.

- An editor or another tool has twenty or more commands, and a person looks for one of them by its kind
- A person knows the same row from the programs of a computer, and uses the tool all day
- A program has twenty or more commands of some kinds (Rather than [Menu](parts/menu.md): a row with a name for each kind, and a menu behind each)

### [Right click](parts/right-click.md)

The menu of a thing opens where the mouse is, with a right click, a key or a hold.

- A person works through a long list with the mouse, and does something with many of its lines
- Each row of a table has a menu at its end, and the mouse is far from there
- An app on a desktop, where people know the right click from other programs
- The hold opens a menu that a button opens too (Rather than [Long press](parts/long-press.md): it opens that menu at the finger, at the mouse and by key, with no code of the app)

### [Split button](parts/split-button.md)

One main action, and an arrow beside it with the other ways to do the same thing.

- Most people send now, and some want it tomorrow, or with a copy
- A place has room for one button, and the job has three ways to end
- One is what most people want, and the others are ways to do the same (Rather than [Button group](parts/button-group.md): one button is seen, and the rare ways are in its menu)

### [Toolbar](parts/toolbar.md)

The tools that a person needs often for one thing, in one row; what does not fit is in a menu at its end.

- A plan or a text has five or more tools that a person takes again and again, and they stand over it
- Some tools do a thing and some stay on, and all are of the same page
- There are three or more tools for one thing, side by side (Rather than [Button](parts/button.md): the keyboard passes them in one step, and what has no room goes into a menu)
- There are four tools or more for one thing (Rather than [Button group](parts/button-group.md): the keyboard passes them in one step, and what has no room goes into a menu)
- A person takes them again and again, and there is a row for them (Rather than [Menu](parts/menu.md): a tool in the row is one click; only what does not fit stands in its menu)
- The same few tools are used again and again (Rather than [Menu bar](parts/menu-bar.md): one press and not two, and each tool is seen)
- A person marks many things first, and then acts on all of them (Rather than [Right click](parts/right-click.md): the menu here is of one thing alone)
- The actions are different things, as print and delete (Rather than [Split button](parts/split-button.md): a person looks for another thing under its own name, and not behind an arrow of this one)
- An app has five commands (Rather than [Commands](parts/commands.md): all of them are seen, and nobody has to learn a key)
- The entries do a thing and show no panel (Rather than [Many tabs](parts/many-tabs.md): a tool changes the thing and not what one sees of it)
- The row has tools for the thing that is open (Rather than [Top bar](parts/top-bar.md): those go when the page goes; what stands here is the same on each page)
- There are many tools that a person uses again and again (Rather than [Page head](parts/page-head.md): it is one stop of the keyboard, and only what has no room leaves the row)
- The tools are for the whole page and always there (Rather than [Act on many](parts/act-on-many.md): it has no number, and it never waits for a tick)
- The tools are for a drawing or a text (Rather than [Table bar](parts/table-bar.md): there are no rows to count and no filters)

### [Undo](parts/undo.md)

The steps of a whole tool go back and come again, one by one, by two buttons and by the keys.

- A person makes something in many small steps, such as a plan or a drawing, and tries things out
- The steps are of many kinds, in a field, on a drawing and in a list, and one order holds all of them
- A person makes something in many steps, and goes back over some of them in their order (Rather than [Several notes](parts/several-notes.md): one order for the whole tool, and it goes forward again too. A note brings back its own thing alone)

## Inputs and selection

### [Any colour](parts/any-colour.md)

A field for any colour: one types its code or its name, or picks it by hand in a box beside it.

- A person knows the code of the colour, and it must be that one
- A drawing, a label or a shop needs a colour that nobody can foresee

### [At name](parts/at-name.md)

A field where a person names somebody or something while they write: a sign opens a list, and the name stands in the text.

- A message is for somebody, and the app has to tell them
- A note is about a thing that the app knows, such as an order
- Somebody has to be named in the text and told (Rather than [Text editor](parts/text-editor.md): it knows the people; here a name is only a word)

### [Checkbox](parts/checkbox.md)

A thing in a form that is on or off, or some of a few things. It counts when the form is sent.

- A person picks some of a few things, and a form sends them
- A person ticks what is done in a list
- Some of them can be on, and each needs a line of words (Rather than [Choice](parts/choice.md): a button in a row has room for one or two words)
- There are up to about ten answers (Rather than [Multiselect](parts/multiselect.md): all of them are in sight, and nothing opens)
- It waits for a person who taps Save (Rather than [Queued switch](parts/queued-switch.md): nobody knows when that is: a bar comes by itself, and soon)
- More than one can be on (Rather than [Radio](parts/radio.md): a radio that is on goes off only when another one goes on)
- It is one thing that is on or off (Rather than [Radio](parts/radio.md): two radios with yes and no are one box)
- A person picks some of them, not one (Rather than [Select](parts/select.md): a list where one picks many needs a key that is held, and nobody finds it)
- A yes is enough: "I have read this" (Rather than [Signature](parts/signature.md): one press, and nobody has to draw)
- A person agrees to something in a form, or ticks what is true (Rather than [Switch](parts/switch.md): "I have read it" is ticked, and not turned on)
- A person agrees to something, or ticks what is true (Rather than [Switch field](parts/switch-field.md): "I have read it" is ticked, and not turned on)
- A person picks some of a list (Rather than [Switch field](parts/switch-field.md): a list of ticks is read faster, and one box can lead the others)
- There are seven things or fewer (Rather than [Two lists](parts/two-lists.md): all of them are in view, and a tick is the whole work)
- There are five things to say yes or no to (Rather than [Pick rows](parts/pick-rows.md): a set of boxes with one that leads: no line for many)
- One wrong step does harm, as in a plan of medicines (Rather than [Step grid](parts/step-grid.md): one stroke turns many steps, and nothing asks)

### [Choice](parts/choice.md)

A few named values, all in sight: a person picks one of them, or some of them, and it counts at once or goes with a form.

- One of two to seven short values is on, and the others stay in sight
- Some of them can be on at the same time
- A list is made shorter by group, level or form
- A setting has two values, and each has a name of its own
- A form asks for one of a few short values, or for some of them, and sends them
- One of some buttons stays chosen (Rather than [Button](parts/button.md): a person must hear how many there are and which one it is)
- One of them stays chosen (Rather than [Button group](parts/button-group.md): a person must hear which one it is, and its value can go out with a form)
- One of some values stays chosen (Rather than [Toolbar](parts/toolbar.md): a person must hear how many there are and which one it is, and there an arrow chooses)
- There are a few colours, and no other one is right (Rather than [Any colour](parts/any-colour.md): all of them are in sight, and one press is enough)
- A few short values stand beside each other, and each acts at once (Rather than [Checkbox](parts/checkbox.md): a box and its words need a line of their own)
- There are up to about seven answers (Rather than [Combobox](parts/combobox.md): all of them are in sight, and one tap is enough)
- Nearly all take the same few spans: today, this week, this month (Rather than [Date range](parts/date-range.md): one press is enough. Put this component behind the last answer, "Other days")
- There are two to five steps, and each has a name (Rather than [Dial](parts/dial.md): a knob hides the names of the places that it is not on)
- There is one group with two to five choices (Rather than [Facets](parts/facets.md): a sheet, chips and a line with a number are too much for one tap)
- All good answers are known, and there are up to about seven (Rather than [Field](parts/field.md): to pick is faster than to type, and nobody can write it wrong)
- There are three or four groups and nothing else to filter (Rather than [Filter rail](parts/filter-rail.md): all of them have room as buttons, and one tap less)
- It is about units, a currency or a country (Rather than [Language](parts/language.md): the words stay in the same language, and nothing has to hold the place)
- One of the next three days is right (Rather than [Month](parts/month.md): all of them are in sight, with their names)
- A few words are turned on and off over a list (Rather than [Multiselect](parts/multiselect.md): one tap each, and one sees at once which are on)
- There are five answers or less (Rather than [Number field](parts/number-field.md): all of them are in view, with one press for each)
- It is one of some named values, and it can count at once (Rather than [Queued switch](parts/queued-switch.md): this component knows on and off only)
- The values are short, stand beside each other and act at once (Rather than [Radio](parts/radio.md): it is the same group with less place, and a tap acts now; radios have room for words, and `required`)
- There are five spans or less, and each has a name (Rather than [Range slider](parts/range-slider.md): "under 20 €" is one press)
- There are two to about seven answers, and they fit on the page (Rather than [Select](parts/select.md): all of them are in sight, and one tap is enough)
- There are two to five steps, and each has a name (Rather than [Slider](parts/slider.md): then all names are in sight, and one tap is enough)
- The two values have names of their own (Rather than [Switch](parts/switch.md): "Light" and "Dark": nobody can say which of them is "on")
- There are up to about seven answers (Rather than [Tag field](parts/tag-field.md): with `data-many` all of them are in sight, one tap each, and a form sends them too)
- A person can also choose "as the system" (Rather than [Theme](parts/theme.md): three answers do not fit in a button that turns)
- There are two or three times to choose from (Rather than [Time field](parts/time-field.md): all of them are seen, and one press is enough)
- It sets a value and shows no panel (Rather than [Tabs](parts/tabs.md): one of many with no panel is a radio group)
- One of them stays chosen (Rather than [Card](parts/card.md): a card has no state that says which of them it is. The items of a choice can hold a picture)
- It sets a value (Rather than [Tiles](parts/tiles.md): an open panel is no value, and a value that a second tap takes away surprises)
- There are two to seven short values, side by side (Rather than [List to select](parts/list-to-select.md): they need no column of their own)
- One of the lines is chosen, as a setting (Rather than [Row](parts/row.md): `aria-current` says where a person is, and not what they picked)
- A person turns filters on and off in one row (Rather than [Tag](parts/tag.md): all of them stay in view there; a tag that is taken away is gone)
- It picks some things for a next step (Rather than [Tick row](parts/tick-row.md): many of a set that a button then uses are choices)
- The choice sets a colour or a size of the thing (Rather than [Gallery](parts/gallery.md): that is a value; let the listener change the picture)
- The thing has a few good places, as the four corners (Rather than [Handles](parts/handles.md): one press on a name is quicker than a drag, and each result is a good one)
- One picks one of the pictures, and it stays chosen (Rather than [Picture dictionary](parts/picture-dictionary.md): here a tap shows a sign and chooses nothing)
- The page says right or wrong (Rather than [Questions](parts/questions.md): a person must choose an answer then, and the app must know the right one)
- The fields are choices that stay (Rather than [Bands](parts/bands.md): a hit is not a choice: nothing stays chosen)
- The fields are choices of a form (Rather than [Handpan](parts/handpan.md): a hit is not a choice: nothing stays chosen)
- The places are answers of a form (Rather than [Radar](parts/radar.md): a ring round a list of answers says that they repeat, and they do not)
- It is one group of things with no order in time (Rather than [Step grid](parts/step-grid.md): a grid of one row says that the third one comes after the second)
- The lanes are commands or answers (Rather than [Touch pad](parts/touch-pad.md): a lane hears a finger that slides through; a command wants one clear tap)

### [Combobox](parts/combobox.md)

One of many known answers, found by typing some letters of it.

- A form asks for one of hundreds: a customer, a product, a town
- The answers are on a server and come late
- The answer is one name and no text (Rather than [At name](parts/at-name.md): nobody has to know a sign, and what is none of the names is held back)
- A person picks one of many from a list that gets shorter under the input (Rather than [Field](parts/field.md): it has the list, its keys, and the value that goes out. A field alone can make a list on the page shorter)
- The sign opens a list or a calendar (Rather than [Field extras](parts/field-extras.md): a list has its own keys and is heard as a list. For a day there is the component date)
- One of the found things becomes the value of a form (Rather than [Find all](parts/find-all.md): a tap opens a row here and does not choose it)
- One answer is right (Rather than [Multiselect](parts/multiselect.md): its words stand in the field, and the list closes when it is picked)
- A person knows the name and can type it (Rather than [Pick in levels](parts/pick-in-levels.md): three letters are quicker than three levels)
- A person looks for one of hundreds by its letters (Rather than [Select](parts/select.md): this list goes to the first letters and does not get shorter; that one does)
- One answer is right (Rather than [Tag field](parts/tag-field.md): its words stand in the field, and there is nothing to take away)
- A value goes into a form (Rather than [Commands](parts/commands.md): it stands in the form, says when it is wrong, and its value goes out)
- A person looks for one of hundreds and knows its name (Rather than [Tree](parts/tree.md): some letters find it wherever it lies; here one has to know the way)
- One field finds no answer (Rather than [Nothing here](parts/nothing-here.md): its list has a line for it)

### [Date](parts/date.md)

One day: typed as in any field, or picked from a month that opens beside it.

- A form asks for a day, and some people know it and others want to see the week
- Some days are not free, and one who types such a day must be told
- There is one day (Rather than [Date range](parts/date-range.md): it has one field, and one press picks the day)
- It is a date (Rather than [Field](parts/field.md): one types the day, or picks it from a month beside the field)
- A person knows the day already, such as a date of birth (Rather than [Month](parts/month.md): typing is the shortest way, and the month waits behind a button)
- It is one field of many in a form (Rather than [Month](parts/month.md): a month takes the room of eight fields)
- A day must be chosen, and not a time (Rather than [Time field](parts/time-field.md): a time has no day)

### [Date range](parts/date-range.md)

A first and a last day: two fields to type in, and one calendar where two presses pick both.

- A person asks for what happened in some days: a report, a list of bookings
- A thing has a first and a last day, as a holiday or a stay
- There is a first and a last day (Rather than [Date](parts/date.md): one calendar picks both, and the last day is not before the first)
- It is a first and a last day (Rather than [Field](parts/field.md): one calendar picks both, and the last day is not before the first)
- There is a first and a last day (Rather than [Month](parts/month.md): two presses pick both, and the days between them are marked)
- The two are days (Rather than [Range slider](parts/range-slider.md): a day has a name and a place in a week, and a line shows neither)
- A first and a last day belong together (Rather than [Time field](parts/time-field.md): it holds the last one behind the first one)
- One date is picked, or a first and a last one (Rather than [Plan](parts/plan.md): a calendar shows the days of the week and which ones are not free)

### [Dial](parts/dial.md)

One amount that a finger drags up and down while something sounds or moves: a knob, a number that one can type too, or a fader.

- Some amounts of one sound stand side by side, and a person turns them while it plays
- A number is found by ear and not known before, and it is always in sight (number)
- The levels of some voices stand side by side, each with what sounds now (fader)
- A number is found by ear or by eye, and not known before (Rather than [Field](parts/field.md): a drag tries many values in one move)
- A number in an instrument, that one drags (Rather than [Number field](parts/number-field.md): it is changed while something sounds or moves, and sends nothing with a form)
- Some of them stand side by side and are turned while it sounds (Rather than [Slider](parts/slider.md): a dial takes a drag from any place on it, and a touch alone changes nothing; a tap on a slider jumps)
- It stands up, with the level of a sound beside it (Rather than [Slider](parts/slider.md): the fader has a place for the meter, and its track is as long as the drag)
- It sets a number: how many, how fast (Rather than [Pager](parts/pager.md): a drag goes far, and after a tap one can type the number; a pager says at which one a person is)
- A person sets a value by turning (Rather than [Breath ring](parts/breath-ring.md): nothing here is set: the ring is read)
- A person sets it and sees it sound (Rather than [Meter](parts/meter.md): the fader has a place for this meter beside its track)
- One value is set by a drag up and down (Rather than [Bands](parts/bands.md): a fader keeps its value; a band sounds and is gone)
- A person sets a value (Rather than [Handpan](parts/handpan.md): a hit has no value that stays)
- A person sets one value on a round scale (Rather than [Radar](parts/radar.md): a radar holds a set of marks and no value)
- A person sets the values (Rather than [Strip](parts/strip.md): nobody can touch a strip)
- It is one amount, or two that are set one after the other (Rather than [Touch pad](parts/touch-pad.md): on a pad nobody can hold one amount still while the other one moves)

### [Edit in place](parts/edit-in-place.md)

A value that stands in the page as words: a press makes a field of it, and one key gives the old value back.

- A person reads a record most of the time, and changes one value of it now and then
- Each value is saved alone, and nobody waits for a Save at the end of the page
- The value is read most of the time, and changed now and then (Rather than [Field](parts/field.md): it stands there as words, and a press makes this part of it)
- One value on a page changes now and then (Rather than [Cells to edit](parts/cells-to-edit.md): it has its label over it, and a button to save)
- One person writes one note about a record, and changes it later (Rather than [Comments](parts/comments.md): one text needs no names and no thread)

### [Facets](parts/facets.md)

A filter over a list: several groups at once, with how many things are left at each choice before one taps it.

- A list is too long to read, and its things differ in several ways at once
- A person must see before the tap if a choice leads to something
- What is on must be seen, and taken away one by one, when the groups are out of view
- A long list gets short with some groups of choices at the same time (Rather than [Choice](parts/choice.md): it says at each choice how many are left, before the tap)
- The things are of one kind, and differ in several ways (Rather than [Find all](parts/find-all.md): a person who has no word can still choose; and each choice says how many are left)
- Several conditions at the same time make a list shorter, with the number of hits beside each (Rather than [Multiselect](parts/multiselect.md): here nobody sees how many there are of each)
- It is settings that one filters a list with (Rather than [Side panel](parts/side-panel.md): it counts what is left, and writes it for an address)
- A person picks the filters (Rather than [Table bar](parts/table-bar.md): take both: the bar shows what is on, and facets has all the choices with their numbers)

### [Field](parts/field.md)

Words or a number that a person types, with its name, a hint, and an error that says how to repair it.

- A person gives a thing its name, or changes it
- The words of the person are the content
- A few words are repaired in a small sheet
- A list gets shorter while a person types
- A person changes the text first (Rather than [Copy](parts/copy.md): then it is a field; the copy component can stand round it)
- Any words are right, and a list would only help (Rather than [Combobox](parts/combobox.md): words that are no answer are an error here)
- A person knows the number and writes it, in a form (Rather than [Dial](parts/dial.md): a field has a hint and an error, and nobody has to find out that one can drag)
- The values go out together (Rather than [Edit in place](parts/edit-in-place.md): a field is open at once, and its value waits for the button of the form)
- A person knows the name of the thing (Rather than [Facets](parts/facets.md): one word is quicker than groups; a field can also be one of the groups here)
- Nothing fixed stands beside the input (Rather than [Field extras](parts/field-extras.md): it is the same with one element less)
- The words beside it explain something (Rather than [Field extras](parts/field-extras.md): a sentence is a hint and stands under the input)
- A person looks for one thing by its name (Rather than [Filter rail](parts/filter-rail.md): a search is faster than a filter)
- It is one short list, under about 30 lines (Rather than [Find all](parts/find-all.md): all of it is in view: a field over the list makes it shorter)
- A person writes a value, and nothing is looked for (Rather than [Find all](parts/find-all.md): nothing has to stand under it)
- There is one value (Rather than [Form](parts/form.md): its error stands beside it, and a list of one line says the same again)
- It is written with digits and is no number: a phone, a card, a post code, a year of birth (Rather than [Number field](parts/number-field.md): one more is no answer there, and a number loses the zero at its start)
- A person chooses the word and keeps it, as a password (Rather than [One time code](parts/one-time-code.md): it must be hidden, and a password manager fills it; a code is seen and used one time)
- A number that one reads off a card, a bill or a parcel (Rather than [One time code](parts/one-time-code.md): it is long and has spaces that people type, and the phone would offer a code of a message for it)
- The words are the answer, and they are kept (Rather than [Search](parts/search.md): a sign that empties it stands too near to what a person wrote)
- A person knows the value and writes it faster than they find it (Rather than [Select](parts/select.md): a year of birth is four keys, and a list of a hundred lines)
- Only the name is needed, as text (Rather than [Signature](parts/signature.md): a picture of a name cannot be searched or read aloud)
- A person knows the number (Rather than [Slider](parts/slider.md): to hit 1987 on a line of 300 px takes luck)
- One must know what went wrong (Rather than [Stars](parts/stars.md): two stars say that it was bad, and not why. Ask for a word beside them)
- A few sentences are enough (Rather than [Text editor](parts/text-editor.md): a text area asks nothing of the server, and nobody thinks about the form of a short note)
- Each minute is as likely as the next one: when a train left, when a pain began (Rather than [Time field](parts/time-field.md): the native time input alone is enough, and a list of 1,440 times helps nobody)
- Each person needs the words to fill in the field: a format, a limit (Rather than [Help button](parts/help-button.md): its hint is always there, and nobody has to look for it)
- It says what is wrong with a value (Rather than [Tooltip](parts/tooltip.md): an error stays until it is repaired)
- A person looks for one thing by its name (Rather than [Sphere](parts/sphere.md): a search is faster; the ball shows ten names at a time)
- A person looks for one thing by its name (Rather than [Thread](parts/thread.md): a closed year does not show what is in it)
- One value is wrong (Rather than [Alert](parts/alert.md): the words belong to the input: there they are read with it)
- One value in a field is wrong (Rather than [Message to close](parts/message-to-close.md): the words belong to the input, and they are read with it)
- A value is not right (Rather than [Toast](parts/toast.md): the error must stay, beside the value, until it is repaired)
- The answer is written (Rather than [Questions](parts/questions.md): a text needs a field)
- A person types a number (Rather than [Handpan](parts/handpan.md): a form wants a value that one can read and correct)
- The two amounts are exact numbers, such as a width and a height (Rather than [Touch pad](parts/touch-pad.md): a finger is about 40 px wide)

### [Field extras](parts/field-extras.md)

A field with something fixed beside what one types: a unit as € or kg, or a button that shows the password.

- A number has a unit, and a person must not wonder which one or type it
- A person types a password and wants to see if it is right
- A unit or a button that shows the password stands beside the input (Rather than [Field](parts/field.md): it stands in this component, round the input, and the rest is the same)
- A price or a weight has its unit in the line, or is typed with a comma (Rather than [Number field](parts/number-field.md): that is an input of text: it takes 12,50 and 12.50 in each browser, and shows the unit)

### [Filter rail](parts/filter-rail.md)

Which groups are seen, in one short row of marks; a tap opens the list in which one turns them on and off.

- Five to twelve groups are seen at the same time, and which are on must be seen all the time
- A person looks at one group alone, and then wants all back
- Five or more groups are on or off over one picture, and the row must stay one line of a phone (Rather than [Choice](parts/choice.md): it shows a small mark for each, and the names and counts in a list that opens)

### [Find all](parts/find-all.md)

One field that looks through different kinds of things, and shows what fits in groups by kind while a person types.

- A person does not know in which place a thing is
- How many of each kind there are must be seen before one opens something
- A person opens some of them one after the other, and comes back to the list
- It finds pages or rows, and no value stays (Rather than [Combobox](parts/combobox.md): a hit there opens its place)
- A person has a word and does not know of which kind the thing is (Rather than [Facets](parts/facets.md): it looks through all kinds at the same time, and shows each in a group)
- The words look through things of more than one kind (Rather than [Field](parts/field.md): what fits stands under it in groups, each with its count)
- A person looks for one record and knows its name (Rather than [Huge table](parts/huge-table.md): some letters are faster than a scroll through thousands)

### [Form](parts/form.md)

Many fields that go out together, in groups, with a list at the top of what is missing or wrong.

- A record has more fields than one sees at once, and a wrong one can stand out of view
- Some fields must be filled in and some need not
- A person fills in all of it, one after the other (Rather than [Edit in place](parts/edit-in-place.md): each value would need one press more, and each would be saved alone)
- There are many of them that go out together, and a wrong one can be out of view (Rather than [Field](parts/field.md): it puts the fields in groups, and has a list of what is wrong with a way to each field)
- There are one or two steps, or all fields fit on a screen or two (Rather than [Form steps](parts/form-steps.md): groups under each other need no press, and one sees all that is asked)
- It has some groups of fields, or more than about seven (Rather than [Dialog](parts/dialog.md): a page of its own has an address and room, and no key closes it by accident)
- A person changes the facts (Rather than [Record facts](parts/record-facts.md): a field looks like one that can be written in; this is only read)
- A field is filled in wrong (Rather than [Error page](parts/error-page.md): it leads to the field, and what was written stays)

### [Form steps](parts/form-steps.md)

A long form in three steps or more, one after the other, with a line that says which are done.

- A long task has sections that come in an order, and each one asks for the answers of the one before
- A person who is new to it would be put off by all fields at once
- It is long because it has steps that come in an order (Rather than [Form](parts/form.md): it stands round this component, shows one step at a time and asks for its answers before the next one)
- The steps must be done in an order (Rather than [Doors](parts/doors.md): each strip here can be opened at any time)
- A person fills in one step after another (Rather than [Tour](parts/tour.md): a tour takes nothing in, and is gone when it is closed)
- It is a form with some sections, done in five minutes (Rather than [Ladder](parts/ladder.md): a form with steps holds what one types and says what is wrong)
- A person fills in a form in steps (Rather than [Reader](parts/reader.md): a form must hold a person back at a mistake)

### [Language](parts/language.md)

Two to five languages of one page: a tap changes all words at once, and the line that a person reads stays where it is.

- A page has all its text in two languages, and a person goes from one to the other to compare or to learn
- A person is in the middle of a long text when they see that the other language is better
- A page is read aloud, and the voice must change with the words

### [Month](parts/month.md)

The days of one month in the page, to pick one from.

- A person looks for a day that suits, and sees which ones are free: a visit, a delivery
- The day is the main thing on the page, and there is room for it
- The day is the main thing on the page (Rather than [Date](parts/date.md): it is open from the start, and one press is enough)

### [Multiselect](parts/multiselect.md)

Some of many known answers in one field, each with a tick, found by typing some letters.

- A form asks for some of hundreds: the customers of a report, the towns of a tour
- A list is made shorter by some of its owners, and there is room for one field
- There are more than about ten (Rather than [Checkbox](parts/checkbox.md): there some letters find each one, and the number stands at the field)
- A person picks some of them (Rather than [Combobox](parts/combobox.md): one value goes out here; there the list stays open and each has its tick)
- Many things are chosen (Rather than [Pick in levels](parts/pick-in-levels.md): here the box closes with the first one)
- A person picks ten or more, and how many is what counts (Rather than [Tag field](parts/tag-field.md): the field stays one line there, with the number in it; here it would grow over half the page)
- The order does not count, and a few are chosen (Rather than [Two lists](parts/two-lists.md): a field with a list is a tenth as high, and says the same)
- A person picks some of a list of words, for a form (Rather than [Pick rows](parts/pick-rows.md): it is one field, and it needs no table)

### [Number field](parts/number-field.md)

A field for a number that a person types, or changes a little with minus and plus.

- A person says how many of a thing: boxes, guests, days
- A number has a least and a most, and a person goes a little up or down from where it is
- It is how many of a thing, and one more or one less is a likely answer (Rather than [Field](parts/field.md): it has a minus and a plus, and stays between the least and the most)
- It is a number that one changes a little with minus and plus (Rather than [Field extras](parts/field-extras.md): it counts in steps between a least and a most; a unit is then in the label)
- How many of a thing (Rather than [One time code](parts/one-time-code.md): a code is no number: it can begin with a zero, and one more is no answer)
- A person knows the two numbers (Rather than [Range slider](parts/range-slider.md): to hit 1250 on a line of 300 px takes luck. Two fields, "From" and "To")
- It is how long something takes (Rather than [Time field](parts/time-field.md): 45 minutes is a number and not a time of the day)

### [One time code](parts/one-time-code.md)

A field for the short code that comes in a message or from an app.

- A person signs in, and a code comes to the phone or stands in an app for codes
- A person proves that an address or a number is theirs, before the first order
- It is a short code that came in a message or stands in an app for codes (Rather than [Field](parts/field.md): it stands in this component, shows a cell for each character, and takes a paste of all of it)

### [Pick in levels](parts/pick-in-levels.md)

One thing that stands under others, such as a street in a town in a country: a person goes in level by level.

- A person knows the way to the thing better than its name: country, town, street
- The levels are large, and each one comes from the server when it is asked for

### [Queued switch](parts/queued-switch.md)

On or off, but not yet: a tap chooses, one sees that it waits, and it turns at the next bar (measure) of the music.

- A voice comes in or goes out on the beat, and the tap can come early
- Some voices wait for the same bar, and each says so
- It turns a thing on or off, and that waits for the next bar of the music (Rather than [Button](parts/button.md): a button has no picture for "it waits")
- It is on or off, and it waits for the next bar of the music (Rather than [Choice](parts/choice.md): a choice counts at once)
- It changes at the next bar of the music and not now (Rather than [Switch](parts/switch.md): a switch that is on and does not sound yet is a lie; that component shows "it waits")
- An instrument is on or off as a whole, from the next bar on (Rather than [Step grid](parts/step-grid.md): one switch for it, and not eight steps)

### [Radio](parts/radio.md)

One of a few answers, with all of them in sight and words beside each.

- A person picks one of a few answers in a form, and each needs some words
- Only one of them can be on (Rather than [Checkbox](parts/checkbox.md): two boxes that turn each other off do what nobody expects of a box)
- A form must have an answer, and none is chosen at the start (Rather than [Choice](parts/choice.md): radios have required, and the browser stops the form; a choice has no error of its own)
- Each answer needs some words before one can pick it (Rather than [Select](parts/select.md): an option has one short line, and it is out of sight until one opens the list)
- The answers are no steps from bad to good (Rather than [Stars](parts/stars.md): a star says more or less of one thing, and nothing else)
- The two values have names of their own (Rather than [Switch field](parts/switch-field.md): "By post" and "by hand": nobody can say which of them is "on", and both go out with the form)
- It is an answer in a form (Rather than [List to select](parts/list-to-select.md): radios go out with the form and can be required; this value is for the page alone)

### [Range slider](parts/range-slider.md)

A least and a most on one line, each with a thumb of its own.

- A person makes a list shorter by a price, a size or an age, from this to that
- About right is enough, and one sees the list change with it
- It is a range of amounts, as a price (Rather than [Date range](parts/date-range.md): about right is enough there, and a day is exact)
- A person sets a range, as a price from and to (Rather than [Facets](parts/facets.md): a choice is on or off. A range with two ends is a component of its own)
- A least and a most, and about right is enough (Rather than [Number field](parts/number-field.md): one sees the whole span, and two drags set it)
- A person picks a least and a most on one line (Rather than [Slider](parts/slider.md): there is one thumb here, and two sliders with a name each can cross)

### [Search](parts/search.md)

Words that a person looks for in a list or a site, with a button that takes them away again.

- A list gets shorter while a person types
- A person types in it, as in a search over a list (Rather than [Toolbar](parts/toolbar.md): the arrows go from tool to tool, and in a field they go from letter to letter: let the field stand beside the row)
- Letters make a list on the page shorter (Rather than [Combobox](parts/combobox.md): the list stays there, and nothing is picked)
- The words look for something and are not kept (Rather than [Field](parts/field.md): it has a button that empties it, and says how much was found)
- The button empties what one looks for (Rather than [Field extras](parts/field-extras.md): it has that button, and says how much was found)
- A person looks for one thing whose name they know (Rather than [Pagination](parts/pagination.md): nobody knows on which page it is)
- A person looks for one record by its name (Rather than [Filter rules](parts/filter-rules.md): a word is quicker than a rule)
- There is a search and nothing else (Rather than [Table bar](parts/table-bar.md): it says by itself how many there are)

### [Select](parts/select.md)

One of many known answers, from a list that the browser opens.

- A person picks one of many things that have names, in a form
- A person picks a value that goes out with a form (Rather than [Menu](parts/menu.md): a menu does something; a select has a value, a label and an error)
- A person sets a value, and it stays (Rather than [Split button](parts/split-button.md): an item here does its work at once)
- The colour stands for a thing, such as a kind of work (Rather than [Any colour](parts/any-colour.md): one looks for the name of the thing, and the app has the colour)
- There are more than about seven, or the list grows (Rather than [Choice](parts/choice.md): the component shows all of them and has no way to fold or scroll)
- There are up to about thirty, and a person knows their order (Rather than [Combobox](parts/combobox.md): the browser has the list, and on a phone its own wheel)
- Only the month or the year counts (Rather than [Date](parts/date.md): a day that nobody knows would have to be made up)
- It is one of a few named values (Rather than [Edit in place](parts/edit-in-place.md): one press shows the values and the next one picks: words in between would only cost a press)
- All good answers are known, there are many, and one list with all of them is enough (Rather than [Field](parts/field.md): the browser shows the list, and goes to the letters that one types)
- A person picks the unit (Rather than [Field extras](parts/field-extras.md): a unit here is fixed: write a select beside the field, with a label of its own)
- All of it is one short list (Rather than [Pick in levels](parts/pick-in-levels.md): with one level there is no way to go)
- There are more than about seven, or the list grows (Rather than [Radio](parts/radio.md): a long column of circles pushes the rest of the form away)
- A person picks one of many known answers (Rather than [Search](parts/search.md): a search can find nothing, and a list cannot)
- It sets one of many values (Rather than [Many tabs](parts/many-tabs.md): it shows no panel, so a list that opens is enough)
- There is one thing to filter by (Rather than [Filter rules](parts/filter-rules.md): a list with "all" on top needs no rule)

### [Signature](parts/signature.md)

A person writes their name by hand, or types it, and the app gets a picture of it.

- A name by hand is to stand on a paper: a contract, a delivery, a permission
- Somebody signs on the phone of another person, at a door or a desk

### [Slider](parts/slider.md)

One amount between a least and a most, which a person sets on a line, in a list of settings.

- More or less of one thing, and the exact number does not matter
- A long list of amounts, one to a line, each with its name and its value
- One sees or hears the change while the finger moves
- A person drags over a long range and should feel how far the value went, without a look at it (ticks)
- The theme shows that a finger is on the slider (ticks)
- A person sets how strong one thing is (Rather than [Any colour](parts/any-colour.md): it is one number and no colour)
- The values are steps of one amount, from less to more, and there are more than five (Rather than [Choice](parts/choice.md): a person drags to a place and does not read ten words)
- It stands in a list of settings, one to a line (Rather than [Dial](parts/dial.md): a line shows both its ends, a tap goes there, and each person knows it)
- More or less of something, with no exact number (Rather than [Field](parts/field.md): nobody knows that a sound is at 43)
- About the right amount is enough, and one sees or hears it change (Rather than [Number field](parts/number-field.md): a finger finds the place faster than some presses)
- There is one amount (Rather than [Range slider](parts/range-slider.md): a second thumb asks a question that nobody has)
- A person sets how hard it is (Rather than [Role rows](parts/role-rows.md): the rows are read: no step can be chosen)
- A person sets the value (Rather than [Meter](parts/meter.md): a meter takes no finger and no key)
- A person sets the amount (Rather than [Used space](parts/used-space.md): nobody can pull this bar)
- A person sets an amount (Rather than [Compare](parts/compare.md): the line here changes nothing but what one sees)

### [Stars](parts/stars.md)

One to five stars: a person gives them, or reads what others gave.

- People say in one press how good a thing was, and others read it before they buy
- A list shows how well each thing did, with a number that one can compare

### [Switch](parts/switch.md)

One setting with a name that is on or off, and that acts at once.

- A setting of the page is on or off, and one sees at once what it does
- A thing in a list stays there and counts or does not count
- An effect is in the sound or not, and it stands beside the dials of the other effects
- It is a setting that has a name and is on or off (Rather than [Button](parts/button.md): a switch shows both states and says "on" or "off"; a pressed button looks like a tool in the hand)
- It acts at once, with no form to send (Rather than [Checkbox](parts/checkbox.md): a person who ticks a box looks for the button that saves it)
- It is only on or off (Rather than [Choice](parts/choice.md): "On" and "Off" as two buttons take two places to say one thing)
- The value is on or off (Rather than [Edit in place](parts/edit-in-place.md): one press does it, and there is nothing to type)
- It is one setting that is on or off (Rather than [Filter rail](parts/filter-rail.md): a rail of one mark says nothing)
- Each setting acts at once (Rather than [Form](parts/form.md): there is nothing to send, so nothing can be wrong when it is sent)
- It can turn at once (Rather than [Queued switch](parts/queued-switch.md): a wait with no reason looks like a fault)
- It works at once, with nothing to save (Rather than [Switch field](parts/switch-field.md): a person who turns it on looks for what changed; that one tells the app at each turn)
- It stands in a list of settings (Rather than [Theme](parts/theme.md): a switch says on and off beside its name)
- It turns a thing on (Rather than [Disclosure](parts/disclosure.md): to open a place is not to turn a thing on)
- It turns something on that works from then on (Rather than [Tick row](parts/tick-row.md): a switch says on and off; a line through the words says that it is over)
- A person turns it on and off (Rather than [State](parts/state.md): nobody can press a state)

### [Switch field](parts/switch-field.md)

A setting in a form that is on or off, and is saved when the form is sent.

- A form has a setting that stays on or off after it is saved, among fields that are saved with it
- "on" and "off" are the words that a person would say for it
- It is a setting of which one says that it is on or off, and the form saves it (Rather than [Checkbox](parts/checkbox.md): "Messages, on" is how a person says it; a tick says that something is true or agreed)
- It is yes or no (Rather than [Stars](parts/stars.md): five steps ask for an answer that nobody has)
- It is a setting that counts only after a tap on Save, or a form sends it (Rather than [Switch](parts/switch.md): a switch acts at once and sends nothing with a form; that one is saved with the rest)

### [Tag field](parts/tag-field.md)

Some of many known answers in one field, each as a tag with a cross in the field itself.

- A person picks some of a long list, and must see each one while they go on, and take one back with one press
- The order is to type, pick, type, pick, and the last one was wrong
- Several names are the answer (Rather than [At name](parts/at-name.md): each stands as a tag that one can take away)
- What is picked must stand in the field as tags with a cross (Rather than [Multiselect](parts/multiselect.md): it is this field with a tag for each; here the number and the names stand at the field, and it stays one line)
- One picks many things in a field and sees them in it (Rather than [Tag](parts/tag.md): there the tags stand in the field, and a list under it has the next ones)

### [Text editor](parts/text-editor.md)

A field for a longer text with headings, lists, bold words and links, with its tools in a bar over it.

- People write a text that others read, and it needs headings or lists to be found through
- People paste from a mail or a text program, and the form of the text has to stay
- It is one text that a person writes (Rather than [Undo](parts/undo.md): the browser takes back the typing there, letter by letter, and knows the place in the words)

### [Theme](parts/theme.md)

A button that turns a page from dark to light and back, and begins at what the system asks for.

- A person reads for a long time, and the light of the room is not the one of the system
- Each page of a site has the same button in its top bar
- It is one button in a top bar that turns the page from dark to light (Rather than [Switch](parts/switch.md): there is no room for a name and a state there, and it begins at what the system asks for)

### [Time field](parts/time-field.md)

A time of the day: typed as in any field, or taken with one press from the times that are free.

- A person books a time, and only some times are offered: a pick-up, a visit, a call
- The times come in steps, such as each half hour, and typing them is slower than a press
- A time is asked for, and no day (Rather than [Date](parts/date.md): a day has no hours)

### [Two lists](parts/two-lists.md)

What is there on one side, what a person chose from it on the other, and the way between them.

- A person takes some of many things, and must see all that is chosen while they choose
- The order of what is chosen counts, as with the columns of a report

### [Upload](parts/upload.md)

A place for files, to pick or to drop, and a row for each one that says how far it is and what became of it.

- A person adds bills, pictures or papers to a record, some at a time
- Files take a while to go, or can fail on their way
- A person gives one picture or one paper, and sees it before it goes
- It is a file, and more than one can come (Rather than [Field](parts/field.md): it has a row for each, and says how far it is)
- The signature is there already, as a file (Rather than [Signature](parts/signature.md): it takes the picture as it is)
- Files are on their way to a server (Rather than [File preview](parts/file-preview.md): it says how far each one is. With one file it shows this tile in its place)
- Files come from outside the page (Rather than [Move by hand](parts/move-by-hand.md): it takes what is dropped from another window)
- The files are still to come (Rather than [Page strip](parts/page-strip.md): the strip has pages that are there already)

## Navigation

### [Breadcrumbs](parts/breadcrumbs.md)

Where a page stands in an app, and the way back up, in one line over its heading.

- A record stands three levels down or more, and a person came to it from a search or from a link
- A person goes from one record up to its list, or to what the list belongs to

### [Commands](parts/commands.md)

One field that finds each command and each page of an app and runs it, opened by a key from anywhere.

- A person works in the app all day, and the hands stay on the keyboard
- There are more pages and commands than a menu can show, and a person knows the name of what they want
- There are more than about twelve, or a person looks for a command by typing (Rather than [Menu](parts/menu.md): a few letters find it among all of them, with no mouse)
- A person knows what the command is called (Rather than [Menu bar](parts/menu-bar.md): a few letters find it at any depth)
- One looks for a thing to go there (Rather than [At name](parts/at-name.md): the list opens with a key from everywhere, and nothing is written)
- A person looks for a command, as in a menu (Rather than [Find all](parts/find-all.md): a row says where a thing is, and a command does something)

### [Contents](parts/contents.md)

A list of links to the places of one page, that marks the place where a person reads.

- A long page has headings, and a person jumps between them
- The list stands beside the text and goes with it
- The links lead to the headings of one page (Rather than [Side nav](parts/side-nav.md): it follows the reading, and this menu does not)
- A list of the headings of a long text (Rather than [Skip link](parts/skip-link.md): it is seen by all, and leads to more than one place)
- The names are headings of one long page (Rather than [Tabs](parts/tabs.md): all of the text stays there, and the list goes along with the scroll)
- The links lead to the headings of one page (Rather than [Top bar](parts/top-bar.md): it follows the reading, and this bar does not)
- The page is read in one go (Rather than [Reader](parts/reader.md): a list of the places is enough; steps would cut it for nothing)

### [Continue](parts/continue.md)

A link back to the last page that a person read, or a way to begin when there is none.

- A course has many pages, and a person comes back after days
- The same button says how to begin the first time
- It goes back to the page that a person left days ago (Rather than [Link](parts/link.md): the address changes with each page that is read, and before the first one there is another way)

### [Doors](parts/doors.md)

A few panels side by side: one is open, and the others stay in view as strips with their names.

- Two to seven things of the same weight, and a person looks into one after the other
- The panels stand in a row that means something, as rooms, floors or steps of a work, and one should see what is before and after
- The row of them says something, as rooms or floors, and one should see what stands before and after the open one (Rather than [Tabs](parts/tabs.md): each panel opens beside its own name, and the others stay in view as strips)

### [Drawer](parts/drawer.md)

The menu of a site with many pages: a panel at the side on a phone, a list that is always there on a wide screen.

- A site has more pages than a top bar can hold, in groups
- The same list stands beside the text on a wide screen
- The entries are the pages of the site (Rather than [Menu](parts/menu.md): a page is a link: one opens it in a new window, and it says which one is open)
- On a phone, beside the button with the three lines (Rather than [Menu bar](parts/menu-bar.md): two places to look for the way: a person opens both and finds half in each. Put what is needed into the drawer, and leave this row away under about 600 px)
- The entries are pages (Rather than [Toolbar](parts/toolbar.md): a page is a link, and a tool is no way through a site)
- The links go to other pages (Rather than [Contents](parts/contents.md): this component measures places of the page that is shown)
- It is a site or a course to read, with hundreds of pages (Rather than [Side nav](parts/side-nav.md): nobody knows a picture for each of them, so a rail says nothing; a list of words does)
- It is the way through a site with many pages (Rather than [Sheet](parts/sheet.md): a person goes on from it and answers nothing; on a wide screen it is a list in the page)

### [Foot bar](parts/foot-bar.md)

The three to five main places of an app, in a bar at the foot of a phone.

- People go to and fro between a few places all day, with the phone in one hand
- The main menu at the side has no room on a phone, and its first places are used most

### [Link](parts/link.md)

Words that take a person to another place: a page, a part of a page, another site.

- A tap goes to a page with an address of its own
- A thing in a list has a page of its own
- A tap goes to another page or another address (Rather than [Button](parts/button.md): a link can be opened in a new window, copied and sent; a button cannot)
- Each button goes to another page (Rather than [Button group](parts/button-group.md): a page can be opened in a new window, and a button cannot)
- Each page has its own address (Rather than [Pager](parts/pager.md): two links do it with no script, and can be opened in a new window)
- Each view is a page with its own address (Rather than [Tabs](parts/tabs.md): the library never changes the address; a row of links in a nav does)
- A tap goes to a page with the details (Rather than [Disclosure](parts/disclosure.md): a page has an address and room for a long text)
- It is long, or somebody sends its address to another person (Rather than [Sheet](parts/sheet.md): a page has an address, and the way back of the browser goes to the place before)
- The details are as long as a page, or somebody sends their address (Rather than [Side panel](parts/side-panel.md): a page has an address and the whole width)
- A tap on it opens a page (Rather than [Tag](parts/tag.md): a tag goes nowhere)

### [Many tabs](parts/many-tabs.md)

Tabs that are more than the row has room for: the rest is in a menu at its end, and the chosen one is always seen.

- A record has six to twelve views of the same thing, and the window can be narrow
- Which views there are changes with the record or with the person, so nobody knows if they fit
- The parts of the list have names, as the letters or the months (Rather than [Pagination](parts/pagination.md): a person goes to a name; a number says nothing of what is there)
- The names do not fit in one row at 320 px (Rather than [Tabs](parts/tabs.md): this component has no way to scroll or fold a row, so words are cut; that one puts the rest into a menu)

### [Pager](parts/pager.md)

One on, one back: a person goes through things in their order and sees at which one they are.

- Pages of the same kind, and how many there are changes with the data
- Days or weeks, with a first one and no last one
- Chapters that one reads in their order
- A person goes one on or one back, and looks at each (Rather than [Slider](parts/slider.md): a drag passes over ten of them before one sees the first)
- It leads to the page before and the page after (Rather than [Breadcrumbs](parts/breadcrumbs.md): that way goes on, and this one goes up)
- It goes to the next page of a row (Rather than [Continue](parts/continue.md): next is not where one was)
- One goes through a few things in their order: days, steps, chapters (Rather than [Pagination](parts/pagination.md): one on and one back is all that it needs, with the name of the place between)
- The views are steps that come in an order (Rather than [Tabs](parts/tabs.md): tabs say that any order is right)
- The pages come in an order (Rather than [Trail reader](parts/trail-reader.md): a link leads anywhere; nobody sees that there are five pages and that this is the second)
- It holds many equal things that one turns through (Rather than [Wide](parts/wide.md): a frame does not say how many there are)
- The rows come from a server, page after page (Rather than [Grouped list](parts/grouped-list.md): the button shows all that is left, one time)
- A person goes on page by page (Rather than [Line in place](parts/line-in-place.md): here there is one line that counts, and no place in an order)
- A person goes through pages one by one, now (Rather than [Ladder](parts/ladder.md): the ladder shows a way of months; a pager turns a page)
- The pictures come in an order, as the pages of a story (Rather than [Gallery](parts/gallery.md): small pictures say that any order is right)
- It is one set of three to seven pictures in their order (Rather than [Picture dictionary](parts/picture-dictionary.md): a search and groups are too much for what one sees with some taps)
- It turns through pictures or records (Rather than [Reader](parts/reader.md): a pager counts and draws nothing)

### [Pagination](parts/pagination.md)

The pages of a long list: one on, one back, the numbers, a page that is far, and how many rows a page has.

- A list has more rows than one reads at a time, and a person comes back to the same place
- The server gives the rows page by page, and does not always know how many there are
- There are more than about thirty, or a person goes to the middle at once (Rather than [Pager](parts/pager.md): one tap is one step here; that one has the numbers, and a field for a page that is far)
- A person comes back to the same place, or sends somebody the address of it (Rather than [Huge table](parts/huge-table.md): a page has a number, and a place in a long scroll has none)
- Nobody knows how many rows there are (Rather than [Huge table](parts/huge-table.md): it can say that there is a next page and no more; here the bar at the side needs the number)
- There are more than 500 rows (Rather than [Work table](parts/work-table.md): take both: 50 rows on a page, and the server sorts)

### [Product menu](parts/product-menu.md)

A button in the head of an app that leads to the other products of the same firm.

- A person works in two or more products of one firm, and goes from one to the other in a day
- There are more products than a head has room for, and each person needs three or four of them

### [Side nav](parts/side-nav.md)

The main menu of an app at its side: in full, as a rail of pictures, or over the page on a phone.

- An app has more than seven main pages, or groups of them, and a person changes page all day
- A wide table needs the room of the menu, and the way to the other pages stays in sight
- It is the way between the main pages (Rather than [Breadcrumbs](parts/breadcrumbs.md): this line has only what stands over the page)
- A person must find it with no help: the first way to a page (Rather than [Commands](parts/commands.md): a menu shows what there is, and here one must know what to type)
- It is the menu of an app, and each main page has a picture that people know (Rather than [Drawer](parts/drawer.md): it can fold to a rail of pictures and leave its width to the page)
- There are more than five places (Rather than [Foot bar](parts/foot-bar.md): six words have no room beside each other, and in the menu they stand in groups)
- There are more than about twelve, or groups of them (Rather than [Many tabs](parts/many-tabs.md): most of them would be in the menu, where nobody sees that they exist)
- There are many pages in groups (Rather than [Product menu](parts/product-menu.md): it has room for them, and says where one is)
- There are more than about seven pages, or groups of them (Rather than [Top bar](parts/top-bar.md): a list at the side has room for groups; a row does not)
- It is the way through the app (Rather than [Side panel](parts/side-panel.md): that one is always there, and says which page is open)
- The first pane is the menu of the app (Rather than [Two panes](parts/two-panes.md): it folds to a rail of pictures, and lies over the page on a phone)
- The entries are the pages of an app (Rather than [Tree](parts/tree.md): a page has an address, so its entry is a link; here one chooses a thing and goes nowhere)

### [Skip link](parts/skip-link.md)

The first link of a page: by keyboard it leads past the navigation to the content.

- A page has a menu at its side, or a head with links, before its content
- Pages of a site begin with the same links

### [Tabs](parts/tabs.md)

Two or more views of the same thing, one at a time, in one place of the page.

- Groups of settings change one thing, and that thing stays in sight while a person goes from group to group
- One panel shows the settings of one voice at a time
- A small app has two or three main views of equal weight, with no address of their own
- A tap changes the panel under it (Rather than [Button](parts/button.md): the panel then has the name of its tab, and the keyboard stops one time at the row)
- Each button shows another panel (Rather than [Toolbar](parts/toolbar.md): the panel has the name of its tab; a tool changes the thing and not what one sees of it)
- A panel under it changes with it (Rather than [Choice](parts/choice.md): with tabs a screen reader hears that there is a panel, and its name)
- Each choice shows another view of the same thing (Rather than [Facets](parts/facets.md): a filter takes things away; it does not change what one sees of them)
- One of the groups is seen at a time (Rather than [Filter rail](parts/filter-rail.md): here several are on together)
- Any order is right (Rather than [Form steps](parts/form-steps.md): steps say that one comes after the other, and hold a person back until the answers are right)
- One place is shown at a time (Rather than [Contents](parts/contents.md): a scroll has nothing to follow then; for a text with an order take a reader)
- All names have room in one line over the panel, and the place of each says nothing (Rather than [Doors](parts/doors.md): names that lie are read faster than names that stand, and a tab takes no width from the panel)
- It shows another part of the same page (Rather than [Foot bar](parts/foot-bar.md): the bar goes to another page, and the way back of the browser comes back)
- It goes between views of one thing in one place (Rather than [Link](parts/link.md): the views have no address)
- There are two to five views with short names, and all fit at 320 px (Rather than [Many tabs](parts/many-tabs.md): a menu that never opens is code for nothing)
- There are two to five views, each has a name, and any order is right (Rather than [Pager](parts/pager.md): then all names are in sight, and a person goes to the one that they want with one tap)
- The entries change what one sees of one thing (Rather than [Top bar](parts/top-bar.md): a page has an address of its own, and a tab has none)
- One of some panels always shows (Rather than [Disclosure](parts/disclosure.md): here all can be closed, and an open one pushes the next heading down)
- It has some groups, and a person goes back and forth between them and the page (Rather than [Sheet](parts/sheet.md): a panel that stays in the page needs no opening and closing)
- One panel must always show (Rather than [Tiles](parts/tiles.md): here a second tap closes it, and then nothing is open)
- One looks at one pane at a time (Rather than [Two panes](parts/two-panes.md): each has all of the room, and nobody has to share it out)
- There are three worlds or more (Rather than [Sphere swap](parts/sphere-swap.md): one corner holds one ball. Tabs name all of them)
- One of the two has no links and no groups (Rather than [Sphere swap](parts/sphere-swap.md): only a ball can wait as a small ball)
- The sections have no order (Rather than [Reader](parts/reader.md): a reader says next and previous)

### [Top bar](parts/top-bar.md)

The head of an app: its name, its main pages, a search and some tools, in one row that stays.

- An app has two to seven main pages, and a person goes from one to the other all day
- A search, a help and the account are asked for on each page
- The entries are the pages of a site or an app (Rather than [Menu bar](parts/menu-bar.md): a page is a link: one opens it in a new window, and it says which one is open. It folds by itself where there is no room)
- There are seven pages or less (Rather than [Drawer](parts/drawer.md): a row of links in the top bar is seen; a menu is not)
- It is a window with a mouse (Rather than [Foot bar](parts/foot-bar.md): the foot is near to a thumb, and far from a mouse)
- Each view is a page with its own address (Rather than [Many tabs](parts/many-tabs.md): those are links; its pages fold too when there is no room)
- The links lead to the pages of this app (Rather than [Product menu](parts/product-menu.md): pages are seen all the time; what is behind a button is found by few)
- There are seven main pages or less, and no groups (Rather than [Side nav](parts/side-nav.md): a row takes no width from the page)
- The page has a `top-bar` (Rather than [Skip link](parts/skip-link.md): that bar has such a link in it as one of its elements, and two would say the same)
- It is for the whole app: its name, its pages, the search (Rather than [Page head](parts/page-head.md): that one is the same on each page, and stays in view)
- The tools are for the whole app (Rather than [Table bar](parts/table-bar.md): it stays on each page; this one goes with its table)

### [Trail reader](parts/trail-reader.md)

One place to read a page, go on by its links and come back, beside a list or a map that stays.

- Things point to each other, and a person walks from one to the next beside a list or a map
- A person comes back to a page and must find the place where they were
- The pages point to each other, in no order (Rather than [Pager](parts/pager.md): it goes on by the links in a page, and back through what was read)
- A person reads page after page, and the list behind it must stay in use (Rather than [Sheet](parts/sheet.md): the reader holds nobody, and knows the way back)
- What is in it has links from page to page (Rather than [Side panel](parts/side-panel.md): that one knows the way back, and the place in each page)
- A person goes on from the source to others, page after page (Rather than [Cited answer](parts/cited-answer.md): here each source opens and closes, and there is no way through them)

## Layout and overlays

### [Card](parts/card.md)

One thing on a ground of its own: a title, some words, one small fact. It is looked at by itself.

- A person picks from a few things, and each needs a sentence before one knows it
- A tap on it starts the thing
- The first page of an app shows its places, each with a picture and some words
- A tap opens the thing or starts it (Rather than [Choice](parts/choice.md): nothing stays chosen then: it is a link or a button on a card)
- Nobody chose it: it is one of many cards in a grid (Rather than [Picked card](parts/picked-card.md): this one takes the focus and has a way back)
- A tap leads to a page of its own, or starts something (Rather than [Tiles](parts/tiles.md): nothing opens here then, and a card can be a link)
- The thing is no file: an offer, a course, a place (Rather than [File preview](parts/file-preview.md): a card has a title and words of its own. This one has the name of a file and nothing to add)
- There are a few things, and each needs a sentence (Rather than [Row](parts/row.md): a row has place for a name and one fact)
- Each thing needs a sentence or a picture (Rather than [Table](parts/table.md): a sentence makes a column that nobody can read)
- A tap goes to a page of its own (Rather than [Task cards](parts/task-cards.md): a task card opens in the list and stays there)
- It is a thing in a list with a title and some words (Rather than [Alert](parts/alert.md): a sign says "look here", and after three of them nobody does)
- Some films stand side by side to be chosen (Rather than [Film](parts/film.md): a wall of stills with a button on each asks for a choice, and a card opens the page of one)

### [Dialog](parts/dialog.md)

A box in the middle that stops the page until a person answers or closes it.

- A person starts something new with a few fields, and then goes on where they were
- Something goes away for good, and a person must say yes before
- One box leads to a short question over it, and then back
- The buttons end a dialog (Rather than [Button group](parts/button-group.md): it has its own foot for them, and closes with them)
- It is the head of a box over the page or beside it (Rather than [Page head](parts/page-head.md): a dialog and a side panel have a name and buttons of their own; a page has one head)
- It is an app for a wide window, and the box asks or takes a few fields (Rather than [Sheet](parts/sheet.md): it stands in the middle, its buttons stay in view, and a click beside it never loses what was typed)
- A person must answer before anything goes on (Rather than [Side panel](parts/side-panel.md): nobody has to look at a panel: the page beside it goes on)
- Much is lost, or a person must read what goes away (Rather than [Small question](parts/small-question.md): the page waits, and a click beside it is no answer)
- Many ticked things go at once (Rather than [Small question](parts/small-question.md): it has room to say which ones, and that costs a slip of the hand more)
- The person cannot go on at all until they decide (Rather than [App message](parts/app-message.md): beside a strip the work goes on)
- The person must decide before anything goes on (Rather than [Message to close](parts/message-to-close.md): a message can be passed by)
- Nothing goes on before the person answers (Rather than [Several notes](parts/several-notes.md): nobody has to look at a note)

### [Disclosure](parts/disclosure.md)

A heading that opens more under it, in the place where it is, while the rest of the page stays in use.

- A list of things, each with its details, and a person opens the one that they want
- The first line says enough for most people, and the rest is for a few
- A line of a list opens in its place, and the one before it closes
- There is room for a button in the row (Rather than [Long press](parts/long-press.md): a row that opens shows what can be done)
- It only opens more settings under it (Rather than [Switch](parts/switch.md): to open a place is not to turn a thing on. When it does both, take a switch and a disclosure)
- A person wants two of them open at once, or none (Rather than [Doors](parts/doors.md): here one is always open, and only one)
- One block of a page opens and closes (Rather than [Drawer](parts/drawer.md): a drawer is for the way through a site)
- It opens more in the place where it is (Rather than [Link](parts/link.md): a link goes away from here)
- One block opens and closes (Rather than [Tabs](parts/tabs.md): tabs always show one panel)
- More of it opens in the same place (Rather than [Card](parts/card.md): nothing in a card is folded)
- It is more than three sentences (Rather than [Help button](parts/help-button.md): it pushes the page down, and one can read it beside what it is about)
- One block opens and closes at its own button (Rather than [Hidden controls](parts/hidden-controls.md): there the button stays and says what it does; here a touch anywhere acts)
- What opens belongs to the text and pushes it down (Rather than [Popover](parts/popover.md): this box lies over the page and covers what is under it)
- A person needs to see or use the page meanwhile (Rather than [Sheet](parts/sheet.md): the sheet covers the page and holds the focus; a disclosure opens beside the rest)
- A line or two are enough (Rather than [Side panel](parts/side-panel.md): they open under their row, and nothing gets narrower)
- The panel comes right under its own button (Rather than [Tiles](parts/tiles.md): the browser has that component, and it works with no script)
- What is away is a piece of its own, with a title (Rather than [Cut words](parts/cut-words.md): the title says what is in it before one opens it)
- Each group must open and close (Rather than [Grouped list](parts/grouped-list.md): here a heading is no button, and the first rows are always in view)
- The line is one thing of a list, and opens to show more of itself (Rather than [Line in place](parts/line-in-place.md): what comes here is what stands round it)
- There are no columns (Rather than [Open rows](parts/open-rows.md): one line of words and a text need no table)
- A line opens and shows more under it (Rather than [Row](parts/row.md): a row has no body and does not say that it is open)
- It is one text that folds, with no steps, no length and no level (Rather than [Task cards](parts/task-cards.md): the card has places that would stay empty)
- What opens is a text, a form or a picture (Rather than [Tree](parts/tree.md): here each line is one name; a disclosure holds anything)
- It is a text that a person opens, and nothing works (Rather than [Work steps](parts/work-steps.md): the line of now and the count would never be used)
- It is a note of the writer, and no source (Rather than [Cited answer](parts/cited-answer.md): a note opens in its place and is read with the text)
- One word in a text needs a line of help, there and now (Rather than [Glossary](parts/glossary.md): a person who has to leave the sentence does not come back to it)
- They are questions of visitors with the answers of the site (Rather than [Questions](parts/questions.md): the question itself opens then; here it stays in view and the answer is what one waits for)

### [Fit](parts/fit.md)

A name of one line that gets smaller until it is in its box, and is cut only at the smallest size that can be read.

- A person types the names, and the tile or button has a fixed place
- Large type in a narrow column
- The words of the button come from a person, and its place is fixed (Rather than [Button](parts/button.md): a long name is cut in a button; that component makes the words smaller until they are in it)
- It is a name on a button or a tile (Rather than [Cut words](parts/cut-words.md): there is no room for a second button, and a smaller size often is enough)

### [Help button](parts/help-button.md)

A small sign beside a name that opens a few words about it on a click, and keeps them there.

- A word in a form or over a column that some people do not know, and most do
- A person on a phone needs the same words as one with a mouse
- A person looks for help, or for a talk with someone (Rather than [Floating button](parts/floating-button.md): the corner is for the main action, and two things there lie over each other)
- The words help with one field, each time (Rather than [Tour](parts/tour.md): it stays there, and a person opens it when they need it)
- A word needs an explanation, and no machine is in it (Rather than [Machine mark](parts/machine-mark.md): this sign has one meaning, and it is lost when it stands for help too)

### [Hidden controls](parts/hidden-controls.md)

A surface whose controls go away so that a person sees what is under them, and come back at a touch.

- The thing to look at fills the screen and the controls lie over it: a scene, a video, a photo, a page to read
- The controls go by themselves after some seconds with no touch, and the app can say not now
- All controls go away so that a person sees what is under them (Rather than [Disclosure](parts/disclosure.md): here the button stays, and one block opens at it)
- The controls lie over a picture, and go away while nobody touches them (Rather than [Sheet](parts/sheet.md): a sheet lies over the page for one task, and waits until it is closed)

### [Page head](parts/page-head.md)

The top of one page: its name, how the thing on it stands, and what one can do with it.

- A page is about one thing, as an invoice, that has a state and some actions
- An app changes its pages itself, and a person who does not see the screen must hear that another one is there
- The window is wide, or the page is short (Rather than [Floating button](parts/floating-button.md): there is room for the action at the title, and nothing has to lie over the page)

### [Picked card](parts/picked-card.md)

What one of many things is, in a card beside them: its kind, name and line, what is near it, and what one can do.

- A person chose one of many things, and the rest must stay in view
- A person goes from a thing to a near one, and on from there
- It says what a person chose in a list, on a map or on a ball, and changes with the choice (Rather than [Card](parts/card.md): that one takes the focus, goes on to near things, and has a way back)

### [Popover](parts/popover.md)

A small box that hangs on its button, with more about it or some settings, while the page stays in use.

- Some settings of one list: which columns, which order
- More about one number or one name, with one thing to do
- The box holds words, a field or a form (Rather than [Menu](parts/menu.md): in a menu there are items alone: the arrows go from one to the next, and a field could not be typed in)
- A few settings hang on one button (Rather than [Dialog](parts/dialog.md): a click beside it closes it, and the page does not wait)
- A small box opens over the page and closes with a click beside it (Rather than [Disclosure](parts/disclosure.md): a disclosure pushes down what is under it, and stays open)
- There are settings or a job in the box (Rather than [Help button](parts/help-button.md): that one has a heading and a name, and its button says what a person does there)
- A small box beside its button is enough, and the page stays in use (Rather than [Sheet](parts/sheet.md): a click beside it closes it, and nothing of the page waits)
- There is something to type or to choose (Rather than [Small question](parts/small-question.md): here there is a yes and a no)
- There is a link or a button in it (Rather than [Tooltip](parts/tooltip.md): nobody can get to it: the words go when the focus leaves the control)

### [Sheet](parts/sheet.md)

One task or one question over the page, which waits under it until a person is done.

- All settings of a one-page app, which a person opens, changes and leaves
- Some choices that belong together come before one action
- A person must answer before something large goes away
- What one can do with one thing: rename it, copy it, throw it away
- The person stands in the middle of other work, and must answer now (Rather than [Danger](parts/danger.md): the page waits then; put this component into the sheet)
- Each choice needs a line that explains it (Rather than [Menu](parts/menu.md): a menu has short words; the sheet has room for them, and waits)
- Two or three fields that a person fills in without leaving the page (Rather than [Form](parts/form.md): the box holds them, and all are in view: their own errors are enough)
- A person must answer before they go on (Rather than [Drawer](parts/drawer.md): a sheet holds the focus and the page behind it is dead; a drawer is a way round)
- Settings of the page open for a moment, on each screen (Rather than [Drawer](parts/drawer.md): there is nothing to stand at the side, and a sheet is what the other settings use)
- A person must be done with it before the page goes on (Rather than [Trail reader](parts/trail-reader.md): the reader holds nobody: what is behind it goes on working)
- It is an app for a phone first (Rather than [Dialog](parts/dialog.md): it comes from below, where the thumb is; this one stands in the middle of a wide window)
- The page must wait until a person is done with it (Rather than [Disclosure](parts/disclosure.md): a disclosure has no end: nobody has to finish or to close it)
- The controls lie over the page for one task and then leave (Rather than [Hidden controls](parts/hidden-controls.md): a sheet holds the focus and has a way out that a person can see)
- The thing has more than a line: a text, a picture, a form (Rather than [Picked card](parts/picked-card.md): the card is as high as its few words; a sheet has room, and a page behind it)
- A person must answer before the page goes on (Rather than [Popover](parts/popover.md): a click beside this box closes it, and the answer is lost)
- The page is needed only when the box is closed again, on each screen (Rather than [Side panel](parts/side-panel.md): it covers the page, and gives the task all of the room)
- A person must finish something before the page goes on (Rather than [Tiles](parts/tiles.md): the page stays in reach here, and the focus is not held)
- The write needs a yes first (Rather than [Tick row](parts/tick-row.md): this row changes before the write)
- The person must answer before anything goes on (Rather than [Alert](parts/alert.md): an alert can be passed by)
- A person must answer before anything goes on (Rather than [Toast](parts/toast.md): a toast goes away by itself, and no answer is an answer then)

### [Side panel](parts/side-panel.md)

More about one thing at the side, while the page beside it stays in use.

- A person goes through a list and looks at one row after the other
- A short task needs what stands in the page: a note about what one reads there
- The page must stay in use: a person looks from the list to the details and back (Rather than [Dialog](parts/dialog.md): this box covers the page, and nothing under it can be pressed)
- A person looks at one row of a list after the other (Rather than [Sheet](parts/sheet.md): it stands beside the list, and the list stays in use)
- The second pane comes for one thing and goes again (Rather than [Two panes](parts/two-panes.md): it has a way to close it, and gives the page its width back by itself)
- A change asks for more than one value of a record (Rather than [Cells to edit](parts/cells-to-edit.md): a form beside the table has room for all of them, and saves them together)
- A person looks at one record at a time, and works in it (Rather than [Open rows](parts/open-rows.md): the rows stay where they are, and there is room for a form)

### [Small question](parts/small-question.md)

A small box beside the button that was pressed: it asks one time if a person means it.

- A thing of a list goes for good, and one sentence says what is lost
- The act needs a moment, and a person must see if it was done
- It cannot be taken back, such as a letter that is sent (Rather than [Undo](parts/undo.md): it asks before. A step that says it goes back and does not is worse than none)

### [Tiles](parts/tiles.md)

A few things side by side; one tap opens the whole of one in the same page, under all of them.

- A small shop shows all its products at a glance, and a person reads one at a time and does not leave the page
- A button shows and hides a section that does not stand next to it
- All panels can be closed, and a person sees the things first and then opens one (Rather than [Tabs](parts/tabs.md): one tab is always chosen, and its panel always shows)
- A few of them stand in a row, and the whole of one opens under the row (Rather than [Card](parts/card.md): the row stays as it is, and one place serves all of them)
- Some things stand side by side, and what opens needs the whole width under all of them (Rather than [Disclosure](parts/disclosure.md): a disclosure opens under its own heading, and pushes its neighbours out of their row)

### [Tooltip](parts/tooltip.md)

A few words about a control, while the mouse or the focus of the keyboard is on it.

- A button has a picture and no word: these words are its name
- A control has its word, and one short line more helps some people
- They are the name of a button with a picture, or one line about a control (Rather than [Help button](parts/help-button.md): those words come with the mouse and the focus, and need no button of their own)
- It is a few words about a control, with nothing to press (Rather than [Popover](parts/popover.md): that one needs no click, and comes with the focus)
- A button with a picture needs its name (Rather than [Tour](parts/tour.md): it is there at each visit, and a tour is seen one time)

### [Tour](parts/tour.md)

Small boxes that show a new person round: each stands beside one thing of the page and says what it is for.

- A person is in the app for the first time, and two or three things decide if they can work with it
- Something moved, and people who know the app look for it in the old place

### [Two panes](parts/two-panes.md)

Two parts of a page side by side, and a bar between them that a person moves to give one of them more room.

- A list or a tree stands beside what it chooses, and its names are short for one person and long for another
- A person wants all of the room for one pane for a while, and then the other one back
- One compares what is in two of them (Rather than [Doors](parts/doors.md): both are in view, and a bar says how large each is)

### [Wide](parts/wide.md)

A frame for a drawing that is wider than the screen: it scrolls sideways and says that there is more.

- A figure loses its words when it is made as small as a phone
- The start of a drawing is an empty margin, and a person must see the first box at once
- It is a drawing and has no rows and columns (Rather than [Table](parts/table.md): a drawing has no head that must stay in view)

## Lists and data

### [Act on many](parts/act-on-many.md)

One line that says how many are ticked, and has what can be done with all of them at once.

- A person has ticked some rows or pictures and does one thing with all of them
- It acts on rows that are ticked (Rather than [Floating button](parts/floating-button.md): it says how many, and has room for more than one act)
- It says how many rows are ticked (Rather than [Count](parts/count.md): there it is heard at each change, and beside it stands what one can do)
- A person picks many things and does one thing to all of them (Rather than [Several notes](parts/several-notes.md): then one note with one way back is for all of them, and not twenty notes)

### [Cells to edit](parts/cells-to-edit.md)

A table in which one types as in a sheet: go to a cell, write, and go on to the next one.

- Many values of the same kind change one after the other, as the prices of a week
- A person compares a value with the rows beside it while changing it
- A person changes the values in it (Rather than [Table](parts/table.md): one types in the cells there, and the arrows go from one to the next)
- A person writes in the cells (Rather than [Work table](parts/work-table.md): it stands round this table, and one types in the cells)

### [Chart](parts/chart.md)

Numbers of a table as lines, bars or points: a person sees their shape, and reads each one.

- A person asks how some numbers went over a time, and where one passed another
- The page says something about numbers, and a person wants to see if it is so
- Things with no order are compared, as five shops: take bars, and let them lie when the names are long
- A person asks if two numbers go together, as the degrees of a day and the drinks sold on it, or looks for the one that stands apart: take points
- How it went over a year is the point (Rather than [Large number](parts/large-number.md): one trend has two points in time, and a line shows all of them)
- Numbers went up and down over the time (Rather than [Plan](parts/plan.md): a bar here says from when to when, and not how much)
- How the numbers went over a time is the point (Rather than [Table](parts/table.md): a line shows it at once, and the chart has this table below it)
- The lines are numbers of the past that a person reads (Rather than [Bloom](parts/bloom.md): a chart has axes with words, and the numbers in a table)

### [Comments](parts/comments.md)

What people said about one thing, with the answers under it, and a field to say something.

- People talk about one record, and the talk must stay beside it
- Some words are for the own team alone, and the customer reads the others
- People talk about a thing, one after the other (Rather than [Text editor](parts/text-editor.md): it has who said it, when, and the answers)

### [Cut words](parts/cut-words.md)

A text that is cut after some lines, with a button that shows all of it.

- A note or a description of unknown length stands in a list or a record, and one reads most of them only in part
- A long name of a file must fit in one line, and its end says which one it is

### [Edit list](parts/edit-list.md)

A short list that a person keeps: each row is renamed in its place, moved, removed, and a new one is added at the end.

- A person sets up names that the app shows somewhere else, some to about twenty
- The order of the rows matters
- It is a list of names, and each can be moved and taken out too (Rather than [Edit in place](parts/edit-in-place.md): it has the rows, their order, and the way back for a row that went)
- There are some names in a list, and each can be written, moved and taken out (Rather than [Field](parts/field.md): one field knows no row, no order and no way back for a row that went)
- A few names in a list are written, moved and taken out (Rather than [Form](parts/form.md): it knows rows and their order; a form has fields that are known before)
- A person writes names that nobody knows yet (Rather than [Multiselect](parts/multiselect.md): words that are no answer are an error here)
- A person writes words that nobody knows yet (Rather than [Tag field](parts/tag-field.md): words that are no answer are an error here)
- A person puts things of the app in an order (Rather than [Upload](parts/upload.md): this place takes files of the device, and its rows do not move)
- A person renames the rows too, takes some away and adds new ones (Rather than [Move by hand](parts/move-by-hand.md): it has a field in each row, and two buttons are enough for a list that seldom changes its order)
- A person drags the lines into another order (Rather than [Row](parts/row.md): no component moves a line with a drag. That one has two buttons in the line, up and down, for a finger and for a keyboard)
- A person changes the names, the order or the number of the lines (Rather than [Row](parts/row.md): a row is read, and nothing in it can be written)
- A person writes names, changes them and moves them (Rather than [Tag](parts/tag.md): there the words can be changed, and each row has its place)
- A person changes the words or the order of the rows (Rather than [Tick row](parts/tick-row.md): a tick is the only thing that a tap can do here)

### [File preview](parts/file-preview.md)

One file as a tile: its picture or its first page, its name and its size, and a plain word when there is no picture.

- A record has some files, and one knows them by how they look: photos, papers, drawings
- A person has picked one file and wants to see that it is the right one before it goes
- The files are there already, and one looks at them or opens them (Rather than [Upload](parts/upload.md): it is the tile of one file, with no place to bring more)
- It is a file, with a name and a size and no words of its own (Rather than [Card](parts/card.md): it shows the picture or the first page, and says when there is none)
- They are files, and one looks for the right one by its name too (Rather than [Gallery](parts/gallery.md): each has its name and its size under it, and none is the large one)
- Many files, to find one (Rather than [Stage](parts/stage.md): a tile for each says which it is. The one that is chosen goes on the stage)

### [Filter rules](parts/filter-rules.md)

A filter that a person builds from rules with "and" and "or", and reads as one sentence.

- The question needs an "or": all that is open and large, and each one of this customer
- A filter is saved, and another person must understand what it does
- The filter needs an "or", or a person saves it (Rather than [Table bar](parts/table-bar.md): it is built from rules, and it is read as one sentence)

### [Grouped list](parts/grouped-list.md)

Rows under their headings, the first few of each group in view, and one button for each group that brings the older ones.

- Things wait in some groups, and the newest are what a person looks for
- One list in a sheet must stay short
- A list is long, and the first lines are always in sight (Rather than [Disclosure](parts/disclosure.md): a closed disclosure shows nothing of the list)
- The list is long and only the newest rows matter (Rather than [Edit list](parts/edit-list.md): this component shows all rows, each with its buttons)
- The list is long, and only the newest lines of each group matter (Rather than [Row](parts/row.md): rows alone are all in sight; that component shows the first of them and a button for the rest)
- There is one level of groups (Rather than [Tree](parts/tree.md): the first rows of each group stay in sight, and nobody has to open anything to see them)

### [History](parts/history.md)

What happened to one thing, in the order of time: who did what, and when.

- A person asks who changed a record, and when
- The last step still goes on, or one went wrong
- The first ones are enough, and a press brings the others
- One wants to read who changed what last week (Rather than [Undo](parts/undo.md): the steps here are gone when the page is closed)
- It is what happened, and nobody answers (Rather than [Comments](parts/comments.md): a line for each thing that happened, with no field)
- All is in one month or one day, and the hour matters (Rather than [Thread](parts/thread.md): one year is one disc: there is nothing to compare. A history has the time of each event)
- It is about one record: who changed it, and when (Rather than [Old notes](parts/old-notes.md): that stands at the record, and all people see the same)
- One wants to read next week what was done (Rather than [Several notes](parts/several-notes.md): a note that is closed is gone)

### [Huge table](parts/huge-table.md)

A table for thousands of rows, with no pages and no wait: only the rows that one sees are drawn.

- A person goes through thousands of records by eye, sorts them, and themes from one end to the other
- Rows are ticked all over a long list, and something is done with all of them
- A person wants to go from one end of the list to the other with no stop (Rather than [Pagination](parts/pagination.md): it is one list that one scrolls through, with the rows drawn as they come into view)
- A person goes through thousands of rows by eye, with no pages (Rather than [Work table](parts/work-table.md): it stands round this table, and draws only the rows that one sees)

### [Large number](parts/large-number.md)

One number that matters, large, with its name and how it changed.

- A person opens a page to see how things stand, before they look at a list
- The number leads to its list: seven late invoices, and a press shows them
- Some numbers come later than the page, or there is none yet
- One number says it, and how it stands now is the point (Rather than [Chart](parts/chart.md): a number is read faster than an axis)
- The number is what one came for (Rather than [Count](parts/count.md): it is large, has a name, and says which way it goes)
- There is no limit (Rather than [Used space](parts/used-space.md): a bar needs an end)

### [Line in place](parts/line-in-place.md)

One found line of a long record with its lines round it, and a button that brings more while it stays in view.

- A search finds one line of a log, minutes or a talk, and the line alone says too little
- More must come over the line and under it, and the eye must not lose it
- One line of a long text was found, and a person wants what stands round it (Rather than [Pager](parts/pager.md): the line stays in view and more comes on both sides; there are no pages)

### [List to select](parts/list-to-select.md)

A list in which one row is chosen, and the page shows what that row is about.

- A list stands beside what it is about: messages and the one that is open, customers and their facts
- A person goes from one to the next and back, and must see at each moment which one it is
- They stand in a column beside what they are about, and each has a second line (Rather than [Choice](parts/choice.md): a button of a choice has room for one or two words, and an arrow chooses at once)
- There are more than about seven (Rather than [Doors](parts/doors.md): the strips take the room of the open one, and names on their side are slow to read)
- One of the rows is picked, and the page shows it (Rather than [Move by hand](parts/move-by-hand.md): there a press chooses, and here it takes the row in the hand)
- One of the lines is chosen, and the page beside it is about that one (Rather than [Row](parts/row.md): it holds which one is chosen, and one goes through it with the arrows)
- There are no levels (Rather than [Tree](parts/tree.md): a screen reader hears a list there, and not a tree with one level)

### [Move by hand](parts/move-by-hand.md)

A list whose order a person makes: each row is dragged by its handle, or moved by a press or by key.

- The order is a decision of a person, and it says what comes first: the work of a day, the stops of a van
- A person changes the order often, and by more than one place
- All of them stay, and the order alone changes (Rather than [Two lists](parts/two-lists.md): it has one list, and one can drag)
- Only the order changes, and by more than a place or two (Rather than [Edit list](parts/edit-list.md): a handle to drag, and one key to the top)
- The rows are words, and each goes up or down (Rather than [Page strip](parts/page-strip.md): a list says more of each, and it needs no picture)
- Only the order counts, and no day is known (Rather than [Plan](parts/plan.md): it moves a row up or down, and asks for no date)
- Rows go into another order (Rather than [Handles](parts/handles.md): a row has a number in the list, and no place in px)

### [Open rows](parts/open-rows.md)

Rows of a table that show more below them: an arrow before the name opens the row, and one stays in the table.

- Each record has more than its columns hold, and a person compares some of them
- What is below a row comes from a server, when somebody asks for it
- What opens is a text or a list, and has not the same columns (Rather than [Table in levels](parts/table-in-levels.md): what is below a row there is as wide as the box)

### [Own columns](parts/own-columns.md)

The columns of a table as one person wants them: wider or narrower, in another order, and some of them away.

- A table has more columns than one person needs, and each person needs others
- People come back to the same table each day and want it as they left it
- It is about the columns of the table on this page (Rather than [Two lists](parts/two-lists.md): there the table changes at once, and one sees what one did)
- It is the order of the columns of a table (Rather than [Move by hand](parts/move-by-hand.md): it moves the cells with their head, and does the widths too)

### [Page strip](parts/page-strip.md)

The pages of a document, small and beside each other, to put in order, to turn and to delete.

- A scan or a document has pages in the wrong order, upside down, or too many
- A person knows a page by how it looks, and does one thing with some of them
- The rows are pages, and one knows them by how they look (Rather than [Move by hand](parts/move-by-hand.md): small pages stand beside each other there, and are turned and deleted too)

### [Person](parts/person.md)

A person or a firm as a small picture, or as the letters of the name when there is no picture.

- A list or a record says who did it or who has it, and one looks for the same face again
- Some people are on one thing, and there is no room for all the names

### [Pick rows](parts/pick-rows.md)

Rows that a person ticks, one, some or all of them, to do one thing with all of the ticked ones.

- A person does the same thing with 5 or 500 records, and picks them by eye
- The list has pages, and what is ticked on page 1 counts on page 3
- One must compare facts of each before one picks (Rather than [Two lists](parts/two-lists.md): it is a table with ticks: a list has one name for each)
- The ticks are in a table (Rather than [Act on many](parts/act-on-many.md): it has this line in it, and keeps the ticks)
- A person picks some of them, to do one thing with all (Rather than [List to select](parts/list-to-select.md): it has ticks, and a line for what can be done)
- Records are ticked, and compared by their values (Rather than [Page strip](parts/page-strip.md): a table has their columns, and it can sort)
- A person does the same thing with many rows at once (Rather than [Work table](parts/work-table.md): it is this component with ticks, and one line for all of the ticked rows)

### [Plan](parts/plan.md)

Pieces of work as bars on a line of time: a person sees what comes when, and moves a bar to other days.

- A person asks what is done when, what lies side by side and what comes after what
- Some people share the work of some weeks, and the days are still moved about
- Some pieces of work each have a first and a last day, and one sees them together (Rather than [Date range](parts/date-range.md): it has a bar for each, on one line of time)
- The rows have days, and what counts is when each one is done (Rather than [Move by hand](parts/move-by-hand.md): it shows the days, and there a bar is moved to others)
- A period of time gets longer or goes to other days (Rather than [Handles](parts/handles.md): it has one way to go, along the days)

### [Record facts](parts/record-facts.md)

All that is known of one thing, as names with their values: one customer, one order.

- A person opens one record and reads its facts: when, how much, who
- Some facts are not known yet, and one is long
- The number is one of the facts of a record (Rather than [Large number](parts/large-number.md): a price is read beside the day and the customer, and none of them is louder)

### [Role rows](parts/role-rows.md)

Who does what in a thing that people do together, and how hard each one works, on one scale for all.

- Two or more people do one thing, and one of them works harder than the other
- The steps of the scale need a word of their own that a person must learn
- It is how hard a task is, or how sure a value (Rather than [Stars](parts/stars.md): stars are heard as praise)

### [Row](parts/row.md)

One line of a list: a name, and one small fact at the other side. The eye goes down the names to find one.

- A list of things of one kind, each with a time, an age or a count
- The parts of a long thing, with a mark at the one where a person is
- A word and what it means, in a long list
- There are many, and a person looks for one by its name or its number (Rather than [Card](parts/card.md): in lines the names stand under each other, and the eye goes down; cards make it jump)
- The rows are there to be read (Rather than [Edit list](parts/edit-list.md): a field says that the words can change)
- All rows have the same weight (Rather than [Grouped list](parts/grouped-list.md): steps or an index must not hide their end)
- Each row leads to a page with an address (Rather than [List to select](parts/list-to-select.md): that is a link: it opens in a new window too, and the browser knows the way back)
- There are many things with one fact each (Rather than [Record facts](parts/record-facts.md): a list is read from top to bottom)
- Each row has one value and no scale (Rather than [Role rows](parts/role-rows.md): with no scale the marks and the key say nothing)
- There are less than 30 things (Rather than [Sphere](parts/sphere.md): all of them can be read in a list)
- There is one fact for each thing (Rather than [Table](parts/table.md): a list is read faster, and it fits on a phone)
- There is one fact for each thing (Rather than [Work table](parts/work-table.md): a list is read faster, and it fits on a phone)
- Each thing has more than a line, and opens (Rather than [Glossary](parts/glossary.md): here nothing opens: all that one reads is in the list)

### [Sphere](parts/sphere.md)

A ball of linked things in a few groups, that a person turns by hand to walk from one thing to the next.

- A person looks round with no question in mind, and goes from a thing to what is linked to it
- The groups, and how full each is, must be seen at a glance
- What a link says matters, and not only that there is one: each has a word on its arc
- Some things are there and some are only planned, and one must see it with no colour
- A person looks at the links more than at the pages (Rather than [Trail reader](parts/trail-reader.md): the reader shows one page and not what is round it)
- What is linked to what is the point (Rather than [Thread](parts/thread.md): the thread knows an order and no links)

### [Sphere swap](parts/sphere-swap.md)

Two balls of linked things in one place: one is large, the other waits small in a corner, and a tap changes them.

- There are two worlds of one kind, and a person goes to and fro between them

### [Table](parts/table.md)

Facts about some things in columns, so that a person can compare them.

- The same facts about some things stand under each other, and a person compares them
- The numbers of some things are compared (Rather than [Card](parts/card.md): in cards no two numbers stand in one column)
- It is a table (Rather than [Wide](parts/wide.md): there the head and the names stay in view while the rows go under them; a frame moves all of it away)
- A person looks for one number, or compares two of them exactly (Rather than [Chart](parts/chart.md): on a line one sees about how much, and in a table how much)
- Parts of a whole that change by a little, as shares of 24 and 26 in a hundred (Rather than [Chart](parts/chart.md): in a pile only the one on the ground begins at 0, so a person cannot compare the others by eye)
- There are many numbers, and a person compares them (Rather than [Large number](parts/large-number.md): there the digits stand under each other, and seven large numbers are none)
- There are three or four columns (Rather than [Own columns](parts/own-columns.md): all of them fit, and the box would be larger than the table)
- A person compares two records or more (Rather than [Record facts](parts/record-facts.md): there the same fact stands in one column)
- There are two facts or more for each, and a person compares them (Rather than [Row](parts/row.md): a table says which number is what, and a screen reader reads the head of the column)
- It is a small table that is only read, and it is there from the start (Rather than [Work table](parts/work-table.md): no menu, no wait: less code for the same picture)
- The states are numbers or words (Rather than [Compare](parts/compare.md): two columns say the difference, and can be read aloud)
- The words are the main thing, and one compares them (Rather than [Picture row](parts/picture-row.md): in a table the numbers stand under each other)
- A cell holds words or a number (Rather than [Step grid](parts/step-grid.md): a step has place for one short sign)

### [Table bar](parts/table-bar.md)

What stands over a table: the search, the tools, how many rows there are, and which filters are on.

- A person looks for some of many records, by letters and by filters, and must see why the others are not there
- The table has a main action and some tools of its own, as other columns and a file of it
- A person looks for a record, and wants to compare what is found (Rather than [Commands](parts/commands.md): the rows stay and get fewer, and here the list closes with the first choice)
- A few filters are enough, and all of them are true together (Rather than [Filter rules](parts/filter-rules.md): one press for each, and what is on stands there as a tag)
- A person wants to see fewer rows (Rather than [Own columns](parts/own-columns.md): a search and filters take rows away, and not columns)

### [Table in levels](parts/table-in-levels.md)

Rows that hold other rows, with the same columns for all: a person opens one and still compares across.

- A sum is made of others, and a person asks where it comes from: a cost, its kinds, each item
- The rows of a branch come from a server, when somebody opens it
- What opens has its own rows with the same columns (Rather than [Open rows](parts/open-rows.md): its rows stand under each other, as deep as there are levels)
- Each thing has numbers or facts in columns (Rather than [Tree](parts/tree.md): the columns stay under each other in each level)

### [Tag](parts/tag.md)

A short word about a thing, or a set of them; some can be taken away.

- The filters that are on stand over a list, and a person takes one off
- A record has some words that sort it, as "Wholesale" or "Porto"
- The words stand over a list or at a record, and nobody types there (Rather than [Tag field](parts/tag-field.md): it is the tag alone, with no field and no list)
- One can take it away or filter by it (Rather than [Person](parts/person.md): a tag has a button for that)
- The word sorts the thing, or a person can take it away (Rather than [State](parts/state.md): "Porto" is not good or bad, and a sign would say that it is)

### [Task cards](parts/task-cards.md)

A list of things to do: closed, a card says what it is and how long it takes; open, it says how to do it.

- A person looks through many things to do, and does one of them step by step
- Two or more people do it together, and each looks for their own tasks
- A person compares two of them, so both must be open
- What opens has steps, a length and a level, and there are many of them (Rather than [Disclosure](parts/disclosure.md): a card says how long and how hard while it is closed)
- The thing has steps in time and not people (Rather than [Role rows](parts/role-rows.md): a role is there from the start to the end; a step comes after another one)
- Any order is right (Rather than [Ladder](parts/ladder.md): the ladder says that one comes after the other)

### [Thread](parts/thread.md)

A line of years down the page: it shows which were full and which were empty, and each year opens in its place.

- Things have dates over many years, and a person goes down them in order
- A year must open in its place, with the others still there
- The things go over many years, and the empty years matter (Rather than [History](parts/history.md): there a year is a place on a line; here only the order counts)
- Dates are the point (Rather than [Sphere](parts/sphere.md): a place on the ball says a group, and never a time)
- The things have dates and no order that one climbs (Rather than [Ladder](parts/ladder.md): a stage has no date, and nobody climbs a year)

### [Tick row](parts/tick-row.md)

One thing to do: a tap crosses it out at once, and it goes back by itself when the app cannot write it.

- A person ticks things off through the day and must never wait
- The list is the work and not a setting
- It is a thing to do, and then it is over (Rather than [Switch](parts/switch.md): "on" says that something works from now; a tick says that it is done)
- A person does the rows and does not change them (Rather than [Edit list](parts/edit-list.md): a tick is one tap; a row of fields and buttons is in its way)
- A tap on a row does its work at once (Rather than [Pick rows](parts/pick-rows.md): there is nothing to collect first)
- A tap on the line says that it is done (Rather than [Row](parts/row.md): a row is read; that component is a button that changes at once, and goes back when the app cannot write it)

### [Tree](parts/tree.md)

A list with levels: a person opens branches to see what is inside, and chooses one thing.

- Things lie in folders, and folders in folders, as many levels as a person made
- A part of the page beside it shows the one that is chosen
- The tree stays on the page, and one works with what is chosen (Rather than [Pick in levels](parts/pick-in-levels.md): it is always open, and one sees more branches at a time)
- It holds the folders and papers of a person, in more than two levels (Rather than [Side nav](parts/side-nav.md): that one has as many levels as there are, and chooses a thing where this one goes to a page)
- The things lie in folders (Rather than [List to select](parts/list-to-select.md): that one has levels, and this one has none)
- There are no columns, only names in names (Rather than [Table in levels](parts/table-in-levels.md): it chooses one thing, and it needs less room)

### [Work table](parts/work-table.md)

Many records in rows and columns to work with: they load, they sort, and each row has its actions.

- Up to 500 records with many facts each, and a person finds one, compares and does something with it
- The rows come from a server, and there may be none
- Nobody changes anything in it (Rather than [Cells to edit](parts/cells-to-edit.md): a screen reader reads a table in its own way, and there are fewer keys to know)
- Many cells of a table are long (Rather than [Cut words](parts/cut-words.md): it has one button that shows all of them, and not one in each cell)
- Many files, and one looks for a name or a date (Rather than [File preview](parts/file-preview.md): rows can be sorted, and a hundred names are read faster than a hundred tiles)
- A person sorts the events, or looks for one kind of them (Rather than [History](parts/history.md): a column can be sorted and searched, a line of time cannot)
- There are up to 500 rows (Rather than [Huge table](parts/huge-table.md): it draws all of them, so the browser finds words in it, and a row can be as high as its words)
- A person compares some facts of each (Rather than [List to select](parts/list-to-select.md): in columns the same fact stands under the same)
- Each row has buttons of its own (Rather than [List to select](parts/list-to-select.md): a screen reader reads a row of this list as one text, and finds no button in it)
- The order follows from the rows: by name, by day, by price (Rather than [Move by hand](parts/move-by-hand.md): a press on a head sorts, and nobody does by hand what a rule can do)
- Each person needs what is below the row (Rather than [Open rows](parts/open-rows.md): what is folded is not read: give it a column)
- The words of one column are only long (Rather than [Open rows](parts/open-rows.md): it has one button that shows all long words whole)
- All people do the same work in it (Rather than [Own columns](parts/own-columns.md): choose the right columns yourself, and nobody has to)
- Only the words of one column are cut (Rather than [Own columns](parts/own-columns.md): it has one button that shows all long words whole)
- Each action is for one row (Rather than [Pick rows](parts/pick-rows.md): the menu of a row has it, with no tick first)
- There are hundreds of pieces of work, to sort and to search (Rather than [Plan](parts/plan.md): a plan has no search, and each piece of work takes a row)
- No row is in another one (Rather than [Table in levels](parts/table-in-levels.md): it sorts, and it has ticks and a menu for each row)
- A person compares rows of two branches with each other (Rather than [Table in levels](parts/table-in-levels.md): one flat list with a column for the branch can be sorted)
- It is a table for work (Rather than [Grey forms](parts/grey-forms.md): it has its own words for a wait, and its head can be read meanwhile)

## Feedback and status

### [Alert](parts/alert.md)

A short message that stays in the page: good to know, done, be careful, or it failed.

- A note stands beside a text, and a person can miss it with no harm
- A form was not sent, and the reason stays until it is repaired
- It is about the whole form and about no single value (Rather than [Field](parts/field.md): an error at one input says that this one is wrong)
- A whole sentence says that something worked or failed (Rather than [Tag](parts/tag.md): a tag has one to three words and is not said aloud by itself)
- Nobody may close it, for it is still so (Rather than [Message to close](parts/message-to-close.md): it has no cross, and it stands there as long as the app says so)
- It could not be loaded (Rather than [Nothing here](parts/nothing-here.md): there may be a lot, and a person would believe that it is lost)
- A person must do something before the work goes on (Rather than [Old notes](parts/old-notes.md): behind a button nobody sees it)
- It went wrong and the person must do something (Rather than [Several notes](parts/several-notes.md): it must stand in the page, beside what went wrong, and stay there)
- A person must read what happened and what to do (Rather than [State](parts/state.md): a sentence has no room in one word)
- It is always true, such as "no network" (Rather than [Toast](parts/toast.md): it stays in the page as long as it is so)

### [App message](parts/app-message.md)

One strip over the whole app for a thing that touches everybody in it, such as "No network".

- The network is gone, and the person wonders if the work is lost
- A thing that all pages need does not work now, or will stop at a known hour
- It is true for the whole app (Rather than [Alert](parts/alert.md): one strip stands over all pages, and nobody asks which thing is meant)
- There is no network (Rather than [Error page](parts/error-page.md): it is so for each page, and the one that is open can still be read)
- It is true for the whole app, such as "No network" (Rather than [Message to close](parts/message-to-close.md): beside one order it looks as if only that order had the trouble)

### [Breath ring](parts/breath-ring.md)

A ring that grows and shrinks with a breath, with the word of the phase in its middle.

- A person follows a pace with the eyes: in, hold, out
- The pace has an end, and the time left is said under the ring
- The breath is a quiet sign beside the main thing, and nobody must follow it
- A person follows a pace: in, hold, out (Rather than [Meter](parts/meter.md): a meter shows how loud it is and is never said aloud; a ring shows where a breath is, with its word)
- One number of a breath is all that is shown (Rather than [Scenes](parts/scenes.md): a ring is one element and one custom property)

### [Count](parts/count.md)

A small number on a button, a link or a tab: how many are new there, or a point when the number does not matter.

- Something came that a person has not seen, and it waits behind a link
- A person sees from outside how much is in there: 12 customers

### [Error page](parts/error-page.md)

What stands in the place of a page that cannot be shown: what happened, and the way on.

- Somebody comes to an address where nothing is: an old link, a deleted order, a letter that is wrong
- The page is there, and this person has no right to see it
- The whole page did not come, for the fault is on your side
- The whole page does not open: not found, or no right to see it (Rather than [Nothing here](parts/nothing-here.md): here the page is there, and one place in it is empty)

### [Grey forms](parts/grey-forms.md)

The shape of what comes, in grey and in its own place, until the data is there. Then nothing on the page jumps.

- A page or a list opens for the first time, its data comes from a server, and one knows how a row of it looks
- Something stands under the list, and it would move down under the finger when the rows come
- A list or a page opens for the first time, and one knows how a row of it looks (Rather than [Waiting](parts/waiting.md): the place is taken before the data comes, so nothing jumps)

### [Ladder](parts/ladder.md)

Stages in a fixed order: one sees all of them, where one stands, and what the next one asks.

- A person goes up through grades or levels over months, and each one asks for something
- A person reads what one stage asks, and goes to the one before or after
- It is a way of weeks or months, as grades (Rather than [Form steps](parts/form-steps.md): nobody types in it, and what it asks is done outside the page)
- It shows how far a person is in a row of steps (Rather than [Breadcrumbs](parts/breadcrumbs.md): those steps are done one after the other; these stand one in the other)
- The pages are stages of a long way, and a person stands on one of them (Rather than [Pager](parts/pager.md): a ladder shows all stages, and what the next one asks)
- It shows how far a person is in a row of steps (Rather than [Pagination](parts/pagination.md): those are done one after the other; any page of a list is right)
- The steps are known before, and a person sees how far they are (Rather than [History](parts/history.md): that shows what is still to come; a history has only what was)
- The things come one after the other, and one stands at one of them (Rather than [Task cards](parts/task-cards.md): the cards have no order that counts, and do not know where a person is)
- A person sees where they stand on a way of stages (Rather than [Progress](parts/progress.md): there the person does the work, and each stage has its words)

### [Message to close](parts/message-to-close.md)

A message in the page, near the thing it is about, that a person reads, acts on and closes.

- Something went wrong in one part of the page, and the person can try again right there
- A person must know something before going on with this one record, and after reading it once wants it out of the way
- It is news, or something to buy (Rather than [Tour](parts/tour.md): it stops nobody, and stays until it is closed)
- The app itself says something (Rather than [Comments](parts/comments.md): it goes away when it was read)
- A person may close it, or can try again right there (Rather than [Alert](parts/alert.md): it has a cross and a button, and gives the focus on when it goes)
- It is about one record or one part of the page (Rather than [App message](parts/app-message.md): over the whole app nobody knows which thing is meant)
- One thing in the page did not work, and the rest is there (Rather than [Error page](parts/error-page.md): a person keeps the page, and reads the words beside the thing)

### [Meter](parts/meter.md)

How loud it is now, and how loud it was a moment ago: a column that only the app moves.

- A person sets a level and must see what comes through
- All voices together must stay under the most
- It shows how loud something is, and nobody sets it (Rather than [Dial](parts/dial.md): a dial asks for a finger)
- It shows how loud something is, and nobody sets it (Rather than [Slider](parts/slider.md): a line with a thumb asks for a finger)
- It shows a level of sound (Rather than [Breath ring](parts/breath-ring.md): a meter holds a peak and is never said aloud)
- It shows how loud a thing is (Rather than [Progress](parts/progress.md): a job goes one way, to its end; a level goes up and falls)
- It shows how loud it is now (Rather than [Used space](parts/used-space.md): that one moves many times in a second and keeps the peak)
- It is a level that moves with the sound (Rather than [Scenes](parts/scenes.md): a meter costs no canvas and has a value that a screen reader finds)
- It is one level (Rather than [Strip](parts/strip.md): a meter has a peak and a word for the level)

### [Nothing here](parts/nothing-here.md)

Words in the place where a thing would be: what is not here, why, and the one step that a person can do now.

- A list is new and nothing was put into it yet
- A search or a filter leaves nothing
- All is done, or a person has no right to see it
- Nothing is there yet, and a person must begin (Rather than [Tour](parts/tour.md): the empty place itself says what to do first)
- The page is there, and nothing is in it yet (Rather than [Error page](parts/error-page.md): nothing went wrong)

### [Old notes](parts/old-notes.md)

What the app has told, to read again: a box at a button, the newest on top, with those that are new marked.

- A note over the page goes away after some seconds, and a person looked at another place
- Things happen while nobody is there, such as a backup in the night
- A person looked away, and wants to read it again (Rather than [Several notes](parts/several-notes.md): it keeps what the notes said, in a box at a button)

### [Progress](parts/progress.md)

How far a longer job is, and what became of it.

- Files go to a server one after the other, and a person wants to know how many are left
- A report is made while the person goes on with other work, and at first nobody knows how long it takes
- The app makes the file, or brings it from another place (Rather than [Upload](parts/upload.md): nobody picks a file there: how far it is is all there is to say)
- It says how much of a job is done (Rather than [Large number](parts/large-number.md): a job has an end, and a bar shows how far it is)
- It says how far something is: 3 of 12 (Rather than [Count](parts/count.md): it has an end)
- It is known how much is done (Rather than [Grey forms](parts/grey-forms.md): a bar says how long it still takes)
- It shows how far the work is (Rather than [Meter](parts/meter.md): work goes one way, to its end; a meter goes up and falls many times in a second)
- It is known how far the work is (Rather than [State](parts/state.md): "3 of 12" says more than "on its way")
- It shows how far the work is (Rather than [Toast](parts/toast.md): a note cannot be changed step by step: each new word is said again)
- A job goes on to its end, as files that are sent (Rather than [Used space](parts/used-space.md): its bar gets full and that is good. Here full is a problem)
- It is known how much there is, or will be soon (Rather than [Waiting](parts/waiting.md): a bar says how much is left)
- It is known how long it takes, or how many there are (Rather than [Work steps](parts/work-steps.md): a bar says how far it is; a line of words does not)

### [Several notes](parts/several-notes.md)

Short notes over the page that something is done, one over the other, each with its own way back.

- A person does the same thing some times in a row, such as taking rows off a list, and may want any of them back
- Work goes on by itself, and two ends of it can come close to each other
- A row was just taken off a list, and only that can come back (Rather than [Undo](parts/undo.md): the note says which row it was and has the way back on it. Nobody has to know how many steps ago that was)
- It was done just now, and can be taken back (Rather than [Old notes](parts/old-notes.md): each note there has its Undo; here it can be read, and no more)
- A second one can come while the first is there, and each has a way back (Rather than [Toast](parts/toast.md): there each note keeps its own Undo)

### [State](parts/state.md)

How a thing stands, in one or two words with a sign: open, late, done.

- Each row of a table says how its record stands
- The head of a record says how it stands
- Only the state of today matters (Rather than [History](parts/history.md): one word is read faster than the way to it)
- It says how a thing stands (Rather than [Person](parts/person.md): that is a word with a sign, and nobody's face)
- The word says how the thing stands: "Late", "Paid" (Rather than [Tag](parts/tag.md): a sign with a form of its own goes with the word there)
- It says how a thing stands: late, paid (Rather than [Count](parts/count.md): a word says it, and a number does not)

### [Toast](parts/toast.md)

A short note that something is done, over the page for some seconds, with one button that can take it back.

- Something went away at one tap, and a person can take it back
- Work that goes on by itself is done, and a person is somewhere else in the app by then
- A person can take it back (Rather than [Danger](parts/danger.md): let it go away at one tap and offer "Undo": that is faster, and nobody taps yes without reading)
- It only says that something is done (Rather than [Dialog](parts/dialog.md): a person who has to close each message stops to read them)
- The thing that goes away can come back (Rather than [Dialog](parts/dialog.md): do it, and give a button that takes it back: no question before each press)
- A note shows and goes after a time (Rather than [Hidden controls](parts/hidden-controls.md): a toast is read, not touched)
- It says that something happened (Rather than [Picked card](parts/picked-card.md): the card stays until a person closes it)
- A word says that something is done (Rather than [Popover](parts/popover.md): a box that nobody opened takes the eye from the work)
- It only says that something is done (Rather than [Sheet](parts/sheet.md): a person who has to close each message stops to read them)
- A small thing goes away, and it can come back (Rather than [Sheet](parts/sheet.md): do it, and give a button that takes it back: no question before each tap)
- The thing can come back (Rather than [Small question](parts/small-question.md): do it, and offer the way back: no question before each press)
- It tells that something was done (Rather than [Tooltip](parts/tooltip.md): that comes by itself, and not when a mouse passes)
- It can go away by itself after some seconds (Rather than [Alert](parts/alert.md): an alert keeps its place, and the page is longer for it)
- A person did something, and it worked (Rather than [App message](parts/app-message.md): it is over in a moment, and a strip pushes the whole page down for it)
- The page must tell a person something now (Rather than [Count](parts/count.md): nobody hears a count, and few see one that changes)
- Something went well (Rather than [Error page](parts/error-page.md): a whole page for "saved" takes a person away from their work)
- Something is done, and there is nothing to read twice (Rather than [Message to close](parts/message-to-close.md): it goes away by itself. This one must be closed by hand, each time)
- There is never more than one at a time (Rather than [Several notes](parts/several-notes.md): it is less code, and each theme draws it)
- Something is done, and the person did not wait for it (Rather than [Waiting](parts/waiting.md): a note comes over the page and goes; here the words stand where the thing comes)
- Something is done, and there is no answer (Rather than [Work steps](parts/work-steps.md): it says so one time and goes away)

### [Used space](parts/used-space.md)

How much of a place is full, and how much there is: 8 of 10 GB. It says when it gets tight.

- Files, mails or photos have only so much room, and a person must see it before it is full
- A plan has a limit: 9 of 10 people, 480 of 500 invoices in this month
- A table shows it for many of them, one in each row
- It is a fact that seldom changes: how full a disk is (Rather than [Meter](parts/meter.md): it has the number in words and says when it gets tight; a meter is never said aloud)
- It shows how full a place is (Rather than [Progress](parts/progress.md): a full bar here says that all is done; there it says that nothing more goes in)

### [Waiting](parts/waiting.md)

The app works on something, and nobody knows how long: a sign, a line of words, and a word at the end.

- A list comes from a server, and the rest of the page can be used meanwhile
- The app looks something up beside a field or in a row
- Nobody knows what comes or how much (Rather than [Grey forms](parts/grey-forms.md): a wrong shape is a wrong promise, and the page jumps all the same)
- The rows are there, and only new ones come in their place (Rather than [Grey forms](parts/grey-forms.md): one goes on reading the old rows until the new ones are there)
- It is not known yet if there is something (Rather than [Nothing here](parts/nothing-here.md): "nothing here" for a second and then a list is a wrong word)
- A list or a page loads, and nobody ever knows how much of it is there (Rather than [Progress](parts/progress.md): a bar that never fills promises an amount that nobody has)
- A person waits for it now (Rather than [State](parts/state.md): it says the start and the end of a wait aloud, and a state says nothing by itself)

### [Work steps](parts/work-steps.md)

One line that says what a machine does now for an answer, and after it a fold with the steps that it took.

- An answer takes more than two seconds, and is made of steps that a person understands
- A person may want to see how an answer was made, and what did not work
- A screen reader must not hear each step
- A machine works in steps and one waits for it (Rather than [Form steps](parts/form-steps.md): it says what is being done now, and nobody goes back in it)
- It is what a machine did for an answer, and it says what it does now (Rather than [Disclosure](parts/disclosure.md): the line of now stands where the fold comes after it, and nothing moves)
- An answer is made in steps that have words (Rather than [Progress](parts/progress.md): it tells which step it is, and not how many are left)
- An answer is made in steps that have words (Rather than [Waiting](parts/waiting.md): it tells the step of now, and keeps the list for later)
- A person watches a machine at its work, step by step (Rather than [Machine mark](parts/machine-mark.md): it shows what goes on now; this mark says who made what is done)

## Reading and media

### [Cited answer](parts/cited-answer.md)

A text with small numbers after its facts: a tap on one opens the source that the fact comes from, over the text.

- A text sums up other texts, and the reader must be able to check it
- A mark must say which source it is, also to a person who does not see it
- Each fact of an answer has a source that one can open (Rather than [Machine mark](parts/machine-mark.md): there each fact leads to its own place; this mark is for the whole)

### [Code block](parts/code-block.md)

A piece of code with colours, which a person reads and copies.

- A page shows the markup or the script that a person takes into their own
- A person is told to run a command
- It is code, of more than one line or with colours (Rather than [Copy](parts/copy.md): that keeps each line and colours its words; the copy component stands round it)

### [Compare](parts/compare.md)

Two states of one thing lie on each other, and a person slides the line between them.

- A thing before and after a change, seen from the same place: a house, a scan, a screen
- The difference is small, and one looks for it nearer
- Two states of one thing are to be held against each other (Rather than [Stage](parts/stage.md): both have one size and one place there, and a line goes between them)

### [Film](parts/film.md)

A film beside its text: a still picture until a tap, then the film in the same place, and words that say where it comes from.

- A text explains a movement, and a film of another host shows it
- A person reads with no network, or with little of it, and the text must stay where it is
- Nobody should be counted by another firm for reading a page
- It is a film (Rather than [Large picture](parts/large-picture.md): it plays in its place)
- The sign is a movement that three pictures do not show (Rather than [Picture dictionary](parts/picture-dictionary.md): a person cannot see from still pictures how quick it is, and where it stops)

### [Gallery](parts/gallery.md)

Several pictures of one thing: one is large, and a tap on a small one brings that one into the large place.

- A product has three to six pictures, and a person looks at them in any order beside its text
- There are more pictures than fit beside the text, and a person wants to see all of them side by side
- The items are small pictures, and the chosen one shows large (Rather than [Choice](parts/choice.md): it is this choice with the large place, its words and its link)
- The pictures are there to be looked at (Rather than [Upload](parts/upload.md): here one brings files. A picture is shown only to say which file it is)
- The pages are pictures of one thing, and any order is right (Rather than [Pager](parts/pager.md): small pictures show all of them, and one tap goes to any)
- The pictures belong together and one looks through them (Rather than [File preview](parts/file-preview.md): there the picture is all, and its file name says nothing to anybody)
- Pictures that one only looks at (Rather than [Page strip](parts/page-strip.md): nothing is moved or deleted there)
- The picture is what one came for (Rather than [Person](parts/person.md): here it is as small as a button)
- There are three states or more (Rather than [Compare](parts/compare.md): a line has two sides. There one picture comes after the other in the same place)
- One compares pictures of a thing that is for sale, beside its text (Rather than [Large picture](parts/large-picture.md): the large one stands in the page, and nothing opens)
- The pictures show one thing, and one of them is large (Rather than [Picture row](parts/picture-row.md): a small one brings the large one, and the text beside it stays)
- Pictures that one looks through (Rather than [Stage](parts/stage.md): it goes from one to the next. The stage has one work and no next)

### [Glossary](parts/glossary.md)

Words with their reading and their meaning, in groups or from A to Z, with a search that marks what it finds.

- A text uses words of another language or of a trade, and a person meets them again and again
- A person knows the group of a word and not the word: a kick, a stance
- A person heard a word and does not know how it is written
- The names are words that need an explanation (Rather than [Record facts](parts/record-facts.md): there a word is looked up in the middle of a text)
- A person has the word and wants its meaning (Rather than [Picture dictionary](parts/picture-dictionary.md): a word is found by letters, and a list of words is quicker to read than pictures)

### [Handles](parts/handles.md)

A box on a stage that a person places, sizes and turns, by hand or by number: a picture, a text, or the frame of a crop.

- A person puts something on a page or a picture: a logo, a stamp, a line of text
- A person chooses what stays of a picture
- Something on the work is to be placed, sized or turned (Rather than [Stage](parts/stage.md): it is this stage with a box on it, and with the numbers of its place)

### [Large picture](parts/large-picture.md)

A small picture that opens over the whole page, where one comes nearer, turns it and goes to the next.

- The detail matters: small print on a label, a scratch, a plan
- A scan or a photo lies on its side
- One picture is to be seen large (Rather than [File preview](parts/file-preview.md): this tile leads there: its name is the button that opens it)
- One picture is to be seen large (Rather than [Compare](parts/compare.md): it takes the whole page, and turns too)
- A person must see a small detail (Rather than [Gallery](parts/gallery.md): this component does not zoom; that one does, and turns it too)
- A small picture in a text, that one opens to see it large (Rather than [Stage](parts/stage.md): it takes the whole window and closes again. The stage stays in the page)

### [Machine mark](parts/machine-mark.md)

A mark on words or a value that a machine made. A press opens how it came to them, and how wrong they can be.

- A machine wrote a summary, and a person may send it on as their own
- One value among others is a guess of a machine, and the others were counted

### [Picture dictionary](parts/picture-dictionary.md)

Finds a sign by how it looks: small pictures in groups, a search, and a large view with back and next.

- A person saw a sign and wants to know its name and what it means
- A person learns a set of signs one after the other
- A sign is a movement, and two or three pictures show it
- One knows the thing by how it looks (Rather than [Glossary](parts/glossary.md): a list of words asks for the word that the person does not have)

### [Picture row](parts/picture-row.md)

Pictures or cards in one row, some in view, and a person goes on to the rest.

- A shop shows some things that go with this one, and the page has other work
- There are more pictures or cards than the width has room for, and all are of the same weight
- They are different things, as what goes with a product (Rather than [Gallery](parts/gallery.md): each of them has a page of its own, and none is the large one)

### [Qr code](parts/qr-code.md)

A link or a short text as a code, so that a phone gets it with its camera.

- A person reads on a large screen, or on paper, and wants to go on with the phone
- A phone must get something that is long to type, as the name of a network
- A person wants it on the phone, and not on this computer (Rather than [Copy](parts/copy.md): the clipboard does not reach the phone; a camera does)
- A phone shows the code to another device (Rather than [One time code](parts/one-time-code.md): a camera reads it, and nobody types)

### [Questions](parts/questions.md)

Questions that a person answers in their head, and then opens the answer.

- A unit ends, and a person wants to know what stayed
- A person tries to answer before they look (Rather than [Disclosure](parts/disclosure.md): the question stays in view and is not the thing that one taps)

### [Reader](parts/reader.md)

A long text that a person reads one step at a time, or whole, with a bar that says where they are.

- A text takes fifteen minutes or more, and a person comes back to it
- A person wants to search or print all of it too
- A person only reads, step by step (Rather than [Form steps](parts/form-steps.md): there is no answer that could be wrong)
- It remembers the place inside one page (Rather than [Continue](parts/continue.md): the reader has the step; this has the page)
- Each step is a part of one long text (Rather than [Pager](parts/pager.md): a pager counts; a reader has the list of the steps, the whole text and the place of a link)

### [Scenes](parts/scenes.md)

One canvas that shows one of many slow pictures of the app, fades from one set of colours to the next, and goes on when one picture fails.

- A picture fills the screen behind or in place of the controls, and the app has more than one
- The colours change with a setting, and the change must not jump
- A fault in one picture must never stop what the app is for
- The drawing of the breath is a picture on a canvas (Rather than [Breath ring](parts/breath-ring.md): a scene takes the same number from the app, and draws what it likes)

### [Stage](parts/stage.md)

One piece of work lies in a place of the page, and a person moves it and comes nearer.

- A page, a slide or a poster is larger than the room for it, and one has to read the small print too
- The work is what the page is for, and the tools for it stand round it
- One page is to be read (Rather than [Page strip](parts/page-strip.md): a small page says which one it is, and not what is in it)
- Nothing on the work is moved, one only looks at it (Rather than [Handles](parts/handles.md): it comes nearer and moves the work, and has no box to press by mistake)

## Music

### [Bands](parts/bands.md)

The notes of one scale as a strip of wide fields, low at the foot, that a person plays with a finger that slides.

- A person plays runs of notes with one finger, and need not aim
- The app plays too, and shows its notes on the same fields
- A person plays runs of notes with one finger that slides, and need not aim (Rather than [Handpan](parts/handpan.md): the places of the round pan are for single hits; the strip has wide fields in the order of the notes)

### [Bloom](parts/bloom.md)

Lines that move through stages of time, past a playhead in the middle; a tap picks a stage, and a line when one is near.

- More values go together from one state to the next, and a person wants to see where each one goes
- A person picks one state, or one line in it, to change it with controls beside the drawing
- The lines follow what happens now, many times a second (Rather than [Chart](parts/chart.md): a chart reads its table again each time)
- One must see where the values go next (Rather than [Strip](parts/strip.md): a strip has no time)

### [Handpan](parts/handpan.md)

A round instrument, one field in the middle and a ring of fields round it, that a person hits to play the notes of one scale.

- A person plays the notes of one scale by hand
- The app plays too, and shows its notes on the same fields
- A hit makes a note, and nothing stays (Rather than [Dial](parts/dial.md): a dial keeps its value)
- It is the drawing of an instrument under its fields (Rather than [Scenes](parts/scenes.md): an instrument has its own loop of frames, which sleeps with its component)
- Each note is hit on its own, as on the instrument (Rather than [Bands](parts/bands.md): the round pan has the places of the real one; the strip is for a slide)
- A person hits a thing and it sounds (Rather than [Radar](parts/radar.md): a mark is on or off and makes no sound itself)
- It must sound when the hand comes, and nothing stays (Rather than [Step grid](parts/step-grid.md): a step stays on, and it sounds when the clock comes there)
- Each place is one note with a name, and a hit is short (Rather than [Touch pad](parts/touch-pad.md): there each note is a button that a screen reader finds by its name)

### [Radar](parts/radar.md)

A round loop with dots that turn on rings, and marks on the rim that a person turns on and off to say where a dot sounds.

- A loop repeats, and a person decides at which places of it something happens
- More things turn at the same time, each at its own speed, and one wants to see how they meet
- Things turn at their own speeds, and one set of places counts for all of them (Rather than [Step grid](parts/step-grid.md): in a grid all rows go at one speed)

### [Step grid](parts/step-grid.md)

Rows of the same steps in the order of time: a person taps or draws what comes when. A clock of the app can play them.

- A person makes a beat: on which steps of the bar a voice sounds
- Some voices over the parts of a song: who plays when
- The things come in the order of time, in rows of the same steps (Rather than [Choice](parts/choice.md): there one stroke draws over many, and a mark shows what plays now)
- An instrument sounds on some steps of the bar only (Rather than [Queued switch](parts/queued-switch.md): a switch is for the whole instrument)
- Things are on or off at a time, with nothing between (Rather than [Bloom](parts/bloom.md): a line says that there is a way from one value to the next)
- Each row has its own steps (Rather than [Radar](parts/radar.md): a mark is for all rings; a grid has a step for each row)

### [Strip](parts/strip.md)

A low ruler that shows which notes, or other values on one scale, are held now.

- More values on one scale move slowly, and one wants to see them side by side
- Some steps of the scale are the right ones at this moment
- It is some notes on one scale (Rather than [Meter](parts/meter.md): a meter has one level, and a strip has a place for each note)
- Only the values of this moment count (Rather than [Bloom](parts/bloom.md): a strip has no time)

### [Touch pad](parts/touch-pad.md)

A surface on which a finger sets two amounts at the same time, or slides over lanes, one for each note.

- Two amounts of one sound belong together, and the ear looks for the place where both are right (pad)
- Some fingers play at the same time: the height is the note, the side is how bright it is (pad)
- A finger slides over notes that fit the song, and the main ones of the chord are easier to hit (harmony-pad)
- One finger sets two amounts at the same time (Rather than [Dial](parts/dial.md): two dials need two fingers)
- One finger sets two amounts that have nothing to do with each other (Rather than [Range slider](parts/range-slider.md): here the one is always the end of the other)
- One finger sets two amounts at the same time (Rather than [Slider](parts/slider.md): two lines need two drags)
- The height of the finger sets a value with no steps (Rather than [Bands](parts/bands.md): a pad gives each place; the bands give nine notes)
- A person draws or drags the lines (Rather than [Bloom](parts/bloom.md): a tap here only picks; it moves nothing)
- A person drags for two values at once (Rather than [Handpan](parts/handpan.md): a field says where a hit landed; it holds no value that stays)

## No component of the library

### The native `<a>`

- Each language is a page of its own with its own address (Rather than [Language](parts/language.md): then it is a way to another page: a link with hreflang can be sent and opened alone)
- Each page must work with no script, and have its own address (Rather than [Pagination](parts/pagination.md): links do it, and the server writes the numbers)
- There is one other product (Rather than [Product menu](parts/product-menu.md): one link is one press, and a box makes it two)
- A way back to the start of a long page (Rather than [Skip link](parts/skip-link.md): that link is for all, so it is always seen)
- Each page has an address of its own, that one can send (Rather than [Trail reader](parts/trail-reader.md): the way back of the browser does all of this, and the reader writes no address)
- There would be a third box over the second one (Rather than [Dialog](parts/dialog.md): nobody knows any more where the way back leads: make it a page)
- There are many things, or people send a link to one of them (Rather than [Tiles](parts/tiles.md): a page for each has an address, a title and a way back; here the app must build that)
- The mark leads to another site (Rather than [Cited answer](parts/cited-answer.md): a link says that one leaves, and opens in a new window)
- The person reads on the phone already (Rather than [Qr code](parts/qr-code.md): a phone cannot photograph its own screen: there the link alone is enough)

### The native `<audio>`

- It is only heard (Rather than [Film](parts/film.md): a place of 16 by 9 for a sound is an empty box)

### The native `<input>`

- A person looks for one row by its words (Rather than [Grouped list](parts/grouped-list.md): a search finds it; a button that shows more does not)

### The native `<input type=datetime-local>`

- Hours count too (Rather than [Date range](parts/date-range.md): the calendar here knows whole days alone)

### The native `<input type=file>`

- It is one small file, sent with a form and seldom (Rather than [Upload](parts/upload.md): the browser has all of it, and a field round it has the label and the error)

### The native `<meter>`

- The number changes while one looks (Rather than [Role rows](parts/role-rows.md): a step stands for the whole task and has a word)

### The native `<nav>`

- It is a way back up through the pages (Rather than [Contents](parts/contents.md): breadcrumbs are links and need no code)
- It is a page to read, with a name and two links (Rather than [Top bar](parts/top-bar.md): nothing has to fold, so nothing needs a script)

### The native `<select>`

- There are more than five languages (Rather than [Language](parts/language.md): a row of buttons becomes a wall. A list of the browser holds as many as one likes)

### The native `<table>`

- Each row has more than one value (Rather than [Edit list](parts/edit-list.md): a row has one name; more columns want a head that names them)

### The native `<textarea>`

- A person changes the code (Rather than [Code block](parts/code-block.md): this box only shows: it is no editor)

### The native `<ul>`

- There are ten words or less (Rather than [Glossary](parts/glossary.md): a search and a strip are more than the list itself. A plain list of terms is enough)

### The native `<video>`

- A film of the page itself is the page, and there is no text to it (Rather than [Film](parts/film.md): the browser has the picture, the buttons and the words already)

### The library has nothing for it

- A person shares the page (Rather than [Copy](parts/copy.md): the share sheet of the phone does that, and the library has no component for it)
- The text is one word in a sentence (Rather than [Copy](parts/copy.md): a button for each word is more to read than the word)
- A sound or a move goes on while the finger is down (Rather than [Long press](parts/long-press.md): a hold here is one moment, at its end nothing is sent)
- The things are links or pictures that a person wants to save, copy or open in a new window (Rather than [Right click](parts/right-click.md): for these the menu of the browser is the better one, and people miss it)
- A person picks a place on a plan or in a picture: a seat, a point of a map (Rather than [Choice](parts/choice.md): the items stand in a row and have no place of their own)
- One of some named values waits for the next bar of the music (Rather than [Choice](parts/choice.md): the queued switch knows on and off only. The app shows what waits, and refuses the change of the choice until the bar is there)
- It is one of some named values, and it waits for the bar (Rather than [Queued switch](parts/queued-switch.md): no component has it. The app shows what waits beside a choice, refuses its change, and makes it at the bar)
- There are fewer than about ten things (Rather than [Search](parts/search.md): a person sees all of them at a glance: show the list)
- A person draws a sketch or marks a picture (Rather than [Signature](parts/signature.md): the paper has one shape, one line and no colours)
- Two people write in one text at the same time, or it has tables and pictures (Rather than [Text editor](parts/text-editor.md): it takes an editor made for that, with a server beside it; the last one who saves would win here)
- There is one mode only (Rather than [Theme](parts/theme.md): the page then says color-scheme and needs no button)
- The app has one level of pages (Rather than [Breadcrumbs](parts/breadcrumbs.md): the main menu says already where one is; one link back is enough)
- The browser's own way back is meant (Rather than [Continue](parts/continue.md): a second button for it goes wrong when a person came from elsewhere)
- After the last one the first one comes again (Rather than [Pager](parts/pager.md): the pager stops at both ends. Two buttons and a line of words do it)
- All rows fit on two screens (Rather than [Pagination](parts/pagination.md): show them all: to scroll is less work than to press)
- The content is the first thing in the page (Rather than [Skip link](parts/skip-link.md): there is nothing to jump past, and one more stop costs a press)
- It only holds a part of the page together, such as a form (Rather than [Card](parts/card.md): a heading and some space do that: a frame round each group makes all of them equally loud)
- Each person needs what is in it: a price, an error, the next step (Rather than [Disclosure](parts/disclosure.md): what is folded is not read. Write it on the page)
- It is a sentence (Rather than [Fit](parts/fit.md): text breaks into lines; small text in one line is worse to read)
- The box has a known width and the words are the app's own (Rather than [Fit](parts/fit.md): a size in cqi or `clamp()` needs no script)
- The names of a group must have one size (Rather than [Fit](parts/fit.md): each element is fitted alone)
- The page has a form or a thing that must be found at once (Rather than [Hidden controls](parts/hidden-controls.md): what is away must be found by a touch that says nothing: only for a person who chose that mode)
- There is a name and nothing else (Rather than [Page head](parts/page-head.md): a native h1 is enough: with no state and no action there is nothing to put in order)
- Each person needs it: a format, a price, a reason (Rather than [Tooltip](parts/tooltip.md): a finger has no hover and sees no tooltip. Write it on the page, as the hint of a field)
- One size is right for each person (Rather than [Two panes](parts/two-panes.md): two columns of CSS do it. A bar that nobody needs is one more stop for the keyboard)
- The picture can be made smaller and is still read (Rather than [Wide](parts/wide.md): max-width: 100% does that, with no component)
- The text itself is wider than the screen (Rather than [Wide](parts/wide.md): text must break into lines; a frame would hide the fault)
- People count with it, or paste whole columns (Rather than [Cells to edit](parts/cells-to-edit.md): that is a sheet of its own: give them a file to take out and to bring in)
- Two things have different units, as orders and degrees (Rather than [Chart](parts/chart.md): two scales in one chart can be made to say anything: take two charts, one under the other)
- It is a title, a label or an error (Rather than [Cut words](parts/cut-words.md): let it break into more lines: one must read all of it before one does anything)
- The whole text is short (Rather than [Line in place](parts/line-in-place.md): show all of it, and scroll to the line)
- The name alone is enough, as in a table with one name in each row (Rather than [Person](parts/person.md): write the name: letters beside it say it a second time)
- It is work of hours in one day (Rather than [Plan](parts/plan.md): a bar moves by whole days. Nothing here has hours yet)
- Amounts must be compared (Rather than [Sphere](parts/sphere.md): what is far is drawn small: a size on a ball is no measure. A chart with bars does it, and the library has none yet)
- The two are to be compared point for point (Rather than [Sphere swap](parts/sphere-swap.md): one of them is always small. Two balls beside each other do it, on a wide page)
- It is only there to put things beside each other (Rather than [Table](parts/table.md): that is a layout: a screen reader counts its rows and columns)
- A person ticks what is done (Rather than [Task cards](parts/task-cards.md): the steps are read and not ticked. A list with ticks is another component, and the library does not have it)
- How long a thing went on is the point (Rather than [Thread](parts/thread.md): a thing has one date and no end. A chart with bars does it, and the library has none yet)
- Each thing has some columns, as a date and a sum (Rather than [Tree](parts/tree.md): rows in levels are a table of their own kind, and the library has none yet: put the tree beside a table, and show there what is in the chosen folder)
- It is an offer, a tip or a new feature (Rather than [App message](parts/app-message.md): after the second one nobody reads the strip, and then comes the one that counts. Put it on a page of its own)
- It shows how much of a task is done (Rather than [Breath ring](parts/breath-ring.md): a ring that goes back and forth says a rhythm, not an amount; the native progress element says an amount)
- A person reads the exact number (Rather than [Meter](parts/meter.md): write the number in words: nobody reads a number from a column that moves)
- People write to each other (Rather than [Old notes](parts/old-notes.md): a letter wants an answer and stays unread until one says so)
- One sees the result where the finger is, and nothing is lost (Rather than [Toast](parts/toast.md): a tick that turns on says it already: a note says it a second time)
- It is a list of errors for the people who repair the machine (Rather than [Work steps](parts/work-steps.md): a step is one short line for the person who asked)
- All of the text has one source (Rather than [Cited answer](parts/cited-answer.md): write it one time under the text)
- The code is one word in a sentence (Rather than [Code block](parts/code-block.md): a box for one word cuts the sentence in two)
- The two show different things, or one thing from two sides (Rather than [Compare](parts/compare.md): nothing lies on its match, so the line cuts through both. Two pictures side by side are a figure each)
- A movement of some seconds with no sound says it all (Rather than [Film](parts/film.md): such a picture should move by itself and stop for a person who wants less motion. The library does not have it)
- All pictures are of the same weight and there is room for them (Rather than [Gallery](parts/gallery.md): a grid of pictures needs no script; the person needs only a link on each)
- The picture is only there to look nice (Rather than [Large picture](parts/large-picture.md): a plain img: a window would promise more)
- A plain sum or a sort (Rather than [Machine mark](parts/machine-mark.md): it is always right, and a mark on each number is soon not seen any more)
- The pictures are photos that one looks at for pleasure (Rather than [Picture dictionary](parts/picture-dictionary.md): a gallery has no names, no groups and no search. The library does not have one)
- A person looks for one of many things (Rather than [Picture row](parts/picture-row.md): a grid of cards on a page shows all of them, and what is out of view here is seldom found)
- News go by at the top of a page (Rather than [Picture row](parts/picture-row.md): few people see the second one: write the most important one, and leave the others out)
- The text is long (Rather than [Qr code](parts/qr-code.md): each letter makes the squares finer, and a camera fails: put the text on a page and give its address)
- The picture shows data that a person must read (Rather than [Scenes](parts/scenes.md): a scene says nothing to a screen reader; a chart is a component with words and numbers in the page)
- It is text that a person reads (Rather than [Stage](parts/stage.md): write it in the page: there it breaks at the width of the phone, and can be marked, searched and read aloud. A page on the stage does none of that)
- There are more than twelve notes, at any size of the pan (Rather than [Handpan](parts/handpan.md): one is in the middle, and with twelve round it the fields lie on each other. A keyboard is another component, and the library does not have it)
- A step has more than on and off: soft, loud, long (Rather than [Step grid](parts/step-grid.md): a step knows two states)
- A person draws a line, or moves a picture (Rather than [Touch pad](parts/touch-pad.md): the pad knows where a finger is, and keeps no line)

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
