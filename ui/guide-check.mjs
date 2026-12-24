#!/usr/bin/env node
// The guide of each part, against its contract: the seven rules of docs/plans/2026-12-24-design-system.md, part 2. How to write a guide: ui/guide.md.
//   node ui/guide-check.mjs [--lib <folder>] [--known <file>]     exit 0: no fault, 1: faults, 2: it could not run
// Rules 1 to 4, 6 and 7 read files. Rule 5, that each example mounts, is ui/tests/lib-guides.spec.ts; here only: its file is there.
// The form is guide.schema.json. That a line of `seen` is true, no check can say: a reader opens the file at that commit.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const UI = fileURLToPath(new URL('.', import.meta.url)), REPO = resolve(UI, '..');
export const LIB = join(UI, 'lib'), KNOWN = join(UI, 'guide-known.json'), FOLDERS = ['parts', 'instruments'];
const SCHEMA = JSON.parse(readFileSync(join(UI, 'guide.schema.json'), 'utf8'));

// what a contract can have, also when the contract of this part does not have it
const OF_CONTRACT = ['elements', 'states', 'events', 'keys', 'calls', 'gestures', 'layout', 'sets', 'controlled', 'front_draws', 'library_never'];
const KEYBOARD = /\b(?:Arrow(?:Up|Down|Left|Right)?|Enter|Space|Spacebar|Tab|Home|End|Escape|PageUp|PageDown|Shift|Backspace|Delete)\b|\barrow keys?\b/;
const NATIVE = ['a', 'audio', 'button', 'details', 'dialog', 'form', 'input', 'meter', 'nav', 'ol', 'output', 'progress', 'select', 'table', 'textarea', 'ul', 'video'];
// the names of the patterns at w3.org/WAI/ARIA/apg/patterns/
const PATTERNS = ['accordion', 'alert', 'alertdialog', 'breadcrumb', 'button', 'carousel', 'checkbox', 'combobox', 'dialog-modal', 'disclosure', 'feed', 'grid', 'landmarks', 'link', 'listbox', 'menu-button', 'menubar', 'meter',
  'radio', 'slider', 'slider-multithumb', 'spinbutton', 'switch', 'table', 'tabs', 'toolbar', 'tooltip', 'treegrid', 'treeview', 'windowsplitter'];
const SEEN = 'write "<repo> <file>: <what is there>, at <commit>", or "docs/plans/<file>.md, <where>", or "WAI-ARIA pattern <name>"';

// ---- the form: the words of JSON Schema that guide.schema.json uses, and an error for one that is not here ----
const kind = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;
const WORDS = {
  $schema: null, title: null, description: null, $defs: null, properties: null,
  $ref: (v, ref, at) => misfits(v, SCHEMA.$defs[ref.split('/').at(-1)], at),
  type: (v, want) => [want].flat().includes(kind(v)) ? [] : [{ say: `is ${kind(v)}`, repair: `write ${[want].flat().join(' or ')}` }],
  enum: (v, list) => list.includes(v) ? [] : [{ say: `"${v}" is not one of the words for it`, repair: `write ${list.join(', ')}` }],
  pattern: (v, p) => typeof v !== 'string' || new RegExp(p).test(v) ? [] : [{ say: `"${v}" has another form`, repair: `write it as ${p}` }],
  minLength: (v, n) => typeof v !== 'string' || v.trim().length >= n ? [] : [{ say: 'is empty', repair: 'write it' }],
  maxLength: (v, n) => typeof v !== 'string' || v.length <= n ? [] : [{ word: 'maxLength', say: `has ${v.length} letters`, repair: `write one sentence of ${n} letters or less` }],
  minItems: (v, n) => !Array.isArray(v) || v.length >= n ? [] : [{ say: 'is empty', repair: `write ${n} or more` }],
  required: (v, names) => kind(v) !== 'object' ? [] : names.filter(n => !(n in v)).map(n => ({ in: `.${n}`, word: 'required', say: 'is not there', repair: `write it: ${SCHEMA.properties[n]?.description ?? `each item has ${names.join(', ')}`}` })),
  additionalProperties: (v, no, at, all) => kind(v) !== 'object' ? [] : Object.keys(v).filter(n => !(n in all.properties)).map(n => ({ in: `.${n}`, word: 'unknown', name: n, say: 'is no key of a guide', repair: `take it out; the keys here are ${Object.keys(all.properties).join(', ')}` })),
  items: (v, item, at) => !Array.isArray(v) ? [] : v.flatMap((one, i) => misfits(one, item, `${at}[${i}]`)),
};
function misfits(value, schema, at = '') {
  const found = Object.entries(schema).flatMap(([word, says]) => {
    if (!(word in WORDS)) throw new Error(`guide.schema.json uses "${word}": add it to WORDS of guide-check.mjs`);
    return (WORDS[word]?.(value, says, at, schema) ?? []).map(({ in: more = '', ...f }) => 'key' in f ? f : { key: (at + more).replace(/^\./, ''), ...f });
  });
  for (const [name, one] of Object.entries(schema.properties ?? {})) if (kind(value) === 'object' && name in value) found.push(...misfits(value[name], one, `${at}.${name}`));
  return found;
}

// ---- what is there ----
const json = file => { try { return { value: JSON.parse(readFileSync(file, 'utf8')) }; } catch (e) { return { error: e.message }; } };
/** Each contract with its guide: { part, folder, contract, file, guide, error }. */
export function guides(lib = LIB) {
  return FOLDERS.flatMap(name => {
    const folder = join(lib, name), files = existsSync(folder) ? readdirSync(folder).filter(f => f.endsWith('.json')).sort() : [];
    const parts = [...new Set(files.map(f => basename(f, '.json').replace(/\.guide$/, '')))];
    return parts.map(part => {
      const file = join(folder, `${part}.guide.json`), own = join(folder, `${part}.json`), read = existsSync(file) ? json(file) : {};
      return { part, folder, file, contract: existsSync(own) ? JSON.parse(readFileSync(own, 'utf8')) : null, guide: read.value, error: read.error };
    });
  });
}
/** The elements that the markup of a part must have: all but those that the contract calls optional. */
export const needed = contract => Object.entries(contract.elements).filter(([, says]) => !/^optional\b/.test(says)).flatMap(([names]) => names.split(/,\s*/));

function* texts(value, at = '') {
  if (typeof value === 'string') yield [at, value];
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) yield* texts(v, Array.isArray(value) ? `${at}[${k}]` : at ? `${at}.${k}` : k);
}
const list = v => Array.isArray(v) ? v.filter(x => kind(x) === 'object') : [];

/** Gives back { faults, notes }. A fault: { file, key, rule, say, repair }; rule "form": the schema. */
export function check({ lib = LIB, known = JSON.parse(readFileSync(KNOWN, 'utf8')), repo = REPO } = {}) {
  const all = guides(lib), faults = [], notes = [], short = file => relative(repo, file).split('\\').join('/'), KNOWN_AS = 'ui/guide-known.json';
  const by = new Map(all.filter(p => p.contract).map(p => [p.part, p])), gaps = new Set(known.gaps);
  const add = (file, key, rule, say, repair) => faults.push({ file, key, rule, say, repair });

  // rule 1: each contract has a guide, but for the known gaps; and that list only gets shorter
  for (const { part, file, guide, error, contract } of all) {
    if (!contract) add(short(file), 'part', 1, `there is no contract ${part}.json beside it`, 'give the file the name of a contract');
    else if (!guide && !error && !gaps.has(part)) add(short(file), 'the file', 1, 'is not there', `write the guide of ${part}: ui/guide.md`);
    else if ((guide || error) && gaps.has(part)) add(KNOWN_AS, `gaps: "${part}"`, 1, 'this part has a guide now', 'take its name out of the list');
  }
  for (const part of gaps) if (!by.has(part)) add(KNOWN_AS, `gaps: "${part}"`, 1, 'no contract has this name', 'take it out of the list');

  /** null: it is there. Else what is wrong, and the repair. */
  const nowhere = (name, own) => {
    const [part, form, more] = name.split(':'), there = by.get(part);
    if (part === own && !form) return ['is this part itself', 'name another part'];
    if (!there || more !== undefined) return [`"${name}" is no part`, `write one of: ${[...by.keys()].filter(p => p !== own).join(', ')}`];
    if (form === undefined) return null;
    if (!there.guide) return [`${part} has no guide yet, so nobody knows its form "${form}"`, `write "${part}", or write the guide of ${part} first`];
    const forms = list(there.guide.forms).map(f => f.name);
    return forms.includes(form) ? null : [`${part} has no form "${form}"`, forms.length ? `write one of: ${forms.map(f => `${part}:${f}`).join(', ')}` : `write "${part}"`];
  };

  const names = new Map(); // a part -> the guides that send a person to it
  for (const { part, folder, file, guide, error, contract } of all) {
    const say = (...f) => add(short(file), ...f);
    if (error) say('the file', 'form', `is no JSON: ${error}`, 'repair the JSON');
    if (!guide || !contract) continue;
    for (const { key, word, name, say: what, repair } of misfits(guide, SCHEMA)) {
      const top = !/[.[]/.test(key);
      // rule 4, first half: what the contract has is read there
      if (word === 'unknown' && top && (OF_CONTRACT.includes(name) || name in contract)) say(key, 4, `belongs to the contract, ${part}.json`, 'take it out: a fact in two files goes wrong in one');
      else if (word === 'required' && key.endsWith('.seen')) say(key, 3, 'has no source', SEEN);
      else say(key, word === 'maxLength' ? 6 : 'form', what, repair);
    }
    if (kind(guide) !== 'object') continue;
    if (guide.part !== part) say('part', 'form', `is "${guide.part}" in the file of ${part}`, `write "${part}"`);

    // rule 2: what it sends a person to is there
    const sends = to => { if (!names.has(to)) names.set(to, new Set()); names.get(to).add(part); };
    list(guide.not_when).forEach(({ instead }, i) => {
      if (typeof instead !== 'string' || !instead || instead === 'none') return;
      const native = instead.match(/^native:([a-z]+)(\[type=[a-z-]+\])?$/), key = `not_when[${i}].instead`;
      if (native ? !NATIVE.includes(native[1]) : instead.startsWith('native')) return say(key, 2, `"${instead}" is no native element that does something`, `write native: and one of ${NATIVE.join(', ')}; or native:input[type=date]`);
      const wrong = native ? null : nowhere(instead, part);
      if (wrong) say(key, 2, ...wrong); else if (!native) sends(instead.split(':')[0]);
    });
    if (Array.isArray(guide.related)) guide.related.forEach((name, i) => {
      const wrong = typeof name === 'string' && name ? nowhere(name, part) : null;
      if (wrong) say(`related[${i}]`, 2, ...wrong); else if (typeof name === 'string') sends(name.split(':')[0]);
    });

    // rule 3: each case says where it is so
    list(guide.use_when).forEach(({ seen }, i) => {
      if (typeof seen !== 'string' || !seen) return;
      const bad = (what, repair = SEEN) => say(`use_when[${i}].seen`, 3, what, repair);
      const aria = seen.match(/^WAI-ARIA pattern (.*)$/), plan = seen.match(/^(docs\/plans\/\S+\.md), (?:.+)$/), app = seen.match(/^([\w.-]+) (\S+): (.+?)(?:, at ([0-9a-f]{7,40}))?$/);
      if (seen.includes(`${part}.json`) || /\bcontract\b/i.test(seen)) return bad('is the contract of the part: it says what the part does, not that a person needed it');
      if (aria) return PATTERNS.includes(aria[1]) ? null : bad(`"${aria[1]}" is no pattern of WAI-ARIA`, `write one of: ${PATTERNS.join(', ')}`);
      if (plan) return existsSync(join(repo, plan[1])) ? null : bad(`${plan[1]} is not there`, 'name a plan of this repo');
      if (!app) return bad(`"${seen}" names no source`);
      if (!known.repos.includes(app[1])) return bad(`"${app[1]}" is not in the list of public repos`, `name one of: ${known.repos.join(', ')}. For an app that is not public, write the case in a plan here, with no name of the app, and name that line`);
      if (!app[4]) bad('names no commit', `end it with ", at <commit>": the file at that commit is what a reader opens`);
    });

    // rule 4, second half: the keys of the keyboard are in the contract. The source and the name of a file are not text of the guide
    for (const [key, text] of texts(guide)) {
      const at = !/\.(seen|markup|instead)$/.test(key) && text.match(KEYBOARD);
      if (at) say(key, 4, `names a key of the keyboard: "${at[0]}"`, 'say what a person gets; which key it is, the contract says');
    }

    // rule 5, the half with no browser. rule 6: the first example is a good one
    const examples = list(guide.examples);
    examples.forEach(({ markup }, i) => { if (typeof markup === 'string' && !existsSync(join(folder, markup))) say(`examples[${i}].markup`, 5, `${markup} is not beside the guide`, `write ${short(join(folder, markup))}`); });
    if (examples.length && examples[0].good !== true) say('examples[0].good', 6, 'the first example is not a good one', 'put a good one first: people copy the first');
  }

  // rule 7: somebody can find each part. With guides missing nobody can say that no guide names it, so until then it is a note
  for (const { part, file, guide, contract } of all) {
    if (!guide || !contract || names.get(part)?.size) continue;
    if (gaps.size) notes.push(`${short(file)}: no other guide names ${part} yet. It is a fault (rule 7) when the list of gaps is empty; ${gaps.size} are in it`);
    else add(short(file), 'the file', 7, `no other guide names ${part}, so nobody finds it`, 'name it in instead or related of the guide where a person looks first');
  }
  return { faults, notes, guides: all.filter(p => p.guide).length, gaps: gaps.size };
}
export const line = f => `${f.file}  ${f.key}  ${f.rule === 'form' ? 'form' : `rule ${f.rule}`}: ${f.say}. Repair: ${f.repair}`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), after = name => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  try {
    const known = after('--known'), found = check({ ...after('--lib') && { lib: resolve(after('--lib')) }, ...known && { known: JSON.parse(readFileSync(known, 'utf8')) } });
    for (const n of found.notes) console.log(`note: ${n}`);
    for (const f of found.faults) console.error(line(f));
    console.log(`${found.guides} guides, ${found.gaps} known gaps, ${found.faults.length} faults`);
    process.exitCode = found.faults.length ? 1 : 0;
  } catch (e) { console.error(`guide-check could not run: ${e.message}`); process.exitCode = 2; }
}
