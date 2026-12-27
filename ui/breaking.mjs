#!/usr/bin/env node
// What breaks for an app: the contracts now beside those of an older commit or tag. One line for each change of elements, states, events or keys, and it says what an app must do.
//
//   node ui/breaking.mjs                      since the newest tag ui-v*, or, with no such tag, since the place where this branch left main
//   node ui/breaking.mjs --since <commit>     since that commit
//   node ui/breaking.mjs --github             each line as a note on the pull request
//
// Exit 0 with changes and without: it is a note until there is a version 0. Exit 2: it could not look (no such commit in this clone).
// It reads the words of a contract. A change of behaviour that no word of it says is not seen here: the tests of the part see that.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), FOLDERS = ['ui/lib/parts', 'ui/lib/instruments'];
const isContract = name => name.endsWith('.json') && !name.endsWith('.guide.json');
const optional = text => /^optional\b/.test(text);
const short = text => { const s = String(text); return s.length > 160 ? `${s.slice(0, 157)}...` : s; };

// what an app must do, for each kind of change. `out`: it went; `in`: it is new; `other`: other words. null: nothing breaks
const TODO = {
  elements: {
    out: name => `take data-el="${name}" out of your markup, or keep it as an element of your own: the library does not know it now`,
    in: (name, text) => optional(text) ? null : `write data-el="${name}" in your markup: ${short(text)}`,
    other: (name, was, is) => optional(is) && !optional(was) ? null : `look at your data-el="${name}". It was: ${short(was)}. It is: ${short(is)}`,
  },
  states: {
    out: name => `take the drawing of "${name}" out of your look: nothing gets into this state now`,
    in: (name, text) => optional(text) ? null : `draw the state "${name}" in your look${text ? `: ${short(text)}` : ''}`,
    other: (name, was, is) => `change the selector of "${name}" in your look. It was: ${short(was) || 'none'}. It is: ${short(is) || 'none'}`,
  },
  events: {
    out: name => `take away what listens for ${name}: it is not sent now`,
    in: () => null,
    other: (name, was, is) => `look at what listens for ${name}. It was: ${short(was)}. It is: ${short(is)}`,
  },
  keys: {
    out: name => `tell the people who use your app: ${name} does nothing now`,
    in: (name, text) => `look if your app has ${name} for itself. Now it is: ${short(text)}`,
    other: (name, was, is) => `tell the people who use your app: ${name} does another thing. It was: ${short(was)}. It is: ${short(is)}`,
  },
};

/** The lines for two sets of contracts, {part: contract}. */
export function changes(was, is) {
  const lines = [];
  for (const part of Object.keys(was).sort()) {
    if (!is[part]) { lines.push(`${part}: the part is gone. Stay at your version, or draw it yourself from your copy`); continue; }
    for (const [kind, say] of Object.entries(TODO)) {
      const old = was[part][kind] ?? {}, now = is[part][kind] ?? {}, text = v => typeof v === 'string' ? v : JSON.stringify(v);
      for (const name of [...new Set([...Object.keys(old), ...Object.keys(now)])]) {
        const line = !(name in now) ? say.out(name) : !(name in old) ? say.in(name, text(now[name])) : text(old[name]) !== text(now[name]) ? say.other(name, text(old[name]), text(now[name])) : null;
        if (line) lines.push(`${part}, ${kind}: ${line}`);
      }
    }
  }
  return lines;
}

const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
/** The contracts of a commit, or, with none, those of the folder. */
export function contracts(commit) {
  const names = commit ? git('ls-tree', '--name-only', commit, '--', ...FOLDERS.map(f => `${f}/`)).split('\n') : FOLDERS.flatMap(f => existsSync(join(ROOT, f)) ? readdirSync(join(ROOT, f)).map(n => `${f}/${n}`) : []);
  return Object.fromEntries(names.filter(isContract).map(n => [basename(n, '.json'), JSON.parse(commit ? git('show', `${commit}:${n}`) : readFileSync(join(ROOT, n), 'utf8'))]));
}
/** The newest version; before the first one, where this branch left main. */
export function newest() {
  const tag = git('tag', '--list', 'ui-v*', '--sort=-version:refname').split('\n')[0];
  return tag || git('merge-base', 'HEAD', 'origin/main');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), at = args.indexOf('--since');
  try {
    const since = at < 0 ? newest() : args[at + 1], id = git('rev-parse', '--short', '--verify', `${since}^{commit}`);
    const lines = changes(contracts(id), contracts());
    console.log(lines.length ? lines.map(l => args.includes('--github') ? `::notice title=An app must change::${l.replaceAll('%', '%25')}` : l).join('\n') : 'no contract changed');
    console.log(`${lines.length} since ${since}${since.startsWith(id) || since === id ? '' : ` (${id})`}`);
  } catch (e) {
    console.error(`breaking.mjs could not look: ${String(e.stderr || e.message).trim()}`);
    process.exitCode = 2;
  }
}
