// The build (tools/build.mjs) and the unit tests. From the template: do not edit.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The page about privacy: src/privacy.html, at the address /privacy.html. An app that has no such file is built without it.
const at = (name: string) => fileURLToPath(new URL(name, import.meta.url)).replaceAll('\\', '/');
const own = at('src/privacy.html'), page = at('privacy.html'), there = existsSync(own);
const privacy = {
  name: 'privacy',
  resolveId: (id: string) => id === page ? id : null,
  load: (id: string) => id === page ? readFileSync(own, 'utf8') : null,
  configureServer(server: { middlewares: { use(run: (req: { url?: string }, res: unknown, next: () => void) => void): void } }) {
    server.middlewares.use((req, _res, next) => { if (req.url?.split('?')[0] === '/privacy.html') req.url = '/src/privacy.html'; next(); });
  },
};

export default defineConfig({
  base: './', // the same files work at the root, in a folder of GitHub Pages and in the Android app
  plugins: there ? [privacy] : [],
  build: { modulePreload: { polyfill: false }, rolldownOptions: { input: there ? [at('index.html'), page] : at('index.html') } },
  test: { include: ['src/**/*.test.ts', 'tests/**/*.test.mjs'] },
});
