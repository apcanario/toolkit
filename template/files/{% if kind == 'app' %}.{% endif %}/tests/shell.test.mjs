// The app installs, and the files from the toolkit are looked at. Yours: add your own tests of logic beside the code, as src/<name>.test.ts.
import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const at = name => new URL(`../${name}`, import.meta.url);
const read = name => readFileSync(at(name), 'utf8');

test('the manifest can be installed', () => {
  const m = JSON.parse(read('public/manifest.webmanifest'));
  for (const key of ['name', 'short_name', 'start_url', 'display', 'theme_color', 'background_color']) expect(m[key], key).toBeTruthy();
  for (const size of ['192x192', '512x512']) expect(m.icons.some(i => i.sizes === size), size).toBe(true);
  for (const icon of m.icons) expect(existsSync(at(`public/${icon.src}`)), icon.src).toBe(true);
});

test('the page links the manifest and registers the offline shell', () => {
  expect(read('index.html')).toMatch(/rel="manifest"/);
  expect(read('src/main.ts')).toMatch(/serviceWorker/);
});

test('npm test names each folder that came from the toolkit', () => {
  const words = JSON.parse(read('package.json')).scripts.test.split(' ');
  for (const folder of ['lib', 'engines', 'look']) if (existsSync(at(folder))) expect(words, `tools/taken.mjs ${folder}`).toContain(folder);
});
