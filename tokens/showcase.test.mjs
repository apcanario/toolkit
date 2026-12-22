// The showcase's running text stays short in every font of a system: at most 72 characters a line, under the 80 of
// the rule pack (verify/, rule `measure`). Measured in Chromium with the fonts themselves (fixtures/fonts, OFL).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const here = fileURLToPath(new URL(".", import.meta.url));
const own = "/opt/pw-browsers/chromium"; // a Claude cloud session's browser (media/common.py does the same)
let browser, dir;
before(async () => {
  const executablePath = process.env.VERIFY_CHROMIUM || (existsSync(own) ? own : undefined);
  browser = await chromium.launch({ executablePath });
  dir = mkdtempSync(join(tmpdir(), "showcase-"));
});
after(async () => { await browser?.close(); rmSync(dir, { recursive: true, force: true }); });

// the longest line of each paragraph, counted by where the browser puts each character
const longest = () => (document.querySelectorAll("details").forEach((d) => (d.open = true)), [...document.querySelectorAll("p, .sx-cols li")].map((p) => {
  const lines = new Map();
  const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  for (let node; (node = walk.nextNode());) {
    for (let i = 0; i < node.length; i++) {
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getClientRects()[0];
      if (!box || !box.width) continue;
      const line = Math.round(box.bottom / 4);
      lines.set(line, (lines.get(line) ?? "") + node.data[i]);
    }
  }
  return { length: Math.max(0, ...[...lines.values()].map((t) => t.trim().length)), text: p.textContent.slice(0, 40) };
}));

for (const family of ["DM Sans", "Gentium Book Plus", "Space Mono", "system-ui"]) test(`lines in ${family}`, async () => {
  const css = join(dir, "theme.css"), tokens = join(dir, "tokens.json"), out = join(dir, "page.html");
  writeFileSync(css, `:root{--bg:#fff;--fg:#000;--body:"${family}", sans-serif}\n.a{--x:1px}\n:root{--shade:0 2px 12px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.04), 0 0 40px rgba(0,0,0,0.3)}\n`);
  execFileSync("python3", [join(here, "extract.py"), css, "--out", dir, "--force"]);
  execFileSync("python3", [join(here, "showcase.py"), tokens, "--name", "A product with a long enough name", "--out", out,
    "--fonts", join(here, "fixtures/fonts")]);
  const page = await browser.newPage();
  for (const width of [390, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(pathToFileURL(out).href);
    await page.evaluate(() => document.fonts.ready);
    const found = await page.evaluate(longest);
    assert.ok(found.some((p) => p.length > 30), "no running text was measured");
    assert.deepEqual(found.filter((p) => p.length > 72), [], `${family} at ${width}px`);
  }
  await page.close();
});
