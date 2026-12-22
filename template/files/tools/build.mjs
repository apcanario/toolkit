// Writes dist/: www/ as it is, the component kit from the pinned toolkit, and the list of files the offline shell keeps.
// From the template: do not edit.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const ui = join(dirname(createRequire(import.meta.url).resolve('toolkit/package.json')), 'ui');

rmSync(dist, { recursive: true, force: true });
cpSync(join(root, 'www'), dist, { recursive: true });
mkdirSync(join(dist, 'kit'));
for (const file of ['kit.css', 'kit.js', 'tokens/base.css']) cpSync(join(ui, file), join(dist, 'kit', file.split('/').pop()));

const walk = d => readdirSync(d).sort().flatMap(f => statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]);
const files = walk(dist).filter(f => !f.endsWith('sw.js'));
const hash = createHash('sha256');
for (const f of files) hash.update(relative(dist, f)).update(readFileSync(f));
const list = ['./', ...files.map(f => './' + relative(dist, f).split(sep).join('/'))];
const sw = join(dist, 'sw.js');
writeFileSync(sw, readFileSync(sw, 'utf8').replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(list)));
console.log(`build: dist/ (${list.length - 1} files)`);
