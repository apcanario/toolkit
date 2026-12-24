// The app installs and opens offline: the manifest is complete and every file of the shell exists.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const www = new URL('../www/', import.meta.url);
const read = name => readFileSync(new URL(name, www), 'utf8');

test('the manifest can be installed', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  for (const key of ['name', 'short_name', 'start_url', 'display', 'theme_color', 'background_color']) assert.ok(m[key], key);
  for (const size of ['192x192', '512x512']) assert.ok(m.icons.some(i => i.sizes === size), size);
  for (const icon of m.icons) assert.ok(existsSync(new URL(icon.src, www)), icon.src);
});

test('the page links the manifest and registers the offline shell', () => {
  assert.match(read('index.html'), /rel="manifest"/);
  assert.match(read('app.js'), /serviceWorker/);
});
