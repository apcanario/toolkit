// The pictures of theming.html, and faults.json: a look with six mistakes, as the check shows it to a person. Then `python3 docs/plans/ds-4/build.py`.
//   node docs/plans/ds-4/shots.mjs            VERIFY_CHROMIUM names another browser
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from '../../../ui/front-check.mjs';
import { WORDS } from '../../../ui/front-check-report.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url)), UI = join(HERE, '..', '..', '..', 'ui'), STARTER = join(UI, 'concepts', 'starter');
const tmp = mkdtempSync(join(tmpdir(), 'ds-4-')), exe = process.env.VERIFY_CHROMIUM, launch = () => chromium.launch(exe ? { executablePath: exe } : {});
// [file, what stands there, what a tired hand made of it]
const MISTAKES = [
  ['components.css', '.icon { margin-inline: -4px; padding: 0; } .icon::before { inset: 4px; }', '.icon { padding: 0; min-width: 28px; min-height: 28px; width: 28px; height: 28px; } .icon::before { inset: 0; }'],
  ['components.css', '.hint { color: var(--soft); }', '.hint { color: var(--thin); }'],
  ['components.css', /\.arrow:dir\(rtl\).*\n/, ''],
  ['components.css', '.wrap { display: flex; flex-wrap: wrap;', '.wrap { display: flex;'],
  ['instruments/handpan.css', '.spot[data-centre] {', '.spot { width: 74px !important; height: 74px !important; } .spot[data-centre] {'],
  ['instruments/queued-switch.css', /\[data-waiting\] \.lamp::before.*\n/, ''],
];
try {
  const sick = join(tmp, 'sick');
  cpSync(STARTER, sick, { recursive: true });
  for (const [file, from, to] of MISTAKES) { const path = join(sick, file), was = readFileSync(path, 'utf8'), now = was.replace(from, to); if (now === was) throw new Error(`${file}: the place of a mistake is gone: ${from}`); writeFileSync(path, now); }
  const { faults } = await check([sick], { parts: ['pager', 'field', 'choice', 'handpan', 'queued-switch'], all: true, webkit: false, page: true, modes: ['light'], jobs: 2 });
  const kept = []; for (const f of faults) if (f.picture && !kept.some(k => k.rule === f.rule && k.part === f.part)) kept.push({ rule: f.rule, part: f.part, state: f.state, reason: f.reason, title: WORDS[f.rule][0], repair: WORDS[f.rule][1], clip: f.picture.clip, box: f.box, png: f.picture.png });
  const browser = await launch(), page = await browser.newPage();
  // a page for a phone: the pictures as JPEG
  for (const f of kept) { f.jpg = await page.evaluate(async png => { const i = new Image(); i.src = `data:image/png;base64,${png}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }); c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/jpeg', .8).split(',')[1]; }, f.png); delete f.png; }
  writeFileSync(join(HERE, 'faults.json'), JSON.stringify(kept, null, 1) + '\n');
  // the looks beside each other: the same tiles of each, by day and by night
  const looks = process.argv.slice(2).map(l => l.replace(/\/$/, ''));
  for (const folder of [STARTER, ...looks]) {
    const name = folder.split('/').at(-1), live = join(tmp, `${name}.html`);
    execFileSync('python3', [join(UI, 'front-check-live.py'), folder, '--out', live]);
    for (const mode of ['light', 'dark']) {
      const p = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: mode });
      await p.goto(`file://${live}`);
      await p.waitForTimeout(600);
      const at = await p.evaluate(() => { const g = document.querySelector('#grid').getBoundingClientRect(); return { x: 0, y: g.y + scrollY - 12, width: 390, height: g.height + 20 }; });
      await p.setViewportSize({ width: 390, height: 1500 });
      await p.addStyleTag({ content: '#bar { display: none !important; }' });
      await p.waitForTimeout(500);
      await p.screenshot({ path: join(HERE, `${name}-${mode}.jpg`), type: 'jpeg', quality: 78, clip: at });
      await p.setViewportSize({ width: 390, height: 844 });
      await p.evaluate(() => document.querySelector('#instruments').scrollIntoView());
      await p.waitForTimeout(900);
      const tall = await p.evaluate(() => document.documentElement.scrollHeight);
      await p.setViewportSize({ width: 390, height: tall });
      await p.waitForTimeout(900);
      const box = await p.evaluate(() => { const g = document.querySelector('#played').getBoundingClientRect(); return { x: 0, y: g.y + scrollY - 8, width: 390, height: g.height + 12 }; });
      await p.screenshot({ path: join(HERE, `${name}-instruments-${mode}.jpg`), type: 'jpeg', quality: 72, clip: box });
      await p.close();
    }
  }
  await browser.close();
  console.log(`${kept.length} faults, ${looks.length + 1} looks`);
} finally { rmSync(tmp, { recursive: true, force: true }); }
