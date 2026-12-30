#!/usr/bin/env node
// A kit from the command line, the same bytes as the page gives. First: python3 ui/make/build.py
//   node ui/make/make.mjs <seed, address or kit> <file.zip or folder> [part ...]        with no part: those that the page shows
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { bareValues, read } from './kit.js';
import { files, joined, zip } from './pack.js';

const [text, to, ...parts] = process.argv.slice(2), kit = text && read(text);
const read_ = JSON.parse(readFileSync(new URL('out/data.json', import.meta.url), 'utf8')), own = kit && bareValues(kit), data = own ? joined(read_) : read_, lost = parts.filter(p => !(p in data.parts));
if (!kit || !to || lost.length) { console.error(lost.length ? `no part ${lost.join(', ')}. There: ${Object.keys(data.parts).join(', ')}` : 'node ui/make/make.mjs <seed, address or kit> <file.zip or folder> [part ...]'); process.exit(2); }
const all = files(data, kit, parts.length ? parts : own ? Object.keys(data.parts) : data.shown);
if (to.endsWith('.zip')) writeFileSync(to, zip(all, 'my-kit'));
else for (const [name, body] of all) { mkdirSync(dirname(join(to, name)), { recursive: true }); writeFileSync(join(to, name), body); }
console.log(`${to}: ${all.size} files`);
