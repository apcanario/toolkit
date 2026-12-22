import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
