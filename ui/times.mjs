#!/usr/bin/env node
// Where does the time of the jobs `ui`, `front` and `board` go, and what grows? It reads runs of GitHub with `gh`, and changes nothing there.
//   node ui/times.mjs                 the newest whole run of main beside the one 12 runs before it: each job, each step, each file of tests
//   node ui/times.mjs <run> <run>     two runs, by the number in their address: the old one first
//   node ui/times.mjs --write [run...]   writes ui/tests/times.json: playwright.config.ts cuts the parts of `board` by it, so that they end together. Give three runs or more: the machines of GitHub differ by 1.5 times, and of each file the run in the middle is taken
//   node ui/times.mjs --webkit [run]  the same for the nightly run in WebKit, where the board takes four times as long: ui/tests/times-webkit.json
// The seconds of a file are those of all its tests, one after the other. With n workers the step takes a part of them.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = process.env.GITHUB_REPOSITORY ?? 'apcanario/toolkit', FILE = fileURLToPath(new URL('tests/times.json', import.meta.url)), WEBKIT = fileURLToPath(new URL('tests/times-webkit.json', import.meta.url));
const api = path => execFileSync('gh', ['api', `repos/${REPO}/${path}`], { encoding: 'utf8', maxBuffer: 1 << 28 });
const mins = ms => (ms / 6e4).toFixed(1), between = x => Date.parse(x.completed_at) - Date.parse(x.started_at);

/** The tests in the log of a job, as the reporter `list` writes them: { file, seconds }. One that left itself out has no time, and counts. */
export function tests(log) {
  const out = [];
  for (const [, at, file, n, unit] of log.matchAll(/(?:✓|ok|✘|-)\s+(\d+) (?:\[\w+\] › )?(?:\S*\/)?([\w-]+\.[\w.]+):\d+:\d+ › .*?(?: \(([\d.]+)(ms|s|m)\))?\s*$/gm)) out.push({ file, at: +at, seconds: unit ? n * { ms: .001, s: 1, m: 60 }[unit] : 0 });
  return out;
}
/** The seconds of each eighth of the tests of a file, in their order: for a file of a minute or more, with that many tests. */
export function slices(seconds) {
  if (seconds.length < 8 || seconds.reduce((n, s) => n + s, 0) < 60) return null;
  const out = Array(8).fill(0);
  // a test that lies over the end of an eighth counts in both, by its share
  for (const [i, s] of seconds.entries()) for (let k = 0; k < 8; k++) out[k] += s * Math.max(0, Math.min((i + 1) * 8 / seconds.length, k + 1) - Math.max(i * 8 / seconds.length, k)) / (8 / seconds.length);
  return out.map(s => Math.round(s * 10) / 10);
}
/** For each file how many tests it has, and their seconds. */
export function byFile(list) {
  const out = {};
  for (const { file, seconds } of list) { const at = out[file] ??= [0, 0]; at[0]++; at[1] += seconds; }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a < b ? -1 : 1).map(([f, [n, s]]) => [f, [n, Math.round(s * 10) / 10]]));
}
/** Of some runs, each as { file: [tests, seconds, slices] }: for each file the entry whose seconds are in the middle (of two the longer one). The newest run says which files there are. */
export function middle(runs) {
  return Object.fromEntries(Object.keys(runs[0]).map(f => { const all = runs.map(r => r[f]).filter(Boolean).sort((a, b) => a[1] - b[1]); return [f, all[all.length >> 1]]; }));
}
/** How many tests each file has now, in the order in which they run: from `playwright test --list`. */
export function counted(list) {
  const out = {};
  for (const [, file] of list.matchAll(/^\s+(?:\[\w+\] › )?(?:\S*\/)?([\w-]+\.[\w.]+):\d+:\d+ › /gm)) out[file] = (out[file] ?? 0) + 1;
  return out;
}
/** How many tests each of `total` parts gets, so that each has the same seconds. The files run in the order of their names, and are cut by their number of tests. `now`: that number, from counted(). By an old number each new test moved all cuts, and the 15 long ones of lib-looks fell into one part: 24 minutes, and another part had 7. A file that is not in `times` has short tests for this. own: the seconds that the first part has beside these. */
export function weights(times, files, total, own = 0, now = {}) {
  // a long file is not even: its last tests can take ten times as long as its first, so each of its slices counts for itself
  const all = [...files].sort().flatMap(f => { const [n, s, slices = [s]] = times[f] ?? [1, 1], here = now[f] ?? n; return slices.map(one => [here / slices.length, one * here / n]); }), sum = all.reduce((n, [, s]) => n + s, own), out = [], end = () => sum * (out.length + 1) / total - own;
  let count = 0, seconds = 0, from = 0;
  for (const [n, s] of all) {
    // one file can end more than one part
    while (out.length < total - 1 && seconds + s >= end()) { const at = count + n * (end() - seconds) / s; out.push(at - from); from = at; }
    count += n; seconds += s;
  }
  while (out.length < total) { out.push(count - from); from = count; }
  return out.map(n => Math.round(n * 100) / 100);
}

function run(id) {
  const jobs = JSON.parse(api(`actions/runs/${id}/jobs?per_page=100`)).jobs.filter(j => /^(?:ui$|front$|board )/.test(j.name) && j.completed_at).sort((a, b) => a.name < b.name ? -1 : 1);
  return jobs.map(j => ({ name: j.name, ms: between(j), end: j.conclusion, steps: j.steps.filter(s => s.completed_at && between(s) > 15e3).map(s => ({ name: s.name, ms: between(s) })), tests: j.name === 'front' ? [] : tests(api(`actions/jobs/${j.id}/logs`)) }));
}

async function main(args) {
  const webkit = args.includes('--webkit'), write = webkit || args.includes('--write'), ids = args.filter(a => /^\d+$/.test(a));
  if (args.length !== ids.length + write || !write && ids.length > 2) { console.error('usage: node ui/times.mjs [<old run> <new run>] | --write [<run>...] | --webkit [<run>...]'); return 2; }
  if (!ids.length || !write && ids.length === 1) {
    const all = JSON.parse(api(webkit ? 'actions/workflows/webkit-nightly.yml/runs?status=success&per_page=1' : 'actions/workflows/ci.yml/runs?branch=main&event=push&status=success&per_page=13')).workflow_runs.map(r => r.id);
    if (!ids.length) ids.push(all[0]);
    if (!write) ids.unshift(all.at(-1));
  }
  if (write) {
    const each = ids.sort((a, b) => b - a).map(id => {
      // the jobs count from 1 each, and take the tests in the order of the parts
      const ran = run(id).filter(j => j.name.startsWith('board')).flatMap((j, i) => j.tests.map(t => ({ ...t, at: i * 1e5 + t.at }))), found = byFile(ran);
      for (const [f, v] of Object.entries(found)) { const own = slices(ran.filter(t => t.file === f).sort((a, b) => a.at - b.at).map(t => t.seconds)); if (own) v.push(own); }
      return found;
    });
    const none = ids.find((_, i) => !Object.keys(each[i]).length);
    if (none) { console.error(`no tests in the logs of ${none}`); return 1; }
    const found = middle(each);
    const file = webkit ? WEBKIT : FILE;
    writeFileSync(file, `{\n${Object.entries(found).map(([f, v]) => `  ${JSON.stringify(f)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`);
    console.log(`${file}: ${Object.keys(found).length} files`);
    return 0;
  }
  const [old, now] = ids.map(run), line = (what, a, b, unit) => console.log(`${what.padEnd(64).slice(0, 64)} ${String(a ?? '-').padStart(7)} ${String(b ?? '-').padStart(7)} ${unit}`);
  console.log(`runs ${ids.join(' and ')}: the older one first\n`);
  for (const job of now) {
    const was = old.find(j => j.name === job.name);
    line(`${job.name}${job.end === 'success' ? '' : ` (${job.end})`}`, was && mins(was.ms), mins(job.ms), 'min');
    for (const s of job.steps) { const w = was?.steps.find(x => x.name === s.name); line(`    ${s.name}`, w && mins(w.ms), mins(s.ms), 'min'); }
  }
  for (const [what, of] of [['ui', n => n === 'ui'], ['board', n => n.startsWith('board')]]) {
    const [a, b] = [old, now].map(r => byFile(r.filter(j => of(j.name)).flatMap(j => j.tests)));
    console.log(`\n${what}: the seconds of its tests, by file; in brackets how many tests`);
    for (const [f, [n, s]] of Object.entries(b).sort((x, y) => y[1][1] - x[1][1]).slice(0, 20)) line(`    ${f} (${a[f]?.[0] ?? 0} -> ${n})`, a[f] && Math.round(a[f][1]), Math.round(s), 's');
  }
  return 0;
}
if (process.argv[1] && existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2));
