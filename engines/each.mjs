// The interface test of an engine runs against each of its files: <name>.js, and <name>-native.js when there is one.
//     each(import.meta.url, ({ test, load, native }) => { test('what it does', async t => { const { rng } = await load(t, { navigator: fake }); … }); });
// load(t, browser) reads the file new, as a page does, with the fake parts of the browser as globals until the test ends. Each call also looks if a result has
// the names that `gives` of the interface file has, and at the end if each function of the interface was called.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { basename, dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

// what a file imports is read new with it: a native file that uses the web file gets one of its own
registerHooks({ resolve(asked, from, next) {
  const found = next(asked, from), fresh = from.parentURL?.match(/\?fresh=\d+$/);
  return fresh && asked.startsWith('.') ? { ...found, url: found.url + fresh[0] } : found;
} });

let reads = 0;

export function each(testUrl, body) {
  const dir = dirname(fileURLToPath(testUrl)), name = basename(dir), face = JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf8'));
  for (const file of [`${name}.js`, `${name}-native.js`].filter(f => existsSync(join(dir, f)))) describe(file, () => {
    const called = new Set();
    const agrees = (fn, out) => {
      const { gives } = face.exports[fn] ?? {};
      if (gives && typeof gives === 'object' && out != null) assert.deepEqual(Object.keys(out).sort(), Object.keys(gives).sort(), `${file}: ${fn}() gives other names than ${name}.json says`);
      return out;
    };
    const watch = (fn, real) => typeof real !== 'function' ? real : new Proxy(real, { apply(target, self, args) {
      called.add(fn);
      const out = Reflect.apply(target, self, args);
      return typeof out?.then === 'function' ? out.then(o => agrees(fn, o)) : agrees(fn, out);
    } });
    const load = async (t, browser = {}) => {
      for (const [part, fake] of Object.entries({ window: globalThis, ...browser })) {
        const had = Object.getOwnPropertyDescriptor(globalThis, part);
        Object.defineProperty(globalThis, part, { value: fake, configurable: true, writable: true });
        t.after(() => { if (had) Object.defineProperty(globalThis, part, had); else delete globalThis[part]; });
      }
      const module = await import(`${pathToFileURL(join(dir, file))}?fresh=${++reads}`);
      return Object.fromEntries(Object.entries(module).map(([fn, real]) => [fn, watch(fn, real)]));
    };
    body({ test, load, native: file.endsWith('-native.js') });
    test('each function of the interface was called', () => assert.deepEqual(Object.keys(face.exports).filter(fn => face.exports[fn].params && !called.has(fn)), []));
  });
}
