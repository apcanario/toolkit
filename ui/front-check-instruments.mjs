// The instruments of a look, for front-check.mjs: the places and the gestures belong to the part, and a look draws on them.
// The model is the part itself, with the layout of the library and with no look: so the rules hold for a look that this repo does not know.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DRAWN, FOCUS_AREA, ROUND, SHAPE, WRITES, grow, inClip, lineOf, noComments, noWords, outside, places, read, said, snapper, weak, whole } from './front-check-shared.mjs';
import { change, changed, greyed } from './front-check-pixels.mjs';

const UI = dirname(fileURLToPath(import.meta.url)), LIB = join(UI, 'lib', 'instruments');
/** The instruments that this repo has, in the order of the switchboard. */
export const INSTRUMENTS = JSON.parse(readFileSync(join(UI, 'gallery', 'board.json'), 'utf8')).instruments ?? [];

// ---- the numbers. The limits stand over the most that the looks of this repo have, for a person accepted those ------------------------------
const PLACE = 2;          // % of the tile: how far a place may be from the one of the part
const TILES = [[320, 288, 374], [1000, 620, 420]], TILE = [358, 374];
const SEEN = 40;          // pixels that a finger, a value or a state must change
const FAR = .01, MOST = { handpan: .2, 'touch-pad': .12, 'harmony-pad': .5 }, MUCH = .2; // the share of the tile that five fingers may change
const GOES = /^(?:transform|translate|scale|rotate|left|right|top|bottom|inset.*|margin.*|offset.*|background-position.*|[cr]?[xy]|d)$/; // from place to place: a light that grows thin is none
const STATES = {
  handpan: [['off', '[data-part]', 'aria-disabled', 'true'], ['a field that is off', '[data-el="field"]', 'disabled', '']],
  'touch-pad': [['off', '[data-part]', 'aria-disabled', 'true']], 'harmony-pad': [['off', '[data-part]', 'aria-disabled', 'true'], ['a lane that the keys chose', '[data-el="lane"]', 'data-chosen', '']],
  dial: [['off', '[data-part]', 'aria-disabled', 'true']], 'number-drag': [['off', '[data-part]', 'aria-disabled', 'true']], fader: [['off', '[data-part]', 'aria-disabled', 'true']],
  'step-grid': [['off', '[data-part]', 'aria-disabled', 'true']], 'queued-switch': [['off', '[data-part]', 'aria-disabled', 'true']],
};

// ---- rules that read the files ---------------------------------------------------------------------------------------------------------------
/** The custom properties that the library writes for an instrument: a look reads them and gives none of them another value there. */
const ownedBy = names => new Set(names.flatMap(n => [...[...noComments(read(join(LIB, `${n}.css`)) ?? '').matchAll(/(--[\w-]+)\s*:/g)], ...[...(read(join(LIB, `${n}.js`)) ?? '').matchAll(/setProperty\(\s*['"`](--[\w-]+)/g)]].map(m => m[1])));
const classes = html => new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)));
const partOf = html => html.match(/data-part="([\w-]+)"/)[1], bareOf = name => readFileSync(join(LIB, `${name}.html`), 'utf8');
/** Parts that stand together in an app have one sheet in a look (tasks, book, reading): the contract names it. */
const sheetOf = name => JSON.parse(read(join(LIB, `${name}.json`)) ?? '{}').drawn_in ?? name;

/** front.played: what the look draws of each instrument. */
export function readInstruments(front, names, notes) {
  const dir = join(front.folder, 'instruments'), away = [], told = new Set(), shared = noComments(front.css ?? ''), tokens = read(join(front.folder, 'design/tokens.json')) ?? '';
  front.played = {};
  for (const part of names) {
    const say = (rule, reason) => front.faults.push({ look: front.look, part, rule, reason }), bare = bareOf(part), one = partOf(bare);
    const file = [part, one, sheetOf(part)].map(n => join(dir, `${n}.css`)).find(existsSync), html = read(join(dir, `${part}.html`)), css = file && readFileSync(file, 'utf8'), js = read(join(dir, `${part}.js`));
    // one file of CSS can be of three layouts: it says nothing about which of them the look draws
    if (html === null && front.based?.markup[part] !== undefined) { // the base draws it (ui/lib/draw/) and the look gives values: the same rules of the page, on the one markup
      const markup = front.based.markup[part].replace(/\s*\n\s*/g, '');
      front.played[part] = { html: markup, css: front.based.css, js, lib: ['instruments', ...new Set([part, ...[...bare.matchAll(/data-part="([\w-]+)"/g)].map(m => m[1])])].map(n => read(join(LIB, `${n}.css`)) ?? '').join('\n') };
      const held = ownedBy([part, one]), draws = [['ui/lib/draw/' + part + '.css', noComments(read(join(UI, 'lib/draw', `${part}.css`)) ?? '')], ['theme.css', noComments(read(join(front.folder, 'theme.css')) ?? '')]];
      for (const [file, text] of draws) for (const m of text.matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)) if (held.has(m[1]) && !told.has(file + m[1])) { told.add(file + m[1]); say('library name', `${file}:${lineOf(text, m.index)} gives ${m[1]} a value: the library writes it, for a size or a place of this instrument. Read it, or take another name`); }
      continue;
    }
    if (html === null && !existsSync(join(dir, `${part}.css`))) { away.push(part); continue; }
    if (html === null || !css) { say('missing', `instruments/${part}.${html === null ? 'html' : 'css'} is not there`); continue; }
    const markup = html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s*\n\s*/g, ''), own = places(markup), short = file.slice(front.folder.length + 1), text = noComments(css);
    const gone = [...Object.keys(places(bare)).filter(n => !own[n]).map(n => `data-el="${n}"`), ...['data-lamp', 'data-thumb'].filter(b => bare.includes(b) && !markup.includes(b))];
    if (gone.length) { say('missing', `instruments/${part}.html has no place for ${gone.join(', ')}`); continue; }
    const words = markup.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '').trim();
    if (words) say('markup words', `instruments/${part}.html has words of its own: "${words.slice(0, 40)}"`);
    if (/<script|\son\w+=/i.test(markup)) say('state write', `instruments/${part}.html has a script`);
    if (js !== null && !/export const look\b/.test(js)) { say('script', `instruments/${part}.js does not export look`); continue; }
    if (js) for (const [pattern, what] of WRITES) for (const m of noWords(js).matchAll(pattern)) say('state write', `instruments/${part}.js:${lineOf(noWords(js), m.index)} "${m[0].trim()}": ${what}; a look reads the state and never writes it`);
    if (sheetOf(part) !== part ? names.find(n => sheetOf(n) === sheetOf(part)) === part : part === one || names.find(n => partOf(bareOf(n)) === one) === part) {
      // black and white are a shade and a light, also when one sees through them
      const plain = text.replace(/(?:-webkit-)?mask[\w-]*\s*:[^;}]*/g, s => ' '.repeat(s.length));
      for (const m of plain.matchAll(/(?<=:[^;{}]*)(?:#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^)]*\))/gi)) if (!/^(?:#(?:000|fff)[0-9a-f]?|#(?:0{6}|f{6})(?:[0-9a-f]{2})?|rgba?\(\s*(?:0[\s,]+0[\s,]+0|255[\s,]+255[\s,]+255)\b.*)$/i.test(m[0])) say('colour', `${short}:${lineOf(text, m.index)} ${m[0]} is no token of the look: it stays the same in the other mode`);
      for (const [line, selector, bad] of outside(text)) say('root selector', `${short}:${line} "${selector}": a look lives in :host, it does not reach ${bad}`);
      for (const m of text.matchAll(/url\(\s*["']?(?!data:|#)([^"')]+)/g)) say('import', `${short}:${lineOf(text, m.index)} ${m[1]}: an instrument draws with no file of its own`);
    }
    // a name of the library that this instrument gets from the look: in its own CSS, from a class of its markup, or from a token
    const held = ownedBy([part, ...[...bare.matchAll(/data-part="([\w-]+)"/g)].map(m => m[1])]), used = classes(markup);
    const taken = (css, file, all) => { for (const m of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) for (const d of m[2].matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)) if (held.has(d[1])) {
      const own = [...m[1].matchAll(/\.([\w-]+)/g)].map(c => c[1]), line = `${file}:${lineOf(css, m.index + m[1].length + 1 + d.index)} gives ${d[1]} a value`;
      if ((all || !own.length || own.some(c => used.has(c))) && !told.has(line)) { told.add(line); say('library name', `${line}: the library writes it, for a size or a place of this instrument. Read it, or take another name`); }
    } };
    taken(text, short, true); taken(shared, 'components.css', false);
    for (const m of tokens.matchAll(/"([\w-]+)"\s*:\s*\{\s*"\$type"/g)) if (held.has(`--${m[1]}`) && !told.has(m[1])) { told.add(m[1]); say('library name', `design/tokens.json: the token "${m[1]}" has the name of a size or a place that the library writes for this instrument: give it another name`); }
    front.played[part] = { html: markup, css, js, lib: ['instruments', ...new Set([part, ...[...bare.matchAll(/data-part="([\w-]+)"/g)].map(m => m[1])])].map(n => read(join(LIB, `${n}.css`)) ?? '').join('\n') };
  }
  const strange = Object.keys(front.played).filter(p => !STATES[p]);
  if (strange.length) notes.push(`${front.look} draws ${strange.join(', ')}, and this check does not know the states of ${strange.length > 1 ? 'them' : 'it'}: only the places, the words, and light and dark were looked at`);
  if (away.length) notes.push(`${front.look} does not draw ${away.join(', ')}. That is no fault: an app that has no use for one leaves it out`);
}
// ---- rules that need a browser ---------------------------------------------------------------------------------------------------------------
/** One instrument of one look in one mode. */
export async function instrument(tab, job) {
  const { front, part, mode, first } = job, faults = [];
  const say = (rule, reason, more = {}) => faults.push({ look: front.look, part, mode, rule, reason, ...more });
  await tab.load(front, part, mode);
  const seen = [], keep = async (state, box) => { if (!job.page) return; const c = box ? grow(box, 6) : clip; seen.push({ name: part, state, png: (await tab.png(c, box ? 2 : 1)).toString('base64'), wide: box ? c.width : 180 }); };
  const page = tab.page, snap = snapper(tab, job, faults), play = (name, ...args) => tab.do(`play${name}`, ...args), wait = ms => page.waitForTimeout(ms);
  const size = async (screen, w, h) => { await page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, h); await wait(60); };

  if (first) for (const [screen, w, h] of TILES) {
    await size(screen, w, h);
    for (const dir of ['ltr', 'rtl']) {
      const away = await play('Places', dir, PLACE);
      if (away.length) say(dir === 'rtl' ? 'right to left' : 'place', `${away.slice(0, 3).map(a => a.reason).join('; ')}${away.length > 3 ? `; and ${away.length - 3} more` : ''}. The places belong to the part: draw in the box, and give it no size and no place`, { state: `at ${screen} px`, element: away[0].name, box: away[0].box });
      await snap();
      if (away.length) break; // the same from right to left says nothing new
    }
    await play('Places', 'ltr', PLACE);
    for (const f of await play('Hits')) say('hit size', f.reason, { state: `at ${screen} px`, element: f.name, box: f.box });
    for (const f of await tab.do('fits')) say('fit', f.reason, { state: `at ${screen} px`, element: f.name, box: f.box });
    await snap();
  }
  await size(390, ...TILE);
  await play('Rest', 4000);
  const box = await tab.do('cell'), clip = grow(box, 0), area = clip.width * clip.height, portrait = job.page ? (await tab.png(clip, 2)).toString('base64') : null, rest = await tab.shot(clip);

  // the words, on what is behind them
  const told = new Set(), readable = async state => { for (const { t, reason } of await weak(tab, await tab.do('words'), clip)) if (!told.has(t.name + t.large + t.on)) { told.add(t.name + t.large + t.on); say('contrast', reason, { state, element: t.name, box: t.rect }); } };
  await readable('rest');
  await snap();

  // an instrument that came after this file: what is above holds for each; its states and its hand are not known here
  if (!STATES[part]) { for (const n of tab.noise) say(n.rule, n.reason); return { faults, pictures: [rest], portrait, seen }; }

  // the states: what the drawing says alone, with no colour
  for (const [state, selector, name, value] of STATES[part] ?? []) {
    // the picture of just before: a drawing by a script can be a little another one by now
    const was = await tab.shot(clip), at = await play('Put', selector, 0, name, value);
    await wait(40);
    if (changed(was, await tab.shot(clip), whole(clip)) < SEEN) say('state', 'the paint is the same as at rest', { state, element: at.name, box: at.box });
    await snap();
    await keep(state);
    await play('Put', selector, 0, name, null);
  }
  for (const [a, b, what] of await play('Pairs')) {
    const one = async state => { const r = await play('Show', state); await wait(40); const c = grow(r, 0); if (!seen.some(s => s.state === state)) { await keep(state, r); await readable(state); } return [await tab.shot(c), r]; }, [p, r] = await one(a), [q] = await one(b);
    if (greyed(p, q) < Math.max(DRAWN, p.w * p.h * .005)) { say('state', `${what}: with no colour the two are the same drawing`, { state: `${a} and ${b}`, element: r.name, box: r }); await snap(); }
    await play('Show', null);
  }
  for (const value of [.1, .9]) {
    if (!await play('Value', value)) break;
    await wait(40);
    if (changed(rest, await tab.shot(clip), whole(clip)) < SEEN) { say('state', `one does not see the value: at ${value * 100} % the drawing is as at rest`, { state: 'value' }); await snap(); }
  }
  await play('Value', null);
  await play('Rest', 2000);

  // the keys
  const plain = await tab.shot(clip);
  for (const axis of await play('Axes')) {
    const at = await play('Focus', axis);
    await wait(40);
    const now = await tab.shot(clip), r = change(now, plain, whole(clip), FOCUS_AREA);
    if (r < SHAPE - ROUND) say('focus', changed(now, plain, whole(clip)) < DRAWN ? 'no focus mark' : `the focus mark has ${said(r)}:1, not ${SHAPE}:1, or is smaller than 8 by 8 px`, { state: 'focus', element: at.name, box: at.box });
    await snap();
    await keep(axis === 'one' ? 'keys' : `keys, ${axis}`);
    await play('Focus', null);
  }

  // the hand. Pictures say how much of it one sees; boxes say that nothing moves under it. The words of what is hit are read first, while nothing goes
  await play('Rest', 3000);
  await play('Down', false);
  await wait(50);
  await readable('down');
  await play('Up');
  // from here all that moves does so in its own time
  await tab.do('still', false);
  await play('Rest', 3000);
  const still = await tab.shot(clip), hit = async many => {
    const at = await play('Down', many), out = { at, share: 0, seen: 0, far: 0 };
    // a light is between two moments of its way in each picture: the most of some counts
    for (const pause of [40, 60, 120, 200]) {
      await wait(pause);
      const now = await tab.shot(clip);
      out.share = Math.max(out.share, changed(still, now, whole(clip), 60) / area); out.seen = Math.max(out.seen, changed(still, now, whole(clip), 16));
      if (part === 'handpan') out.far = Math.max(out.far, away(still, now, at.map(r => inClip(r, clip))) / area);
    }
    return out;
  };
  const one = await hit(false);
  if (one.seen < SEEN) say('state', 'one does not see the finger', { state: 'down', element: one.at[0].name, box: one.at[0] });
  await snap();
  if (part === 'handpan') {
    if (one.far > FAR) say('quiet', `one hit changes ${said(one.far * 100)} % of the tile far from its field, not less than ${FAR * 100} %: a hit is at its field, thin, and gone soon`, { state: 'down', element: one.at[0].name, box: one.at[0] });
    await snap();
  }
  await play('Up');
  await play('Rest', 3000);
  const all = await hit(true), most = MOST[part] ?? MUCH;
  if (all.share > most) say('quiet', `a hand with all its fingers changes ${said(all.share * 100)} % of the tile, not less than ${most * 100} %`, { state: 'five fingers', element: all.at[0].name, box: all.at[0] });
  await snap();
  await keep('fingers');
  await play('Up');
  if (first) {
    const moved = await play('Moves');
    if (moved.length) say('place', `under a finger ${moved.slice(0, 3).map(m => m.reason).join('; ')}: a target never moves, grows or shrinks`, { state: 'down', element: moved[0].name, box: moved[0].box });
    await snap();
    await play('Up');
    const goes = await play('Rest', 4000);
    if (goes) say('motion', `it does not come to rest: ${goes} still goes 4 s after the hand has gone`, { state: 'after a touch' });
  }

  // less motion: nothing goes from place to place
  if (tab.cdp && first) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await play('Down', true);
    await wait(30);
    for (const m of (await tab.do('moving')).filter((m, i, list) => GOES.test(m.property) && list.findIndex(n => n.name === m.name && n.property === m.property) === i)) say('motion', `${m.property} moves for ${m.ms} ms with prefers-reduced-motion`, { state: 'down', element: m.name });
    await snap();
    await play('Up');
  }
  for (const n of tab.noise) say(n.rule, n.reason);
  return { faults, pictures: [rest], portrait, seen };
}

/** The changed pixels that are farther from each field that was struck than the field is wide. */
function away(a, b, hit) {
  let all = 0;
  const step = 10;
  for (let y = 0; y < a.h; y += step) for (let x = 0; x < a.w; x += step) if (hit.every(r => Math.hypot(x + step / 2 - r.x - r.w / 2, y + step / 2 - r.y - r.h / 2) > r.w)) all += changed(a, b, { x, y, w: Math.min(step, a.w - x), h: Math.min(step, a.h - y) }, 60);
  return all;
}
