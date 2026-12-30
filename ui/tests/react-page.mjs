// The examples of ui/react/ in one page, as an app has them: drawn on a server, taken over by React in strict mode. For lib-react.spec.ts. React and esbuild are here for the tests alone: no file that an app takes needs esbuild.
import { build } from 'esbuild';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const UI = fileURLToPath(new URL('../', import.meta.url));
export const NAMES = readdirSync(join(UI, 'react')).filter(f => f.endsWith('.jsx')).map(f => f.slice(0, -4)).sort();
// the examples say './lib/' and './engines/', as they stand in an app
const lib = { name: 'lib', setup(b) { b.onResolve({ filter: /^\.\/lib\// }, ({ path, importer }) => importer.startsWith(join(UI, 'react')) || importer.startsWith(join(UI, 'tests')) ? { path: join(UI, path) } : undefined); b.onResolve({ filter: /^\.\/engines\// }, ({ path }) => ({ path: join(UI, '../engines', path.slice(10, -3), path.slice(10)) })); } };
const pascal = name => name.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase());
/** The same examples, and the page can listen and write: heard(name, event) of the page gets each partchange, and useOutside(name, first) is a state that window.write[name] sets. */
const open = { name: 'open', setup(b) { b.onLoad({ filter: /[\\/]ui[\\/]react[\\/][\w-]+\.jsx$/ }, ({ path }) => {
  const name = path.match(/([\w-]+)\.jsx$/)[1], text = readFileSync(path, 'utf8'), root = new RegExp(`<${pascal(name)}(?=[\\s>])(?![^>]*onPartchange)`, 'g');
  return { loader: 'jsx', contents: text.replace("import { useState } from 'react';", '').replace('useState(', `window.useOutside('${name}', `).replaceAll(' = useState(', ` = window.useOutside('${name} too', `).replace(/onPartchange=\{(e => .*)\}(?=[\s>])/, (_, hear) => `onPartchange={window.heard('${name}', ${hear})}`).replace(root, all => `${all} onPartchange={window.heard('${name}')}`) };
}); } };
/** The same, with no data: as the markup of the component is. */
const bare = { name: 'bare', setup(b) { b.onLoad({ filter: /[\\/]ui[\\/]react[\\/][\w-]+\.jsx$/ }, ({ path }) => ({ loader: 'jsx', contents: readFileSync(path, 'utf8').replace(/\s(?:fill|feed|select|to|follow|level|now|place|choose|seek)=\{(?:\w+|[^{}]*|\{[^{}]*\}|[^{}]*\{[^{}]*\}[^{}]*)\}(?=[\s>])/g, '').replace(/\sscenes=\{\{.*?\}\}(?=[\s>])/, '') })); } };
const list = names => `${names.map((n, i) => `import { Example as E${i} } from '${join(UI, 'react', n)}.jsx';`).join('\n')}
import { createElement as h } from 'react';
export const examples = { ${names.map((n, i) => `'${n}': E${i}`).join(', ')} };
export const All = () => h('main', null, Object.entries(examples).map(([n, E]) => h('section', { key: n, 'data-example': n }, h(E))));`;
const options = { bundle: true, write: false, jsx: 'automatic', logLevel: 'silent', plugins: [lib], absWorkingDir: UI, define: { 'process.env.NODE_ENV': '"development"' } };
/** A script for the browser from the text of a module. It can import './lib/...', 'react', and 'all': the examples of `names`. */
export async function script(text, names = NAMES, { how = '', ...more } = {}) {
  const all = { name: 'all', setup(b) { b.onResolve({ filter: /^all$/ }, () => ({ path: 'all', namespace: 'all' })); b.onLoad({ filter: /.*/, namespace: 'all' }, () => ({ contents: list(names), resolveDir: join(UI, 'react') })); } };
  const { outputFiles } = await build({ ...options, plugins: [all, lib, ...{ open: [open], bare: [bare] }[how] ?? []], format: 'esm', stdin: { contents: text, resolveDir: join(UI, 'tests'), sourcefile: join(UI, 'tests/page.jsx'), loader: 'jsx' }, ...more });
  return outputFiles.find(f => !f.path.endsWith('.map')).text;
}
/** What a server draws, in Node, with no document. */
export async function drawn(names = NAMES, how = '') {
  const code = await script(`import { renderToString } from 'react-dom/server'; import { All } from 'all'; export const html = renderToString(<All />);`, names, { platform: 'node', format: 'cjs', how });
  const module = { exports: {} }, said = [], { error } = console;
  console.error = (...words) => said.push(words.map(String).join(' '));
  try { new Function('module', 'exports', 'require', code)(module, module.exports, createRequire(import.meta.url)); } finally { console.error = error; }
  return { html: module.exports.html, said };
}
