// The page about privacy: src/privacy.html, at the address /privacy.html. An app that has no such file is built without it.
// From the template: do not edit. Plain JavaScript, so that an app needs no types of Node.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = name => fileURLToPath(new URL(`../${name}`, import.meta.url)).replaceAll('\\', '/');
const own = at('src/privacy.html'), page = at('privacy.html'), there = existsSync(own);

/** The pages that Vite builds. */
export const input = there ? [at('index.html'), page] : at('index.html');
export const plugins = there ? [{
  name: 'privacy',
  resolveId: id => id === page ? id : null,
  load: id => id === page ? readFileSync(own, 'utf8') : null,
  configureServer(server) {
    server.middlewares.use((req, _res, next) => { if (req.url?.split('?')[0] === '/privacy.html') req.url = '/src/privacy.html'; next(); });
  },
}] : [];
