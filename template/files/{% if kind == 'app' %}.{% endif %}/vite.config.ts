// The build (tools/build.mjs) and the unit tests. From the template: do not edit.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // the same files work at the root, in a folder of GitHub Pages and in the Android app
  build: { modulePreload: { polyfill: false } },
  test: { include: ['src/**/*.test.ts', 'tests/**/*.test.mjs'] },
});
