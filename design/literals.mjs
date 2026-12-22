// A hard-coded colour in a string of TypeScript or JavaScript, canvas code too.
//   node design/literals.mjs [--allow design/literals-allow.json] <file or folder>...
// The allow list: [{ "file": "src/a.ts", "value": "#fff", "reason": "why this one cannot be a token" }]. An entry with no reason, or that
// matches nothing, fails. Canvas code reads a token: getComputedStyle(document.documentElement).getPropertyValue('--ks-accent').
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { COLOURS, COLOUR_FN, HEX } from '../ui/check.mjs';

const CODE = /\.(?:[cm]?[jt]sx?)$/;

/** The text of each string and template of the source, with its line. Comments and regular expressions are left out. */
export function strings(src) {
  const out = [], braces = [];           // braces: one count per open ${ of a template
  let i = 0, line = 1, last = '';        // last: the last character that is not a space, to tell a division from a regular expression
  const template = () => {               // from the character after ` or } to the next ${ or `
    let text = ''; const at = line;
    for (; i < src.length; i++) {
      if (src[i] === '\\') { text += src[i + 1] ?? ''; if (src[i + 1] === '\n') line++; i++; continue; }
      if (src[i] === '`') { i++; last = '`'; break; }
      if (src[i] === '$' && src[i + 1] === '{') { i += 2; braces.push(0); last = '{'; break; }
      if (src[i] === '\n') line++;
      text += src[i];
    }
    out.push({ text, line: at });
  };
  while (i < src.length) {
    const c = src[i], two = src.slice(i, i + 2);
    if (c === '\n') { line++; i++; }
    else if (two === '//') { while (i < src.length && src[i] !== '\n') i++; }
    else if (two === '/*') { const end = src.indexOf('*/', i + 2), stop = end < 0 ? src.length : end + 2; line += src.slice(i, stop).split('\n').length - 1; i = stop; }
    else if (c === "'" && /[a-z]/i.test(src[i - 1] ?? '')) i++;          // Don't: an apostrophe in JSX text
    else if (c === '"' || c === "'") {
      let j = i + 1; while (j < src.length && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      if (src[j] === c) { out.push({ text: src.slice(i + 1, j), line }); i = j + 1; } else i++;
      last = c;
    }
    else if (c === '`') { i++; template(); }
    else if (c === '/' && (!last || /[(,=:[!&|?{};+\-*%~^<]/.test(last) || /\b(?:return|typeof|case|in|of)\s*$/.test(src.slice(Math.max(0, i - 12), i)))) {
      let j = i + 1, set = false;
      while (j < src.length && src[j] !== '\n' && (set || src[j] !== '/')) { if (src[j] === '\\') j++; else if (src[j] === '[') set = true; else if (src[j] === ']') set = false; j++; }
      i = src[j] === '/' ? j + 1 : i + 1; last = '/';
    }
    else {
      if (braces.length && c === '{') braces[braces.length - 1]++;
      if (braces.length && c === '}' && braces[braces.length - 1]-- === 0) { braces.pop(); i++; template(); continue; }
      if (!/\s/.test(c)) last = c;
      i++;
    }
  }
  return out;
}

const hexes = new RegExp(`${HEX.source}(?![\\w-])`, 'gi'), fns = new RegExp(COLOUR_FN.source, 'gi');
// a colour word counts when it is the whole string, or stands in a CSS or SVG declaration in the string
const DECLARED = /(?:color|background|fill|stroke|border|outline|shadow)[\w-]*\s*[:=]\s*["']?([^;"'}<>]*)/gi;
/** The colours of one string. */
export function colours(text) {
  const out = [...text.matchAll(hexes)].filter(m => [4, 5, 7, 9].includes(m[0].length)).map(m => m[0]);
  for (const m of text.matchAll(fns)) {
    const rest = text.slice(m.index), end = rest.indexOf(')');
    // a mix of tokens is no literal; a hex or a word in the mix is found by itself
    if (!/^(?:color-mix|light-dark)\(|^[\w-]+\(\s*(?:from\s+)?var\(/i.test(rest)) out.push(end < 0 ? rest.trim().slice(0, 40) : rest.slice(0, end + 1));
  }
  const word = w => COLOURS.has(w.toLowerCase()) && out.push(w);
  const words = t => (t.replace(/--[\w-]+/g, '').match(/(?<![\w-])[a-z]+(?![\w(-])/gi) ?? []).forEach(word);
  if (/^\s*[a-z]+\s*$/i.test(text)) word(text.trim());
  else if (/\b(?:color-mix|light-dark)\(/i.test(text)) words(text);
  else for (const [, value] of text.matchAll(DECLARED)) words(value);
  return out;
}

export function files(paths) {
  const out = [], walk = p => {
    if (!statSync(p).isDirectory()) { if (CODE.test(p)) out.push(p); return; }
    for (const f of readdirSync(p).sort()) if (f !== 'node_modules' && !f.startsWith('.')) walk(join(p, f));
  };
  paths.forEach(walk);
  return out;
}

/** Findings of the files, as lines of text, and what was read. */
export function check(paths, allow = [], root = process.cwd()) {
  const out = [], used = new Set(), list = files(paths);
  allow.forEach((a, i) => {
    if (!a.file || !a.value) out.push(`allow list, entry ${i + 1}: needs "file" and "value"`);
    if (String(a.reason ?? '').trim().length < 10) out.push(`allow list, entry ${i + 1} (${a.file} ${a.value}): no reason`);
  });
  for (const f of list) {
    const name = relative(root, resolve(f)).split(sep).join('/');
    for (const { text, line } of strings(readFileSync(f, 'utf8'))) for (const value of colours(text)) {
      const at = allow.findIndex(a => a.file === name && a.value === value);
      if (at >= 0) used.add(at);
      else out.push(`${name}:${line} the colour ${value} is a literal; read a token`);
    }
  }
  allow.forEach((a, i) => { if (!used.has(i)) out.push(`allow list, entry ${i + 1} (${a.file} ${a.value}): matches nothing; delete it`); });
  return { out, read: list.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), i = args.indexOf('--allow'), named = i >= 0 ? args.splice(i, 2)[1] : null;
  const file = named ?? 'design/literals-allow.json';
  if (!args.length || (named && !existsSync(named))) { console.error(args.length ? `${named}: no such file` : 'usage: literals.mjs [--allow <file>] <file or folder>...'); process.exit(2); }
  const { out, read } = check(args, existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []);
  out.forEach(l => console.log(l));
  console.log(`literals: ${out.length ? `${out.length} finding(s)` : 'ok'}, ${read} file(s) read`);
  process.exit(out.length ? 1 : 0);
}
