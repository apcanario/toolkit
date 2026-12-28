// The build (tools/build.mjs) and the unit tests. From the template: do not edit.
import { defineConfig } from 'vitest/config';
import { input, plugins } from './tools/privacy.mjs';

export default defineConfig({
  base: './', // the same files work at the root, in a folder of GitHub Pages and in the Android app
  plugins,
  build: { modulePreload: { polyfill: false }, rolldownOptions: { input } },
  test: { include: ['src/**/*.test.ts', 'tests/**/*.test.mjs'] },
});
