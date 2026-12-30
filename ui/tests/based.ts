// The drawing of an instrument by the base (ui/lib/draw/) in a look, for a test that asks each look the same: its CSS for a shadow root, and the one markup in its place. null: the look draws it by hand.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const UI = fileURLToPath(new URL('..', import.meta.url)), made = new Map<string, { css: string; html: string } | null>();
/** folder: of the look, from ui/, as fronts/rcl. */
export function based(folder: string, part: string) {
  const key = `${folder} ${part}`;
  if (!made.has(key)) {
    const home = join(UI, folder), hand = existsSync(join(home, 'instruments', `${part}.html`)) || !existsSync(join(home, 'theme.css'));
    made.set(key, hand ? null : {
      css: execFileSync('python3', ['-c', 'import sys; from pathlib import Path; sys.path[:0] = [sys.argv[1] + "gallery", sys.argv[1]]; import board_build as b; print(b.based(Path(sys.argv[1]) / sys.argv[2], [sys.argv[3]])[1])', UI, folder, part], { encoding: 'utf8', maxBuffer: 1 << 26 }),
      html: `<div data-cell="${part}" style="height:100%;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr)"><div data-place="${part}">${readFileSync(join(UI, 'lib/instruments', `${part}.html`), 'utf8')}</div></div>`,
    });
  }
  return made.get(key)!;
}
