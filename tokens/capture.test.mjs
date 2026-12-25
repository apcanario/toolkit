import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, linkSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const fixture = join(here, "fixtures/capture");
const dir = mkdtempSync(join(tmpdir(), "capture-"));
after(() => rmSync(dir, { recursive: true, force: true }));
// run from the toolkit root, where playwright is
const tool = (...args) => spawnSync("node", [join(here, "capture.mjs"), ...args], { cwd: join(here, ".."), encoding: "utf8" });
const take = (name, dist = fixture, ...more) => {
  const got = tool(dist, join(dir, name), join(fixture, "states.mjs"), ...more);
  assert.equal(got.status, 0, got.stderr);
  return join(dir, name);
};

test("two captures of one build are equal; --mut and a changed pseudo-element or canvas colour are not", () => {
  const first = take("a");
  assert.equal(readdirSync(first).length, 8); // two states, two widths, text and picture
  assert.match(readFileSync(join(first, "375-counted.txt"), "utf8"), /CANVAS 0 c 40x40 data:image\/png/);
  const same = tool("--diff", first, take("b"));
  assert.equal(same.status, 0, same.stdout);

  const mut = tool("--diff", first, take("mut", fixture, "--mut", ":root{--ground:#101015 !important}"));
  assert.equal(mut.status, 1);
  assert.match(mut.stdout, /background-color/);

  for (const [token, seen] of [["--mark: #ff6b6b", /::before/], ["--dot: #2a9d8f", /CANVAS/]]) {
    const dist = join(dir, `dist${token.slice(2, 5)}`);
    cpSync(fixture, dist, { recursive: true });
    writeFileSync(join(dist, "index.html"), readFileSync(join(dist, "index.html"), "utf8").replace(token, `${token.split(":")[0]}: #123456`));
    const got = tool("--diff", first, take(`out${token.slice(2, 5)}`, dist));
    assert.equal(got.status, 1, token);
    assert.match(got.stdout, seen);
  }
});

test("a used output folder and a missing file are refused", () => {
  const used = take("used");
  assert.notEqual(tool(fixture, used, join(fixture, "states.mjs")).status, 0);
  const less = join(dir, "less");
  cpSync(used, less, { recursive: true });
  rmSync(join(less, "375-start.png"));
  assert.equal(tool("--diff", used, less).status, 1);
});

test("--diff on 264 large files that all differ ends under a fixed heap", () => {
  const sides = ["much-a", "much-b"].map((name, side) => {
    const at = join(dir, name), line = `7 DIV | ${"width:1px; ".repeat(400)}`;
    mkdirSync(at);
    // 6 MB each; one file under many names, so the disk holds it one time
    writeFileSync(join(at, "0.txt"), `${`${line}\n`.repeat(1400)}8 P#last | color:red; background-color:rgb(16, 16, ${side}); width:2px\n`);
    writeFileSync(join(at, "0.png"), Buffer.alloc(6e6, side));
    for (let i = 1; i < 132; i++) for (const kind of ["txt", "png"]) linkSync(join(at, `0.${kind}`), join(at, `${i}.${kind}`));
    return at;
  });
  const got = spawnSync("node", ["--max-old-space-size=96", join(here, "capture.mjs"), "--diff", ...sides], { encoding: "utf8" });
  assert.equal(got.status, 1, got.stderr.slice(-300));
  assert.match(got.stdout, /DIFFERENT, 264 of 264 files/);
  assert.equal(got.stdout.match(/^ {2}\d+\.txt: 8 P#last: background-color:rgb\(16, 16, 0\) -> background-color:rgb\(16, 16, 1\)$/gm)?.length, 132);
});

test("--diff names the place also when one file only goes on where the other ends", () => {
  const sides = ["1 A | a:1; b:2\n", "1 A | a:1; b:2; c:3\n2 B | d:4\n"].map((text, i) => {
    const at = join(dir, `short${i}`);
    mkdirSync(at);
    writeFileSync(join(at, "x.txt"), text);
    return at;
  });
  assert.match(tool("--diff", ...sides).stdout, /x\.txt: 1 A:  -> c:3$/m);
});

test("a failed state is named and the rest runs; the same command again takes only what is not there", () => {
  const states = join(dir, "lamp.mjs"), out = join(dir, "goes-on"), whole = join(dir, "whole"), dist = join(dir, "lamp");
  cpSync(fixture, dist, { recursive: true });
  writeFileSync(states, `export const states = {
    start: async () => {},
    broken: async (page) => { if (process.env.LAMP === "stop") process.kill(process.pid, "SIGKILL"); if (process.env.LAMP === "fail") throw new Error("no lamp here"); await page.click("#more"); },
    counted: async (page, run) => { await page.click("#more"); await run(600); },
  };`);
  const run = (lamp, to = out, ...more) => spawnSync("node", [join(here, "capture.mjs"), dist, to, states, ...more], { cwd: join(here, ".."), encoding: "utf8", env: { ...process.env, LAMP: lamp } });
  const files = (at) => readdirSync(at).filter((n) => /\.(txt|png)$/.test(n)).sort();
  const times = () => Object.fromEntries(files(out).map((n) => [n, statSync(join(out, n)).mtimeMs]));

  assert.equal(run("stop").signal, "SIGKILL"); // the run stops in its second state
  assert.deepEqual(files(out), ["375-start.png", "375-start.txt"]);

  const first = times(), failed = run("fail");
  assert.equal(failed.status, 1, failed.stderr);
  for (const id of ["375-broken", "1280-broken"]) assert.match(failed.stdout, new RegExp(`^FAILED ${id}: .*no lamp here`, "m"));
  assert.equal(files(out).length, 8);
  assert.equal(times()["375-start.png"], first["375-start.png"]);
  assert.match(tool("--diff", out, out).stdout, /DIFFERENT[^]*not finished/); // else two halves are EQUAL

  // another build, another --mut, another states file: old pictures would stand beside new ones
  const page = readFileSync(join(dist, "index.html"), "utf8"), text = readFileSync(states, "utf8");
  writeFileSync(join(dist, "index.html"), page.replace("Lamp", "Lamb"));
  assert.match(run("").stderr, /is not empty/);
  writeFileSync(join(dist, "index.html"), page);
  assert.match(run("", out, "--mut", "h1{color:red}").stderr, /is not empty/);
  writeFileSync(states, `${text}\n`);
  assert.match(run("").stderr, /is not empty/);
  writeFileSync(states, text);
  assert.equal(files(out).length, 8);

  const second = times(), done = run("");
  assert.equal(done.status, 0, done.stderr);
  assert.equal(readdirSync(out).length, 12); // and no other file
  for (const [name, time] of Object.entries(second)) assert.equal(times()[name], time, name);
  assert.equal(run("", whole).status, 0);
  assert.match(tool("--diff", out, whole).stdout, /EQUAL, 12 files/);
  assert.match(run("").stderr, /is not empty/); // it is finished: a used folder as each other
});

test("a promise that a failed state left behind and a malformed address do not stop the run", () => {
  const states = join(dir, "loose.mjs"), out = join(dir, "loose");
  writeFileSync(states, `export const widths = [[375, 812]];
  export const states = {
    pending: async (page) => { const p = page.waitForEvent("popup"); await page.click("#nothere", { timeout: 200 }); await p; },
    unasked: async (page) => { page.waitForEvent("popup"); },
    malformed: async (page) => { await page.evaluate(() => fetch("/%").catch(() => {})); },
    last: async () => {},
  };`);
  const got = tool(fixture, out, states);
  assert.equal(got.status, 1, got.stderr);
  assert.match(got.stdout, /2 FAILED: 375-pending, 375-unasked$/m);
  assert.deepEqual(readdirSync(out).filter((n) => n.endsWith(".png")).sort(), ["375-last.png", "375-malformed.png"]);
});

test("a build that changes while the capture runs is not finished", () => {
  const states = join(dir, "rebuild.mjs"), out = join(dir, "rebuild"), dist = join(dir, "rebuilt");
  cpSync(fixture, dist, { recursive: true });
  writeFileSync(states, `import { appendFileSync } from "node:fs";
  export const widths = [[375, 812]];
  export const states = { a: async () => { appendFileSync(${JSON.stringify(join(dist, "index.html"))}, "<p>new</p>"); }, b: async () => {} };`);
  const got = tool(dist, out, states);
  assert.notEqual(got.status, 0);
  assert.match(got.stderr, /changed while/);
  assert.match(tool("--diff", out, out).stdout, /not finished/);
  assert.match(tool(dist, out, states).stderr, /is not empty/);
});
