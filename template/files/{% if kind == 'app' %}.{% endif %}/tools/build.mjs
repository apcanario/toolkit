// Writes dist/: Vite builds index.html, src/ and public/, then the offline shell gets the list of all built files.
// From the template: do not edit.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
await build({ root, logLevel: 'warn' });

const walk = d => readdirSync(d).sort().flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]);
const files = walk(dist);
const hash = createHash('sha256');
for (const f of files) hash.update(relative(dist, f)).update(readFileSync(f));
const list = ['./', ...files.map(f => './' + relative(dist, f).split(sep).join('/'))];
writeFileSync(join(dist, 'sw.js'), readFileSync(join(root, 'tools', 'sw.js'), 'utf8')
  .replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(list))
  .replace('__FIRST__', JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).shell ?? 'network'));
console.log(`build: dist/ (${files.length} files)`);
