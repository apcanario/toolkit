import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
for (const file of ["theme.css", "dark-first.css"]) test(`extract, then build, gives the source custom-property blocks of ${file}`, () => {
  const source = join(here, "fixtures", file);
  const dir = mkdtempSync(join(tmpdir(), "tokens-"));
  try {
    execFileSync("python3", [join(here, "extract.py"), source, "--out", dir]);
    execFileSync("node", [join(here, "build.mjs"), join(dir, "tokens.json"), join(dir, "out.css")]);
    // compare.py exits 1 on any difference, and execFileSync then throws
    const report = execFileSync("python3", [join(here, "trial/compare.py"), source, join(dir, "out.css")], { encoding: "utf8" });
    assert.match(report, /strict: EQUAL/);
    assert.match(report, /same cascade order: True/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a hand-written token with no stored spelling is rendered from $value", () => {
  const dir = mkdtempSync(join(tmpdir(), "tokens-"));
  try {
    const value = { colorSpace: "srgb", components: [1, 1, 1], hex: "#ffffff" };
    writeFileSync(join(dir, "t.json"), JSON.stringify({
      $extensions: { "com.apcanario.toolkit": { targets: [{ set: "light", at: [], selector: ":root" }] } },
      sets: { light: {
        primitive: { paper: { $type: "color", $value: value } },
        semantic: { ground: { $type: "color", $value: "{primitive.paper}" } },
      } },
    }));
    execFileSync("node", [join(here, "build.mjs"), join(dir, "t.json"), join(dir, "out.css")]);
    const css = readFileSync(join(dir, "out.css"), "utf8");
    assert.match(css, /--paper: #ffffff;/);
    assert.match(css, /--ground: var\(--paper\);/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
