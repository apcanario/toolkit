#!/usr/bin/env node
// A look that draws with chance has one throw in its markup, so that a page with no script, and the first frame of each other page, is whole.
//   node ui/gallery/front_still.mjs           writes the prints into markup/ and instruments/ of each look whose front.js gives `still`
//   node ui/gallery/front_still.mjs --check   exit 1 when a file is not what front.js gives
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const UI = new URL('../', import.meta.url), check = process.argv.includes('--check'), old = [];
for (const group of ['fronts', 'concepts']) for (const name of readdirSync(new URL(`${group}/`, UI))) {
  const folder = new URL(`${group}/${name}/`, UI);
  if (!existsSync(new URL('front.js', folder))) continue;
  const { still } = await import(new URL('front.js', folder));
  if (!still) continue;
  for (const place of ['markup', 'instruments']) for (const file of readdirSync(new URL(`${place}/`, folder)).filter(f => f.endsWith('.html'))) {
    const path = new URL(`${place}/${file}`, folder), was = readFileSync(path, 'utf8'), now = still(was);
    if (was === now) continue;
    old.push(fileURLToPath(path));
    if (!check) writeFileSync(path, now);
  }
}
if (old.length) console.log(`${check ? 'old, run node ui/gallery/front_still.mjs' : 'written'}: ${old.join(', ')}`); else console.log('each print in the markup is the one of front.js');
process.exit(check && old.length ? 1 : 0);
