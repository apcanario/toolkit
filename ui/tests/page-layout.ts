// The default drawing of components, as CSS for a test page that has no theme: the names of the base, and the files of draw/.
import { readFileSync } from 'node:fs';

const DRAW = new URL('../lib/draw/', import.meta.url);
export const drawn = (parts: string[]) => ['names', ...parts].map(name => readFileSync(new URL(`${name}.css`, DRAW), 'utf8')).join('\n');
