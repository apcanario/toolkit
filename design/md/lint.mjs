// The findings of Google's own linter (@google/design.md, a development tool here: nothing of it goes to a page) for some DESIGN.md files.
//   node design/md/lint.mjs <file> ...     prints {file: findings} as JSON; exit 1 when one has an error
import { readFileSync } from 'node:fs';
import { lint } from '@google/design.md/linter';

const all = Object.fromEntries(process.argv.slice(2).map(file => [file, lint(readFileSync(file, 'utf8')).findings]));
console.log(JSON.stringify(all, null, 1));
process.exitCode = Object.values(all).flat().some(f => f.severity === 'error') ? 1 : 0;
