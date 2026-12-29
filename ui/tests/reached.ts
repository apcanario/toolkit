// Before the tests of a pull request: the board with the tiles that it reaches and a few others, in ui/gallery/out/reached/ (looks.ts says which test opens it). One time for a run, and not when no file of the board is asked for.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import type { FullConfig } from '@playwright/test';
import { answer } from '../touched.mjs';

export default function reached(_: FullConfig) {
  const now = answer(), files = process.argv.slice(process.argv.indexOf('test') + 1).filter((a, i, all) => !a.startsWith('-') && !all[i - 1]?.match(/^--(?!.*=)/));
  if (now.all || files.length && !files.some(f => /^(?:.*\/)?(?:swap|board)/.test(f))) return;
  execFileSync('python3', [fileURLToPath(new URL('../gallery/board_build.py', import.meta.url)), '--reached', now.parts.join(',')], { stdio: 'inherit' });
}
