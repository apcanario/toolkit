#!/usr/bin/env node
// The front check: is a look (a folder of ui/fronts/) complete, correct, and not a copy of another one? How to read it: ui/lib/README.md has the contract, this file has the rules.
//   node ui/front-check.mjs ui/fronts/<name>... [--part button,row] [--json] [--known ui/front-known.json] [--seed 0C4F-2A19]
//   node ui/front-check.mjs <a folder anywhere> --all      the instruments, WebKit and the looks of this repo too, and a page with a picture of each fault
// It opens each part in each mode in Chromium, puts each control in each state of the contract, and judges the pixels.
// One line per fault, then a summary. Exit 0: no fault. 1: faults. 2: it could not run.
import { chromium, webkit } from '@playwright/test';
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { basename, dirname, extname, join, normalize, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { INSTRUMENTS, instrument, readInstruments } from './front-check-instruments.mjs';
import { WORDS, report } from './front-check-report.mjs';
import { at, change, changed, greyed, crossed, cut, decode, drawnAt, edge, light, mark, ratio, share, turned } from './front-check-pixels.mjs';
import { answer, told } from './touched.mjs';
import { each, takes, undrawn as undrawnOf } from './each.mjs';
import { AT, DRAWN, FOCUS_AREA, ROUND, SCREEN, SHAPE, WRITES, grow, grow as growIn, inClip, lineOf, noComments, noWords, outside, places, read, said, snapper, weak, whole } from './front-check-shared.mjs';

const run = promisify(execFile), UI = dirname(fileURLToPath(import.meta.url)), LIB = join(UI, 'lib');
export const MODES = ['light', 'dark'];
/** The seed of a look that throws by chance (front.js): one for a run, so that a run can be made again. */
const SEED = { now: '0C4F-2A19' };

// ---- the numbers -----------------------------------------------------------------------------------------------------------------------
const CUT = 8;           // pixels of a focus frame in the letters of a word: less is the round of an edge
const MOVED = 1;         // px that a press may move another target: the half pixel of a layout
const ICON_AREA = 20, MARK_AREA = 24, SLIDER_AREA = 60;
const PICTURE = 52;      // px: what is larger is no mark, it is a picture
const LINE = 8;          // px: what is lower is a line
const SAYS = .03;        // of the pixels of a picture that a value or a state must change, or it says nothing
const TOLD = 400;        // or so many pixels, 20 by 20: a figure on a large picture
const PICTURES = 3;      // the pictures of a look that may say nothing
const OWN = ['switch', 'tab', 'summary']; // controls that a look draws the state of: a sky with a boat is a switch
const TINT = .6;        // when more than this part of all parts is that of one other look, it is a tint of it
const ALIKE = .8;       // plan, part 1: two looks that share more than this part of the styles of a part are one look
// the tiles of the board (ui/gallery/frame.css): [screen, width, height of the tile]
const TILES = [[320, 288, 184], [360, 158, 184], [390, 173, 184], [1000, 174, 222], [1920, 595, 221]];
const TALL = [[1000, 174, 452], [1920, 283, 454]]; // the sheet, over two rows
const TILE_HIGH = 200;  // the first row of the board, on a phone
// the group "Form" of the board, tiles over the whole width of a phone, each with its own height (frame.css). PLAIN: the parts of a form, each with its contract. FORM: the fields and buttons of the library in the states
// that an app has them in; such a tile is no part and has no contract, and its bare markup is in ui/gallery/board_form.html.
const PLAIN = { select: 150, checkbox: 236, radio: 192, link: 236, danger: 206, search: 150, alert: 336, table: 290 };
const FORM = { 'text-field': 336, 'typed-fields': 336, 'fixed-fields': 190, 'form-buttons': 128 };
const GROUP = { ...FORM, ...PLAIN }, FORM_TILES = [[320, 288], [360, 328], [390, 358], [1000, 230], [1920, 595]]; // 230: in the view of one part; there a part of a form has 288 (page.css)
// ---- the parts beside the board: they are not on the switchboard (ui/gallery/board.json), so each has a tile as wide as a phone, of this height. A look can leave one out.
/** A component with a file of its own (ui/each/<name>.json) stands in no list here: its file is put into them, under the list of the states. */
const OWN_FILE = each();
const BESIDE = { 'slider-ticks': 116, 'tick-row': 176, 'grouped-list': 344, 'edit-list': 244, 'long-press': 120, fit: 72, tiles: 360, gallery: 470, 'hidden-controls': 200, bands: 520, 'breath-ring': 320, halo: 220,
  drawer: 96, reader: 300, contents: 190, continue: 96, wide: 130, copy: 170, theme: 96, questions: 300, menu: 96, popover: 96, tooltip: 96, toolbar: 96, form: 520, tag: 120, combobox: 130, multiselect: 130, 'top-bar': 96, 'side-nav': 300, breadcrumbs: 96, 'many-tabs': 130, pagination: 236, dialog: 96, 'side-panel': 300, progress: 200, waiting: 216, 'nothing-here': 230, 'work-table': 460, 'pick-rows': 470, 'act-on-many': 96, 'table-bar': 260, 'record-facts': 484, state: 150, 'help-button': 130, 'split-button': 96, 'right-click': 176, 'field-extras': 330, 'number-field': 232, 'switch-field': 264, 'date-range': 196, 'range-slider': 150, 'edit-in-place': 210, upload: 490, 'page-head': 310, 'form-steps': 300, tree: 250, 'table-in-levels': 540, 'filter-rules': 790, 'floating-button': 190, 'two-lists': 950, comments: 1040, 'large-picture': 290, 'machine-mark': 300, 'old-notes': 96, 'any-colour': 150, stars: 290, 'at-name': 210, 'text-editor': 440, 'foot-bar': 142, 'picture-row': 350, chart: 620, plan: 700, doors: 320, compare: 640, stage: 640, handles: 990, undo: 150, 'page-strip': 660, signature: 490, 'file-preview': 590, month: 388, date: 150, 'two-panes': 200, 'large-number': 540, history: 560, 'small-question': 96, 'open-rows': 420, 'own-columns': 400, 'cells-to-edit': 380, 'huge-table': 380, 'list-to-select': 280, 'move-by-hand': 280, count: 190, person: 270, 'cut-words': 200, 'several-notes': 96, 'grey-forms': 260, 'message-to-close': 560, 'app-message': 150, 'button-group': 206, 'time-field': 150, commands: 96, tour: 96, 'pick-in-levels': 150, 'product-menu': 96, 'error-page': 430, 'used-space': 540, 'tag-field': 206 };
// what opens over the rest, by a tap: it is looked at closed and open. The list of a reader is one too, for it opens over the text or before it
const ROOMS = ['top-bar', 'breadcrumbs', 'page-head', 'form-steps', 'many-tabs', 'pagination', 'work-table', 'pick-rows', 'act-on-many', 'table-bar', 'open-rows', 'own-columns', 'cells-to-edit', 'huge-table']; // a row that is measured again where it has room for all of it
const MODALS = ['sheet', 'dialog', 'side-panel', 'commands', 'tour', 'large-picture']; // a native dialog that lies over the page
const LAYERS = [...MODALS, 'toast', 'several-notes', 'drawer', 'reader', 'menu', 'popover', 'tooltip', 'combobox', 'multiselect', 'top-bar', 'side-nav', 'breadcrumbs', 'page-head', 'form-steps', 'many-tabs', 'help-button', 'split-button', 'date-range', 'date', 'small-question', 'own-columns', 'time-field', 'pick-in-levels', 'product-menu', 'machine-mark', 'old-notes', 'any-colour', 'at-name', 'text-editor', 'floating-button'], PICKS = ['combobox', 'multiselect'], ROOMY = 760; // px: where the bar at the top, or the way back up, has room for all of it
/** What a look of this repo does not draw yet, in one place: { look: ['menu', 'tabs.more', '*.dense'] }. A look from outside is on no list: it leaves out what it leaves out. */
const UNDRAWN = undrawnOf(), DENSE = /\[data-size="dense"\]/;
const OPEN_HIGH = { reader: 460, drawer: 440, form: 760 }; // the list of the steps stands in the bar, that of the errors over the fields: the tile grows with it
const BESIDE_TILES = [[320, 288], [360, 328], [390, 358], [1000, 360], [1920, 595]], WIDTH = 342;
// a layout of a part, with markup of its own; and what is an instrument: its drawing is in <look>/instruments/, with a style sheet of its own
const FORMS = { 'slider-ticks': 'slider', halo: 'breath-ring' }, PLAYED = ['bands', 'breath-ring', 'halo'];
const partOf = name => FORMS[name] ?? name, placeOf = name => PLAYED.includes(name) ? 'instruments' : 'parts';
const sizeOf = part => part in GROUP ? [358, GROUP[part]] : part in BESIDE ? [WIDTH, BESIDE[part]] : [173, TILE_HIGH];
const tilesOf = part => part in GROUP ? FORM_TILES.map(([screen, w]) => [screen, part in PLAIN ? Math.max(w, 288) : w, GROUP[part]]) : part in BESIDE ? BESIDE_TILES.map(([screen, w]) => [screen, w, BESIDE[part]]) : TILES.map(([screen, w, h]) => [screen, w, screen < 700 && ['button', 'choice'].includes(part) ? TILE_HIGH : h]);

// ---- the contract ------------------------------------------------------------------------------------------------------------------------
/** What the check does with each state of a contract. A state that is not here is a fault, so a new part or a new state cannot be forgotten. */
const HANDLED = {
  button: 'rest hover focus pressed disabled busy on dense', choice: 'rest hover focus pressed chosen disabled dense', switch: 'off on hover focus pressed disabled dense',
  slider: 'rest focus dragging disabled minimum maximum dense|held', 'slider-ticks': 'rest focus held disabled minimum maximum dense|dragging', tabs: 'rest hover focus pressed chosen disabled dense|panel off', disclosure: 'closed open hover focus pressed dense',
  pager: 'rest hover focus pressed dense|at an end', field: 'rest hover focus empty disabled dense|not valid|read only', row: 'rest current dense|when it holds an a or a button|opens|open',
  'tick-row': 'done hover focus pressed disabled dense|to do', 'edit-list': 'rest first last focus pressed disabled dense', 'grouped-list': 'focus pressed dense|short|closed|open|row out of view', 'long-press': 'rest focus pressed disabled dense',
  tiles: 'dense open hover focus pressed disabled|closed', gallery: 'dense rest hover focus pressed chosen disabled|changing',
  fit: 'dense|fits|smaller|cut', 'hidden-controls': 'hidden dense|off|shown', bands: 'rest hit down focus off', 'breath-ring': 'rest runs focus pressed|halo: phase|level', halo: 'rest phase|runs|focus|pressed|halo: phase|level',
  card: 'rest|when it is an a or a button', sheet: 'closed open opening closing backdrop dense', toast: 'closed open opening closing dense',
  select: 'rest hover focus disabled dense|nothing chosen|not valid|nothing chosen, not valid', checkbox: 'rest on hover focus pressed disabled dense|some of them', radio: 'rest chosen hover focus pressed disabled dense',
  link: 'rest hover focus pressed visited dense|leaves the site', danger: 'rest dense|of keep and act', search: 'rest hover focus empty disabled dense|with nothing to clear', alert: 'information success warning fault dense',
  table: 'rest hover focus pressed dense|sorted up|sorted down|focus of the box',
  drawer: 'closed open hover focus pressed folded dense|side|unfolded|current', reader: 'hover focus pressed on dense|one step|whole|at the end|list open', contents: 'rest current hover focus pressed dense', continue: 'hover focus pressed dense|a place|no place yet',
  wide: 'focus|more at the right|more at the left|more on both sides|all in view', copy: 'rest hover focus pressed copied refused dense', theme: 'dark light hover focus pressed dense', questions: 'hover focus pressed dense|to be answered|answered',
  menu: 'closed open opening closing rest hover focus pressed off on dense|level below open', popover: 'closed open opening closing dense', tooltip: 'closed open opening closing dense',
  toolbar: 'rest hover focus pressed disabled off on busy dense|menu open|all fits|not all fits', form: 'rest hover focus pressed dense|sent wrong|repaired|one column|two columns',
  tag: 'rest hover focus pressed disabled dense|only words|can go', combobox: 'closed open rest hover focus empty disabled pressed marked chosen off dense|not valid|waits|none found',
  multiselect: 'closed open rest hover focus disabled pressed marked chosen off dense|not valid|waits|none found|none picked|some picked', 'top-bar': 'rest hover focus pressed current open dense|all fits|folded', breadcrumbs: 'rest hover focus pressed open dense|current|all fits|folded|cut', 'side-nav': 'rest hover focus pressed current dense|in full|rail|over the page|group open|group closed',
  'many-tabs': 'rest hover focus pressed chosen disabled dense|panel off|menu open|all fits|not all fits|cut', pagination: 'rest hover focus pressed current dense|at an end|seven places|five places|one page|no known end',
  dialog: 'closed open opening closing backdrop dense|question|long|busy', 'side-panel': 'closed open opening backdrop dense|beside the page|over the page|of this row',
  progress: 'dense|not begun|at work|no known end|done|failed', waiting: 'dense|not begun|just begun|at work|done|failed|in an area',
  'nothing-here': 'rest dense|with no next step', 'work-table': 'rest hover focus pressed dense|menu open|on its way|nothing here|failed|whole words|two columns stay',
  'table-bar': 'rest hover focus pressed dense|no filter or one|rows are ticked', 'record-facts': 'rest dense|no value|names at the side',
  'help-button': 'closed open opening closing rest hover focus pressed dense', 'split-button': 'rest hover focus pressed disabled busy dense|menu open',
  'pick-rows': 'rest hover focus pressed on disabled dense|some of them|none ticked', 'act-on-many': 'rest hover focus pressed off dense|none ticked|all of the list|menu open|not all fits',
  'right-click': 'rest hover focus pressed dense|menu open', 'field-extras': 'rest hover focus pressed empty disabled shown dense|not valid', 'number-field': 'rest hover focus pressed empty disabled dense|at an end|not valid|read only', 'switch-field': 'off on hover focus pressed disabled dense|not valid', 'tag-field': 'rest hover focus pressed empty disabled dense|with tags|not valid',
  'date-range': 'closed open opening closing rest hover focus pressed empty disabled off dense|not valid|first day|last day|one day|in between|today', 'range-slider': 'rest hover focus held disabled minimum maximum dense|both on one place',
  'edit-in-place': 'rest hover focus pressed disabled dense|empty|editing|not valid|saving|saved|failed', upload: 'rest hover focus pressed disabled dense|dragging over|not valid|with no files|picked|on its way|there|failed|refused|full|one fills the place|can be saved|saving all', 'file-preview': 'rest hover focus pressed dense|picture|on its way|no picture|broken',
  'page-head': 'rest hover focus pressed disabled busy open dense|all fits|folded', 'form-steps': 'rest hover focus pressed off open dense|now|done|begun|later|wrong|sent wrong|at the last step|all fits|folded',
  'small-question': 'closed open opening closing rest hover focus pressed dense|on its way|failed', 'open-rows': 'rest hover focus pressed open disabled dense|all open|on its way|failed',
  'own-columns': 'closed open opening closing rest hover focus pressed off away stays dragging dense|box open|at an end|another width', 'cells-to-edit': 'rest hover focus pressed editing saving saved failed dense|not valid|read only',
  'table-in-levels': 'rest hover focus pressed open dense|closed|on its way|failed', 'filter-rules': 'rest hover focus pressed dense|no rule|no value',
  'floating-button': 'closed open opening closing rest hover focus pressed dense|small', 'two-lists': 'rest hover focus pressed ticked off dense|new|nothing in it|none found',
  comments: 'rest hover focus pressed dense|none|answering|changing|on its way|failed|going|not gone|gone|new', 'large-picture': 'closed open rest hover focus pressed dense|near|turned|at an end|on its way|failed',
  'machine-mark': 'closed open opening closing rest hover focus pressed dense|small', 'old-notes': 'closed open opening closing rest hover focus pressed dense|new|seen|nothing yet',
  month: 'rest hover focus pressed picked today off dense|not free', date: 'closed open opening closing rest hover focus pressed empty disabled picked today off dense|not valid|read only|not free',
  'any-colour': 'closed open opening closing rest hover focus pressed empty disabled chosen dense|not valid|read only', stars: 'rest hover focus pressed empty chosen disabled dense|shown|small|no score',
  'text-editor': 'closed open opening closing rest hover focus pressed empty on off disabled dense|not all fits|refused|picture left out|not valid|read only',
  'at-name': 'closed open rest hover focus pressed empty disabled marked off dense|not valid|read only|waits|none found', 'picture-row': 'rest hover focus pressed dense|at an end|all in view', plan: 'rest hover focus pressed off open dense|held|done|late|fixed|a point in time|no work', chart: 'rest hover focus pressed open dense|a row is read|scale not from 0|more rows at one place|rows with no place|a gap|on its way|failed|no numbers', doors: 'open hover focus pressed dense|closed|under each other', compare: 'rest focus held disabled hover pressed dense|all of one|near|at an end', stage: 'rest hover focus held pressed dense|near|nearing|glides|at an end', handles: 'rest hover focus pressed on held dense|crop|at an end', undo: 'rest hover focus pressed busy dense|at an end|said', 'page-strip': 'rest hover focus pressed on off dense|held|between|turned|deleted|empty', signature: 'rest hover focus pressed chosen off dense|held|empty|drawn|typed|disabled', 'foot-bar': 'rest hover focus pressed current dense',
  tree: 'rest hover focus pressed open chosen off dense|closed|holds the chosen|on its way', 'two-panes': 'rest hover focus pressed off dense|folded|under each other',
  'huge-table': 'rest hover focus pressed dense|on its way', 'list-to-select': 'rest hover focus pressed chosen off dense',
  'move-by-hand': 'rest hover focus pressed off first last dense|held', count: 'dense|new|quiet|cut|point|none', person: 'rest hover focus pressed dense|picture|letters|alone|large|nobody', 'cut-words': 'rest hover focus pressed dense|cut|open|whole',
  'several-notes': 'closed open opening closing rest hover focus pressed dense|newest|with no way back|folded|all open', 'grey-forms': 'dense|not begun|just begun|at work|new data|done|failed',
  'message-to-close': 'rest hover focus pressed busy dense|information|success|warning|fault|tried in vain|closed', 'app-message': 'rest hover focus pressed busy dense|information|success|warning|fault|tried in vain|none',
  'pick-in-levels': 'closed open opening closing rest hover focus pressed empty disabled chosen off dense|not valid|branch open|holds the chosen|one level|on its way|did not come', 'product-menu': 'closed open opening closing rest hover focus pressed current dense|all of them',
  'button-group': 'rest hover focus pressed disabled busy dense|the others wait|under each other', 'time-field': 'closed open opening closing rest hover focus pressed empty disabled chosen off dense|not valid|read only', commands: 'closed open opening closing backdrop rest hover focus pressed marked off dense|typed|waits|none found|counted', tour: 'closed open opening closing backdrop hover focus pressed dense|at an end|a step about a thing|the last step',
  'error-page': 'rest hover focus pressed busy dense|not found|no right|fault|tried in vain', 'used-space': 'rest hover focus pressed dense|good|nearly full|full|over the limit|not known|small',
  'large-number': 'rest hover focus pressed dense|up|down|the same|up and bad|down and bad|on its way|no value', history: 'rest hover focus pressed disabled busy dense|still going on|went wrong|done|failed',
  state: 'dense|neutral|information|at work|success|warning|fault',
  // four tiles of the board and no parts: in them stand `field` and `button`, whose contracts have the dense size, so it is measured here too
  'text-field': 'dense rest hover focus empty disabled|not valid|read only', 'typed-fields': 'dense rest hover focus', 'fixed-fields': 'dense rest focus', 'form-buttons': 'dense rest hover focus pressed disabled busy',
};
for (const [name, own] of Object.entries(OWN_FILE)) {
  if (name in BESIDE || name in HANDLED) throw new Error(`${name} has a file in ui/each/, so it goes out of the lists of ui/front-check.mjs`);
  BESIDE[name] = own.height; HANDLED[name] = own.states;
  for (const [is, list] of [['room', ROOMS], ['modal', MODALS], ['layer', LAYERS], ['pick', PICKS]]) if (own.is?.includes(is) || is === 'layer' && own.is?.includes('modal')) list.push(name);
}
/** The first words of each line of `order` in a contract: how the check reads it. */
const WAYS = ['left to right', 'as one reads', 'low at the left'];
const contractOf = (part, lib = LIB) => JSON.parse(readFileSync(join(lib, placeOf(part), `${partOf(part)}.json`), 'utf8'));
const orderOf = part => part in FORM ? {} : contractOf(part).order ?? {};
const bareOf = part => part in FORM ? readFileSync(join(UI, 'gallery/board_form.html'), 'utf8').split(`<template data-tile="${part}">`)[1].split('</template>')[0] : readFileSync(join(LIB, placeOf(part), `${part}.html`), 'utf8');
const statesOf = part => (HANDLED[part] ?? '').split('|').flatMap((s, i) => i ? [s] : s.split(' '));

export function contract(lib = LIB) {
  const parts = readdirSync(join(lib, 'parts')).filter(f => f.endsWith('.json') && !f.endsWith('.guide.json')).map(f => basename(f, '.json')), faults = [];
  parts.push(...Object.keys(BESIDE).filter(p => !parts.includes(p) && existsSync(join(lib, placeOf(p), `${p}.html`))));
  for (const part of parts) {
    const own = JSON.parse(readFileSync(join(lib, placeOf(part), `${partOf(part)}.json`), 'utf8')), states = Object.keys(own.states);
    if ((own.tile === 'form') !== (part in PLAIN)) faults.push({ look: 'lib', part, rule: 'contract', reason: 'a part of a form has "tile": "form" in its contract, and the height of its tile in PLAIN of front-check.mjs: one of the two is missing' });
    for (const s of states) if (!statesOf(part).includes(s)) faults.push({ look: 'lib', part, state: s, rule: 'contract', reason: `the check does not know this state: add it to "states" and "takes" of ui/each/${part}.json, or for a part that has no such file to HANDLED in front-check.mjs and to TAKES in front-check-page.js` });
  }
  for (const part of parts) {
    const { elements, order = {} } = contractOf(part, lib);
    for (const [names, words] of Object.entries(order)) {
      if (!WAYS.some(w => words.startsWith(w))) faults.push({ look: 'lib', part, rule: 'contract', reason: `the order of ${names} begins with none of these: ${WAYS.join(', ')}` });
      for (const name of names.split(', ')) if (!elements[name]) faults.push({ look: 'lib', part, rule: 'contract', reason: `order names ${name}, which is no element of the part` });
    }
  }
  const css = noComments(readFileSync(join(lib, 'lib.css'), 'utf8')), found = [...css.matchAll(/([\w-]+)\s*:\s*[^;{}]+;/g)].map(m => m[1]);
  for (const name of found) if (!['display', 'overflow', 'font-size'].includes(name)) faults.push({ look: 'lib', rule: 'library style', reason: `lib.css sets ${name}: the library has no look` });
  return { parts, faults };
}

// ---- rules that read the files -----------------------------------------------------------------------------------------------------------------

const NAMES = /--ks?-[\w-]+|(?<=\.)k-[\w-]+|(?<=class="(?:[^"]*\s)?)k-[\w-]+/g;

/** Each face that the look brings has its licence beside it. A licence that keeps a name for itself wants a note that says where the file comes from: a changed font may not have that name. */
const plainName = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
function licences(folder, css, say) {
  const dir = join(folder, 'fonts'), files = existsSync(dir) ? readdirSync(dir, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => relative(dir, join(f.parentPath, f.name))) : [], texts = files.filter(f => /\.(?:txt|md)$|^(?:OFL|LICEN[CS]E|COPYING)/i.test(f)).map(f => ({ f, text: readFileSync(join(dir, f), 'utf8') }));
  const papers = texts.filter(t => /licen[cs]e/i.test(t.text)), told = new Set(), used = new Set();
  for (const [, body] of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const family = body.match(/font-family:\s*["']?([^"';]+)/)?.[1].split('/').at(-1).trim() ?? '', sources = [...body.matchAll(/url\(\s*["']?([^"')]+)/g)].map(m => { try { return decodeURIComponent(m[1]); } catch { return m[1]; } });
    for (const url of sources) used.add(basename(url));
    if (told.has(family) || !sources.length) continue;
    told.add(family);
    const file = basename(sources[0]).slice(0, 60), about = [plainName(family), plainName(file.split(/-(?:latin|cyrillic|greek|kanji|\d)/)[0])].filter(Boolean);
    const paper = papers.find(p => about.some(a => plainName(p.f).includes(a) || plainName(p.text).includes(a)));
    if (!paper) { say('licence', `the typeface "${family}" (${sources[0].slice(0, 60)}) has no licence beside it: no text file in fonts/ names it`, { face: sources[0] }); continue; }
    const kept = paper.text.match(/with Reserved Font Name[s:]*\s*["'“]?([^"'”.,\n(]+)/i)?.[1].trim();
    // the paper itself is no note: a note has a line that begins with "From" or "Source"
    if (kept && plainName(family).startsWith(plainName(kept)) && !texts.some(t => /^\W*(?:from|source)\b.*(?:https?:|@|npm|\w\.[a-z]{2,}\b)/im.test(t.text))) say('licence', `the licence of "${family}" keeps the name "${kept}" for itself: fonts/ has no note that says where the file comes from and if it was changed`, { face: sources[0] });
  }
  for (const f of files) if (/\.(?:woff2?|ttf|otf)$/i.test(f) && !used.has(basename(f))) say('licence', `fonts/${f} is a font that no @font-face uses: take it out`, {});
}
/** The build reads the three numbers of a colour. A hand changes "hex", and nothing happens. */
function spelling(json, say) {
  let doc; try { doc = JSON.parse(json); } catch { return; } // it is told as a broken file
  for (const [set, tiers] of Object.entries(doc?.sets ?? {})) for (const group of Object.values(tiers ?? {})) for (const [name, token] of Object.entries(group ?? {})) {
    const v = token?.$value;
    if (token?.$type === 'color' && typeof v === 'string' && !/^(?:#(?:[0-9a-f]{3}){1,2}|\{.*\})$/i.test(v)) say('token', `design/tokens.json: ${set}, ${name} is "${v}": write a colour as "#rrggbb"`);
    if (token?.$type !== 'color' || !v?.hex || !v.components) continue;
    const is = `#${v.components.map(c => Math.round(c * 255).toString(16).padStart(2, '0')).join('')}`;
    if (is !== v.hex.toLowerCase()) say('token', `design/tokens.json: ${set}, ${name} says "${v.hex}", but its three numbers are ${is}, and those count. Write only "$value": "${v.hex}"`);
  }
}

/** The four roles are names of tokens: the live page and the switchboard read them. */
function roles(folder, say) {
  const text = read(join(folder, 'roles.json')), tokens = read(join(folder, 'design/tokens.json')) ?? '';
  if (text === null) return;
  let own; try { own = JSON.parse(text); } catch (e) { return say('json', `roles.json cannot be read: ${e.message}`); }
  for (const role of ['ground', 'text', 'accent', 'line']) if (!own?.[role]) say('token', `roles.json does not say which token is the "${role}"`); else if (!new RegExp(`"${String(own[role]).replace(/\W/g, '\\$&')}"\\s*:`).test(tokens)) say('token', `roles.json: the "${role}" is "${own[role]}", and design/tokens.json has no such token`);
}

/** { css, markup: { part: its place } } of what the base draws in a look with a theme.css (ui/lib/draw/), made by the same code as the board: board_build.py, based(). */
function basedOf(folder) {
  if (!existsSync(join(folder, 'theme.css'))) return { css: '', markup: {} };
  return JSON.parse(execFileSync('python3', ['-c', 'import sys, json; from pathlib import Path; sys.path.insert(0, sys.argv[1]); import board_build; markup, css = board_build.based(Path(sys.argv[2])); print(json.dumps({"css": css, "markup": markup}))', join(UI, 'gallery'), folder], { maxBuffer: 1 << 26 }));
}

/** list: what this look does not draw yet; null: a look from outside, which nobody asks. */
function readFront(folder, parts, full = false, list = inside(folder) ? UNDRAWN[basename(folder)] ?? [] : null) {
  const look = basename(folder), faults = [], say = (rule, reason, more = {}) => faults.push({ look, rule, reason, ...more });
  const raw = read(join(folder, 'components.css')), css = raw && noComments(raw), script = read(join(folder, 'front.js')), markup = {}, broken = new Set(), undrawn = new Set(list ?? []), lacks = [], sheets = [['components.css', css], ...['extra.css', 'plain.css', 'reader.css', 'desk.css'].map(f => [f, noComments(read(join(folder, f)) ?? '')])];
  for (const file of ['components.css', 'design/tokens.json', 'roles.json', 'app.toml']) if (!existsSync(join(folder, file))) say('missing', `${file} is not there`);
  if (raw !== null && !css.trim()) say('missing', 'components.css is empty: nothing is drawn');
  if (full) roles(folder, say);
  const based = basedOf(folder);
  if (based.css) sheets.push(['theme.css', noComments(read(join(folder, 'theme.css')))]);

  for (const part of parts) {
    // a part that the base draws has one markup, that of the library: the look has no file for it
    const where = PLAYED.includes(part) ? 'instruments' : 'markup', html = read(join(folder, where, `${part}.html`)) ?? based.markup[part] ?? null, bare = places(bareOf(part));
    if (html !== null && undrawn.has(part)) say('undrawn', `it is drawn: take "${part}" out of the list of ${look} in ui/lib/undrawn.json`, { part });
    // a look from outside can leave out a part beside the board. One of this repo draws it, or the list says that it does not yet
    if (html === null && list && PLAYED.includes(part) && !undrawn.has(part)) lacks.push(part); // an instrument is no fault: it is named
    if (html === null && (undrawn.has(part) || part in BESIDE && (!list || PLAYED.includes(part)))) { broken.add(part); continue; }
    // a look that is not on the board, or a direction of a new one, can be without the group; one that has a tile of it has all
    if (html === null && part in GROUP && !Object.keys(GROUP).some(p => existsSync(join(folder, 'markup', `${p}.html`)))) { broken.add(part); continue; }
    const sheet = `instruments/${partOf(part)}.css`;
    if (where === 'instruments' && !sheets.some(([f]) => f === sheet)) sheets.push([sheet, noComments(read(join(folder, sheet)) ?? '')]);
    if (html === null) { say('missing', `markup/${part}.html is not there`, { part }); broken.add(part); continue; }
    markup[part] = html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s*\n\s*/g, '');
    const own = part in based.markup ? bare : places(markup[part]);
    for (const name of new Set([...Object.keys(bare), ...Object.keys(own)])) {
      if ((bare[name] ?? 0) === (own[name] ?? 0)) continue;
      say('missing', `${where}/${part}.html has ${own[name] ?? 0} of data-el="${name}", the part has ${bare[name] ?? 0}`, { part }); broken.add(part);
    }
    const words = markup[part].replace(/<[^>]*>/g, '').trim();
    if (words) say('markup words', `${where}/${part}.html has words of its own: "${words.slice(0, 40)}"`, { part });
    if (/\sdata-size=/.test(markup[part])) say('hit size', `${where}/${part}.html writes data-size: the app or the person chooses the size, and not the look`, { part });
    if (/<script|\son\w+=/i.test(markup[part])) say('state write', `${where}/${part}.html has a script`, { part });
  }

  const texts = [...sheets, ['front.js', script && noWords(script)], ['design/tokens.json', read(join(folder, 'design/tokens.json'))], ...parts.map(p => [`${PLAYED.includes(p) ? 'instruments' : 'markup'}/${p}.html`, markup[p]])].filter(([, t]) => t);
  for (const [file, text] of texts) {
    const all = (pattern, rule, reason) => { for (const m of text.matchAll(pattern)) say(rule, `${file}:${lineOf(text, m.index)} ${reason(m[0].trim())}`); };
    all(file.endsWith('.json') ? /--ks?-[\w-]+|"ks?-[\w-]+"/g : NAMES, 'k- name', m => `"${m}" is a name of the old kit`);
    if (file.endsWith('.json')) continue;
    // an SVG names its language with an address: that is no request
    all(/(?<!xmlns(?::\w+)?=["'])(?:https?:)?\/\/[\w-]+(?:\.[\w-]+)+[^\s"')]*/g, 'network', m => `asks the network for ${m}`);
    all(/url\(\s*["']?(?:\.\.\/|\/)[^)]*\)/g, 'import', m => `${m} is outside the folder of the look`);
  }
  for (const [file, text] of texts.filter(([f]) => f.endsWith('.css'))) {
    for (const m of text.matchAll(/@import\b[^;]*;?/g)) say('import', `${file}:${lineOf(text, m.index)} @import: a look has no shared file`);
    // theme.css is written on :root, and its reader makes the root of the look of it: weighed() in take.py
    for (const [line, selector, bad] of outside(file === 'theme.css' ? text.replace(/:root\b/g, ':host') : text)) say('root selector', `${file}:${line} "${selector}": a look lives in :host, it does not reach ${bad}`);
  }
  if (css && full) licences(folder, css, say);
  if (full) spelling(read(join(folder, 'design/tokens.json')), say);
  if (script) {
    const text = texts.find(([f]) => f === 'front.js')[1];
    for (const [pattern, what] of WRITES) for (const m of text.matchAll(pattern)) say('state write', `front.js:${lineOf(text, m.index)} "${m[0].trim()}": ${what}; front.js reads state and never writes it`);
    for (const m of text.matchAll(/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\b/g)) say('network', `front.js:${lineOf(text, m.index)} ${m[0]}`);
    for (const m of text.matchAll(/\bimport\s*(?:\(|[^'"`;(]*?from\s*)?\s*['"`](?!\.\/)([^'"`]+)['"`]/g)) say('import', `front.js:${lineOf(text, m.index)} imports ${m[1]}: a look takes nothing from outside its folder`);
  }
  const dense = sheets.some(([f, text]) => f !== 'theme.css' && DENSE.test(text ?? ''));
  if (dense && undrawn.has('*.dense')) say('undrawn', `it is drawn: take "*.dense" out of the list of ${look} in ui/lib/undrawn.json`);
  return { look, folder, css, sheets: Object.fromEntries(sheets), markup, based, broken, faults, script: !!script, draws: existsSync(join(folder, 'draw.js')), full, undrawn, lacks, dense: dense || !!list && !undrawn.has('*.dense') };
}

/** The tokens as CSS, and what app.toml says is the same on purpose. */
async function readTokens(front, tmp) {
  const { folder, look, faults } = front, tokens = join(folder, 'design/tokens.json'), out = join(tmp, `${look}-${Math.random().toString(36).slice(2)}.css`);
  front.purpose = {}; front.tokens = ''; front.app = {}; front.json = existsSync(tokens);
  // a comma too many is told as that, and nothing more is said about colours that nobody could read
  if (front.json) try { JSON.parse(readFileSync(tokens, 'utf8')); } catch (e) { front.json = false; faults.push({ look, rule: 'json', reason: `design/tokens.json cannot be read: ${e.message}` }); }
  await Promise.all([
    front.json && run('node', [join(UI, '..', 'tokens', 'build.mjs'), tokens, out]).then(() => { front.tokens = readFileSync(out, 'utf8'); }, e => faults.push({ look, rule: 'missing', reason: `design/tokens.json does not build: ${String(e.stderr || e.message).trim().split('\n').at(-1)}` })),
    // Node reads no TOML; Python 3.11 does, and the board needs it too
    existsSync(join(folder, 'app.toml')) && run('python3', ['-c', 'import sys, tomllib, json; print(json.dumps(tomllib.load(open(sys.argv[1], "rb")), default=str))', join(folder, 'app.toml')]).then(({ stdout }) => { front.app = JSON.parse(stdout); front.purpose = front.app.same_on_purpose ?? {}; }, e => faults.push({ look, rule: front.full ? 'json' : 'missing', reason: `app.toml cannot be read: ${String(e.stderr).trim().split('\n').at(-1)}` })),
  ]);
  for (const [key, why] of Object.entries(front.purpose)) {
    const [part, ...rest] = key.split('.'), state = rest.join('.');
    if (state !== 'mode' && !statesOf(part).includes(state) || !HANDLED[part]) faults.push({ look, rule: 'same_on_purpose', ...HANDLED[part] && { part, state }, reason: `"${key}" is not a part and a state of the contract ("button.busy", or "card.mode" for light and dark)` });
    else if (state === 'focus') faults.push({ look, part, state, rule: 'same_on_purpose', reason: 'a focus mark cannot be left out' });
    else if (typeof why !== 'string' || why.trim().length < 8) faults.push({ look, part, state, rule: 'same_on_purpose', reason: 'the reason is missing' });
  }
}

// ---- the page of one part ----------------------------------------------------------------------------------------------------------------------
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json' };
const FACES = /@(?:font-face|property)\b[^{]*\{[^{}]*\}\s*/g; // these do nothing in a shadow tree
const SITE = 'http://front.test';

/** The layouts of the parts that a part is made of. */
const MADE_OF = { handles: ['stage.css', 'number-field.css'], date: ['month.css'], upload: ['progress.css', 'file-preview.css'], 'floating-button': [], 'foot-bar': ['count.css'], 'text-editor': ['toolbar.css'], comments: ['person.css'], 'page-head': ['breadcrumbs.css'], 'form-steps': ['form.css'], 'work-table': ['table.css', 'waiting.css'], 'open-rows': ['table.css', 'waiting.css', 'work-table.css'], 'own-columns': ['table.css', 'waiting.css', 'work-table.css'], 'cells-to-edit': ['table.css', 'waiting.css', 'work-table.css'], 'huge-table': ['table.css', 'waiting.css', 'work-table.css'], 'act-on-many': ['toolbar.css'], 'table-bar': ['toolbar.css'], 'pick-rows': ['table.css', 'waiting.css', 'work-table.css', 'toolbar.css', 'act-on-many.css'] };
for (const [name, own] of Object.entries(OWN_FILE)) if (own.made_of) MADE_OF[name] = own.made_of;
/** A box that opens beside its button: its place is that of the library. */
const hangs = part => /'\.\/hang\.js'/.test(read(join(LIB, `${part}.js`)) ?? '');
/** The page stands still before the check reads it. It stands before all other scripts of the page, so that it hears of the window first.
    A new size: the browser says it with the next frame, and media queries, a panel that changes its place and a box that hangs follow in that one and the one after it. Who reads before that has one half in the old place and the other in the new one. It compares the size with the one before: so each setViewportSize() has a do() after it, also on a way there and back.
    Nobody waits in a page where nothing hears of the window: there the CSS alone has a say, and it is right at once. `hears`: a script asked for the size of the window, a media query or an observer; with the script of a look, or an instrument, always. A part that hears `scroll` alone is not waited for: no page is scrolled while it gets a new size.
    The same size again: while Chromium takes a picture of a piece of the window it says now and then, one time in some thousands, that the window has a new size, and it has none. A component that draws itself again then would lose the state that the check wrote in it, between two pictures of the same words. No window of a person does it, so nobody hears of it. What the check itself sends is no word of the browser, and goes through. */
const STANDS = hears => `{ let hears = ${hears}; const frame = requestAnimationFrame.bind(window), size = () => innerWidth + ' ' + innerHeight; let told = size(), stood = told;
addEventListener('resize', e => { if (!e.isTrusted) return; if (size() === told) return e.stopImmediatePropagation(); const now = told = size(); frame(() => frame(() => setTimeout(() => { stood = now; }))); });
for (const name of ['matchMedia', 'ResizeObserver', 'IntersectionObserver']) window[name] = new Proxy(window[name], { apply: (f, _, args) => { hears = true; return Reflect.apply(f, window, args); }, construct: (f, args, made) => { hears = true; return Reflect.construct(f, args, made); } });
const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (type, ...more) { if (type === 'resize') hears = true; return add.call(this, type, ...more); };
window.stands = async () => { if (hears || window.onresize) for (let n = 0; stood !== size(); n++) if (n < 3) await new Promise(done => frame(() => setTimeout(done))); else stood = size(); }; }`; // three frames and no word: it had this size from its first picture on
function pageOf(front, part) {
  const own = front.played?.[part];
  // an instrument of the board stands on components.css alone, as on the board; what is beside it has the files of its own look too, and a layout of the library
  const css = (own ? [front.css] : [front.css, front.sheets['extra.css'], front.sheets['plain.css'], front.sheets['reader.css'], front.sheets['desk.css'], front.based.css, front.sheets[`instruments/${partOf(part)}.css`]]).filter(Boolean).join('\n'), layout = PLAYED.includes(part) ? ['instruments.css', `${partOf(part)}.css`].map(f => readFileSync(join(LIB, 'instruments', f), 'utf8')).join('\n') : '', data = {
    part, bare: (own ? readFileSync(join(LIB, 'instruments', `${part}.html`), 'utf8') : bareOf(part)).trim(), markup: own ? own.html : front.markup[part], front: front.tokens + css.replace(FACES, ''),
    lib: ['lib.css', ...MADE_OF[part] ?? [], `${part}.css`, ...hangs(part) || part in MADE_OF ? ['hang.css'] : []].filter(f => existsSync(join(LIB, f))).map(f => readFileSync(join(LIB, f), 'utf8')).join('\n') + layout, frame: readFileSync(join(UI, 'gallery', 'frame.css'), 'utf8'), start: front.script ? '/front/front.js' : null, draws: front.draws, seed: SEED.now,
    // of the components with a file of their own: what no eye reads, on each page, for one can stand in another; and of this one what the lists of front-check-page.js say of the others
    unseen: Object.values(OWN_FILE).flatMap(own => own.unseen ?? []), own: OWN_FILE[part] && { takes: takes(OWN_FILE[part]), is: OWN_FILE[part].is ?? [], opens: OWN_FILE[part].opens, page: existsSync(join(UI, `each/${part}.page.js`)) && `/each/${part}.page.js` },
  };
  data.modules = [...new Set([...data.bare.matchAll(/data-part="([^"]+)"/g)].map(m => m[1]))].flatMap(p => [p, `instruments/${p}`]).filter(p => existsSync(join(LIB, `${p}.js`)));
  if (own) data.played = { lib: own.lib, css: own.css, draws: own.js ? `/front/instruments/${part}.js` : null };
  // the sheets of a look stand in the page, for the browser reads of such a sheet only what it needs; an instrument has them from the script, for its model wears them too. Neither takes an @import, for it does not stand first: that is a fault of its own
  const sheets = own ? '' : [data.lib, data.frame, data.front].map(css => `<style>:host{}${css.replace(/<\/(?=style)/gi, '<\\/')}</style>`).join('');
  if (!own) delete data.lib, delete data.frame, delete data.front;
  // the ground of the page is a grey that no look has: a tile that is not drawn is seen
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${part}</title><meta name="viewport" content="width=device-width"><link rel="icon" href="data:,"><script>addEventListener('error', () => { window.hurt ??= performance.now(); }); ${STANDS(!!front.script || front.draws || !!own)}</script><style>body { margin: 0; background: #8b8b8b } #host { position: absolute; left: ${AT.x}px; top: ${AT.y}px }\n${(css.match(FACES) ?? []).join('\n')}</style>
<main id="host"><template shadowrootmode="open">${sheets}<div style="display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: 100%"><div data-cell="${part}"></div></div></template></main>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script type="module" src="/check.js"></script></html>`;
}

/** The window for a part: a phone, and higher for a part that is higher than it: what is under the edge of a window is in no picture. */
const screenOf = part => ({ ...SCREEN, height: Math.max(SCREEN.height, part in BESIDE && BESIDE[part] > SCREEN.height - 40 ? BESIDE[part] + 2 * AT.y : 0) });

/** What only reads the page: after it a picture is the same one (hits() is none of them: it scrolls). All else that Tab.do() calls can change what one sees. `words` marks the elements with words, for the bars alone, and those are never kept. */
const READS = ['words', 'about', 'others', 'heights', 'hiddenShown', 'gone', 'layer', 'cell', 'line', 'drawings'];

/** One tab that opens one part after the other. */
class Tab {
  kept = []; // the pictures of the page as it is now: { name, clip, img }
  shown = 'look'; // the view that the page has
  /** The page is another one from here. Each change that does not go through do() calls it. */
  touch() { this.kept.length = 0; this.fresh = null; }
  static async open(browser) {
    const tab = new Tab(), chrome = browser.browserType().name() === 'chromium', context = await browser.newContext({ viewport: SCREEN, deviceScaleFactor: 1 });
    const page = tab.page = await context.newPage();
    // WebKit has no such session: there a state that only a pointer gives is not looked at
    tab.cdp = chrome ? await context.newCDPSession(page) : null;
    tab.noise = [];
    page.on('pageerror', e => tab.noise.push({ rule: 'script', reason: String(e).split('\n')[0] }));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== SITE) { tab.noise.push({ rule: 'network', reason: `asks the network for ${url.href}` }); return route.abort(); }
      if (url.pathname === '/front/page.html') return route.fulfill({ contentType: 'text/html', body: tab.html });
      const [, where, ...rest] = decodeURIComponent(url.pathname).split('/'), base = { front: tab.folder, lib: LIB, each: join(UI, 'each') }[where];
      // the drawings of the look for the place for art, as take.py gives them to an app
      if (url.pathname === '/lib/art.js' && tab.front.draws) return route.fulfill({ contentType: 'text/javascript', body: readFileSync(join(LIB, 'art.js'), 'utf8').replace('const load = async () => ({});', "const load = () => import('/front/draw.js');") });
      const file = { '/check.js': join(UI, 'front-check-page.js'), '/instruments.js': join(UI, 'front-check-instruments-page.js') }[url.pathname] ?? (base && normalize(join(base, ...rest)));
      if (file && existsSync(file)) return route.fulfill({ contentType: TYPES[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
      tab.noise.push({ rule: 'network', reason: `asks for ${url.pathname.replace('/front/', '')}, which is not in the folder of the look` });
      return route.fulfill({ status: 404, body: '' });
    });
    if (chrome) await Promise.all(['DOM.enable', 'CSS.enable', 'Animation.enable'].map(m => tab.cdp.send(m)));
    return tab;
  }
  async load(front, part, mode) {
    const same = [front.folder, part, mode].join(' '), { width, height } = screenOf(part), now = this.page.viewportSize();
    if (this.fresh === same && now.width === width && now.height === height) return; // nobody touched it since it was opened
    this.touch(); this.shown = 'look';
    this.noise.length = 0; this.forced = []; this.known = false; this.alive = !!front.played?.[part]; // an instrument moves with nobody there: no picture of it is kept
    Object.assign(this, { front, part, mode, folder: front.folder, html: pageOf(front, part).replace('id="host"', `id="host" data-mode="${mode}"`) });
    await this.page.setViewportSize(screenOf(part));
    // what front.js and draw.js draw moves: the pictures are taken where it stands still
    await this.page.emulateMedia({ reducedMotion: front.script || front.draws ? 'reduce' : 'no-preference' });
    await this.page.goto(`${SITE}/front/page.html`);
    // a script that breaks says so at once: nobody waits for the end of the time
    await this.page.waitForFunction(() => window.ready || performance.now() - window.hurt > 1500, null, { timeout: 15000 }).catch(() => {});
    if (!await this.page.evaluate(() => window.ready)) throw new Error(this.noise.map(n => n.reason).join('; ') || 'the page did not start');
    await this.do('size', ...sizeOf(part));
    this.fresh = same;
  }
  async png(clip, scale = 1, view = 'look') {
    if (this.shown !== view) { await this.page.evaluate(v => window.check.view(v), view); this.shown = view; }
    if (!(clip.width > 0 && clip.height > 0)) throw new Error('what should be in the picture has no size');
    // a clip that is the whole window gives the same picture as none, for three times the work; in a window that has scrolled it is another place
    const { width, height } = this.page.viewportSize(), piece = scale !== 1 || clip.x || clip.y || clip.width !== width || clip.height !== height || await this.page.evaluate(() => scrollX || scrollY);
    return this.cdp ? Buffer.from((await this.cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: scale === 1, ...piece && { clip: { ...clip, scale } } })).data, 'base64') : this.page.screenshot({ clip }); }
  async do(name, ...args) { return (await this.all([name, ...args]))[0]; }
  /** Some of them, one after the other, in one trip to the page. It is read when it stands still (STANDS), and with its look on: a view of a picture goes first. After one that changes the page the library has its turn, as between two trips. */
  all(...calls) {
    if (calls.some(([name]) => !READS.includes(name))) this.touch();
    const back = this.shown !== 'look'; this.shown = 'look';
    return this.page.evaluate(async ([list, back]) => {
      const out = [];
      if (back) window.check.view('look');
      for (const [i, [reads, name, ...args]] of list.entries()) {
        // the tile gets its new size in the same frames as the window: a part that waits for its own does not wait two times
        if (name !== 'size') await window.stands();
        out.push(await window.check[name](...args));
        if (name === 'size') await window.stands();
        if (!reads && i < list.length - 1) await new Promise(done => setTimeout(done));
      }
      return out;
    }, [calls.map(([name, ...args]) => [READS.includes(name), name, ...args]), back]);
  }
  shot(clip) { return this.view('look', clip); }
  /** The look, or the page with no words, or with bars for words. A page that nobody touched gives the same picture again: it is taken one time, and a smaller one is cut out of it. */
  async view(name, clip) {
    const keeps = !this.alive && ['look', 'bare'].includes(name) && clip.width > 0 && clip.height > 0, size = JSON.stringify(this.page.viewportSize()), old = keeps && this.kept.find(k => k.name === name && k.size === size && clip.x >= k.clip.x && clip.y >= k.clip.y && clip.x + clip.width <= k.clip.x + k.clip.width && clip.y + clip.height <= k.clip.y + k.clip.height);
    if (old) return cut(old.img, clip.x - old.clip.x, clip.y - old.clip.y, clip.width, clip.height);
    const img = decode(await this.png(clip, 1, name));
    if (keeps && img.w === clip.width && img.h === clip.height) this.kept.push({ name, size, clip, img });
    return img;
  }
  /** :hover and :active on the element and all that holds it, as a pointer gives them; no pointer, so nothing is clicked and nothing gets the focus. */
  async force(id, state) {
    const classes = { hover: ['hover'], pressed: ['active'], dragging: ['active'] }[state];
    if (!classes || !this.cdp) return;
    if (!this.known) { await this.cdp.send('DOM.getDocument', { depth: 0 }); this.known = true; }
    const { objectId } = (await this.cdp.send('Runtime.evaluate', { expression: `check.up(${id})` })).result, { result } = await this.cdp.send('Runtime.getProperties', { objectId, ownProperties: true });
    // from the outside to the control: all of them are sent at one time, and are done in this order
    const nodes = await Promise.all(result.filter(p => /^\d+$/.test(p.name)).map(async p => (await this.cdp.send('DOM.requestNode', { objectId: p.value.objectId })).nodeId));
    this.touch(); this.forced.push(...nodes);
    await Promise.all(nodes.map(nodeId => this.cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: classes })));
  }
  async free() {
    if (!this.forced.length) return;
    this.touch();
    await Promise.all(this.forced.splice(0).map(nodeId => this.cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })));
  }
}


const stylesOf = async tab => ({ styles: await tab.do('styles'), base: await tab.do('bareStyles'), names: await tab.do('names') });
/** A page that is read from right to left, and words that are 40 % longer. One line for a part: what is in it is repaired in one go. */
async function otherReaders(tab, part, layer, say, snap, high) {
  const list = found => `${[...new Set(found)].slice(0, 3).join('; ')}${new Set(found).size > 3 ? `; and ${new Set(found).size - 3} more` : ''}`;
  const cut = [], stays = [], places = [];
  let told = null;
  for (const [screen, w, h] of layer && !(part in BESIDE) ? [[390, 173, 184]] : tilesOf(part).filter(([screen]) => [360, 1920].includes(screen))) {
    await tab.page.setViewportSize({ width: screen, height: 600 });
    await tab.do('size', w, high ?? h);
    const steps = part === 'pager' ? await tab.do('steps') : [], at = r => ({ x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.w), height: Math.round(r.h) }), was = steps.length && await tab.shot(at(steps[0]));
    const { stays: left, fits } = await tab.do('turn', true);
    for (const s of left) { stays.push(`${s.name} stays at the ${s.side}`); places.push(s.box); }
    for (const f of fits) { cut.push(f.reason); places.push(f.box); }
    if (steps.length) { const step = (await tab.do('steps'))[0], now = await tab.shot(at(step)); if (turned(now, was) === 'same') { stays.push('the arrow of "page before" points to the left, and that is the way forward here'); places.push(step); } }
    if (partOf(part) === 'slider') {
      const tile = await tab.do('wrongFill', 0), clip = at(tile), none = await tab.view('bare', clip);
      await tab.do('wrongFill', .25);
      const some = await tab.view('bare', clip), half = side => changed(none, some, { x: side * clip.width * .5, y: 0, w: clip.width * .5, h: clip.height });
      if (half(0) > Math.max(DRAWN, half(1) * .5)) { stays.push('the value is drawn from the left, and the finger drags it from the right'); places.push(tile); }
      await tab.do('plain');
    }
    if (places.length && !told) { told = say('right to left', '', { box: places[0] }); await snap(); }
    await tab.do('turn', false);
  }
  // the words of the fault are complete after both widths
  if (told) told.reason = list([...stays, ...cut]);
  const long = [];
  told = null;
  for (const [screen, w, h] of layer && !(part in BESIDE) ? [[390, 173, 184]] : tilesOf(part).filter(([screen]) => [360, 1000].includes(screen))) {
    await tab.page.setViewportSize({ width: screen, height: 600 });
    await tab.do('size', w, high ?? h);
    const found = (await tab.do('longer', true)).map(f => ({ ...f, reason: layer ? f.reason : `${f.reason}, in a tile of ${w} by ${high ?? h} px` }));
    if (found.length && !told) { told = say('long words', '', { box: found[0].box }); await snap(); }
    long.push(...found.map(f => f.reason));
    await tab.do('longer', false);
  }
  if (told) told.reason = list(long);
}

/** The selectors of a look that the browser does not know. The sheets are those of the whole look, so they are asked for one time and not for each part; in Chromium, for its answer is the one that counts. */
const dropped = async (tab, front) => (await Promise.all(Object.entries(front.sheets).filter(([, css]) => css).map(async ([file, css]) => (await tab.do('dropped', css)).map(d => ({ file, ...d }))))).flat();

/** All that needs a browser, for one part of one look in one mode. */
async function look(tab, job) {
  const SCREEN = screenOf(job.part);
  let high = SCREEN.height, broad = SCREEN.width; // of the page that is in view
  const grow = (box, by, to = SCREEN.height) => growIn(box, by, to, broad);
  const { front, part, mode, first } = job, faults = [];
  const say = (rule, reason, more = {}) => { const fault = { look: front.look, part, mode, rule, reason, ...more }; faults.push(fault); return fault; };
  await tab.load(front, part, mode);
  const snap = snapper(tab, job, faults, LAYERS.includes(part));
  if (job.stylesOnly) { const layer = LAYERS.includes(part); if (layer) await tab.do('open'); return { faults: [], ...await stylesOf(tab) }; }
  const [wide, tall] = sizeOf(part), tile = { x: AT.x, y: AT.y, w: wide, h: tall }, tileClip = grow(tile, 0, high), portrait = job.page ? (await tab.png(tileClip, 2)).toString('base64') : null;
  for (const w of new Set(await tab.page.evaluate(() => window.front.wrote))) say('state write', `front.js wrote ${w} when it started`);
  if (front.script) {
    const a = await tab.shot(tileClip);
    await tab.page.waitForTimeout(350); tab.touch(); // it can have moved by itself
    if (changed(a, await tab.shot(tileClip), whole(tileClip)) >= DRAWN) { say('motion', 'front.js moves with prefers-reduced-motion', { state: 'rest' }); await tab.page.evaluate(() => window.front.stop?.()); tab.touch(); }
  }
  // a colour that is too weak at rest is told one time, not again in each state that keeps it
  const low = new Map();
  const worse = (what, state, r) => { const was = low.get(what) ?? Infinity; if (r > was * .75) return false; low.set(what, r); if (!/rest|opens|open$/.test(state)) low.set(what, was); return true; };
  const contrast = async (texts, clip, state) => {
    for (const { t, r, reason } of await weak(tab, texts, clip)) if (worse(`${t.name} ${t.text}`, state, r)) say('contrast', reason, { state, element: t.name, box: t.rect });
  };
  const shapes = async (at, img, clip, target, state) => {
    const box = inClip(at.box, clip), words = at.text.map(t => inClip(t.full, clip));
    const need = at.icon ? [ICON_AREA, 3, 'the drawing in the button'] : at.mark ? [target.states.includes('dragging') ? SLIDER_AREA : MARK_AREA, target.name.startsWith('summary') ? 3 : 0, target.states.includes('dragging') ? 'the track, the fill and the thumb' : 'the mark'] : null;
    if (need) { const r = mark(img, box, words, need[0], need[1]); if (r < SHAPE - ROUND && worse(`${target.name} mark`, state, r)) say('contrast', `${need[2]} has ${said(r)}:1, not ${SHAPE}:1`, { state, element: target.name, box: at.box }); }
    if (at.entry) { const r = edge(img, at.edge ? inClip(at.edge, clip) : box); if (r < SHAPE - ROUND && worse(`${target.name} edge`, state, r)) say('contrast', `the edge of the field has ${said(r)}:1, not ${SHAPE}:1`, { state, element: target.name, box: at.box }); }
  };

  // the frame of the focus and the words round it: both pictures have no words, so what is new in them is the frame
  let area = tileClip; // the words of the whole tile, or of what lies open over it: a frame can be drawn far from its control
  const cuts = async (state, was, element) => {
    const bare = await tab.view('bare', area);
    for (const t of await tab.do('words')) {
      if (t.date) continue; // the browser puts a ground of its own behind the day, the month or the year that has the focus
      if (t.rect.w < t.full.w - 1 || t.rect.h < t.full.h - 1) continue; // the edge of the box that scrolls cuts it already, and the frame stands on that edge
      const r = inClip({ ...t.ink, y: Math.max(t.ink.y, t.rect.y), h: Math.min(t.ink.y + t.ink.h, t.rect.y + t.rect.h) - Math.max(t.ink.y, t.rect.y) }, area);
      if (r.w > 2 && r.h > 2 && crossed(bare, was, r) >= CUT) say('focus', `the focus frame cuts through "${t.text}"`, { state, element });
    }
  };
  // what a press does to the other targets: `was` is where they were before it
  const moved = async (id, was, state, element) => {
    for (const [i, o] of (await tab.do('others', id)).entries()) {
      const px = Math.max(...['x', 'y', 'w', 'h'].map(k => Math.abs(o.box[k] - was[i].box[k]))), what = `${o.name}${o.text ? ` "${o.text}"` : ''}`;
      if (o.shown !== was[i].shown) say('press', `it ${o.shown ? 'shows' : 'hides'} ${what}: a press moves no other target`, { state, element });
      else if (o.shown && px > MOVED) say('press', `it moves ${what} by ${Math.round(px)} px: a press moves no other target`, { state, element });
    }
  };
  // each control and row, in each state. With a page, a picture of each: a person looks at all of them in one place
  const seen = [], keep = async (name, state, clip) => { if (job.page && !seen.some(s => s.name === name && s.state === state)) seen.push({ name, state, png: (await tab.png(clip, 2)).toString('base64'), wide: clip.width }); };
  // a run can ask for the walk in some of the scenes of a part: a scene is the part as it opens ('rest'), as a rail, over the page ... The dense size of each is one of its own ('dense', 'dense, rail'). In the others the part is looked at as it stands, and nobody goes through its controls
  const met = new Set(), asked = scene => { if (!job.scenes) return true; if (!scene) throw new Error('a walk with no name of its scene'); met.add(scene); return job.scenes.includes(scene) !== (job.scenes[0] === 'not'); };
  const states = async (scene, only) => { // only: these elements, where the others were looked at before
    if (!asked(scene)) return;
    for (const target of await tab.do('find')) {
      const { id, name } = target;
      if (only && !only.includes(name)) continue;
      const [, rest, places] = await tab.all(['clear', id], ['about', id], ['others', id]), clip = grow(rest.box, 12, high), still = await tab.shot(clip), empty = target.states.includes('focus') && await tab.view('bare', area);
      await contrast(rest.text, clip, 'rest');
      await shapes(rest, still, clip, target, 'rest');
      await snap();
      await keep(name, 'rest', clip);
      for (const state of target.states) {
        if (!tab.cdp && ['hover', 'pressed', 'dragging'].includes(state)) continue;
        const base = state === 'empty' ? 'rest' : state, [, now] = await tab.all(['clear', id], ['apply', id, base === 'rest' ? 'empty' : base]);
        await tab.force(id, state);
        const own = state === 'open' ? { ...clip, ...(({ x, y }) => ({ x, y }))(grow(now.box, 12, high)) } : clip, img = await tab.shot(own), at = ['hover', 'pressed', 'dragging'].includes(state) ? await tab.do('about', id) : now;
        if (state === 'focus') {
          const r = change(img, still, whole(clip), FOCUS_AREA);
          if (r < SHAPE - ROUND) say('focus', changed(img, still, whole(clip)) < DRAWN ? 'no focus mark' : `the focus mark has ${said(r)}:1, not ${SHAPE}:1, or is smaller than 8 by 8 px`, { state, element: name, box: rest.box });
          await cuts(state, empty, name);
        } else if (changed(img, still, near(rest.box, clip, state === 'open' ? 0 : part === 'link' ? 8 : 3)) < DRAWN) say('state', state === 'empty' ? 'the words of a placeholder look like words that a person typed' : 'the paint is the same as at rest', { state, element: name, box: now.box });
        if (['pressed', 'dragging'].includes(state)) await moved(id, places, state, name);
        if (!['disabled', 'at an end', 'first', 'last', 'off', 'stays'].includes(state)) {
          // a button that says other words gets wider, and the link to the content is a point until it has the focus: they are read in all of their new size
          await contrast(at.text, ['copied', 'refused'].includes(state) || name.startsWith('skip') ? grow(now.box, 12, high) : own, state);
          await shapes(at, img, own, target, state);
        }
        await snap();
        await keep(name, state, own);
        await tab.free();
        // the chosen one takes the focus and the pointer too
        if (['chosen', 'on', 'current', 'done'].includes(state) && target.states.includes('focus')) {
          const bare = await tab.view('bare', area);
          await tab.do('apply', id, 'focus');
          await cuts(`${state}, focus`, bare, name);
          const r = change(await tab.shot(clip), img, whole(clip), FOCUS_AREA);
          if (r < SHAPE - ROUND) say('focus', `no focus mark of ${SHAPE}:1 on the one that is ${state}`, { state: `${state}, focus`, element: name, box: rest.box });
          await snap();
          await tab.all(['clear', id], ['apply', id, state]);
          await tab.force(id, 'hover');
          if (tab.cdp) await contrast((await tab.do('about', id)).text, clip, `${state}, hover`);
          await snap();
          await tab.free();
          if (target.states.includes('pressed')) { const at = await tab.do('others', id); await tab.force(id, 'pressed'); await moved(id, at, `${state}, pressed`, name); if (['top-bar', 'side-nav'].includes(part)) await contrast((await tab.do('about', id)).text, clip, `${state}, pressed`); await tab.free(); }
        }
      }
      await tab.do('clear', id);
    }
  };
  /** The dense size: the same controls, lower, each still a place of 24 by 24 px for a mouse, the words in their places and the mark of the focus in none of them. */
  const tight = async where => {
    if (!asked(`dense${where}`)) return;
    if (!front.dense && !(part in front.based.markup) || front.undrawn.has(`${part}.dense`)) return; // what the base draws has the dense size in each look
    const state = `dense${where}`, was = await tab.do('heights');
    await tab.do('dense', true);
    const now = await tab.do('heights');
    // a rule of the look can reach a part that has no such state, and then nobody would measure it
    if (!statesOf(part).includes('dense')) { if (now.some((h, i) => h < was[i] - 1)) say('state', 'a control is lower here, and the contract of the part has no state dense', { state }); return tab.do('dense', false); }
    if (was.length && !now.some((h, i) => h < was[i] - 1)) say('state', 'no control is lower than the one for a finger', { state });
    await contrast(await tab.do('words'), area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const f of await tab.do(where ? 'layerFits' : 'fits')) say('fit', f.reason, { state, element: f.name, box: f.box });
    for (const { id, name, states: own } of await tab.do('find')) {
      if (!own.includes('focus')) continue;
      const [, { box }] = await tab.all(['clear', id], ['about', id]), clip = grow(box, 12, high), still = await tab.shot(clip), bare = await tab.view('bare', area);
      await tab.do('apply', id, 'focus');
      const r = change(await tab.shot(clip), still, whole(clip), FOCUS_AREA);
      if (r < SHAPE - ROUND) say('focus', `the focus mark has ${said(r)}:1, not ${SHAPE}:1, or is smaller than 8 by 8 px`, { state: `${state}, focus`, element: name, box });
      await cuts(`${state}, focus`, bare, name);
      await tab.do('clear', id);
    }
    await snap();
    await tab.do('dense', false);
  };
  // under an open summary is its body, which is no mark: there only the summary counts
  const near = (box, clip, by) => { const r = inClip(box, clip), x = Math.max(0, r.x - by), y = Math.max(0, r.y - by); return { x, y, w: Math.min(clip.width, r.x + r.w + by) - x, h: Math.min(clip.height, r.y + r.h + by) - y }; };

  const picture = await tab.shot(tileClip);
  for (const { name, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state: 'hidden', element: name, box });
  await contrast(await tab.do('words'), tileClip, 'as it opens');
  for (const f of await tab.do('hits')) say('hit size', f.reason, { element: f.name, box: f.box });
  if (front.full) for (const g of await tab.do('gone')) say('missing', `nobody sees the words "${g.text}"`, { state: 'rest', element: g.name, box: g.box });
  await snap();
  await states('rest');
  await tight('');

  if (part === 'form') { // sent with nothing in it: the list of errors, and the errors at the fields
    area = { ...tileClip, height: OPEN_HIGH.form };
    high = OPEN_HIGH.form + 2 * AT.y;
    await tab.page.setViewportSize({ ...SCREEN, height: high }); await tab.do('size', wide, OPEN_HIGH.form); await tab.do('sent');
    await contrast(await tab.do('words'), area, 'sent wrong');
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state: 'sent wrong', element: f.name, box: f.box });
    await snap(); await states('sent wrong'); await tight(', sent wrong');
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, OPEN_HIGH.form); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `sent wrong, at ${screen} px`, element: f.name, box: f.box }); }
    if (first && front.full) await otherReaders(tab, part, false, say, snap, OPEN_HIGH.form);
    await tab.load(front, part, mode); area = tileClip; high = SCREEN.height;
  }
  if (ROOMS.includes(part)) { // and with room for all of it: the pages and the search stand in the row, all tabs, and seven places for the numbers
    broad = ROOMY + 2 * AT.x; area = grow({ ...AT, w: ROOMY, h: tall }, 0);
    await tab.page.setViewportSize({ ...SCREEN, width: broad }); await tab.do('size', ROOMY, tall);
    if (await tab.do('folded')) say('fit', `${{ 'top-bar': 'its pages or its search are', breadcrumbs: 'its steps in the middle are', 'page-head': 'its actions are', 'form-steps': 'its steps are', 'many-tabs': 'its last tabs are', pagination: 'two of its seven places are', 'work-table': 'its second column does not stay, and it is', 'pick-rows': 'its last tools are', 'act-on-many': 'its last tools are', 'table-bar': 'a tool is', 'open-rows': 'a column is', 'own-columns': 'a column is', 'cells-to-edit': 'a column is', 'huge-table': 'a column is' }[part]} folded in ${ROOMY} px`, { state: 'all fits' });
    await contrast(await tab.do('words'), area, 'all fits');
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state: 'all fits', element: f.name, box: f.box });
    if (first) for (const f of await tab.do('fits')) say('fit', f.reason, { state: 'all fits', element: f.name, box: f.box });
    await snap(); await states('all fits'); await tight(', all fits');
    await tab.load(front, part, mode); await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); area = tileClip; broad = SCREEN.width;
  }
  if (part === 'side-nav') { // and as a rail, and over the page
    await tab.do('rail');
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state: 'rail', element: f.name, box: f.box });
    if (first) for (const f of await tab.do('fits')) say('fit', f.reason, { state: 'rail', element: f.name, box: f.box });
    await snap(); await states('rail'); await tight(', rail');
    await tab.load(front, part, mode);
    const page = { x: 0, y: 0, ...SCREEN }, was = await tab.shot(page), at = await tab.do('across');
    if (changed(await tab.shot(page), was, { x: at.x + at.w, y: 0, w: SCREEN.width - at.x - at.w, h: SCREEN.height }) < DRAWN) say('state', 'no backdrop: the page beside the menu looks as before', { state: 'over the page' });
    area = page;
    await contrast(await tab.do('words'), page, 'over the page');
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state: 'over the page', element: f.name, box: f.box });
    if (first) for (const f of await tab.do('overFits')) say('fit', f.reason, { state: 'over the page', element: f.name, box: f.box });
    await snap(); await states('over the page'); await tight(', over the page');
    await tab.load(front, part, mode); area = tileClip;
  }
  // the panel beside the page, where there is room for both; and the second dialog, the question: the first of each is opened below
  for (const [ask, state] of { 'side-panel': [['beside', 'beside the page']], dialog: [['question', 'question']] }[part] ?? []) {
    if (part === 'side-panel') { broad = ROOMY + 2 * AT.x; await tab.page.setViewportSize({ ...SCREEN, width: broad }); await tab.do('size', ROOMY, tall); area = grow({ ...AT, w: ROOMY, h: tall }, 0); } else area = { x: 0, y: 0, ...SCREEN };
    if (!await tab.do(ask)) say('state', 'it is not there', { state, element: part });
    await contrast(await tab.do('words'), area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const f of await tab.do('bothFit')) say('fit', f.reason, { state, element: f.name, box: f.box });
    await snap(); await states(state); await tight(`, ${state}`);
    await tab.load(front, part, mode); await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); area = tileClip; broad = SCREEN.width;
  }
  if (['work-table', 'pick-rows'].includes(part)) { // what stays, in a place that is too low and too narrow for all of it
    await tab.do('size', wide, part === 'pick-rows' ? 350 : 260); await under(tab, [['the head', 0, 60], ['the first column', 60, 0], part === 'work-table' ? ['the button of a row', 60, 0] : ['the names beside the ticks', 60, 0]], (state, reason) => say('fit', reason, { state, element: 'grid' }));
    await tab.do('scroll', 0, 0); await tab.do('size', wide, tall);
  }
  if (part === 'open-rows') { // the second row, open: what is below it is on its way, and did not come
    for (const state of ['on its way', 'failed']) {
      const words = await tab.do('lateRow', state);
      if (!(await tab.do('words')).some(w => w.text === words && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
      for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
      await contrast(await tab.do('words'), area, state);
      for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
      if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
      await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap(); await states(state); await tight(`, ${state}`);
    }
    await tab.load(front, part, mode);
  }
  if (part === 'huge-table') { // a row whose words are on their way: it is as high as the others, and it does not look as one that is empty
    const { box, high } = await tab.do('rowWaits'), still = await tab.shot(area);
    if (Math.abs(high[0] - high[1]) > .5) say('fit', `it is ${high[1]} px high, and a row with words ${high[0]} px`, { state: 'on its way', element: 'grid', box });
    await tab.do('rowWaits', false);
    if (changed(await tab.shot(area), still, box) < DRAWN) say('state', 'it looks as a row with nothing in it', { state: 'on its way', element: 'grid', box });
    await tab.load(front, part, mode);
  }
  if (part === 'move-by-hand') { // the second row in the hand: it is told from the others with no colour, and its two buttons are there
    const state = 'held', box = await tab.do('inHand', false), clip = grow({ ...box, w: box.w / 2 }, 0), still = await tab.shot(clip); // the half with its name: the buttons at the end are no answer
    await tab.do('inHand');
    if (greyed(await tab.shot(clip), still) < DRAWN) say('state', 'with no colour it looks as the others', { state, element: 'row', box });
    await contrast(await tab.do('words'), area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap(); await states(state); await tight(`, ${state}`);
    await tab.load(front, part, mode);
  }
  if (part === 'count') { // one that is quiet is told from one that is new with no colour, the point is seen, and at 0 there is nothing
    const { quiet, point } = await tab.do('counts'), clip = grow(quiet, 0), was = await tab.shot(clip), round = grow(point, 0), dot = await tab.shot(round);
    await tab.do('countsAre', 'new');
    if (greyed(await tab.shot(clip), was) < DRAWN) say('state', 'with no colour it looks as one that is new', { state: 'quiet', element: 'count', box: quiet });
    await tab.do('countsAre', 'none');
    const r = change(dot, await tab.shot(round), whole(round), SIGN_AREA);
    if (r < SHAPE - ROUND) say('contrast', `the point has ${said(r)}:1, not ${SHAPE}:1`, { state: 'point', element: 'count', box: point });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state: 'none', element, box });
    await tab.load(front, part, mode);
  }
  if (part === 'filter-rules') for (const state of ['no rule', 'no value']) { // one button and no more; and a test that asks for no value has no field for it
    const words = await tab.do('rulesAre', state), now = await tab.do('words');
    if (!words || !now.some(w => words.startsWith(w.text) || w.text === words)) say('state', 'nothing says it', { state });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(now, area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const f of await tab.do('fits')) say('fit', f.reason, { state, element: f.name, box: f.box });
    await snap(); await states(state); await tight(`, ${state}`);
    await tab.load(front, part, mode);
  }
  if (part === 'stars') for (const state of ['empty', 'no score']) { // one that is full has another form than an empty one, and with none the words say so
    const one = grow(await tab.do('firstStars', state), 0), was = await tab.shot(one), { line, box } = await tab.do('starsAre', state), now = await tab.do('words');
    if (!now.some(w => line.startsWith(w.text) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
    if (greyed(await tab.shot(one), was) < 40) say('state', 'with no colour a full star looks as an empty one', { state, element: state === 'empty' ? 'row' : 'score', box });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(now, area, state); await snap(); await tab.load(front, part, mode);
  }
  if (part === 'text-editor') { // a paste with a picture: the line that says so
    const state = 'picture left out', line = await tab.do('editorIs', state), now = await tab.do('words');
    if (!now.some(w => line.startsWith(w.text) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(now, area, state); if (first) for (const f of await tab.do('fits')) say('fit', f.reason, { state, element: f.name, box: f.box });
    await snap(); await tab.load(front, part, mode);
  }
  if (part === 'any-colour') { // no colour is told from white
    const one = grow(await tab.do('colourIs', '#ffffff'), 0), white = await tab.shot(one); await tab.do('colourIs', '');
    if (changed(await tab.shot(one), white, whole(one)) < 24) say('state', 'no colour looks as white', { state: 'empty', element: 'opener' });
    await snap(); await tab.load(front, part, mode);
  }
  if (part === 'two-lists') for (const state of ['new', 'nothing in it', 'none found']) { // what went over just now is told with no colour; and a list that shows nothing says why
    const line = await tab.do('twoListsAre', state), now = await tab.do('words'), drawn = await tab.shot(area);
    if (!now.some(w => line.startsWith(w.text) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(now, area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap();
    if (state === 'new') { const box = await tab.do('newInList'); await tab.do('notNew'); if (greyed(await tab.shot(area), drawn) < 24) say('state', 'with no colour it looks as the others', { state, element: 'item', box }); }
    await tab.load(front, part, mode);
  }
  if (part === 'floating-button') { // its words went: it is narrower, the sign is there, and the finger has room
    const state = 'small', wideOne = await tab.do('smallIs', false), box = await tab.do('smallIs', true);
    if (box.w >= wideOne.w - 8) say('state', 'it is as wide as with its words', { state, element: 'button', box });
    if (Math.abs(box.w - box.h) > 1) say('state', `the sign alone stands in ${Math.round(box.w)} by ${Math.round(box.h)} px, and not in a square`, { state, element: 'button', box });
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    for (const f of await tab.do('fits')) say('fit', f.reason, { state, element: f.name, box: f.box });
    await snap(); await states(state); await tab.load(front, part, mode);
  }
  if (part === 'comments') for (const state of ['none', 'answering', 'changing', 'on its way', 'failed', 'going', 'not gone', 'gone', 'new']) { // each says so in words, and what went wrong looks as nothing else
    const line = await tab.do('commentsAre', state), now = await tab.do('words'), drawn = await tab.shot(area);
    if (!line || !now.some(w => line.startsWith(w.text) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(now, area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, 1200); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap();
    if (state === 'new') { await tab.do('unmarked', 'data-new'); if (changed(await tab.shot(area), drawn, whole(area)) < 24) say('state', 'it looks as the others', { state, element: 'comment' }); }
    if (state === 'answering') { await states(state); await tight(`, ${state}`); }
    await tab.load(front, part, mode);
  }
  if (part === 'file-preview') { // on its way, with no picture and broken: each can be read, and with no colour none looks as another
    const seen = {};
    for (const state of ['waits', 'none', 'broken']) {
      const view = await tab.do('filesAre', state, false); seen[state] = await tab.shot(grow(view, 0)); await tab.do('filesAre', state); await contrast(await tab.do('words'), area, state);
      if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
      await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap();
      for (const other of Object.keys(seen)) if (other !== state && greyed(seen[state], seen[other]) < DRAWN) say('state', `with no colour it looks as ${other}`, { state, element: 'kind', box: view });
    }
    await tab.load(front, part, mode);
  }
  if (part === 'upload' && front.based?.markup?.upload !== undefined) for (const state of ['saves', 'fills']) { // two buttons that save; and one file that fills the place, with its progress under it
    const high = tall + 90; await tab.do('size', wide, high); area = { ...tileClip, height: tileClip.height + 90 };
    const { place, air } = await tab.do('uploadIs', state);
    if (Math.max(...air) - Math.min(...air) > 1) say('state', `the air round the file is ${air.map(Math.round).join(', ')} px, and not the same at each side`, { state, element: 'area', box: place });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(await tab.do('words'), area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 700 }); await tab.do('size', w, high + 60); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, high); await snap();
    if (state === 'fills') {
      const clip = grow(place, 0), still = await tab.shot(clip); await tab.do('uploadIs', state, true);
      if (greyed(await tab.shot(clip), still) < DRAWN) say('state', 'with no colour a file over the full place looks as none', { state: 'one fills the place, dragging over', element: 'area', box: place });
      await contrast(await tab.do('words'), area, `${state}, dragging over`); await tab.do('uploadIs', state, false);
    }
    if (!first) asked(state); // the scene is there by night too, and nobody walks through it
    if (first) await states(state, state === 'saves' ? ['save', 'save-all'] : ['input', 'remove']); // by night, and for the focus in the dense size, these buttons are those of the rows and of each other part
    if (first) { await tab.do('dense', true); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `dense, ${state}`, element: f.name, box: f.box }); for (const f of await tab.do('hits')) say('hit size', f.reason, { state: `dense, ${state}`, element: f.name, box: f.box }); await tab.do('dense', false); }
    await tab.do('size', wide, tall); area = tileClip; await tab.load(front, part, mode);
  }
  if (part === 'person') { // the picture did not come: the letters can be read. And one that is nobody is told from one that is somebody with no colour
    const nobody = await tab.do('nobody'), clip = grow(nobody, 0), was = await tab.shot(clip);
    await tab.do('somebody');
    if (greyed(await tab.shot(clip), was) < DRAWN) say('state', 'with no colour it looks as somebody', { state: 'nobody', element: 'face', box: nobody });
    for (const state of ['letters', 'large']) {
      await tab.do('facesAre', state); await contrast(await tab.do('words'), area, state);
      if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall + 120); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
      await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall);
    }
    await tab.load(front, part, mode);
  }
  if (part === 'cut-words') { // cut, its button is there and the lines are as many as were asked for; open, one sees all of it
    for (const reason of await tab.do('cutsRight')) say('state', reason, { state: 'cut', element: 'words' });
    const state = 'open', high = tall + 160; await tab.do('openWords'); await tab.do('size', wide, high); area = { ...tileClip, height: tileClip.height + 160 };
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(await tab.do('words'), area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, high); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); area = tileClip;
    await tab.load(front, part, mode);
  }
  if (['message-to-close', 'app-message'].includes(part)) { // each kind has its sign and its words; after a try in vain other words stand there; and with nothing to say nothing is there
    if (part === 'message-to-close') await kinds(tab, part, say); else await kinds(tab, part, say, ['fault', 'warning', 'info', 'success'].map(kind => ['oneMessage', kind]));
    const looked = async state => {
      for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
      await contrast(await tab.do('words'), area, state);
      for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
      if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
      await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap();
    };
    if (part === 'app-message') for (const kind of ['warning', 'info', 'success']) { await tab.do('oneMessage', kind); const state = kind === 'info' ? 'information' : kind; await looked(state); await states(state); await tight(`, ${state}`); }
    await tab.load(front, part, mode);
    const words = await tab.do('inVain'), state = 'tried in vain';
    if (!(await tab.do('words')).some(w => w.text === words && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
    await looked(state);
    await tab.do('noMessage'); for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state: part === 'app-message' ? 'none' : 'closed', element, box });
    await tab.load(front, part, mode);
  }
  if (part === 'button-group') { // while one is busy one sees that the others wait
    const before = await tab.shot(area), waits = await tab.do('waits'), after = await tab.shot(area);
    if (!waits.length) say('state', 'no button waits', { state: 'the others wait', element: 'button' });
    for (const box of waits) if (changed(after, before, inClip(box, area)) < DRAWN) say('state', 'it waits and looks as before', { state: 'the others wait', element: 'button', box });
    await snap(); await tab.load(front, part, mode);
  }
  if (part === 'error-page') { // each kind stands in the tile; after a try in vain other words stand there
    for (const kind of ['missing', 'closed']) {
      const state = { missing: 'not found', closed: 'no right' }[kind]; await tab.do('pageIs', kind); await contrast(await tab.do('words'), area, state); await snap();
      if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
      await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall);
    }
    await tab.load(front, part, mode);
    const words = await tab.do('vainPage'), state = 'tried in vain';
    if (!(await tab.do('words')).some(w => w.text === words && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(await tab.do('words'), area, state);
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap();
    await tab.load(front, part, mode);
  }
  if (part === 'used-space') { // each way that it stands has its own picture with no colour, in both sizes; and the bar is seen, and grows with its number
    for (const small of [false, true]) {
      const seen = [], size = small ? ', small' : '';
      for (const state of ['good', 'nearly full', 'full', 'over the limit', 'not known']) {
        const { box, words } = await tab.do('spaceIs', state, small), img = await tab.shot(grow(box, 0));
        for (const one of seen) if (greyed(img, one.img) < DRAWN) say('state', `with no colour it looks as one that is ${one.state}`, { state: `${state}${size}`, element: 'used-space', box });
        seen.push({ state, img });
        if (words && !small && !(await tab.do('words')).some(w => w.text === words && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
        for (const { name: element, box: at } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state: `${state}${size}`, element, box: at });
        await contrast(await tab.do('words'), area, `${state}${size}`);
      }
      const full = await tab.do('spaceBar', 1, small), clip = grow(full, 0), most = await tab.shot(clip), half = await tab.do('spaceBar', .5, small) && await tab.shot(clip), r = change(half, most, whole(clip), SIGN_AREA);
      if (changed(half, most, whole(clip)) < DRAWN) say('state', 'half of it looks as nearly all of it', { state: `good${size}`, element: 'bar', box: full });
      else if (r < SHAPE - ROUND) say('contrast', `what is used has ${said(r)}:1 against what is left, not ${SHAPE}:1`, { state: `good${size}`, element: 'bar', box: full });
      await tab.load(front, part, mode);
    }
  }
  if (part === 'picture-row') { // the piece of the line that is in view, beside the same place with the rest of the line alone
    const line = await tab.do('rowLine'), one = grow(line, 0), there = await tab.shot(one), gone = await tab.do('rowLine', false) && await tab.shot(one), r = change(there, gone, whole(one), SIGN_AREA);
    if (r < SHAPE - ROUND) say('contrast', `the piece of the line that is in view has ${said(r)}:1, not ${SHAPE}:1`, { state: 'rest', element: 'line', box: line });
    await tab.load(front, part, mode);
  }
  if (part === 'compare') for (const [from, on] of [[.1, 'dark'], [.34, 'light']]) { // the line, over a window and over the wall of the picture, which is nearer by two steps
    const at = await tab.do('compareLine', from, true), one = grow(at, 0), there = await tab.shot(one); await tab.do('compareLine', from, false);
    const r = change(there, await tab.shot(one), whole(one), SIGN_AREA); await tab.do('compareLine', from, true);
    if (r < SHAPE - ROUND) say('contrast', `the line has ${said(r)}:1 against what is ${on} in the picture, not ${SHAPE}:1`, { state: 'near', element: 'line', box: at });
  }
  if (part === 'page-strip') { // a page that is ticked, and one in the hand, are told from the others with no colour; the line where they go is seen
    const still = await tab.shot(grow(await tab.do('stripIs', 'rest'), 0));
    for (const state of ['on', 'held']) {
      const tile = await tab.do('stripIs', state);
      if (greyed(await tab.shot(grow(tile, 0)), still) < DRAWN) say('state', 'with no colour it looks as the others', { state, element: 'page', box: tile });
      await contrast(await tab.do('words'), area, state); await snap();
    }
    const at = await tab.do('stripIs', 'between'), one = grow(at, 0), there = await tab.shot(one); await tab.do('stripIs', 'rest');
    const r = change(there, await tab.shot(one), whole(one), SIGN_AREA);
    if (r < SHAPE - ROUND) say('contrast', `the line that says where they go has ${said(r)}:1, not ${SHAPE}:1`, { state: 'between', element: 'page', box: at });
    await tab.load(front, part, mode);
  }
  if (part === 'signature') { // the other way: the field stands where the hint was, and the words are on the paper
    const state = 'typed'; await tab.do('typed');
    await contrast(await tab.do('words'), area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 700 }); await tab.do('size', w, tall + 60); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap(); if (first) { await states(state, ['input']); await tight(`, ${state}`); } else asked(state); // by night its field is that of each other part
    await tab.load(front, part, mode);
  }
  if (part === 'stage') for (const which of ['down', 'across']) { // the two lines that say which piece one sees, each beside its place with none
    const at = await tab.do('stageLine', which, true), one = grow(at, 0), there = await tab.shot(one); await tab.do('stageLine', which, false);
    const r = change(there, await tab.shot(one), whole(one), SIGN_AREA); await tab.do('stageLine', which, true);
    if (r < SHAPE - ROUND) say('contrast', `the line that says which piece one sees has ${said(r)}:1, not ${SHAPE}:1`, { state: 'near', element: 'seen', box: at });
  }
  if (part === 'handles') { for (const [what, says] of [['line', 'the line of the box'], ['top left', 'a handle'], ['turn', 'the handle that turns it']]) for (const on of ['dark', 'light']) { // each beside the same place with none, on a work that is all dark and on one that is all light
    const at = await tab.do('handlesAt', what, on, true), one = grow(at, 0), there = await tab.shot(one); await tab.do('handlesAt', what, on, false);
    const r = change(there, await tab.shot(one), whole(one), SIGN_AREA);
    if (r < SHAPE - ROUND) say('contrast', `${says} has ${said(r)}:1 on a ${on} work, not ${SHAPE}:1`, { state: 'on', element: what === 'line' ? 'box' : what === 'turn' ? 'turn' : 'grip', box: at });
  } await tab.load(front, part, mode); }
  if (part in OWN_FILE && existsSync(join(UI, `each/${part}.check.mjs`))) { // what is asked of this one alone
    const { default: more } = await import(pathToFileURL(join(UI, `each/${part}.check.mjs`)).href);
    await more({ tab, part, mode, first, area, wide, tall, SCREEN, BESIDE_TILES, SHAPE, ROUND, DRAWN, SIGN_AREA, say, snap, contrast, states, tight, grow, whole, said, change, changed, greyed, fresh: () => tab.load(front, part, mode) });
    await tab.load(front, part, mode);
  }
  if (part === 'plan') { // four bars on the same days, each seen, and each told from the others with no colour; one in the hand, with its buttons; the list, and no work at all
    const sorts = ['done', 'late', 'rest', 'a point in time'], boxes = await tab.do('planIs', 'sorts'), seen = [];
    for (const b of boxes) seen.push(await tab.shot(grow(b, 0)));
    await tab.do('planIs', 'bare');
    for (const [i, b] of boxes.entries()) {
      const one = grow(b, 0), r = change(seen[i], await tab.shot(one), whole(one), SIGN_AREA);
      if (r < SHAPE - ROUND) say('contrast', `the bar has ${said(r)}:1, not ${SHAPE}:1`, { state: sorts[i], element: 'way', box: b });
      for (let n = 0; n < i; n++) if (greyed(seen[i], seen[n]) < DRAWN) say('state', `with no colour it looks as one that is ${sorts[n]}`, { state: sorts[i], element: 'way', box: b });
    }
    await tab.load(front, part, mode);
    for (const state of ['open', 'no work', 'held']) { // open: the word of one that is fixed is there too
      const row = await tab.do('planIs', 'row'), clip = grow(row, 0), still = await tab.shot(clip), words = await tab.do('planIs', state), now = await tab.do('words');
      for (const text of words) if (!now.some(w => w.text.toLowerCase().includes(text.toLowerCase()) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
      for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
      await contrast(now, area, state);
      if (state === 'held') {
        if (greyed(await tab.shot(clip), still) < DRAWN) say('state', 'with no colour it looks as the others', { state, element: 'bar', box: row });
        for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
        if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
        await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap(); await states(state); await tight(`, ${state}`);
      } else await snap();
      await tab.load(front, part, mode);
    }
  }
  if (part === 'chart') { // four lines and then the same as bars and as points, each seen, and each told from the others with no colour; a foot that is not 0; and what stands there while no number does. More rows at one place are the same point, larger: ui/tests/lib-chart.spec.ts
    for (const kind of ['line', 'bar', 'point']) { const lines = [], signs = await tab.do('chartIs', `four ${kind}s`); for (const [i, sign] of signs.entries()) {
      const one = grow(sign, 0), there = await tab.shot(one), gone = await tab.do('chartLine', i, false) && await tab.shot(one), r = change(there, gone, whole(one), SIGN_AREA); await tab.do('chartLine', i, true);
      if (r < SHAPE - ROUND) say('contrast', `${kind} ${i + 1} has ${said(r)}:1, not ${SHAPE}:1`, { state: 'rest', element: kind, box: sign });
      for (const [n, other] of lines.entries()) if (greyed(there, other) < DRAWN) say('state', `with no colour ${kind} ${i + 1} looks as ${kind} ${n + 1}`, { state: 'rest', element: kind, box: sign });
      lines.push(there);
    } await snap(); }
    await tab.load(front, part, mode);
    const plot = await tab.do('chartPlot'), rest = await tab.shot(grow(plot, 0)); await tab.page.mouse.move(plot.x + plot.w * .4, plot.y + plot.h / 2); await tab.do('chartPlot');
    if (changed(await tab.shot(grow(plot, 0)), rest, whole(grow(plot, 0))) < DRAWN) say('state', 'nothing shows which row is read', { state: 'a row is read', element: 'plot', box: plot });
    await tab.page.mouse.move(0, 0);
    const at = await tab.do('chartFoot'), foot = grow(at, 0), full = await tab.shot(foot); await tab.do('chartFoot', true);
    if (changed(await tab.shot(foot), full, whole(foot)) < DRAWN) say('state', 'the foot looks as one at 0', { state: 'scale not from 0', element: 'base', box: at });
    for (const state of ['scale not from 0', 'points along a scale', 'rows with no place', 'open', 'on its way', 'failed', 'no numbers']) {
      await tab.load(front, part, mode); const words = await tab.do('chartIs', state), now = await tab.do('words');
      if (words && !now.some(w => words.includes(w.text) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
      for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
      await contrast(now, area, state); await snap();
    }
    await tab.load(front, part, mode);
  }
  if (part === 'cells-to-edit') { // the price of the second row: open, wrong, on its way, saved, and not saved
    const signed = await tab.shot(area);
    await tab.do('unmarked', 'data-edits');
    if (changed(await tab.shot(area), signed, whole(area)) < DRAWN) say('state', 'no sign in the head says that one writes in this column', { state: 'rest', element: 'head' });
    await tab.load(front, part, mode);
    for (const state of ['editing', 'not valid', 'saving', 'saved', 'failed']) {
      const still = await tab.shot(area), { words, box } = await tab.do('cellIs', state), now = await tab.do('words'), clip = box;
      if (words && !now.some(w => w.text === words && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
      if (state !== 'saved' && changed(await tab.shot(area), still, clip) < DRAWN) say('state', 'the cell looks as before', { state, element: 'cell', box });
      for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
      await contrast(now, area, state);
      for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
      if (state === 'editing' && await tab.do('showsThrough')) say('state', 'the words of the cell show through the field', { state, element: 'cell', box });
      if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
      await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap(); if (state === 'editing') { await states(state); await tight(`, ${state}`); }
      const mark = { saving: 'aria-busy', failed: 'aria-invalid' }[state], marked = mark && await tab.shot(area);
      if (mark) { await tab.do('unmarked', mark); if (changed(await tab.shot(area), marked, box) < DRAWN) say('state', 'the cell looks as one that is saved', { state, element: 'cell', box }); }
      await tab.load(front, part, mode);
    }
  }
  if (part === 'work-table') { // on its way, failed and nothing here, with rows and with none; and the long words whole
    for (const [state, bare] of [['on its way', false], ['failed', false], ['whole words', false], ['on its way', true], ['failed', true], ['nothing here', true]]) {
      const name = `${state}${bare && state !== 'nothing here' ? ', no rows' : ''}`, words = await tab.do('tableIs', state, bare);
      if (words && !(await tab.do('words')).some(w => w.text === words && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state: name });
      for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state: name, element, box });
      await contrast(await tab.do('words'), area, name);
      for (const f of await tab.do('hits')) say('hit size', f.reason, { state: name, element: f.name, box: f.box });
      if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${name}, at ${screen} px`, element: f.name, box: f.box }); }
      await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap();
      if (bare) { await states(name); await tight(`, ${name}`); }
    }
    await tab.load(front, part, mode);
  }
  // the line for many: with nothing ticked, with a number of four digits and the whole list on offer, and with the page that has none
  if (['pick-rows', 'act-on-many'].includes(part)) {
    for (const [state, count] of [['none ticked', 0], ['all of the list', 1234]]) {
      const was = await tab.do('lineHigh'), words = await tab.do('many', count), now = await tab.do('lineHigh');
      if (Math.abs(was - now) > .5) say('fit', `the line is ${now} px high, and ${was} with some ticked: what is round it moves`, { state, element: 'said' });
      if (!(await tab.do('words')).some(w => w.text === words && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
      for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
      await contrast(await tab.do('words'), area, state);
      for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
      if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
      await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap();
      await states(state); await tight(`, ${state}`);
      await tab.load(front, part, mode);
    }
  }
  if (part === 'grey-forms') { // each block and each line is seen on the ground
    const drawn = await tab.shot(area), list = await tab.do('greys');
    await tab.do('greyless');
    const none = await tab.shot(area);
    for (const { name: element, box } of list) if (changed(drawn, none, inClip(box, tileClip)) < DRAWN) { say('state', 'nobody sees where it stands', { state: 'at work', element, box }); break; }
    await tab.load(front, part, mode);
  }
  if (['progress', 'waiting', 'grey-forms'].includes(part)) await ends(tab, part, tileClip, say, contrast, first);
  if (['state', 'history', 'large-number', 'error-page', 'used-space'].includes(part)) await kinds(tab, part, say);
  if (part === 'history') await failed(tab, tileClip, say, contrast, first, [wide, tall]);
  if (part === 'wide') await edges(tab, tileClip, say);
  if (part === 'theme') { const [a, b] = await tab.do('signs'); if (a === b) say('state', `it shows ${a} of its two signs in this mode: one says which light a tap brings`, { state: mode, element: 'theme' }); }
  if (PLAIN[part]) for (const f of await plain(tab, part, tileClip)) say(f.rule, f.reason, { state: f.state, element: f.name });
  const layer = LAYERS.includes(part), pictures = [picture];
  // beside the board the closed tile stands in each width too, before it opens
  if (layer && first && part in BESIDE) {
    for (const [screen, w, h] of tilesOf(part)) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, h); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `at ${screen} px`, element: f.name, box: f.box }); await snap(); }
    if (front.full) await otherReaders(tab, part, false, say, snap);
    await tab.page.setViewportSize(SCREEN); await tab.do('size', ...sizeOf(part));
  }
  if (layer) {
    const all = { x: 0, y: 0, ...SCREEN }, before = await tab.shot(all);
    await tab.do('foot', 100);
    if (part === 'reader') await tab.do('size', WIDTH, OPEN_HIGH.reader);
    await tab.do('open');
    const { name, box, shown } = await tab.do('layer'), after = await tab.shot(all);
    pictures.push(after);
    if (!shown || changed(after, before, box) < DRAWN) say('state', 'it is open, and nothing is seen', { state: 'open', element: name });
    if (MODALS.includes(part) || part === 'drawer') {
      const covers = box.x <= 0 && box.y <= 0 && box.w >= SCREEN.width && box.h >= SCREEN.height;
      const beside = [{ x: 0, y: 0, w: SCREEN.width, h: Math.max(box.y, 0) }, { x: 0, y: box.y + box.h, w: SCREEN.width, h: Math.max(0, SCREEN.height - box.y - box.h) }, // over it, under it, and for a drawer at a side: left and right
        { x: 0, y: 0, w: Math.max(box.x, 0), h: SCREEN.height }, { x: box.x + box.w, y: 0, w: Math.max(0, SCREEN.width - box.x - box.w), h: SCREEN.height }];
      if (!covers && beside.every(r => changed(after, before, r) < DRAWN)) say('state', `no backdrop: the page beside the ${part} looks as before`, { state: 'backdrop', element: name });
      for (const reason of await tab.do('scrolls')) say('fit', reason, { state: 'open', element: name });
    } else if (['toast', 'several-notes'].includes(part) && box.y + box.h > SCREEN.height - 100 + 1) say('fit', 'the note covers what the page keeps free at its foot (--foot)', { state: 'open', element: name });
    if (box.x < -1 || box.y < -1 || box.x + box.w > SCREEN.width + 1 || box.y + box.h > SCREEN.height + 1) say('fit', 'it goes out of the screen', { state: 'open', element: name });
    if (shown) {
      await contrast(await tab.do('words'), grow(box, 0), 'open');
      for (const f of await tab.do('hits')) say('hit size', f.reason, { state: 'open', element: f.name, box: f.box });
      await snap();
      area = all;
      await states('open');
      await tight(', open');
      if (part === 'several-notes') { // the newest is told from the one under it with no colour, though both say the same; and all of them are open
        const [one, two] = (await tab.do('twoNotes')).map(b => grow(b, -3)), low = Math.min(one.height, two.height) - 4, top = await tab.shot({ ...one, height: low }), apart = [];
        for (const down of [0, 1, 2, 3, 4]) apart.push(greyed(top, await tab.shot({ ...two, y: two.y + down - 2, height: low }))); // the line between two notes moves the words of the second one by a pixel: they are laid on each other. A height with half a pixel leaves the edges of the letters, some 80 pixels, so a hundredth of the note must differ
        if (Math.min(...apart) < one.width * low / 100) say('state', 'with no colour it looks as the others', { state: 'newest', element: 'note', box });
        const state = 'all open'; if (await tab.do('allNotes') !== 4) say('state', 'not all of them stand there', { state, element: 'rest' });
        const at = await tab.do('layer');
        if (at.box.y < -1 || at.box.y + at.box.h > SCREEN.height - 100 + 1) say('fit', 'it goes out of the screen, or over the foot of the page', { state, element: name });
        await contrast(await tab.do('words'), grow(at.box, 0), state);
        for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
        if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
        await snap();
      }
      if (part === 'small-question') {
        for (const f of await tab.do('danger')) if (f.rule === 'state') say('state', f.reason, { state: 'open', element: 'act' });
        for (const state of ['on its way', 'failed']) {
          const high = (await tab.do('layer')).box.h, line = await tab.do('outcome', state), at = await tab.do('layer'), now = await tab.do('words');
          if (!now.some(w => w.text === line && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state, element: name });
          if (state === 'on its way' && Math.abs(at.box.h - high) > .5) say('fit', 'the box gets another height while it is on its way: its buttons move', { state, element: name });
          await contrast(now, grow(at.box, 0), state);
          for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
          if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
          await snap();
        }
        await tab.do('outcome', '');
      }
      if (part === 'large-picture') for (const state of ['turned', 'on its way', 'failed']) { // a piece of it is in view until here, with the map
        if (state === 'turned') { const map = await tab.do('mapIs'), one = grow(map, 0), there = await tab.shot(one), gone = await tab.do('mapIs', false) && await tab.shot(one), r = change(there, gone, whole(one), SIGN_AREA); if (r < SHAPE - ROUND) say('contrast', `the piece in the map has ${said(r)}:1, not ${SHAPE}:1`, { state: 'near', element: 'seen', box: map }); }
        const line = await tab.do('pictureIs', state), now = await tab.do('words'), at = await tab.do('layer');
        if (!now.some(w => w.text === line && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state, element: name });
        for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
        await contrast(now, grow(at.box, 0), state);
        for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
        if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
        await snap();
      }
      if (part === 'pick-in-levels') { await tab.do('levelsAre', 'side by side'); await contrast(await tab.do('words'), all, 'side by side'); await states('side by side'); } // in the small window one level stands alone, and has no branch that is open
      if (part === 'pick-in-levels' || part === 'product-menu') for (const state of part === 'product-menu' ? ['all of them'] : ['one level', 'on its way', 'did not come']) { // one level alone with its way back, one that is on its way or did not come, and all products
        const line = part === 'product-menu' ? await tab.do('allProducts') : await tab.do('levelsAre', state), now = await tab.do('words'), at = await tab.do('layer');
        if (!now.some(w => w.text === line && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state, element: name });
        for (const { name: element, box } of (await tab.do('hiddenShown'))) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
        await contrast(now, grow(at.box, 0), state);
        for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
        if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
        await snap();
      }
      if (part === 'old-notes') { // a new one is told from one that was seen with no colour; and the box with nothing in it
        const one = grow(await tab.do('firstOldNote'), -3), was = await tab.shot(one);
        for (const state of ['seen', 'nothing yet']) {
          const line = await tab.do('oldNotesAre', state), now = await tab.do('words'), at = await tab.do('layer');
          if (state === 'seen' && greyed(await tab.shot(one), was) < 100) say('state', 'with no colour a new one looks as one that was seen', { state, element: 'note', box: one });
          if (!now.some(w => line.startsWith(w.text) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state, element: name });
          for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
          await contrast(now, grow(at.box, 0), state);
          for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
          if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
          await snap();
        }
      }
      if (part === 'commands') { // the lines under the list, and the marked command told from the others with no colour
        const box = await tab.do('firstCommand'), one = grow(box, 0), was = await tab.shot(one); await tab.do('markNext');
        if (greyed(await tab.shot(one), was) < one.width * one.height / 20) say('state', 'with no colour it looks as the others', { state: 'marked', element: 'option', box });
        for (const state of ['waits', 'none found', 'counted']) {
          const line = await tab.do('commandsAre', state), now = await tab.do('words'), at = await tab.do('layer');
          if (!line || !now.some(w => w.text === line && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state, element: name });
          for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
          await contrast(now, grow(at.box, 0), state);
          if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
          await snap();
        }
      }
      if (part === 'tour') { // the thing of a step is seen as it is, with a line round it; at the last step there is another button
        for (const [n, state] of [[2, 'a step about a thing'], [3, 'the last step']]) {
          await tab.do('closeTour'); const still = await tab.shot(all), thing = await tab.do('tourAt', n), now = await tab.shot(all), at = await tab.do('layer');
          if (changed(now, still, { x: Math.ceil(thing.x) + 1, y: Math.ceil(thing.y) + 1, w: Math.floor(thing.w) - 2, h: Math.floor(thing.h) - 2 }) > DRAWN) say('state', 'the thing that it speaks of does not look as before', { state, element: 'thing', box: thing });
          const line = change(now, still, { x: thing.x - 8, y: thing.y - 8, w: thing.w + 16, h: 4 }, SIGN_AREA);
          if (line < SHAPE - ROUND) say('contrast', `the line round the thing has ${said(line)}:1, not ${SHAPE}:1`, { state, element: 'thing', box: thing });
          for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
          await contrast(await tab.do('words'), grow(at.box, 0), state);
          for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
          if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
          await snap();
        }
      }
      if (part === 'text-editor') { // an address that is none
        const state = 'refused', line = await tab.do('editorIs', state), now = await tab.do('words'), at = await tab.do('layer');
        if (!now.some(w => line.startsWith(w.text) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state, element: name });
        for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
        await contrast(now, grow(at.box, 0), state); if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
        await snap();
      }
      if (PICKS.includes(part) || part === 'at-name') for (const [ask, state] of [['wait', 'waits'], ['none', 'none found']]) { // the words under the list
        await tab.do(ask, true);
        const now = await tab.do('words'), at = await tab.do('layer'), line = await tab.do('line', ask);
        if (!now.some(w => w.text === line && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state, element: name });
        await contrast(now, grow(at.box, 0), state);
        if (first) for (const f of await tab.do('layerFits')) say('fit', f.reason, { state, element: f.name, box: f.box });
        await snap(); await tab.do(ask, false);
      }
    }
  }
  if (part === 'drawer') { // and where it stands in the page
    await tab.do('size', WIDTH, OPEN_HIGH.drawer);
    if (!await tab.do('aside')) say('state', 'it is not there where it stands at the side', { state: 'side', element: 'drawer' });
    const at = { ...tileClip, height: OPEN_HIGH.drawer };
    await contrast(await tab.do('words'), at, 'side');
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state: 'side', element: f.name, box: f.box });
    for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, OPEN_HIGH.drawer); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `side, at ${screen} px`, element: f.name, box: f.box }); }
    await snap(); await tab.load(front, part, mode); await tab.do('open');
  }
  const touches = async state => { { const list = await tab.do('touches'); for (const [element, why, box] of list) say('picture', `it looks like a control and is none: ${why}`, { state, element, box }); if (list.length) await snap(); } };
  const styles = first ? { ...await stylesOf(tab), face: await tab.do('face'), dropped: tab.cdp ? front.dropped ??= await dropped(tab, front) : [] } : {};

  // the boxes do not know a mode
  if (first) {
    const fit = (list, state) => { for (const f of list) say('fit', f.reason, { state, element: f.name, box: f.box }); };
    for (const [screen, w, h] of layer && !(part in BESIDE) ? [[320, 288, 184], [390, 173, 184]] : tilesOf(part)) {
      await tab.page.setViewportSize({ width: screen, height: 600 });
      await tab.do('size', w, h);
      const at = `at ${screen} px`;
      if (!layer && !(part in BESIDE)) await touches(at);
      const opened = layer ? `open, ${at}` : at;
      for (const [names, words] of Object.entries(orderOf(part))) {
        const way = WAYS.find(w => words.startsWith(w));
        if (way === 'low at the left') { if (!await risesRight(tab)) say('order', `a tap at the right end gives no higher value than one at the left end: the contract says ${way}`, { state: at, element: names }); } else for (const f of await tab.do('order', names.split(', '), way, words.includes('on one line'))) say('order', f.reason, { state: opened, element: f.name, box: f.box });
      }
      if (layer) { fit(await tab.do('layerFits'), `open, ${at}`); await snap(); continue; }
      fit(await tab.do('fits'), at);
      await snap();
      if (part === 'disclosure' || part === 'questions') fit(await tab.do('openEach'), `open, ${at}`);
      if (part === 'grouped-list') fit(await tab.do('openGroups'), `open, ${at}`);
      if (part === 'slider' || part === 'slider-ticks') fit(await tab.do('range'), `maximum, ${at}`);
      if (part === 'field') { const m = await tab.do('errorMoves'); fit(m.fits, `not valid, ${at}`); if (m.px > 1) say('fit', `the field moves ${Math.round(m.px)} px when the error shows: keep a place for it`, { state: `not valid, ${at}`, element: 'input' }); }
      await snap();
      await tab.do('plain');
    }
    if (front.full) await otherReaders(tab, part, layer, say, snap);
    if (layer) {
      await tab.page.setViewportSize({ width: 320, height: 568 });
      await tab.do('size', 288, 184);
    }
  }

  for (const scene of job.scenes ?? []) if (scene !== 'not' && !met.has(scene)) say('script', `the part has no scene "${scene}": ${[...met].join(', ')}`);
  if (!tab.cdp) { for (const n of tab.noise) say(n.rule, n.reason); return { faults, pictures, portrait, ...styles }; }

  // motion, for a person who asked for less of it: time nearly stands, so the shortest transition is still there when it is read
  if (layer || front.script) await tab.load(front, part, mode);
  if (layer && first && !(part in BESIDE)) { // the closed tile of a sheet or a note, before it opens again
    for (const [screen, w, h] of part === 'sheet' ? [...TILES.slice(0, 3), ...TALL] : TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, h); await touches(`at ${screen} px`); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', ...sizeOf(part));
  }
  await tab.page.emulateMedia({ reducedMotion: 'reduce' });
  await tab.cdp.send('Animation.setPlaybackRate', { playbackRate: .01 });
  await tab.do('still', false);
  const told = new Set(), once = m => { const k = `${m.name} ${m.property}`; return !told.has(k) && !!told.add(k); };
  const moves = async (state, element, now) => { for (const m of (now ?? await tab.do('moving')).filter(once)) say('motion', `${m.property} moves for ${m.ms} ms with prefers-reduced-motion`, { state, element: m.name || element }); };
  await moves('rest');
  const walk = async () => {
    for (const { id, states: list, name } of await tab.do('find')) for (const state of list) {
      const forced = ['hover', 'pressed', 'dragging'].includes(state), [, on] = await tab.all(['apply', id, state], [forced ? 'cell' : 'moving']);
      if (forced) await tab.force(id, state);
      await moves(state, name, forced ? undefined : on); await snap(); await tab.free();
      await moves(state, name, (await tab.all(['clear', id], ['moving']))[1]);
    }
  };
  await walk();
  if (layer) { await tab.do('open'); await moves('open'); await walk(); }
  await tab.cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
  const silent = await drawings(tab, job, say, snap);
  for (const n of tab.noise) say(n.rule, n.reason);
  await snap();
  return { faults, pictures, portrait, seen, silent, ...styles };
}

/** The ends of a wait, and a way with no known end: each is drawn in its own way, and its words are there. The wait itself is the tile as it opens. */
async function ends(tab, part, clip, say, contrast, first) {
  const work = await tab.shot(clip), seen = {};
  for (const [is, element] of [['done', 'done'], ['failed', 'failed']]) {
    await tab.do('end', is);
    const now = await tab.shot(clip), words = await tab.do('words'), line = await tab.do('line', element);
    seen[is] = now;
    if (changed(now, work, whole(clip)) < DRAWN) say('state', 'the paint is the same as at work', { state: is, element: part });
    if (part === 'progress' || is === 'failed') { if (!words.some(w => w.text === line && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state: is, element }); } else if (words.some(w => w.rect.w > 2 && w.rect.h > 2)) say('state', 'words are seen, and what was waited for is there', { state: is, element });
    await contrast(words, clip, is);
    if (first && (part === 'progress' || is === 'failed')) for (const f of await tab.do('fits')) say('fit', f.reason, { state: is, element: f.name, box: f.box }); // a line of 1 px is heard and not seen
  }
  // with no words and no colour: the bars alone, each stopped at the same place
  if (part === 'progress') for (const [is, other] of [['work', 'failed'], ['work', 'unknown'], ['failed', 'unknown']]) {
    const bars = []; for (const one of [is, other]) { const box = await tab.do('barOf', one); bars.push(await tab.shot(box)); }
    if (greyed(...bars) < DRAWN) say('state', `the bar looks as the one that is ${is === 'work' ? 'at work' : is}`, { state: other === 'unknown' ? 'no known end' : other, element: 'bar' });
  }
  await tab.do('end', 'work');
}

const SIGN_AREA = 24; // pixels: so much of a sign has its contrast
/** The six kinds of a state, the four of a message, the marks of a history, the five ways of a trend, the three of an error page, the three lines of a used space: each has a sign, one sees it, and no two signs have one form. The colours are out of it: a sign counts as ink on its ground. */
async function kinds(tab, part, say, asks = { 'large-number': [['states'], ['fifth']], 'error-page': [['pageIs', 'missing'], ['pageIs', 'closed'], ['pageIs', 'fault']], 'used-space': [['states'], ['tooMuch']] }[part] ?? [['states']]) {
  const signs = [], broken = part === 'state' ? await tab.do('broken') : [], element = { state: 'state', history: 'event', 'large-number': 'trend', 'error-page': 'sign', 'used-space': 'said' }[part] ?? 'message';
  if (broken.length) say('fit', `in a narrow column these words break into letters: ${broken.join(', ')}`, { state: 'narrow', element: 'state' });
  for (const ask of asks) for (const { kind, box } of await tab.do(...ask)) {
    const img = box.w > 4 ? await tab.shot(grow(box, 0)) : null, own = img && Array.from({ length: img.w * img.h }, (_, i) => ratio(at(img, i % img.w, Math.floor(i / img.w)), at(img, 0, 0))).sort((a, b) => b - a), strong = own?.[SIGN_AREA - 1] ?? 1;
    if (strong < 1.2) { say('missing', 'it has no sign: its words alone say it', { state: kind, element, box }); continue; }
    if (strong < SHAPE - ROUND) say('contrast', `its sign has ${said(strong)}:1, not ${SHAPE}:1`, { state: kind, element, box });
    const form = shape(img), twin = signs.find(s => differs(s.form, form) < 40);
    if (twin) say('state', `its sign has the form of ${twin.kind}: with no colour nobody can tell them apart`, { state: kind, element, box });
    signs.push({ kind, form });
  }
  if (part === 'large-number') await tab.do('fifth', false);
}

/** More of a history did not come: its words are there, and they fit. */
async function failed(tab, clip, say, contrast, first, size) {
  await tab.do('end', 'failed');
  const words = await tab.do('words'), line = await tab.do('line', 'failed');
  if (!words.some(w => w.text === line && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state: 'failed', element: 'failed' });
  await contrast(words, clip, 'failed');
  if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, size[1]); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `failed, at ${screen} px`, element: f.name, box: f.box }); }
  await tab.page.setViewportSize(SCREEN); await tab.do('size', ...size); await tab.do('end', 'done');
}

/** A finger near the left end of a slider, then near its right end. */
async function risesRight(tab) {
  const at = [];
  for (const side of [.15, .85]) { const { x, y, w, h } = await tab.do('thumb'); await tab.page.mouse.click(x + w * side, y + h / 2); at.push((await tab.do('thumb')).at); }
  await tab.do('thumb', true);
  return at[1] > at[0];
}

/** The share of a drawing that stands in the middle of its control, .6 of it each way. */
const amid = ({ own }, { w, n }, r) => own.filter(i => { const at = i / n, x = at % w, y = Math.floor(at / w); return Math.abs(x - r.x - r.w / 2) < r.w * .3 && Math.abs(y - r.y - r.h / 2) < r.h * .3; }).length / own.length;

/** The pictures of a part: which are in a control, which look like one, and which say nothing (these come back). On a phone in both modes; in the tile of a wide screen, which can show more, in the first mode. */
async function drawings(tab, { front, part, mode, first }, say, snap) {
  if (part in BESIDE) return []; // not on the board: a person never sees it beside the others
  const silent = [], near = (a, b) => a.x - 6 <= b.x + b.w && b.x - 6 <= a.x + a.w && a.y - 6 <= b.y + b.h && b.y - 6 <= a.y + a.h;
  const large = b => Math.max(b.w, b.h) > PICTURE && Math.min(b.w, b.h) > LINE, layer = ['sheet', 'toast'].includes(part), [wide, high] = sizeOf(part);
  const passes = [{ screen: SCREEN.width, w: wide, h: high }, ...first && !(part in FORM) ? [{ screen: 1920, w: part === 'sheet' ? 283 : 595, h: part === 'sheet' ? 454 : 221 }] : [], ...layer ? [{ open: true }] : []];
  for (const { open = false, screen, w, h } of passes) {
    await tab.load(front, part, mode);
    if (open) await tab.do('open'); else if (screen !== SCREEN.width) { await tab.page.setViewportSize({ width: screen, height: SCREEN.height }); await tab.do('size', w, h); }
    const state = open ? 'open' : `at ${screen} px`, clip = open ? { x: 0, y: 0, ...SCREEN } : { ...AT, width: w, height: h }, list = await tab.do('drawings');
    if (!list.length) continue;
    if (open && first) { const list = await tab.do('touches'); for (const [element, why, box] of list) say('picture', `it looks like a control and is none: ${why}`, { state, element, box }); if (list.length) await snap(); }
    await tab.do('without', null);
    const bare = await tab.view('bare', clip), seen = [];
    for (const d of list) {
      await tab.do('without', d.id);
      const paint = drawnAt(bare, await tab.view('bare', clip), inClip({ x: d.reach.x - 12, y: d.reach.y - 12, w: d.reach.w + 24, h: d.reach.h + 24 }, clip));
      if (paint.box && !paint.faint) seen.push({ ...d, ...paint, says: false });
    }
    await tab.do('without', null);
    const count = seen.length && await tab.do('readings');
    for (let i = 0; i < count; i++) {
      await tab.do('reading', i);
      const now = await tab.view('bare', clip);
      for (const d of seen) { const part = share(d.own, bare, now); if (part >= SAYS || part * d.own.length >= TOLD) d.says = true; }
      await tab.do('reading', null);
    }
    // in a control. The same drawing in the next switch says what this one can say
    const told = new Set(), tell = (d, reason) => { const element = `${d.control} ${d.name}`; if (!told.has(element)) say('picture', `a picture of ${d.box.w} by ${d.box.h} px is in a control${reason}`, { state, element, box: { ...d.box, x: d.box.x + clip.x, y: d.box.y + clip.y } }); told.add(element); };
    for (const d of seen.filter(d => d.control && large(d.box))) {
      // the key itself can be drawn: a solid thing as large as the control
      if (d.own.length > d.box.w * d.box.h * .6 && d.box.w * d.box.h > d.home.w * d.home.h * .6) continue;
      if (d.box.w > d.home.w * .8 && d.box.h > d.home.h * .8 && amid(d, bare, inClip(d.home, clip)) < .05) continue; // corners or ticks all round, and the middle is free: that is its frame
      if (d.kind === 'item') { if (!silent.some(o => o.kind === 'item' && o.screen === screen)) silent.push({ part, name: d.name, kind: d.kind, screen }); } // low, mid, high: the one place for a picture in a control, and it is one of the three
      else if (!OWN.includes(d.kind)) tell(d, `: a word and a mark of ${PICTURE} px at the most`);
      else if (!seen.some(o => o.name === d.name && o.kind === d.kind && o.says)) tell(d, ', and says nothing about it');
    }
    // beside the controls: what touches is one picture
    const groups = [];
    for (const d of seen.filter(d => !d.control)) {
      const touching = groups.filter(g => g.some(o => near(o.box, d.box)));
      groups.push([...touching.flat(), d]);
      for (const g of touching) groups.splice(groups.indexOf(g), 1);
    }
    for (const g of groups) if (g.some(d => large(d.box)) && !g.some(d => d.says)) silent.push({ part, name: g.reduce((a, d) => d.own.length > a.own.length ? d : a).name, open, screen });
    await snap();
  }
  return silent;
}

/** The frame of a wide drawing: at the side with more there is a mark, and none when all is in view. With no words, and without the drawing that moves. */
async function edges(tab, clip, say) {
  const bare = async more => { await tab.do('more', more); return tab.view('bare', clip); }, none = await bare(null), half = (img, side) => changed(none, img, { x: side * clip.width / 2, y: 0, w: clip.width / 2, h: clip.height });
  for (const [more, left, right] of [['r', false, true], ['l', true, false], ['lr', true, true]]) {
    const img = await bare(more), has = [half(img, 0) >= DRAWN, half(img, 1) >= DRAWN];
    if (has[0] !== left || has[1] !== right) say('state', `the edge says that there is more ${has[0] ? has[1] ? 'on both sides' : 'at the left' : has[1] ? 'at the right' : 'nowhere'}`, { state: { r: 'more at the right', l: 'more at the left', lr: 'more on both sides' }[more], element: 'wide' });
  }
  await tab.do('more', 'r');
}

/** The cells that stay while the box of a table scrolls: they are there, they do not move, and nothing shows through. cells: [what, how far to the side, how far down]. */
async function under(tab, cells, say) {
  for (const [name, x, y] of cells) {
    await tab.do('scroll', x ? 1 : 0, y ? 1 : 0);
    const at = await tab.do('stays', name);
    if (!at) { say('scrolled', `${name} is not there`); continue; }
    const before = await tab.shot(grow(at, 0));
    await tab.do('scroll', x, y);
    const now = await tab.do('stays', name);
    if (!now || Math.abs(now.x - at.x) > 1 || Math.abs(now.y - at.y) > 1) say('scrolled', `${name} goes away with the rows`);
    else if (changed(before, await tab.shot(grow(at, 0)), whole(grow(at, 0))) >= DRAWN) say('scrolled', `the rows show through ${name}: give it a ground`);
  }
}

/** What only the parts of a form have: a mark of its size, a sign for each kind, a danger that has a form of its own, a table that keeps its head and its names. */
async function plain(tab, part, clip) {
  const faults = [], say = (rule, state, reason, name) => faults.push({ rule, state, reason, name });
  if (part === 'checkbox' || part === 'radio') for (const m of await tab.do('marks')) if (m.w < 23.5 || m.w > 28.5 || m.h < 23.5 || m.h > 28.5) say('mark size', 'rest', `the mark is ${Math.round(m.w)} by ${Math.round(m.h)} px, not 24 to 28`, m.name);
  if (part === 'checkbox') {
    // on, off and some of them are three pictures with no colour
    const grey = [];
    for (const state of ['off', 'on', 'some']) { const box = await tab.do('leader', state); grey.push(grain(await tab.shot(grow(box, 0)))); }
    for (const [i, j, what] of [[0, 1, 'on and off'], [1, 2, 'on and some of them'], [0, 2, 'off and some of them']]) if (differs(grey[i], grey[j]) < DRAWN) say('state', 'no colour', `${what} are one picture with no colour`, 'box');
  }
  if (part === 'alert') {
    const kinds = await tab.do('kinds'), signs = [];
    for (const k of kinds) { if (!k.sign) { say('missing', k.kind, 'it has no sign', 'alert'); signs.push(null); continue; } signs.push(shape(await tab.shot(grow(k.sign, 0)))); }
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (signs[i] && signs[j] && differs(signs[i], signs[j]) < 40) say('state', kinds[j].kind, `its sign has the form of ${kinds[i].kind}: with no colour nobody can tell them apart`, 'alert');
  }
  if (part === 'danger') for (const f of await tab.do('danger')) say(f.rule, 'rest', f.reason, 'act');
  if (part === 'link') for (const reason of await tab.do('links')) say('state', 'rest', reason, 'link');
  if (part === 'table') {
    for (const f of await tab.do('columns')) say('fit', 'rest', f, 'grid');
    // the rows go under the head and under the names: what is there must not change when the box scrolls
    await tab.page.setViewportSize(SCREEN); await tab.do('size', 260, 200);
    await under(tab, [['the head', 0, 60], ['the first column', 60, 0]], (state, reason) => say('fit', state, reason, 'grid'));
    // the focus mark of the box is whole: on each side, over the head and the names too
    await tab.do('scroll', 0, 0);
    const box = await tab.do('scroller', false), clip = grow(box, 6), rest = await tab.shot(clip);
    await tab.do('scroller', true);
    const ring = await tab.shot(clip), r = inClip(box, clip), band = 14;
    for (const [side, part_, long] of [['top', { ...r, y: r.y - 6, h: band + 6 }, r.w], ['bottom', { ...r, y: r.y + r.h - band, h: band + 6 }, r.w], ['left', { ...r, x: r.x - 6, w: band + 6 }, r.h], ['right', { ...r, x: r.x + r.w - band, w: band + 6 }, r.h]])
      if (changed(ring, rest, part_) < long * .8) say('focus', 'focus of the box', `the focus mark of the box is not whole: its ${side} side is under the head, the names or the rows`, 'table');
    await tab.do('scroller', false);
    await tab.do('size', 358, PLAIN.table);
  }
  return faults;
}
/** A picture as its light alone, in the size of 24 by 24; and as its form alone: what is ink and what is ground. */
function grain(img) { const out = []; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) out.push(light(at(img, Math.floor((x + .5) * img.w / 24), Math.floor((y + .5) * img.h / 24)))); return out; }
function shape(img) { const g = grain(img), low = Math.min(...g), high = Math.max(...g), ground = g[0], mid = (low + high) / 2; return g.map(v => (v > mid) === (ground > mid) ? 0 : 1); }
const differs = (a, b) => a.filter((v, i) => Math.abs(v - b[i]) > .08).length;

// ---- two looks that are too alike ----------------------------------------------------------------------------------------------------------------
/** The share of the styles that are equal, of those that one of the two looks sets: what the browser gives to both says nothing. */
export function alike(a, b, without = []) {
  let same = 0, all = 0;
  const out = new Set(without.map(n => a.names?.indexOf(n)));
  for (const el in a.styles) a.styles[el].forEach((v, i) => {
    if (out.has(i)) return;
    const w = b.styles[el]?.[i];
    if (v === a.base[el]?.[i] && w === b.base[el]?.[i]) return;
    all++; if (v === w) same++;
  });
  return all ? same / all : 1;
}

// a tint has another face, and with it other widths: they say nothing about the drawing
const OF_THE_FACE = ['fontFamily', 'width', 'height', 'lineHeight', 'letterSpacing'];
const inside = folder => ['fronts', 'concepts'].some(d => dirname(folder) === join(UI, d));
const lookFolders = d => readdirSync(d).map(n => join(d, n)).filter(f => existsSync(join(f, 'app.toml')));

// ---- all of it ---------------------------------------------------------------------------------------------------------------------------------------
const key = f => [f.look, f.part ?? '', f.element ?? '', f.state ?? '', f.rule].join(' | ');
export const lineFor = f => [f.look.padEnd(5), (f.part ?? '-').padEnd(10), (f.mode ?? '-').padEnd(10), (f.state ?? '-').padEnd(14), `${f.rule}:`, f.element ? `${f.element}: ${f.reason}` : f.reason].join('  ');
/** One line for a fault that is in both modes, and one for the same fault at five widths. */
function merge(faults) {
  const lines = new Map();
  for (const f of faults) {
    const wide = f.state?.match(/^(.*?)(?:, )?at (\d+) px$/), k = JSON.stringify([f.look, f.part, f.element, wide ? wide[1] : f.state, f.rule, f.reason.replace(/-?[\d.]+(?=:1,| px\b| by )/g, '#')]), old = lines.get(k);
    if (!old) { lines.set(k, { ...f, modes: new Set([f.mode].filter(Boolean)), widths: wide ? [+wide[2]] : [], at: wide?.[1] }); continue; }
    if (f.mode) old.modes.add(f.mode);
    if (wide && !old.widths.includes(+wide[2])) old.widths.push(+wide[2]);
    const n = r => parseFloat(r.reason.match(/([\d.]+):1,/)?.[1]);
    if (n(f) < n(old)) old.reason = f.reason;
  }
  return [...lines.values()].map(({ modes, widths, at, ...f }) => ({ ...f, mode: modes.size ? [...modes].sort().reverse().join('+') : undefined, state: widths.length ? `${at ? `${at}, ` : ''}at ${widths.sort((a, b) => a - b).join(', ')} px` : f.state }));
}

/** The test runner writes a step and reads the stack for each call to the browser, and so does Playwright alone: a run makes hundreds for each part. In here they are one call, as those that Playwright makes inside of its own.
    The browser gets the same calls. A Playwright without this name runs them as before, only slower. */
export const asOneStep = (browser, run) => browser._wrapApiCall ? browser._wrapApiCall(run, { internal: true }) : run();
/** `all`: what a look from outside needs that no test of this repo holds: the instruments, WebKit, the looks of this repo beside it. `siblings`: compare with the looks beside it, or only with those of a list. `beside`: compare with these folders, and with no other. `page`: each fault gets its picture. `chrome: false`: WebKit alone, for a machine that has no other. `scenes`: for the tests, the scenes whose controls are walked through, by name, or all but some: ['not', 'rail']. `undrawn`: the list of what these looks do not draw yet, in the place of theirs in ui/lib/undrawn.json. `jobs`: a tab waits most of its time for the next frame of the screen, 60 in a second, and two for each picture: so three of them share a processor. */
export async function check(folders, { parts: only, jobs = Math.min(12, Math.max(2, 3 * cpus().length)), siblings = true, beside: near, modes = MODES, browser: given, all = false, page = false, webkit: safari = all, chrome = true, undrawn, scenes } = {}) {
  const began = Date.now(), { parts: own, faults } = contract(), standard = [...own, ...Object.keys(FORM).filter(p => only?.includes(p) || folders.some(f => existsSync(join(f, 'theme.css')) || existsSync(join(f, 'markup', `${p}.html`))))], known = [...standard, ...INSTRUMENTS], notes = [], wanted = only ?? (all ? known : standard);
  if (only?.some(p => !known.includes(p))) throw new Error(`no such part: ${only.filter(p => !known.includes(p)).join(', ')}`);
  const parts = standard.filter(p => wanted.includes(p)), played = INSTRUMENTS.filter(p => wanted.includes(p));
  for (const f of folders) if (!existsSync(f)) throw new Error(`no such folder: ${f}`);
  const twice = folders.map(f => basename(resolve(f))).find((n, i, list) => list.indexOf(n) !== i);
  if (twice) throw new Error(`two folders have the name ${twice}: look at one after the other`);
  const fronts = folders.map(f => readFront(resolve(f), parts, all || inside(resolve(f)), undrawn)), names = new Set(fronts.map(f => f.folder));
  for (const front of fronts) readInstruments(front, played, notes);
  // a new look is compared with the looks that are there, also when they are not asked for; one from outside with those of this repo too
  const beside = new Set(fronts.map(f => dirname(f.folder)));
  if (all) for (const d of ['fronts', 'concepts']) if (existsSync(join(UI, d))) beside.add(join(UI, d));
  const others = (near ?? (siblings && only === undefined ? [...beside].flatMap(lookFolders).filter(d => !names.has(d) && (siblings === true || siblings.includes(basename(d)))) : [])).map(f => readFront(resolve(f), parts));
  const tmp = mkdtempSync(join(tmpdir(), 'front-check-')), results = new Map(), launch = () => chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}).catch(e => { throw new Error(/Executable doesn't exist/.test(e.message) ? 'there is no Chromium here. `npx playwright install chromium` in the folder of the toolkit brings it. Is there one already? Then: export VERIFY_CHROMIUM=<its path>' : e.message); });
  let shares = [];
  try {
    await Promise.all([...fronts, ...others].map(f => readTokens(f, tmp)));
    const list = [], second = [];
    // a look beside these is here to be compared, so only with what one of these draws: a part that none of them has is held against nothing
    const drawn = new Set(parts.filter(part => fronts.some(f => !f.broken.has(part) && f.css?.trim())));
    for (const front of [...fronts, ...others]) for (const part of parts) {
      if (front.broken.has(part) || !front.css?.trim() || others.includes(front) && !drawn.has(part)) continue;
      if (others.includes(front)) chrome && list.push({ front, part, mode: MODES[0], stylesOnly: true });
      else if (chrome) for (const mode of modes) list.push({ front, part, mode, first: mode === MODES[0], page, scenes });
      if (!others.includes(front) && safari) second.push({ front, part, mode: MODES[0], first: true, page, engine: 'WebKit' });
    }
    for (const front of fronts) for (const part of played) if (front.played[part] && front.css?.trim()) {
      if (chrome) for (const mode of modes) list.push({ front, part, mode, first: mode === MODES[0], page, does: instrument });
      if (safari) second.push({ front, part, mode: MODES[0], first: true, page, engine: 'WebKit', does: instrument });
    }
    // the long ones first, so that no worker ends alone
    const weight = p => INSTRUMENTS.includes(p) ? 0 : ['button', 'edit-list', 'reader', 'drawer', 'choice', 'toast', 'sheet', 'field', 'tabs', 'slider', 'disclosure'].indexOf(p) + 1 || 20;
    list.sort((a, b) => weight(a.part) - weight(b.part));
    const inOrder = [...list, ...second];
    const work = (list, browser) => asOneStep(browser, async () => {
      let tab = await Tab.open(browser);
      for (let job = list.shift(); job; job = list.shift()) {
        const { look: name } = job.front;
        // one that hangs costs its own time and not that of all
        let late; const limit = new Promise((_, no) => { late = setTimeout(no, 90_000, new Error('it was not ready after 90 s')); });
        try { const r = await Promise.race([(job.does ?? look)(tab, job), limit]); job.faults = r.faults; if (!job.engine) results.set(`${job.front.folder} ${job.part} ${job.mode}`, r); }
        catch (e) { job.faults = [{ look: name, part: job.part, mode: job.mode, rule: 'script', reason: `the part could not be checked: ${String(e.message).split('\n')[0]}` }]; if (/90 s/.test(e.message)) { await tab.page.context().close().catch(() => {}); tab = await Tab.open(browser); } else { tab.touch(); await tab.page.goto('about:blank').catch(() => {}); } }
        clearTimeout(late);
        // a look that is only here to be compared has no faults in this run
        if (job.stylesOnly && job.faults.length) { notes.push(`${name}, ${job.part}: not compared, for it does not start`); job.faults = []; }
      }
      await tab.page.context().close();
    });
    const own = safari === true ? await webkit.launch().catch(() => null) : safari || null;
    if (safari && !own) { second.length = 0; notes.push('not looked at in WebKit, the browser of an iPhone: it is not on this machine. `npx playwright install webkit` in the folder of the toolkit brings it, then run this again'); }
    // one browser for each processor, and its tabs share it: one for each tab costs about a tenth more time, for the same pictures
    const tabs = Math.min(jobs, list.length), mine = [];
    try {
      // one that does not start ends the run, and those that did start are closed: an open browser keeps the process alive
      const started = given ? [] : await Promise.allSettled(Array.from({ length: Math.min(tabs, cpus().length) }, async () => mine.push(await launch()))), failed = started.find(s => s.reason);
      if (failed) throw failed.reason;
      const browsers = given ? [given] : mine;
      await Promise.all([...Array.from({ length: tabs }, (_, n) => work(list, browsers[n % browsers.length])), ...own ? [work(second, own)] : []]);
    } finally { await Promise.all([...mine, ...safari === true && own ? [own] : []].map(b => b.close())); }
    // in the order of the list, not of the clock: two runs say the same
    const said = new Set(), at = f => [f.look, f.part, f.element, f.rule].join('|');
    for (const job of inOrder) for (const f of job.faults ?? []) if (!job.engine) { faults.push(f); said.add(at(f)); } else if (!said.has(at(f))) faults.push({ ...f, reason: `in WebKit: ${f.reason}` });

    for (const front of fronts) {
      faults.push(...front.faults);
      if (!front.tokens) continue;
      const get = (part, mode) => results.get(`${front.folder} ${part} ${mode}`)?.pictures;
      const ready = [...parts, ...played].filter(p => get(p, 'light') && get(p, 'dark'));
      const same = ready.filter(p => get(p, 'light').every((a, i) => changed(a, get(p, 'dark')[i], { x: 0, y: 0, w: a.w, h: a.h }) < DRAWN));
      if (same.length && same.length === ready.length) faults.push({ look: front.look, rule: 'mode', reason: 'light and dark are the same: one mode is missing' });
      else for (const part of same) faults.push({ look: front.look, part, rule: 'mode', state: 'mode', reason: 'light and dark are the same picture: one mode is not drawn' });
    }
    // an open sheet and an open note are measured on a phone, and a person meets them on each screen
    for (const front of fronts) for (const mode of modes) for (const screen of mode === modes[0] ? [SCREEN.width, 1920] : [SCREEN.width]) {
      const silent = parts.flatMap(p => results.get(`${front.folder} ${p} ${mode}`)?.silent ?? []).filter(d => d.open || d.screen === screen);
      if (silent.length > PICTURES) faults.push({ look: front.look, mode, state: `at ${screen} px`, rule: 'picture', reason: `${silent.length} pictures say nothing about a value or a state, not ${PICTURES} at the most: ${silent.map(d => `${d.part}${d.open ? ' (open)' : ''} ${d.name}`).join(', ')}` });
    }
    // a rule that the browser does not know is dropped without a word
    for (const front of fronts.filter(f => f.full)) for (const { file, line, bad } of parts.map(p => results.get(`${front.folder} ${p} ${modes[0]}`)?.dropped).find(Boolean) ?? []) faults.push({ look: front.look, rule: 'dropped', reason: `${file}:${line} the browser does not know the selector "${bad}", and leaves the whole rule out` });
    if (all) for (const front of fronts.filter(f => f.tokens)) {
      const { asked, found } = parts.map(p => results.get(`${front.folder} ${p} ${modes[0]}`)?.face).find(Boolean) ?? { asked: [] };
      if (asked.length && found !== asked[0]) notes.push(`${front.look}: the typeface "${asked[0]}" is not on this machine. The words were measured in ${found ? `"${found}"` : 'a general one of the browser'}: on another machine they can be wider`);
    }
    shares = compare(fronts, others, parts, results, faults, notes, all, only === undefined);
    if (page && faults.some(f => f.twin)) {
      const browser = given ?? await launch(), tab = await Tab.open(browser);
      for (const f of faults) if (f.twin) { await tab.load(f.twin, f.part, MODES[0]); f.beside = { look: f.twin.look, png: (await tab.png(grow(await tab.do('cell'), 0), 2)).toString('base64') }; }
      await tab.page.context().close(); if (!given) await browser.close();
    }
    for (const f of faults) delete f.twin;
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  // what a look leaves the same on purpose is no fault; a line that covers nothing goes
  const kept = [];
  for (const front of fronts) { front.unused = new Set(Object.keys(front.purpose)); front.met = new Set(); }
  for (const f of faults) {
    const front = fronts.find(x => x.look === f.look), name = `${f.part}.${f.state}`;
    if (front && ['state', 'mode'].includes(f.rule) && front.purpose[name]) front.unused.delete(name); else if (front && f.state && front.undrawn.has(name)) front.met.add(name); else kept.push(f);
  }
  // a state that is on the list and has no fault is drawn: the line goes. The dense size has no such line: there the check looks for it in the CSS
  for (const front of fronts) for (const name of front.undrawn) { const [part, state] = [name.split('.')[0], name.split('.').slice(1).join('.')]; if (state && state !== 'dense' && parts.includes(part) && !front.broken.has(part) && !front.met.has(name)) kept.push({ look: front.look, part, state, rule: 'undrawn', reason: `it is drawn: take "${name}" out of the list of ${front.look} in ui/lib/undrawn.json` }); }
  for (const front of fronts) {
    if (front.lacks.length) notes.push(`${front.look} does not draw ${front.lacks.join(', ')}`);
    if (front.undrawn.size) notes.push(`${front.look} does not draw yet: ${[...front.undrawn].map(n => n.startsWith('*.') ? `${n.slice(2)}, of all parts` : n).join('; ')}`);
    for (const name of front.undrawn) if (name !== '*.dense' && !known.includes(name) && !statesOf(name.split('.')[0]).filter(Boolean).includes(name.split('.').slice(1).join('.'))) kept.push({ look: front.look, rule: 'undrawn', reason: `"${name}" is no part and no state of a contract: ui/lib/undrawn.json` });
  }
  for (const front of fronts) for (const name of front.unused) {
    const [part, state] = [name.split('.')[0], name.split('.').slice(1).join('.')];
    if (parts.includes(part) && !front.broken.has(part) && !kept.some(f => f.look === front.look && f.rule === 'same_on_purpose' && f.part === part && f.state === state)) kept.push({ look: front.look, part, state, rule: 'same_on_purpose', reason: 'the state is drawn: take the line out of app.toml' });
  }
  const order = f => [fronts.findIndex(x => x.look === f.look), f.part ? known.indexOf(f.part) : -1];
  const out = merge(kept).sort((a, b) => order(a)[0] - order(b)[0] || order(a)[1] - order(b)[1]);
  const portraits = page ? fronts.flatMap(front => [...parts, ...played].flatMap(part => modes.map(mode => ({ look: front.look, part, mode, png: results.get(`${front.folder} ${part} ${mode}`)?.portrait })))).filter(p => p.png) : undefined;
  const states = page ? fronts.flatMap(front => [...parts, ...played].map(part => ({ look: front.look, part, seen: results.get(`${front.folder} ${part} ${modes[0]}`)?.seen ?? [] }))) : undefined;
  return { looks: fronts.map(f => f.look), parts: [...parts, ...played.filter(p => fronts.some(f => f.played[p]))], faults: out, alike: shares, notes, full: fronts.every(f => f.full), ...page && { portraits, states, folders: Object.fromEntries(fronts.map(f => [f.look, f.folder])) }, seconds: (Date.now() - began) / 1000 };
}

/** Each look beside each other one. Most parts are those of one other look: that is a tint of it, in other colours or another face, and it is said one time and in words. */
function compare(fronts, others, parts, results, faults, notes, all, whole) {
  // whole: all parts were looked at. From two of them nobody can say that a look is a tint
  const shares = [], every = [...fronts, ...others], of = (front, part) => results.get(`${front.folder} ${part} ${MODES[0]}`);
  for (const [i, front] of fronts.entries()) {
    const near = [];
    for (const other of every.filter((o, j) => j > i)) {
      const found = parts.map(part => ({ part, a: of(front, part), b: of(other, part) })).filter(p => p.a?.styles && p.b?.styles).map(({ part, a, b }) => ({ part, share: alike(a, b), drawn: alike(a, b, OF_THE_FACE) }));
      for (const { part, share } of found) shares.push({ looks: [front.look, other.look], part, share: +share.toFixed(2) });
      near.push({ other, found, same: found.filter(f => f.drawn > ALIKE).length });
    }
    // a look of this repo is no tint: there each part that is alike is a fault of its own
    const says = front.app.tint_of, twins = all && whole && !inside(front.folder) ? near.filter(n => n.found.length && n.same / n.found.length >= TINT).sort((a, b) => (b.other.look === says) - (a.other.look === says) || b.same - a.same) : [], tint = twins[0];
    if (tint && says === tint.other.look) notes.push(`${front.look} is a tint of ${says}: ${tint.same} of ${tint.found.length} parts have its drawing. It says so in app.toml`);
    else if (tint) faults.push({ look: front.look, rule: 'tint', reason: `this is a tint of ${tint.other.look}, not a look of its own: ${tint.same} of ${tint.found.length} parts have its drawing, in other colours or another face. A tint is all you want? Write tint_of = "${tint.other.look}" at the top of app.toml. You want a look? Go on with decision 6 of the recipe`, part: undefined });
    else if (all && whole && says) faults.push({ look: front.look, rule: 'tint', reason: `app.toml says tint_of = "${says}", and that is not so: take the line out` });
    for (const { other, found } of near) if (!twins.some(n => n.other === other)) for (const { part, share } of found) if (share > ALIKE) faults.push({ look: front.look, part, rule: 'alike', reason: `${Math.round(share * 100)} % of the styles are those of ${other.look}: more than ${ALIKE * 100} % is one look, not two`, twin: other });
  }
  return shares;
}

/** Faults of today, each with a reason. A line that no longer comes is a fault too: so the list can only get shorter. */
export function sift(faults, known, looks, parts) {
  // a fault of a part that this run did not look at says nothing
  const left = known.filter(k => looks.includes(k.look) && (!parts || !k.fault.split(' | ')[1] || parts.includes(k.fault.split(' | ')[1]))), hit = new Set(), fresh = [];
  for (const f of faults) { const k = left.find(k => k.fault === key(f)); if (k) hit.add(k); else fresh.push(f); }
  for (const k of left) if (!hit.has(k)) fresh.push({ look: k.look, rule: 'known', reason: `repaired: take "${k.fault}" out of the list` });
  return { fresh, known: faults.length - (fresh.length - left.filter(k => !hit.has(k)).length) };
}

const everyLook = () => ['fronts', 'concepts'].flatMap(f => lookFolders(join(UI, f)));
/** The looks that the job `front` leaves to other machines (`--apart`): those that the base does not draw (no theme.css), and one of the seven that it draws. A person who runs the command has all in one run.
    On GitHub they are cut in shares, one in each of three jobs, for one job has no room for all (docs/plans/tk-64/README.md). `test`: the file that starts a share, `has`: its looks.
    `beside`: the looks of the other shares that come after one of this share in the list: each two of them are compared in the share of the first one. */
const left = () => everyLook().filter(f => !existsSync(join(f, 'theme.css')) || basename(f) === 'esc'), others = () => left().filter(f => basename(f) !== 'esc');
export const APART = {
  looks: left,
  shares: {
    gate: { test: join(UI, '..', 'gate/test_looks.py'), has: () => others().slice(0, Math.ceil(others().length * 2 / 3)) },
    design: { test: join(UI, '..', 'design/test_looks_design.py'), has: () => others().slice(Math.ceil(others().length * 2 / 3)) },
    verify: { test: join(UI, '..', 'verify/tests/looks.spec.ts'), has: () => left().filter(f => basename(f) === 'esc') },
  },
  beside: has => left().slice(left().indexOf(has[0]) + 1).filter(f => !has.includes(f)),
};
/** All parts of these looks, or in a pull request those that it reaches (touched.mjs). What the files say with no browser is asked each time. */
export async function reached(folders, more = {}, now = answer()) {
  if (now.all) return check(folders, more);
  // a tile of the group "Form" is reached by the parts that stand in it
  const every = [...contract().parts, ...Object.keys(FORM)], met = every.filter(p => (p in FORM ? [...bareOf(p).matchAll(/data-part="([\w-]+)"/g)].map(m => m[1]) : [p, partOf(p)]).some(n => now.parts.includes(n)));
  // how many pictures of a look say nothing is counted over all parts that are not in BESIDE (drawings()): with one of these come the others. A new component is in BESIDE
  const counts = p => !(p in BESIDE), parts = met.some(counts) ? every.filter(p => counts(p) || met.includes(p)) : met;
  return check(folders, { ...more, parts });
}
const sameFolders = (a, b) => { const [one, two] = [a, b].map(l => l.map(f => realpathSync(f)).sort().join('\n')); return one === two; };

async function main(args) {
  const value = name => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; }, flag = name => { const i = args.indexOf(name); return i >= 0 && !!args.splice(i, 1); };
  const json = flag('--json'), all = flag('--all'), apart = flag('--apart'), share = value('--share'), list = value('--known'), only = value('--part')?.split(','), jobs = value('--jobs'), to = value('--page'); SEED.now = value('--seed') ?? SEED.now;
  if (!args.length === !apart || apart && (all || only || to) || share !== undefined && !(apart && share in APART.shares) || args.some(a => a.startsWith('--')) || jobs !== undefined && !(+jobs >= 1)) { console.error('usage: node ui/front-check.mjs <folder of a look>... [--all] [--part button,row] [--page <file>.html] [--json] [--known <file>] [--jobs n] [--seed 0C4F-2A19]\n   or: node ui/front-check.mjs --apart [--share gate|design|verify] [--known <file>] [--jobs n]     the looks of this repo that the job `front` leaves to other machines, or one share of them\n  --all: a look from outside this repo. The instruments, WebKit and the looks of this repo beside it, and a page with a picture of each fault'); return 2; }
  const folders = args.map(a => a.replace(/\/$/, '')), page = to ?? (all && !json ? `${basename(resolve(folders[0]))}-check${only ? '-part' : ''}.html` : null), whole = !apart && !only && !all && !page && sameFolders(folders, everyLook()), here = whole && process.env.GITHUB_ACTIONS && Object.values(APART.shares).every(s => existsSync(s.test)) ? folders.filter(f => !APART.looks().some(l => realpathSync(l) === realpathSync(f))) : folders, more = { all, page: !!page, ...jobs && { jobs: +jobs } };
  // the run of all looks, as GitHub makes it
  if (whole || apart) console.error(told(answer()));
  if (here.length < folders.length) console.error(`  ${folders.length - here.length} looks have their check in other jobs (${Object.values(APART.shares).map(s => relative(process.cwd(), s.test)).join(', ')}), each part and state of it: ${folders.filter(f => !here.includes(f)).map(f => basename(f)).join(', ')}. Here they are compared with the others`);
  // `--apart` opens each of its looks one time and compares each two of them; the job `front` compares its own with these
  const mine = share ? APART.shares[share].has() : apart && APART.looks();
  const result = apart ? await reached(mine, { ...more, beside: share ? APART.beside(mine) : [] }) : await (whole ? reached(here, { ...more, beside: folders.filter(f => !here.includes(f)) }) : check(folders, { ...more, parts: only }));
  let known = 0;
  if (list) { const s = sift(result.faults, JSON.parse(readFileSync(list, 'utf8')).faults, result.looks, result.parts); result.faults = s.fresh; result.known = known = s.known; }
  if (page) writeFileSync(page, report(result));
  if (json) console.log(JSON.stringify(result, (key, v) => ['picture', 'portraits', 'states', 'folders', 'full', 'box', 'beside', 'face'].includes(key) ? undefined : v, 2));
  else {
    for (const f of result.faults) console.log(lineFor(f));
    if (all && result.faults.length) console.log(`\nHow to repair\n${[...new Set(result.faults.map(f => f.rule))].map(r => `  ${r}: ${WORDS[r]?.[1] ?? ''}`).join('\n')}`);
    for (const n of result.notes) console.log(`${result.faults.length ? '\n' : ''}note: ${n}`);
    const per = result.looks.map(l => `${l} ${result.faults.filter(f => f.look === l).length}`).join(', ');
    console.log(`${result.faults.length ? '\n' : ''}front check: ${result.looks.length} looks, ${result.parts.length} parts and tiles, 2 modes: ${result.faults.length} faults (${per})${list ? `, ${known} known` : ''}, ${result.seconds.toFixed(0)} s`);
    if (page) console.log(`the pictures: ${resolve(page)}`);
  }
  return result.faults.length ? 1 : 0;
}

if (process.argv[1] && existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2)).catch(e => { console.error(`front check: ${e.message}`); return 2; });
