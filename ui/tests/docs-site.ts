// The documentation site for the tests that open it: one build for all workers of a run. Each worker built its own, 10 to 13 s of a processor, and three at a time came near the 30 s that a beforeAll has.
// The first worker that asks builds, and the others wait for it. The folder has the name of the run (playwright.config.ts), so no old site is taken for a new one. With --at-root: what goes out is what is weighed and pressed; reached.ts takes it away at the end.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DOCS = fileURLToPath(new URL('../docs/', import.meta.url));
export const siteFolder = () => join(DOCS, 'out', `test-${process.env.DOCS_RUN}`);

export async function docsSite(): Promise<string> {
  const run = siteFolder(), site = join(run, 'site'), told = join(run, 'told'); // told: '' for a site that is there, or what went wrong
  mkdirSync(join(DOCS, 'out'), { recursive: true });
  try { mkdirSync(run); } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
    while (!existsSync(told)) await new Promise(done => setTimeout(done, 100));
    const wrong = readFileSync(told, 'utf8');
    if (wrong) throw new Error(`the documentation site was not built: ${wrong}`);
    return site;
  }
  let wrong = '';
  try { execFileSync('python3', [join(DOCS, 'build.py'), '--at-root', site]); } catch (e) { wrong = String(e) || 'nobody knows why'; throw e; }
  finally { writeFileSync(`${told}.new`, wrong); renameSync(`${told}.new`, told); } // in one step: nobody reads half of it
  return site;
}
