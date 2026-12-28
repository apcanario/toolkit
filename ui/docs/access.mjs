#!/usr/bin/env node
// The access table: what a test holds for each part, and what no test holds. Written to ui/docs/data/access.json.
//
//   node ui/docs/access.mjs              writes the table
//   node ui/docs/access.mjs --check      exit 1 when a test that the table names is gone, or a part that it knows has another contract, or the file is old
//
// A cell is `held` only when a test on GitHub fails without it, and it names that test. `partly` says what is missing. `none`: no test. A part that is new here has only empty cells,
// until somebody writes its line in HELD: that is no fault. The column of a person with a screen reader is `status.reviewed` of the guide, a date that a person writes.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), UI = join(HERE, '..'), OUT = join(HERE, 'data', 'access.json');
export const COLUMNS = {
  contrast: 'Words 4.5:1, or 3:1 when they are large; a mark, the edge of a field 3:1',
  focus: 'A mark of the focus that is seen: 3:1',
  size: 'A place for a finger of 44 by 44 px or more',
  motion: 'With less motion nothing goes from place to place',
  keys: 'Each key of the contract does what the contract says',
  wcag: 'WCAG 2.2 A and AA, the rules that a machine can read (axe)',
  person: 'A person with a screen reader has tried it',
};
const T = f => `ui/tests/${f}.spec.ts`;
const held = (by, test, say) => ({ state: 'held', by, test, ...say && { say } }), partly = (by, test, say) => ({ state: 'partly', by, test, say }), none = say => ({ state: 'none', say: say ?? 'not tested' }), away = say => ({ state: 'not needed', say });

// the front check opens each of the twelve parts in each look and both modes and measures pixels. `test` is the name of its rule
const FRONT = rule => held('ui/front-check.mjs', rule);
const front = { contrast: FRONT('contrast'), focus: FRONT('focus'), size: FRONT('hit size'), motion: FRONT('motion'), wcag: held(T('swap-layout'), 'axe finds no fault in any mode, with the sheet, the toast and an error open too') };
const still = { focus: away('it takes no focus'), size: away('nobody taps it'), keys: away('it has no key') };
const group = { wcag: held(T('board-instruments'), 'axe finds no fault in the group, in any look and mode') };
const AXE_ONLY = partly(T('board-instruments'), 'axe finds no fault in the group, in any look and mode', 'the words by axe, which does not measure words on a gradient or a picture. Marks and lines are not measured');
const beside = { contrast: FRONT('contrast'), focus: FRONT('focus'), size: FRONT('hit size'), motion: FRONT('motion'), wcag: none('axe does not look at the page of these parts') };
const shop = { ...beside, wcag: held(T('lib-shop'), 'axe finds no fault in a look, with a panel open, and in the sheet with all pictures') }; // the parts of a shop (step LIB-SHOP)
const learn = { ...beside, wcag: held(T('lib-learn'), 'axe finds no fault in any look') }, DRAWER_KEYS = 'drawer: opens with the focus on its close button, Escape and the scrim give it back, a link closes it, the app can refuse';
const HANDBOOK_WORDS = partly(T('lib-handbook'), 'each word has 4.5 to 1 against what is behind it, 3 to 1 when it is large, also on a choice that is on and on one that leads to nothing', 'the words are measured in each look; the marks and the edges differ with no colour, and their 3:1 is not measured');
const HANDBOOK_SIZE = held(T('lib-handbook'), 'each target is 44 px or more and takes the finger, no word is cut or out of its place, and all looks have the same targets in the same columns');
const BOOK_WORDS = partly(T('lib-book'), 'looks: each word has 4.5 to 1 against what is behind it, 3 to 1 when it is large, also a word that is marked, a group with nothing in it and the words in the empty field', 'the words are measured in each look; the 3:1 of a mark is not');
const BOOK_FOCUS = partly(T('lib-book'), 'looks: with no colour one still sees where one reads, a group with nothing in it, a mark, the language that is on, an end of the way, the focus and a finger', 'a mark is seen in each look; its 3:1 is not measured');
const BOOK_SIZE = held(T('lib-book'), 'looks: each target is 44 px or more and takes the finger, no control of a normal kind is higher than 56 px, no word is cut or out of its place, and all looks have the same targets in the same places');
const book = { ...group, contrast: BOOK_WORDS, focus: BOOK_FOCUS, size: BOOK_SIZE, motion: none() }, GLOSSARY_KEYS = 'with keys: the strip is one stop, arrows go over what is off, Enter goes there; the first Escape empties the field, the second one is for what is round the part', SIGN_KEYS = 'with keys: arrows go over the pictures as one sees them, Enter opens, arrows go on in the large view, Escape closes', TONGUE_KEYS = 'with keys: one stop, the arrows choose; the app can refuse; a language that is not there is an error';
const READING = 'seven looks: each target is 44 px or more and takes the finger, no word is cut or out of its place, and all looks have the same targets in the same columns';
const reading = { ...group, contrast: partly(T('lib-reading'), 'seven looks: each word has 4.5 to 1 against what is behind it, 3 to 1 when it is large, in each scene and in the sheet of a source', 'the words are measured in each look; the 3:1 of a mark is not'), focus: partly(T('lib-reading'), 'seven looks: with no colour and no word one still sees the found line, a number and one whose source is gone, a filter that is on, the row that was opened, that there is no way back, and the focus', 'a mark is seen in each look; its 3:1 is not measured'), size: held(T('lib-reading'), READING), motion: none() };
const FIND_KEYS = 'keys: down from the field to the first row, from row to row over the groups, up from the first row to the field, Enter opens, Escape empties the field and then closes', LINE_KEYS = 'more brings ten on each side, and the found line stays at the same height, in no frame anywhere else', STEP_KEYS = 'at work the line says the step of now and the answer waits; after it the count stands in the same place, folded, and opens to the list in order';
const SEEN = (f, test) => partly(T(f), test, 'a mark is seen in each look; its 3:1 is not measured');

const SWAP_KEYS = 'keys: Tab goes from the ball to its groups and the button, never into the small ball; Enter swaps, and the focus stays on the button', RAIL_KEYS = 'keys: Enter opens, Tab goes into the list, the arrows go from button to button, Space turns one';
// what opens beside its button (step AR-18.1): measured in each look that draws it, and ui/lib/undrawn.json has the others
const some = rule => partly('ui/front-check.mjs', rule, 'only in the looks that draw it: ui/lib/undrawn.json has the others');
const hanging = { contrast: some('contrast'), focus: some('focus'), size: some('hit size'), motion: some('motion'), wcag: partly(T('lib-hang'), 'axe finds nothing, with each box open', 'on the bare part, with no look') };
const POPOVER_KEYS = 'popover: the button opens it and says so, it has a name, the page stays in use', TIP_KEYS = 'tooltip: after a rest of the mouse, at once with the focus', MENU_KEYS = 'menu: opens from the button with the focus on an item, the arrows go round, a letter finds one, Escape gives the focus back; roles and names', LEVEL = 'menu: one level below, by key and by mouse, and no more';
// the parts of step AR-18.2: judged as those are, and their behaviour in files of their own
const fits = (file, test) => ({ ...hanging, wcag: partly(T(file), test, 'on the bare part, with no look') }), BAR_KEYS = 'one stop of the Tab key; the arrows go round, Home and End; a tool that is off is found; back in it is the tool of the last time', REST_KEYS = 'what does not fit goes into the menu, is used there by key alone, and comes back when there is room', SENT_KEYS = 'a wrong form sent by key: it is not sent, the focus is on the list of errors, each line leads to its field, and the repaired form goes out';
// the parts of step AR-18.3
const TAG_KEYS = 'a tag goes by key; the focus is on the next one, then on the one before, and at the end on the set; one with words only is no stop', PICK_KEYS = '500 answers: letters make the list shorter, one is picked by key alone, and its value goes out with the form', LIST_KEYS = 'its roles and names; all answers are there again when it is opened, with the picked one in view';
// the parts of step AR-18.4
const MANY_KEYS = '500 answers: some are picked by key alone, the list stays open, and all values go out with the form', TICK_KEYS = 'its roles and names: the number is read with the field, the names stand beside it, and the first picked one is in view', ACT_KEYS = 'the buttons: all that one sees, and none; by key, in the way of the Tab key, and the list stays open', TOP_KEYS = 'by key: a box opens, Escape closes it and gives the focus back; a search has the focus when it opens; a link closes the box', SKIP_KEYS = 'the first stop is the link to the content: the focus goes there, and not under the bar';
// the parts of step AR-18.5
const SIDE_KEYS = 'by key: Tab goes through all rows, Enter and Space open a group, the box in the rail has its links after its head, Escape gives the focus back', OVER_KEYS = 'over the page: Escape, the button, a click beside it, a link and a focus that goes on close it, and the focus goes back', WAY_KEYS = 'by key: the button opens the steps, Tab goes into them, Escape gives the focus back, and a link closes the box';
// the parts of step AR-18.6
const TEN_KEYS = 'by key: one stop, an arrow goes to all ten and round, and the one with the focus is always seen', TURN_KEYS = 'by key: Tab goes through all of it, and a step at its end is reached and heard as off', NUMBER_KEYS = 'a press on a number, on a step, and the field: the app hears the page, and the focus goes with its number';
// the parts of step AR-18.7
const TWO_OVER = 'two over each other: Escape closes the one on top, and the focus goes back two times', HOLDS = 'the one on top holds the focus, and nothing under it can be pressed; a button closes the top one alone', PANEL_BACK = 'a dialog over it: Escape closes the one on top, and the focus goes back two times, beside the page and over it', PANEL_TAB = 'the page stays in use: nothing of it is covered, it scrolls, a press and a letter reach it, and Escape there is its own', PANEL_ROW = 'another row takes it over, and the focus goes back to that one; the same row closes it';
// the parts of step AR-18.9
const ROWS_KEYS = 'by key: the buttons of the rows are one stop, the arrows go from row to row, and Enter opens the menu', ROWS_AXE = 'axe finds nothing: with rows, on their way, failed, with none, with the menu open; and nothing here alone';
// the parts of step AR-18.10
const MANY_ROWS_KEYS = 'by key: one stop for all ticks, the arrows go, Space ticks, Shift takes some, Control+A all, Escape none', MANY_ROWS_AXE = 'axe finds nothing: none ticked, some, all of the list, and the menu open; and the line alone';
// the parts of step AR-18.11
const SIFT_KEYS = 'by key: the search, the tools as one stop, each filter, all of them; one filter after the other goes, and the last one gives the focus to the count', FACTS_AXE = 'axe finds nothing: the bar with filters, with none, with the actions in its place; and the facts, which a screen reader has as names with values';
// the parts of step AR-18.13
const HELP_KEYS = 'by key: Enter and Space open and close it, the focus stays, Tab goes through what is in it and closes it, Escape gives the focus back', SPLIT_KEYS = 'by key: two stops; Enter on the main one does it and opens nothing; the arrow opens the menu, a way is chosen, Escape and Tab close it';
// the parts of step AR-18.14
const HERE_KEYS = 'by key: Shift and F10, or the key for a menu, on what has the focus in a thing; the focus goes back to there';
// the parts of step AR-18.18
const DAYS_KEYS = 'the keys of the days: a day, a week, the ends of the week, a month, a year', TWO_DAYS = 'all by key: open, go to the first day, take it, go to the last one, take it; the box closes and the form has both', THUMB_KEYS = 'by key: two stops, a thumb goes up to the other one and no further, and the app never hears that they crossed';
// the parts of step AR-18.20
const HEAD_KEYS = 'by key: Tab goes from action to action, the button opens the others, Escape gives the focus back', STAIR_KEYS = 'by key: Tab goes over the steps that are open, the arrows go from step to step and stop at the ends', ONE_BUTTON = 'at 390 px one button says where one is, and opens the list';
// the parts of step AR-18.21
const LEVEL_KEYS = 'by key: the arrows go up and down, into a branch and out of it, Home and End to the ends, and nothing is chosen on the way', SEAM_KEYS = 'by key: the arrows move the bar, Home and End to the least sizes and no further, Enter closes and brings back';
// the parts of step AR-18.22
const SURE_KEYS = 'all by key: it opens with the focus on the one that changes nothing, Tab goes to the other one, Enter answers, and the focus is back', ROW_KEYS = 'by key: one stop for all arrows, Enter and Space open and close, the arrow keys go from row to row, and Tab goes into what is open';
// the parts of step AR-18.26
const ORDER_KEYS = 'by key: a handle takes it, the arrows move it, Enter puts it down, and each move is said';
// the parts of step AR-18.27
const CUT_KEYS = 'by key: Enter and Space show all of it and cut it again, and the focus stays on the button';
// the parts of step AR-18.29
const NOTE_KEYS = 'by key: F8 goes to the newest and back; Enter takes one back, and the focus is on the next one, then where it was';
// the parts of step AR-18.28
const SHUT_KEYS = 'by key: Enter closes it and the focus goes on, and an Enter that is held closes no second one', RETRY_KEYS = 'the button tries again: busy, a bad end with other words, and a good end';
// the parts of step AR-18.31
const TIME_BY_KEY = 'all by key: open, go to a time, take it; the box closes and the form has it', TIME_ARROWS = 'the arrows: a time, a line, the ends; there it stops, and a shorter last line gives its last one', TIME_BACK = 'in the input Space, F4 and Alt with the arrow open this box, and Escape gives the focus back to it';
// the parts of step AR-18.32
const LEVELS_BY_KEY = 'all by key: open, back, into another branch, take an end; the box closes, the focus is back and the form has it', LEVEL_ENDS = 'the arrows open it, go in a level and stop at its ends; an end has nowhere to go in', PRODUCTS_BY_KEY = 'all by key: open, through the links, Escape; the focus is back on the button';
// the parts of step AR-18.33
const RUN_BY_KEY = 'Ctrl K opens it from a field, letters find, Enter runs, and the focus and the letters are where they were', RUN_WAYS = 'the arrows go through all groups and round, over one that is off, which does nothing; in the words the other keys are of the browser', RUN_OUT = 'Escape, the same key again and the button of the box close it: nothing runs, and the focus is back';
const ROUND_KEYS = 'it opens, Enter goes on to the end, and the focus is back', ROUND_BACK = 'back: by key too, at the first step it is off, and the focus is never lost', ROUND_OUT = 'Escape and the button of the box end it at any step, and the app hears that it was not all; a press beside it ends nothing';
// the parts of step AR-18.24
const HUGE_KEYS = 'by key through 10,000 rows: one on, a page on, to the end and back, and the row is always there', PICKED_KEYS = 'by key: the arrows, a page, Home and End, and nothing is chosen on the way';
// the parts of step AR-18.23
const COLUMN_KEYS = 'all by key: Tab goes through one line, the arrows go from line to line, and a column that moves keeps the focus', CELL_KEYS = 'from cell to cell by key: one stop, the arrows to the edges, Home and End, and out again', SHEET_KEYS = 'type as in a sheet: a digit opens the cell and takes the place of what stood there, Enter saves and goes one down', BACK_CELL = 'Escape gives the old value back and is for the field alone; Delete opens a cell empty and loses nothing';
// the parts of step AR-18.19
const TYPE_KEYS = 'all by key: the words have a name, Enter opens the field with its words picked, Enter saves, and the focus is on the words', BACK_KEYS = 'Escape gives the old value back, also from a button of the field and also when what was typed is wrong', LONG_KEYS = 'a textarea: Enter is a new line, Ctrl and Enter saves, and the caret begins at the end', FILE_KEYS = 'all by key: pick files, one fails, try it again, take one away, and the focus goes on';
// the part of step AR-18.16
const TAKE_KEYS = 'all by key: type, pick, Backspace takes the last one away, and each value goes out with the form', WALK_KEYS = 'all by key: the tags are one stop, the arrows walk over them and into the input, and the focus goes on when one is gone';
// the parts of step AR-18.15
const NUMBER_BY_KEY = 'by key: the arrows go one press, the page keys ten, to the end and no further; Home and End move the caret', SAVED_BY_KEY = 'by key: Tab goes to each, Space turns it, Enter sends the form and turns nothing';
// the parts of step AR-18.8: nobody taps them
const said = { ...fits('lib-waiting', 'axe finds nothing, in each state of both parts'), ...still };
/** For each part: its cells, and for each key of its contract the test that presses it, or what no test presses. */
export const HELD = {
  button: { ...front, keys: held(T('lib'), 'button: aria-pressed turns by a tap, Enter and Space; the app can keep the state', 'native: the contract names no key') },
  card: { ...front, ...still }, row: { ...front, ...still },
  choice: { ...front, keys: { arrows: 'choice, one of many: radios with a state, one tab stop, arrows move and choose, the app can refuse', 'Home, End': 'choice, one of many: radios with a state, one tab stop, arrows move and choose, the app can refuse', Tab: ['choice, one of many: radios with a state, one tab stop, arrows move and choose, the app can refuse', 'Tab from item to item, in the form with many'] }, file: 'lib-parts' },
  disclosure: { ...front, keys: { 'Enter, Space': 'disclosure: opens by a tap and by key, one of a name at a time, the app can refuse' }, file: 'lib-parts' },
  field: { ...front, keys: away('a native text field: the contract names no key') },
  pager: { ...front, keys: { 'Enter, Space': ['pager: names, words, and an end that is off but keeps the focus', 'Space'] }, file: 'lib-parts' },
  sheet: { ...front, keys: held(T('lib'), 'sheet: name, focus inside, Escape and the scrim take one path, the focus goes back', 'Tab and Escape: native, the contract names no key') },
  slider: { ...front, keys: away('a native range: the contract names no key') },
  switch: { ...front, keys: { 'Enter, Space': 'switch: role, state, a tap, Enter and Space, off, the app can refuse' }, file: 'lib-parts' },
  tabs: { ...front, keys: { 'Left, Right': 'tabs: roles, one tab stop, arrows, and the panel of the tab', 'Home, End': 'tabs: roles, one tab stop, arrows, and the panel of the tab', Tab: 'tabs: roles, one tab stop, arrows, and the panel of the tab' }, file: 'lib-parts' },
  popover: { ...hanging, keys: { 'Enter, Space': [POPOVER_KEYS, 'Space'], Tab: POPOVER_KEYS, Escape: POPOVER_KEYS }, file: 'lib-hang' },
  tooltip: { ...hanging, ...still, keys: { Tab: TIP_KEYS, Escape: TIP_KEYS }, file: 'lib-hang' },
  menu: { ...hanging, keys: { ...Object.fromEntries(['Enter, Space', 'ArrowDown, ArrowUp', 'Home, End', 'a letter', 'Escape', 'Tab'].map(k => [k, MENU_KEYS])), 'ArrowRight, ArrowLeft': LEVEL }, file: 'lib-hang' },
  toolbar: { ...fits('lib-toolbar', 'axe finds nothing, with the menu closed and open'), keys: { ...Object.fromEntries(['Tab', 'ArrowRight, ArrowLeft', 'Home, End'].map(k => [k, BAR_KEYS])), 'Enter, Space': [REST_KEYS, 'Space'], 'ArrowDown, ArrowUp': [REST_KEYS, 'ArrowUp'] }, file: 'lib-toolbar' },
  form: { ...fits('lib-long-form', 'axe finds nothing, empty and sent wrong'), keys: { Enter: SENT_KEYS, Tab: SENT_KEYS }, file: 'lib-long-form' },
  tag: { ...hanging, wcag: partly(T('lib-tag'), 'axe finds nothing', 'on the bare part, with no look'), keys: { 'Enter, Space': TAG_KEYS, 'Delete, Backspace': [TAG_KEYS, 'Backspace takes it away too; a key that is held takes one and not all; a key with Ctrl is of the browser'], Tab: TAG_KEYS }, file: 'lib-tag' },
  combobox: { ...fits('lib-combobox', 'axe finds nothing: closed, open, with an answer marked, none found and wrong'), keys: { letters: PICK_KEYS, 'ArrowDown, ArrowUp': PICK_KEYS, 'Alt+ArrowDown, Alt+ArrowUp': LIST_KEYS, Enter: PICK_KEYS, Escape: LIST_KEYS, Tab: 'the whole words of one answer are that answer, with no regard to accents; words of two are none; nothing else is picked by itself', 'ArrowLeft, ArrowRight, Home, End': [LIST_KEYS, 'ArrowLeft, ArrowRight, End'] }, file: 'lib-combobox' },
  multiselect: { ...fits('lib-multiselect', 'axe finds nothing: closed, open, with one marked and one picked, none found and wrong'), keys: { letters: MANY_KEYS, 'ArrowDown, ArrowUp': MANY_KEYS, 'Alt+ArrowDown, Alt+ArrowUp': TICK_KEYS, Enter: MANY_KEYS, Space: MANY_KEYS, Escape: MANY_KEYS, Tab: ACT_KEYS, Delete: TICK_KEYS, 'ArrowLeft, ArrowRight, Home, End': [TICK_KEYS, 'ArrowLeft, ArrowRight, End'] }, file: 'lib-multiselect' },
  'top-bar': { ...fits('lib-top-bar', 'axe finds nothing: in the row, folded, and with each box open; it is the banner of the page'), keys: { Tab: SKIP_KEYS, Enter: TOP_KEYS, Space: TOP_KEYS, Escape: TOP_KEYS }, file: 'lib-top-bar' },
  'side-nav': { ...fits('lib-side-nav', 'axe finds nothing: in full, as a rail with a box, a tooltip, and over the page; the library changes nothing of the bare markup in full'), keys: { Tab: SIDE_KEYS, 'Enter, Space': SIDE_KEYS, Escape: OVER_KEYS }, file: 'lib-side-nav' },
  breadcrumbs: { ...fits('lib-breadcrumbs', 'axe finds nothing: in the line, folded, and with the box open'), keys: { Tab: WAY_KEYS, Enter: WAY_KEYS, Space: WAY_KEYS, Escape: WAY_KEYS }, file: 'lib-breadcrumbs' },
  'many-tabs': { ...fits('lib-many-tabs', 'axe finds nothing: all in the row, some in the menu, and with the menu open; a screen reader counts all ten'), keys: { Tab: TEN_KEYS, 'ArrowRight, ArrowLeft': TEN_KEYS, 'Home, End': TEN_KEYS, 'ArrowDown, ArrowUp': [TEN_KEYS, 'ArrowDown'] }, file: 'lib-many-tabs' },
  pagination: { ...fits('lib-pagination', 'axe finds nothing: 1 page, 400, no known end, and narrow'), keys: { Tab: TURN_KEYS, 'Enter, Space': NUMBER_KEYS, Enter: NUMBER_KEYS }, file: 'lib-pagination' },
  dialog: { ...fits('lib-dialog', 'axe finds nothing in the bare markup: closed, a form, a question, and long words'), keys: { Tab: HOLDS, Escape: TWO_OVER, 'Enter, Space': [TWO_OVER, 'Enter'] }, file: 'lib-dialog' },
  'side-panel': { ...fits('lib-side-panel', 'axe finds nothing in the bare markup: closed, beside the page, and over it'), keys: { Tab: PANEL_TAB, Escape: PANEL_BACK, 'Enter, Space': [PANEL_BACK, 'Enter'] }, file: 'lib-side-panel' },
  'work-table': { ...fits('lib-work-table', ROWS_AXE), keys: { Tab: ROWS_KEYS, 'ArrowDown, ArrowUp': ROWS_KEYS, 'PageDown, PageUp': ROWS_KEYS, 'Home, End': ROWS_KEYS, 'Enter, Space': [ROWS_KEYS, 'Space'], Escape: ROWS_KEYS }, file: 'lib-work-table' }, 'nothing-here': { ...fits('lib-work-table', ROWS_AXE), keys: away('it has no key of its own: its step is a native button or a link') },
  'pick-rows': { ...fits('lib-pick-rows', MANY_ROWS_AXE), keys: Object.fromEntries(['Tab', 'Space', 'Shift+Space', 'ArrowDown, ArrowUp', 'Shift+ArrowDown, Shift+ArrowUp', 'PageDown, PageUp', 'Home, End', 'Control+A', 'Escape'].map(k => [k, MANY_ROWS_KEYS])), file: 'lib-pick-rows' },
  'act-on-many': { ...fits('lib-pick-rows', MANY_ROWS_AXE), keys: { Tab: MANY_ROWS_KEYS, 'ArrowRight, ArrowLeft, Home, End': [MANY_ROWS_KEYS, 'ArrowRight'], 'Enter, Space': [MANY_ROWS_KEYS, 'Enter'] }, file: 'lib-pick-rows' },
  'table-bar': { ...fits('lib-table-bar', FACTS_AXE), keys: { Tab: SIFT_KEYS, Escape: SIFT_KEYS, 'ArrowRight, ArrowLeft': SIFT_KEYS, 'Enter, Space': [SIFT_KEYS, 'Space'], 'Delete, Backspace': [SIFT_KEYS, 'Backspace'] }, file: 'lib-table-bar' }, 'record-facts': { ...fits('lib-table-bar', FACTS_AXE), keys: away('it has no key of its own: its action is a native button or a link') },
  state: { ...fits('lib-state', 'axe finds nothing: the six kinds, in a table and beside a title'), keys: away('nobody can press it: it takes no focus') },
  'help-button': { ...fits('lib-help-button', 'axe finds nothing: closed, and open'), keys: { 'Enter, Space': HELP_KEYS, Tab: HELP_KEYS, Escape: HELP_KEYS }, file: 'lib-help-button' },
  'split-button': { ...fits('lib-split-button', 'axe finds nothing: closed, open, and busy'), keys: { Tab: SPLIT_KEYS, 'Enter, Space': SPLIT_KEYS, 'ArrowDown, ArrowUp': SPLIT_KEYS, Escape: SPLIT_KEYS }, file: 'lib-split-button' },
  'right-click': { ...fits('lib-right-click', 'axe finds nothing: at rest, and with the menu open at the mouse'), keys: { 'Shift+F10, ContextMenu': HERE_KEYS, 'Enter, Space': ['a right click opens the menu of that thing at the mouse, and it is the one that its button opens', 'native: a press on the button is what the test does'], Escape: HERE_KEYS }, file: 'lib-right-click' },
  'field-extras': { ...fits('lib-field-extras', 'axe finds nothing: a unit, an error and a password that is seen'), keys: { Tab: 'a unit is no part of the value and no stop of the keyboard; a press on it goes to the input', 'Enter, Space': 'the password is seen and hidden again, by mouse and by key; the caret, the focus and the name stay' }, file: 'lib-field-extras' },
  'number-field': { ...fits('lib-number-field', 'axe finds nothing: at rest, at an end, wrong and off'), keys: { Tab: 'one stop of the keyboard for each field, and the two buttons have names', 'ArrowUp, ArrowDown': NUMBER_BY_KEY, 'PageUp, PageDown': NUMBER_BY_KEY, 'Home, End': NUMBER_BY_KEY, Enter: 'Enter sends the form with the number, and a wrong one is stopped' }, file: 'lib-number-field' },
  'date-range': { ...fits('lib-date-range', 'axe finds nothing: closed, open, between the two days, wrong and off'), keys: { Tab: 'one stop for the days: Tab goes from the days out of the box, which closes; the opener says if it is open', 'Enter, Space': TWO_DAYS, 'Space, F4, Alt+ArrowDown': 'in a field Space, F4 and Alt with the arrow open this calendar', 'ArrowLeft, ArrowRight': DAYS_KEYS, 'ArrowUp, ArrowDown': DAYS_KEYS, 'Home, End': DAYS_KEYS, 'PageUp, PageDown': DAYS_KEYS, 'Shift+PageUp, Shift+PageDown': DAYS_KEYS, Escape: 'Escape closes it, also after the first of two days: nothing has changed, and it begins anew' }, file: 'lib-date-range' },
  'edit-in-place': { ...fits('lib-edit-in-place', 'axe finds nothing: at rest, open, wrong, on its way and failed'), keys: { 'Enter, Space': TYPE_KEYS, Enter: TYPE_KEYS, 'Ctrl+Enter, Meta+Enter': [LONG_KEYS, 'Meta+Enter'], Escape: BACK_KEYS, Tab: 'leaving saves, by key and by mouse, and a value that did not change is not sent' }, file: 'lib-edit-in-place' },
  upload: { ...fits('lib-upload', 'axe finds nothing: empty, wrong, with files in each state'), keys: { Tab: FILE_KEYS, 'Enter, Space': FILE_KEYS }, file: 'lib-upload' },
  'page-head': { ...fits('lib-page-head', 'axe finds nothing: in the line, folded, and with the box open'), keys: { Tab: HEAD_KEYS, 'Enter, Space': HEAD_KEYS, Escape: HEAD_KEYS }, file: 'lib-page-head' },
  'form-steps': { ...fits('lib-form-steps', 'axe finds nothing: at the first step, wrong, in the middle, folded and with the list open'), keys: { Tab: STAIR_KEYS, 'Enter, Space': [STAIR_KEYS, 'Enter'], Enter: 'Enter in a field does what the button does: it goes on, and a wrong step stays', 'ArrowRight, ArrowLeft': STAIR_KEYS, 'ArrowDown, ArrowUp': ONE_BUTTON, 'Home, End': STAIR_KEYS, Escape: ONE_BUTTON }, file: 'lib-form-steps' },
  'small-question': { ...fits('lib-small-question', 'axe finds nothing: open, on its way and after a bad end'), keys: { 'Enter, Space': SURE_KEYS, Tab: SURE_KEYS, Escape: 'Escape is a no and is for this box alone, Tab goes out of it and closes it, and so does a click beside it' }, file: 'lib-small-question' },
  'open-rows': { ...fits('lib-open-rows', 'axe finds nothing: closed, open, on its way and after a bad end'), keys: { Tab: ROW_KEYS, 'Enter, Space': ROW_KEYS, 'ArrowDown, ArrowUp': ROW_KEYS, 'PageDown, PageUp': ROW_KEYS, 'Home, End': ROW_KEYS }, file: 'lib-open-rows' },
  'own-columns': { ...fits('lib-own-columns', 'axe finds nothing: closed, open, with one away and one wider; at 390 px nothing goes over the edge'), keys: { 'Enter, Space': COLUMN_KEYS, Tab: COLUMN_KEYS, 'ArrowDown, ArrowUp': COLUMN_KEYS, 'Home, End': COLUMN_KEYS, Escape: [COLUMN_KEYS, 'a drag in a dialog: Escape is for the drag, and not for the dialog'] }, file: 'lib-own-columns' },
  'huge-table': { ...fits('lib-huge-table', 'axe finds nothing: at the top, far down with the focus on a row that is out of view, and with rows on their way'), keys: { Tab: 'the Tab key comes in at a row that one sees, and goes back to the one of before', 'ArrowDown, ArrowUp': HUGE_KEYS, 'PageDown, PageUp': HUGE_KEYS, 'Home, End': HUGE_KEYS, 'Space, Enter': 'a key on a row that is out of view brings it back first', 'Control+A': 'the tick in the head and Control+A are for all of the list' }, file: 'lib-huge-table' },
  'move-by-hand': { ...fits('lib-move-by-hand', 'axe finds nothing: at rest, with a row in the hand, and after it'), keys: { Tab: 'who goes on puts it down where it is; another row in the hand too', 'Enter, Space': ORDER_KEYS, 'ArrowUp, ArrowDown': ORDER_KEYS, 'Home, End': ORDER_KEYS, Escape: 'Escape puts it back, by key and in a drag, and the app hears nothing', 'Alt+ArrowUp, Alt+ArrowDown': 'Alt with an arrow moves one place at once, a key that is held takes it one time, and other keys do nothing' }, file: 'lib-move-by-hand' },
  count: { ...fits('lib-count', 'axe finds nothing: with numbers, with a point, and at 0'), keys: away('nobody can press it: it takes no focus') },
  person: { ...fits('lib-person', 'axe finds nothing: with a picture, with letters, with nobody, and in a group'), keys: away('nobody can press it: the link round it takes the focus') },
  'cut-words': { ...fits('lib-cut-words', 'axe finds nothing: cut, open, and with nothing to cut'), keys: { Tab: 'a link in what is cut takes the focus: all of it is shown', 'Enter, Space': CUT_KEYS }, file: 'lib-cut-words' },
  'several-notes': { ...fits('lib-several-notes', 'axe finds nothing: with no note, with some, folded and all open'), keys: { F8: NOTE_KEYS, Tab: NOTE_KEYS, 'Enter, Space': NOTE_KEYS, Escape: 'Escape goes back and closes nothing; another key, or none' }, file: 'lib-several-notes' },
  'grey-forms': { ...fits('lib-grey-forms', 'axe finds nothing: at work, done and failed'), ...still },
  commands: { ...fits('lib-commands', 'axe finds nothing, and the roles are there: closed, open, typed, none found'), keys: { 'Ctrl+K': RUN_BY_KEY, letters: RUN_BY_KEY, 'ArrowDown, ArrowUp': RUN_WAYS, Enter: RUN_BY_KEY, Escape: RUN_OUT, Tab: 'with the focus nowhere it opens too, and Tab stays in it; at the end its button has the focus, and the page does not move', 'ArrowLeft, ArrowRight, Home, End': [RUN_WAYS, 'ArrowLeft, ArrowRight, End'] }, file: 'lib-commands' },
  tour: { ...fits('lib-tour', 'axe finds nothing, and each step has its name and is told'), keys: { 'Enter, Space': ROUND_KEYS, Tab: ROUND_BACK, Escape: ROUND_OUT }, file: 'lib-tour' },
  'button-group': { ...fits('lib-button-group', 'axe finds nothing: in one line, under each other, and busy'), keys: { Tab: 'by key: Tab goes to each, Enter and Space press it', 'Enter, Space': 'by key: Tab goes to each, Enter and Space press it' }, file: 'lib-button-group' },
  'time-field': { ...fits('lib-time-field', 'axe finds nothing: closed, open, wrong and off'), keys: { Tab: 'one stop: Tab goes out of the box, which closes; the next time it is at the time of the input again', 'Enter, Space': TIME_BY_KEY, 'Space, F4, Alt+ArrowDown': TIME_BACK, 'ArrowRight, ArrowLeft': TIME_ARROWS, 'ArrowDown, ArrowUp': TIME_ARROWS, 'Home, End': TIME_ARROWS, 'a digit': 'digits find a time, also with no 0 before it', Escape: TIME_BACK }, file: 'lib-time-field' },
  'pick-in-levels': { ...fits('lib-pick-in-levels', 'axe finds nothing, and a screen reader gets the levels: closed, open, on a phone, on its way, wrong and off'), keys: { Tab: 'one stop: Tab goes out of the box, which closes', 'Enter, Space': [LEVELS_BY_KEY, 'a key that is held presses one time: it opens, goes in one level, takes, and sends no form'], 'ArrowDown, ArrowUp': LEVEL_ENDS, ArrowRight: LEVELS_BY_KEY, ArrowLeft: LEVELS_BY_KEY, 'Home, End': LEVEL_ENDS, 'a letter': 'letters find an option of the level, with no accent, and a word with a space', Escape: 'Escape from any level: the box closes, the value stays, and the focus is on the button' }, file: 'lib-pick-in-levels' },
  'product-menu': { ...fits('lib-product-menu', 'axe finds nothing: closed, open, and with all of them'), keys: { 'Enter, Space': [PRODUCTS_BY_KEY, 'the rest comes after a press, with the focus on its first link, and is away the next time'], Tab: [PRODUCTS_BY_KEY, 'Tab out of the box closes it and goes on in the page; Shift+Tab goes back to the button'], Enter: 'Enter on a link goes there and closes the box, and the focus is back; also when the app takes the click', Escape: PRODUCTS_BY_KEY }, file: 'lib-product-menu' },
  'message-to-close': { ...fits('lib-message-to-close', 'axe finds nothing: with four of them, after a bad end, and with an empty place'), keys: { Tab: SHUT_KEYS, 'Enter, Space': [SHUT_KEYS, RETRY_KEYS] }, file: 'lib-message-to-close' },
  'app-message': { ...fits('lib-app-message', 'axe finds nothing: with each kind, and with nothing to say'), keys: { Tab: 'news can be closed, and the focus goes on into the page', 'Enter, Space': ['news can be closed, and the focus goes on into the page', 'a button of the strip tries again'] }, file: 'lib-app-message' },
  'error-page': { ...fits('lib-error-page', 'axe finds nothing: each kind, busy, and after a try in vain'), keys: { Tab: 'by key: Tab goes to the ways on and not to the title', 'Enter, Space': ['a try in vain: other words stand there and are heard, and the focus stays', 'Enter that is held is one try'] }, file: 'lib-error-page' },
  'used-space': { ...fits('lib-used-space', 'axe finds nothing: as it stands in each way, and small'), keys: { Enter: 'the keyboard stops at what makes room, and not at the bar' }, file: 'lib-used-space' },
  'list-to-select': { ...fits('lib-list-to-select', 'axe finds nothing: with one chosen, with none, and with one that is off'), keys: { Tab: 'one stop: at the chosen one, or at the first, and back there', 'ArrowDown, ArrowUp': PICKED_KEYS, 'PageDown, PageUp': PICKED_KEYS, 'Home, End': PICKED_KEYS, 'Enter, Space': 'a press, Enter and Space choose, one time each, and not one that is off', 'a letter': 'by letter: a name, a word with a space, the same letter again, and no accent' }, file: 'lib-list-to-select' },
  'cells-to-edit': { ...fits('lib-cells-to-edit', 'axe finds nothing: at rest, open, wrong, on its way and after a bad end'), keys: { Tab: [CELL_KEYS, 'Tab in a field goes on to the next cell that one can change, and is open there; from the last one out of the table'], 'ArrowRight, ArrowLeft, ArrowDown, ArrowUp': CELL_KEYS, 'Home, End': CELL_KEYS, 'Ctrl+Home, Ctrl+End': CELL_KEYS, 'PageDown, PageUp': CELL_KEYS, Enter: SHEET_KEYS, 'F2, Space': SHEET_KEYS, 'a letter, a digit': SHEET_KEYS, 'Delete, Backspace': BACK_CELL, Escape: BACK_CELL }, file: 'lib-cells-to-edit' },
  tree: { ...fits('lib-tree', 'axe finds nothing: at rest, with all open, and on its way'), keys: { Tab: 'one stop: Tab comes in at the chosen one and leaves from anywhere; the next time it is at the chosen one again', 'ArrowDown, ArrowUp': LEVEL_KEYS, ArrowRight: LEVEL_KEYS, ArrowLeft: LEVEL_KEYS, 'Home, End': LEVEL_KEYS, 'Enter, Space': 'Enter and Space choose one, a press on the line too; a press on the arrow opens; the app hears each one time', 'a letter': 'by letter: the next one in view that begins with it, round to the top; letters that come soon are one word; an accent does not count' }, file: 'lib-tree' },
  'large-number': { ...fits('lib-large-number', 'axe finds nothing: in a band, alone and as a link'), keys: { Enter: 'the name, the number and the trend are heard in one go, and the keyboard stops at the link alone' }, file: 'lib-large-number' },
  history: { ...fits('lib-history', 'axe finds nothing: at rest, on its way and failed'), keys: { 'Enter, Space': ['by key: the button is busy, the next ones come, and the focus is on the first of them', 'Space'] }, file: 'lib-history' },
  'two-panes': { ...fits('lib-two-panes', 'axe finds nothing: beside each other, closed, and under each other'), keys: { Tab: SEAM_KEYS, 'ArrowLeft, ArrowRight': SEAM_KEYS, 'ArrowUp, ArrowDown': 'one under the other: the arrows up and down move it, those to the side do nothing', 'Home, End': SEAM_KEYS, Enter: SEAM_KEYS }, file: 'lib-two-panes' },
  'range-slider': { ...fits('lib-range-slider', 'axe finds nothing: at rest, on one place and off'), keys: { Tab: THUMB_KEYS, 'ArrowRight, ArrowUp': THUMB_KEYS, 'ArrowLeft, ArrowDown': THUMB_KEYS, 'PageUp, PageDown': THUMB_KEYS, 'Home, End': THUMB_KEYS }, file: 'lib-range-slider' },
  'tag-field': { ...fits('lib-tag-field', 'axe finds nothing: with tags, with none, with the list open and wrong'), keys: { Backspace: [TAKE_KEYS, 'Backspace with words in the input is of the words; one that is held stops when they are gone; with Ctrl it is of the browser'], 'Delete, Backspace': WALK_KEYS, Delete: 'Delete in the empty input takes nothing: all tags would go at once', 'ArrowLeft': WALK_KEYS, 'ArrowRight': WALK_KEYS, 'Home, End': WALK_KEYS, 'Enter, Space': [WALK_KEYS, 'Space'], Tab: WALK_KEYS, 'letters, ArrowDown, ArrowUp, Escape': [TAKE_KEYS, 'ArrowDown'] }, file: 'lib-tag-field' },
  'switch-field': { ...fits('lib-switch-field', 'axe finds nothing: on, off, wrong and disabled'), keys: { Tab: SAVED_BY_KEY, Space: SAVED_BY_KEY, Enter: SAVED_BY_KEY }, file: 'lib-switch-field' },
  progress: said, waiting: said,
  toast: { ...front, keys: { Escape: 'toast: one at a time, Escape and the buttons close it, the focus goes back, the app can refuse' }, file: 'lib-parts' },

  handpan: { ...group, contrast: AXE_ONLY, focus: SEEN('lib-handpan', 'a hit is seen, a note of the app too, and it comes to rest; the focus has a mark'), size: held(T('lib-handpan'), 'each field is in its look, has 48 px for a finger, and is the one under the hand'), motion: held(T('lib-handpan'), 'a hit is seen, a note of the app too, and it comes to rest; the focus has a mark'),
    keys: Object.fromEntries(['Tab', 'ArrowRight, ArrowUp', 'ArrowLeft, ArrowDown', 'Home, End', 'Enter, Space'].map(k => [k, 'keys: one tab stop, arrows go up and down in pitch, Enter and Space hit once, digits hit their field'])), file: 'lib-handpan' },
  'touch-pad': { ...group, contrast: AXE_ONLY, focus: SEEN('lib-pads', 'a finger is seen, its move too, it comes to rest, and each axis has its mark of the focus'), size: partly(T('lib-pads'), 'the surface is in its look, large, and has the hand; the page asks for nothing', 'the surface has 200 px or more; one thin lane of a harmony pad can be 16 px high'), motion: held(T('lib-pads'), 'a finger is seen, its move too, it comes to rest, and each axis has its mark of the focus'),
    keys: { ...Object.fromEntries(['Tab', 'ArrowLeft, ArrowRight', 'ArrowUp, ArrowDown', 'Home, End'].map(k => [k, 'keys: one tab stop, arrows on both axes, the focus goes to the axis that moves, the ends, ten steps, and a finger as long as a key is down'])), 'PageUp, PageDown, Shift and an arrow': ['keys: one tab stop, arrows on both axes, the focus goes to the axis that moves, the ends, ten steps, and a finger as long as a key is down', 'PageDown'], 'Enter, Space': ['keys: one tab stop, arrows on both axes, the focus goes to the axis that moves, the ends, ten steps, and a finger as long as a key is down', 'Space'] }, file: 'lib-pads' },
  dial: { ...group, contrast: AXE_ONLY, focus: SEEN('lib-dial', 'in each look the show of a finger is seen and quiet, the value is seen, the focus and "off" have a mark, and with less motion nothing goes by itself'), size: held(T('lib-dial'), 'one layout in all looks to 2 %, each target is 48 px or more, the value is over it, and the page asks for nothing'), motion: held(T('lib-dial'), 'in each look the show of a finger is seen and quiet, the value is seen, the focus and "off" have a mark, and with less motion nothing goes by itself'),
    keys: { ...Object.fromEntries(['ArrowUp, ArrowRight', 'ArrowDown, ArrowLeft', 'Shift with an arrow, PageUp, PageDown', 'Home, End', 'Delete, Backspace'].map(k => [k, 'keys: steps, tenths, the ends, the standard value; the mark of the focus is there for a key and not for a tap'])), 'a number': ['a number: a tap types it, Enter takes it, the limits and the steps hold, Escape and no number put it back, and leaving it takes it', 'PageDown in a number'] }, file: 'lib-dial' },
  meter: { ...group, ...still, contrast: AXE_ONLY, motion: held(T('lib-dial'), 'the meter with less motion: five pictures in a second, and the peak does not glide') },
  'step-grid': { ...group, contrast: AXE_ONLY, focus: SEEN('lib-steps', 'in each look a finger is seen and quiet; the beat, now, the focus and "off" have a mark; the four states of a switch differ with no colour; with less motion nothing goes by itself'), size: held(T('lib-steps'), 'one layout in all looks to 2 %, each target is 44 px or more and takes the finger to its edge, and the page asks for nothing'), motion: held(T('lib-steps'), 'in each look a finger is seen and quiet; the beat, now, the focus and "off" have a mark; the four states of a switch differ with no colour; with less motion nothing goes by itself'),
    keys: Object.fromEntries(['ArrowLeft, ArrowRight', 'ArrowUp, ArrowDown', 'Home, End', 'Space, Enter', 'Shift with an arrow'].map(k => [k, 'keys: one tab stop, arrows go by step and by row and stop at the ends, Space and Enter turn, Shift with an arrow draws'])), file: 'lib-steps' },
  'queued-switch': { ...group, contrast: AXE_ONLY, focus: none(), size: held(T('lib-steps'), 'one layout in all looks to 2 %, each target is 44 px or more and takes the finger to its edge, and the page asks for nothing'), motion: held(T('lib-steps'), 'in each look a finger is seen and quiet; the beat, now, the focus and "off" have a mark; the four states of a switch differ with no colour; with less motion nothing goes by itself'),
    keys: { Tab: ['', 'Tab from switch to switch'], 'Space, Enter': ['queued: a tap waits and changes nothing yet, a second tap takes it back, and at the bar all that wait turn', 'Enter'] }, file: 'lib-steps' },
  sphere: { ...group, contrast: partly(T('lib-sphere'), 'each word on its plate has 4.5:1, a word of 24 px 3:1; and the mark of the keys has 3:1', 'the words are measured in each look; the points and the lines of the ball are not'), focus: partly(T('lib-sphere'), 'each word on its plate has 4.5:1, a word of 24 px 3:1; and the mark of the keys has 3:1', 'the ring round a point has 3:1 in each look; the mark on a group is not measured'), size: held(T('lib-sphere'), 'a finger beside the round scrolls the page, on it not; the round is 44 px or more, and so is a group'), motion: held(T('lib-sphere'), 'less motion: no turn, no flight, no first show, and the same information; then no frame at all'),
    keys: { ...Object.fromEntries(['Home, End', 'a letter', 'Escape'].map(k => [k, 'the arrows go through the named points, the largest first, and the ball brings each to the front; Enter chooses, then the arrows go through its links; Escape goes back'])), ...Object.fromEntries([['Tab', 'Tab from the ball to the groups'], ['ArrowDown, ArrowRight', 'ArrowRight'], ['Enter, Space', 'Space']].map(([k, lost]) => [k, ['the arrows go through the named points, the largest first, and the ball brings each to the front; Enter chooses, then the arrows go through its links; Escape goes back', lost]])), ...Object.fromEntries(['ArrowUp, ArrowLeft', 'PageDown, PageUp', '+, -'].map(k => [k, ['', k]])) }, file: 'lib-sphere' },
  thread: { ...group, contrast: partly(T('lib-thread'), 'each word has 4.5:1, one of 24 px 3:1, also in the chosen day; the mark of the focus is seen', 'the words are measured in each look; the discs and the line are not'), focus: partly(T('lib-thread'), 'each word has 4.5:1, one of 24 px 3:1, also in the chosen day; the mark of the focus is seen', 'the mark on a year has 3:1 in each look; that on a day is not measured'), size: held(T('lib-thread'), 'a full year has a larger disc, a longer stem and more small points, 16 at the most, only while it is in view; the targets have 44 px or more'), motion: held(T('lib-thread'), 'less motion: nothing goes round and nothing unfolds'),
    keys: { ...Object.fromEntries(['Tab', 'ArrowDown, ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home, End', 'Escape'].map(k => [k, 'the arrows: from year to year, right opens and goes in, from day to day, left goes back and closes'])), 'Enter, Space': ['the arrows: from year to year, right opens and goes in, from day to day, left goes back and closes', 'Space'], 'PageDown, PageUp': ['', 'PageDown, PageUp'] }, file: 'lib-thread' },
  radar: { ...group, contrast: partly(T('lib-radar'), 'the radar: in each look a mark is on or off with no colour', 'a mark that is off has 3:1, in rdr alone 1.6:1 as in its app; rings and dots are not measured'), focus: SEEN('lib-radar', 'the radar: in each look a mark is on or off with no colour'), size: held(T('lib-radar'), 'three parts in each look, one layout to 2 %, each target takes a finger 22 px to each side, and it asks for nothing'), motion: held(T('lib-radar'), 'the radar: in each look a mark is on or off with no colour'),
    keys: Object.fromEntries(['Tab', 'ArrowRight, ArrowDown', 'ArrowLeft, ArrowUp', 'Home, End', 'Enter, Space'].map(k => [k, 'radar, keys: one tab stop, the arrows go round, Home and End, Enter and Space turn a mark, and a key that is held turns it one time'])), file: 'lib-radar' },
  bloom: { ...group, contrast: AXE_ONLY, focus: SEEN('lib-radar', 'the bloom and the strip: what was and what comes, a stage, a line, a step of the chord and the bass differ with no colour; the focus and "off" have a mark'), size: held(T('lib-radar'), 'three parts in each look, one layout to 2 %, each target takes a finger 22 px to each side, and it asks for nothing'), motion: none(),
    keys: { ...Object.fromEntries(['ArrowLeft, ArrowRight', 'ArrowUp, ArrowDown', 'Home, End'].map(k => [k, 'bloom, keys and words: left and right are the stage, up and down the line, the focus goes to the range that moves, and each range says its words'])), Tab: ['', 'Tab, that it is one stop'] }, file: 'lib-radar' },
  strip: { ...group, ...still, contrast: AXE_ONLY, motion: none() },

  // the parts of the handbook (step I9): the page of docs/plans/i9/ has them in each look
  'task-cards': { ...group, contrast: HANDBOOK_WORDS, focus: none('the mark on the head of a card is not looked at'), size: HANDBOOK_SIZE, motion: none(),
    keys: { Tab: 'with keys: Tab goes from card to card, Enter and Space open and close; the app can refuse', 'Enter, Space': 'with keys: Tab goes from card to card, Enter and Space open and close; the app can refuse' }, file: 'lib-tasks' },
  'role-rows': { ...group, contrast: HANDBOOK_WORDS, focus: none('the mark on the key is not looked at'), size: HANDBOOK_SIZE, motion: none(), keys: none('no test presses Tab, Enter or Space on the key: all are native') },
  facets: { ...group, contrast: HANDBOOK_WORDS, focus: partly(T('lib-handbook'), 'a choice that is on or leads to nothing, a card that is open, and the focus', 'the mark on a choice is seen in each look; its 3:1, and the mark on a group, are not measured'), size: HANDBOOK_SIZE, motion: none(),
    keys: { ...Object.fromEntries(['Tab', 'ArrowRight, ArrowLeft, ArrowDown, ArrowUp'].map(k => [k, 'with keys: the arrows choose in a group that takes one and step over what leads to nothing; in a group of many each choice is a stop'])), 'Enter, Space': 'a search is a group: it waits for the end of a word, needs all words, and knows no accents and no capitals; Enter shows the list', Escape: ['', 'Escape in the sheet of the filter'] }, file: 'lib-facets' },
  ladder: { ...group, contrast: HANDBOOK_WORDS, focus: none('the mark on a stage is not looked at'), size: HANDBOOK_SIZE, motion: none(),
    keys: { ...Object.fromEntries(['ArrowDown, ArrowUp', 'Home, End'].map(k => [k, 'keys: the arrows, Home and End go from stage to stage, Enter opens; the app can refuse'])), Tab: ['', 'Tab from stage to stage'], 'Enter, Space': ['keys: the arrows, Home and End go from stage to stage, Enter opens; the app can refuse', 'Space'] }, file: 'lib-ladder' },

  // the parts of a book (step I10): the page of docs/plans/i10/ has them in each look
  glossary: { ...book, keys: { Tab: [GLOSSARY_KEYS, 'Tab to the button of the field'], 'ArrowRight, ArrowLeft, ArrowDown, ArrowUp, Home, End': [GLOSSARY_KEYS, 'ArrowDown, ArrowUp and Home'], Enter: [GLOSSARY_KEYS, 'Enter in the field'], Escape: GLOSSARY_KEYS }, file: 'lib-glossary' },
  'picture-dictionary': { ...book, keys: { Tab: ['', 'Tab from the field to the pictures'], 'ArrowRight, ArrowLeft, ArrowDown, ArrowUp, Home, End': [SIGN_KEYS, 'an arrow in the strip'], Enter: [SIGN_KEYS, 'Enter in the field'], Escape: [SIGN_KEYS, 'Escape in the field'] }, file: 'lib-pictures' },
  film: { ...book, keys: none('no test presses a key: the still, Stop and the link are native') },
  language: { ...book, keys: { Tab: TONGUE_KEYS, 'ArrowRight, ArrowLeft, ArrowDown, ArrowUp, Home, End': [TONGUE_KEYS, 'ArrowLeft, ArrowDown, ArrowUp and End'] }, file: 'lib-language' },

  // the parts for reading (step I11): the page of docs/plans/i11/ has them in each look
  'trail-reader': { ...reading, keys: { Tab: ['', 'Tab through the head and the page: it is native'], 'Alt+ArrowLeft': 'the way keeps 50 steps; Alt and the arrow in a field is of the field, and at the first page the browser does not go back', Escape: 'Escape and the cross close it: the way is forgotten, and the focus goes back to what opened it' }, file: 'lib-trail' },
  'find-all': { ...reading, keys: { ArrowDown: FIND_KEYS, ArrowUp: FIND_KEYS, 'Home, End': ['', 'Home and End'], Enter: FIND_KEYS, Escape: FIND_KEYS }, file: 'lib-find' },
  'cited-answer': { ...reading, keys: { Tab: 'each mark is a stop of the Tab key, in the order of the text; the app can keep the source closed', 'Enter, Space': 'each mark is a stop of the Tab key, in the order of the text; the app can keep the source closed', Escape: 'a mark opens its source over the text, at the place, and Escape goes back to the same mark' }, file: 'lib-cited' },
  'line-in-place': { ...reading, keys: { Tab: ['', 'Tab, and the arrows that scroll the lines'], 'Enter, Space': [LINE_KEYS, 'Space'] }, file: 'lib-line' },
  'work-steps': { ...reading, keys: { 'Enter, Space': STEP_KEYS, Tab: ['', 'Tab from the button to the fold'] }, file: 'lib-worksteps' },

  // the plain set of a form (step FIX-F): the front check opens them in each look too
  select: { ...front, keys: away('the list and its keys are of the browser') },
  checkbox: { ...front, keys: none('no test presses Space: the box is native') },
  radio: { ...front, keys: { 'all of them': 'radio: one stop of the keyboard, the arrows go and choose, a tap on the words counts' }, file: 'lib-form' },
  link: { ...front, keys: none('no test presses Enter: the link is native') }, danger: { ...front, keys: away('two native buttons: the contract names no key') },
  search: { ...front, keys: { Escape: 'search in a sheet: the way out of the keyboard empties the words first, and closes the sheet the second time', Enter: ['', 'Enter: it is native'] }, file: 'lib-form' },
  alert: { ...front, ...still }, table: { ...front, keys: none('no test presses the arrows in the box, or Enter and Space on a head: all are native') },

  // the parts beside the switchboard (step LIB-EM): the front check opens them in each look too, and axe has not seen them
  'tick-row': { ...beside, keys: away('a native button: Enter and Space are a tap') },
  'edit-list': { ...beside, keys: { Enter: 'list to edit: rename, move, remove, undo, add; the focus stays with the hand', Tab: ['', 'Tab from field to button'] }, file: 'lib-beside' },
  'grouped-list': { ...beside, keys: { 'Enter, Space': ['grouped list: the rest of one group, with the focus on the first row that comes; rows that come later count', 'Space'] }, file: 'lib-beside' },
  tiles: { ...shop, keys: { 'Enter, Space': 'tiles: one is open, or none; a tap, the close button, Enter and Space; the focus goes back to the tile; one event for each change', Escape: 'tiles: Escape closes one thing: a sheet, a menu of the app or a word first; then the panel, from anywhere; of two parts the one with the focus', Tab: ['', 'Tab from tile to tile: they are native buttons'] }, file: 'lib-shop' },
  gallery: { ...shop, keys: { 'arrows, Home, End, Tab': 'gallery: a small one brings its file, its words and its link; arrows, Home and End, and one tab stop; what is hidden is passed over; another choice in it is not its own', Escape: 'gallery: all pictures in the sheet: it has a name, a list of links with their words, the focus goes in and comes back' }, file: 'lib-shop' },
  'long-press': { ...beside, keys: { 'ContextMenu, Shift+F10': 'long press: a hold, a key, and what is no hold; also on a tick row, which does not tick then' }, file: 'lib-beside' },
  fit: { ...beside, keys: away('the contract names no key') },
  'hidden-controls': { ...beside, keys: partly(T('lib-beside'), 'hidden controls: a touch on a free place hides, a touch brings back and does nothing else, the seconds hide, a no is asked again, a key brings back with the focus', 'one key of all is pressed: Enter') },
  bands: { ...beside, keys: { ...Object.fromEntries(['ArrowUp, ArrowRight', 'ArrowDown, ArrowLeft', 'Home, End', 'Enter, Space'].map((k, i) => [k, ['bands: keys, the click of a screen reader, a note of the app, a part that the app draws', ['ArrowRight', 'ArrowLeft', '', 'Space'][i]]])), 'Home, End': 'bands: keys, the click of a screen reader, a note of the app, a part that the app draws', Tab: ['', 'Tab, that it is one stop'] }, file: 'lib-beside' },
  'breath-ring': { ...beside, keys: away('the contract names no key') },
  scenes: { ...still, contrast: none('a picture behind other things: nobody measured the words that lie on it'), motion: none(), wcag: none() },

  // the reading parts (step LIB-LEARN): the front check opens them in each look too
  drawer: { ...learn, keys: { Escape: DRAWER_KEYS, 'Enter, Space': 'drawer: one group at a time, folded links are gone, unfold() says nothing, an opener that comes later' }, file: 'lib-learn' },
  reader: { ...learn, keys: away('its links, its button and its list are native: the contract names no key of its own. After a move the focus is on the heading of the new step') },
  contents: { ...learn, keys: none('no test presses Enter: the links are native') }, continue: { ...learn, keys: none('no test presses Enter: the links are native') },
  wide: { ...learn, size: away('nobody taps it'), keys: none('no test presses the arrows: the browser scrolls. That it is a stop for the keyboard is held by ui/tests/lib-learn.spec.ts') },
  copy: { ...learn, keys: { 'Enter, Space': 'copy: all of the text, one time; the button and the live region say it, then the button has its own words again' }, file: 'lib-learn' },
  theme: { ...learn, keys: { 'Enter, Space': 'theme: it begins at what the system asks for, ' }, file: 'lib-learn' },
  questions: { ...learn, keys: { 'Enter, Space': 'questions: a key opens an answer, the question stays, and an app that counts hears it' }, file: 'lib-learn' },

  'sphere-swap': { ...group, contrast: partly(T('lib-world2'), 'under the small ball, and in the list on and off', 'the words are measured in each look; the points and the lines of the balls are not'), focus: none(), size: held(T('lib-world2'), 'targets have 44 px, and no word is cut'), motion: held(T('lib-sphere-swap'), 'less motion: at once, and then nothing moves'),
    keys: { Tab: SWAP_KEYS, 'Enter, Space': [SWAP_KEYS, 'Space'] }, file: 'lib-sphere-swap' },
  'picked-card': { ...group, contrast: partly(T('lib-world2'), 'under the small ball, and in the list on and off', 'the words are measured in each look; the edge of a button is not'), focus: none(), size: held(T('lib-world2'), 'targets have 44 px, and no word is cut'), motion: none('nothing goes by itself; in some looks a button gets a little smaller under a finger, and no test holds less motion'),
    keys: { Tab: ['', 'Tab from tag to tag'], Escape: 'a choice gives the focus to the card, with its name and its words, and the page does not move; the way back closes it and gives the focus to where it came from' }, file: 'lib-picked-card' },
  'filter-rail': { ...group, contrast: partly(T('lib-world2'), 'under the small ball, and in the list on and off', 'the words are measured in each look; that a mark is on or off is seen in grey, and its 3:1 is not measured'), focus: none(), size: held(T('lib-filter-rail'), 'its targets have 44 px'), motion: none('nothing goes by itself; in some looks a button gets a little smaller under a finger, and no test holds less motion'),
    keys: { 'Enter, Space': RAIL_KEYS, Tab: RAIL_KEYS, 'ArrowDown, ArrowUp, Home, End': [RAIL_KEYS, 'ArrowUp, Home, End'], Escape: 'a tap outside, Escape and the rail itself close it; after Escape the focus is on the rail' }, file: 'lib-filter-rail' },
};

/** The contracts, {part: {contract, reviewed}}. */
export function contracts() {
  const out = {};
  for (const folder of ['parts', 'instruments']) for (const n of readdirSync(join(UI, 'lib', folder)).sort()) if (n.endsWith('.json') && !n.endsWith('.guide.json')) {
    const part = basename(n, '.json'), guide = join(UI, 'lib', folder, `${part}.guide.json`);
    out[part] = { kind: folder === 'parts' ? 'part' : 'instrument', contract: JSON.parse(readFileSync(join(UI, 'lib', folder, n), 'utf8')), reviewed: existsSync(guide) ? JSON.parse(readFileSync(guide, 'utf8')).status.reviewed : null };
  }
  return out;
}

function keysOf(part, { keys, file }, contract) {
  if (keys.state) return keys;
  const asked = Object.keys(contract.keys ?? {}), lost = asked.flatMap(k => !(k in keys) ? [k] : Array.isArray(keys[k]) ? [keys[k][1]] : []), tests = [...new Set(Object.values(keys).map(k => [k].flat()[0]).filter(Boolean))];
  if (!asked.length) return none();
  return { state: !lost.length ? 'held' : tests.length ? 'partly' : 'none', by: T(file), test: tests.length === 1 ? tests[0] : tests, ...lost.length && { say: `not pressed by a test: ${lost.join('; ')}` } };
}
export function table(all = contracts(), from = HELD) {
  const parts = Object.entries(all).map(([part, { kind, contract, reviewed }]) => {
    const line = from[part], cells = Object.fromEntries(Object.keys(COLUMNS).map(c => [c, none()]));
    if (line) for (const c of Object.keys(cells)) if (line[c]) cells[c] = c === 'keys' ? keysOf(part, line, contract) : line[c];
    cells.person = reviewed ? { state: 'held', by: 'a person', say: reviewed } : none();
    return { part, kind, cells };
  });
  return { about: 'What a test holds for each part, in all looks. Written by ui/docs/access.mjs: change nothing here by hand. `none` is an empty cell: nobody looked, or no test holds it.', columns: COLUMNS, not_seen: ['a real phone', 'right to left', 'Firefox', 'large text of the system', 'forced colours'], parts };
}

/** What is wrong: a test that is not there now, a key of the list that the contract does not have. */
export function faults(all = contracts(), from = HELD, text = f => existsSync(join(UI, '..', f)) ? readFileSync(join(UI, '..', f), 'utf8') : '') {
  const bad = [];
  for (const { part, cells } of table(all, from).parts) for (const [column, cell] of Object.entries(cells)) for (const test of [cell.test ?? []].flat()) if (!text(cell.by).includes(test)) bad.push(`${part}, ${column}: ${cell.by} has no "${test}" now. Look what holds it, and change HELD in ui/docs/access.mjs`);
  for (const [part, line] of Object.entries(from)) {
    if (!all[part]) bad.push(`${part}: there is no such contract now`);
    else if (!line.keys.state) for (const k of Object.keys(line.keys)) if (!(k in (all[part].contract.keys ?? {}))) bad.push(`${part}, keys: the contract has no "${k}" now`);
  }
  return bad;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bad = faults(), now = `${JSON.stringify(table(), null, 1)}\n`;
  if (process.argv.includes('--check') && !bad.length) {
    // a part that came after the file was written is a note: the site writes the table again
    const old = JSON.parse(readFileSync(OUT, 'utf8')), is = table(), line = (t, p) => JSON.stringify(t.parts.find(x => x.part === p));
    for (const { part } of is.parts) if (part in HELD && line(old, part) !== line(is, part)) bad.push(`${part}: the table is old. Run node ui/docs/access.mjs`);
    const fresh = is.parts.filter(p => !(p.part in HELD)).map(p => p.part);
    if (fresh.length) console.log(`note: ${fresh.join(', ')} has only empty cells: write its line in HELD of ui/docs/access.mjs`);
  } else if (!bad.length) writeFileSync(OUT, now);
  console.log(bad.join('\n') || table().parts.map(({ part, cells }) => `${part.padEnd(14)} ${Object.entries(cells).map(([c, x]) => `${c} ${x.state}`).join(' · ')}`).join('\n'));
  process.exitCode = bad.length ? 1 : 0;
}
