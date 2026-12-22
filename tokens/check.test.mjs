import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { findings, render } from "./check.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const NS = "com.apcanario.toolkit";
const dir = mkdtempSync(join(tmpdir(), "check-"));
after(() => rmSync(dir, { recursive: true, force: true }));

/** What the builder of v0.22.0 (Style Dictionary 5) printed. */
function oracle(doc, stock) {
  writeFileSync(join(dir, "o.json"), JSON.stringify(doc));
  execFileSync("node", [join(here, "fixtures/oracle/style-dictionary.mjs"), join(dir, "o.json"), join(dir, "o.css"), ...(stock ? ["--stock"] : [])]);
  return readFileSync(join(dir, "o.css"), "utf8");
}
const same = (doc, what) => {
  for (const stock of [false, true]) assert.equal(render(doc, { stock }), oracle(doc, stock), `${what}${stock ? ", --stock" : ""}`);
};

const hex = (h, css, alpha) => {
  const value = { colorSpace: "srgb", components: [0, 2, 4].map((i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) * 1e4) / 1e4), hex: `#${h}` };
  if (alpha !== undefined) value.alpha = alpha;
  return { $type: "color", $value: value, ...(css ? { $extensions: { [NS]: { css } } } : {}) };
};
const of = ($type, $value, css) => ({ $type, $value, ...(css ? { $extensions: { [NS]: { css } } } : {}) });
const px = (value) => ({ value, unit: "px" });
const ref = (key, $type = "color") => ({ $type, $value: `{${key}}` });
const file = (sets, targets = [{ set: "light", at: [], selector: ":root" }]) => ({ $extensions: { [NS]: { targets, pairs: [] } }, sets });

// tiers in the "wrong" order, aliases before what they point at, a chain, two themes, at-rules, every type
const hard = () => file(
  {
    light: {
      semantic: { ground: ref("primitive.paper"), edge: ref("semantic.line"), line: ref("primitive.ink"), text: ref("primitive.ink") },
      component: { "card-bg": ref("semantic.ground"), "card-edge": ref("semantic.edge") },
      primitive: {
        paper: hex("ffffff", "#FFF"),
        ink: hex("101014"),
        veil: hex("000000", "rgba(0,0,0,.5)", 0.5),
        fog: hex("000000", undefined, 0.25),
        pad: of("dimension", px(16)),
        zero: of("dimension", px(0), "0"),
        half: of("dimension", { value: 0.5, unit: "rem" }, ".5rem"),
        body: of("fontFamily", ["DM Sans", "system-ui", "O'Hara"], '"DM Sans",system-ui,"O\'Hara"'),
        head: of("fontFamily", ["Space Mono", "monospace"]),
        bold: of("fontWeight", 700),
        lead: of("number", 1.45),
        quick: of("duration", { value: 120, unit: "ms" }),
        slow: of("duration", { value: 8, unit: "s" }),
        lift: of("shadow", { offsetX: px(0), offsetY: px(2), blur: px(8), spread: px(0), color: hex("000000", undefined, 0.3).$value }),
        sink: of("shadow", { offsetX: px(1), offsetY: px(1), blur: px(2), spread: px(1), color: hex("336699").$value, inset: true }),
        wide: of("string", "min(100%, 40rem)"),
        noted: { ...of("number", 2), $description: "a note" },
      },
    },
    dark: { semantic: { ground: ref("primitive.ink") }, primitive: { ink: hex("eeeeee"), paper: hex("0a0a0c") } },
    empty: {},
  },
  [
    { set: "light", at: [], selector: ":root" },
    { set: "dark", at: ["@media (prefers-color-scheme: dark)"], selector: ":root:not([data-theme='light'])" },
    { set: "dark", at: ["@supports (display: grid)", "@media (min-width: 600px)"], selector: "[data-theme='dark']" },
  ],
);

test("render() prints what the Style Dictionary builder printed: tiers reordered, aliases first, themes, at-rules", () => {
  same(hard(), "hard case");
});

test("a set with no token prints nothing (the builder of v0.22.0 wrote 'undefined')", () => {
  const doc = hard();
  doc.$extensions[NS].targets.push({ set: "empty", at: [], selector: ".none" });
  assert.equal(render(doc), render(hard()));
});

test("render() prints what the Style Dictionary builder printed for 40 shuffled files", () => {
  let seed = 1;
  const next = (n) => (seed = (seed * 16807) % 2147483647) % n;
  const shuffle = (object) => {
    const rows = Object.entries(object);
    for (let i = rows.length - 1; i > 0; i--) { const j = next(i + 1); [rows[i], rows[j]] = [rows[j], rows[i]]; }
    return Object.fromEntries(rows);
  };
  for (let round = 0; round < 40; round++) {
    const names = [], tiers = { primitive: {}, semantic: {}, component: {} };
    for (let i = 0; i < 4 + next(20); i++) {
      const tier = Object.keys(tiers)[next(3)], name = `n${i}`;
      tiers[tier][name] = names.length && next(3) ? ref(names[next(names.length)], "number") : of("number", i);
      names.push(`${tier}.${name}`);
    }
    const sets = shuffle(Object.fromEntries(Object.entries(tiers).map(([t, group]) => [t, shuffle(group)])));
    same(file({ light: sets }), `round ${round}`);
  }
});

test("render() prints what the Style Dictionary builder printed for the CSS fixtures and the design fixtures", () => {
  for (const css of ["theme.css", "dark-first.css"]) {
    execFileSync("python3", [join(here, "extract.py"), join(here, "fixtures", css), "--out", dir, "--force"]);
    const doc = JSON.parse(readFileSync(join(dir, "tokens.json"), "utf8"));
    same(doc, css);
    assert.deepEqual(findings(doc), [], css);
  }
  let seen = 0;
  const design = join(here, "../design/fixtures");
  for (const name of readdirSync(design, { recursive: true })) {
    if (!name.endsWith(".json")) continue;
    const doc = JSON.parse(readFileSync(join(design, name), "utf8"));
    if (!doc.$extensions?.[NS]) continue;
    seen++;
    same(doc, name);
    assert.deepEqual(findings(doc), [], name);
  }
  assert.ok(seen > 0);
});

// ---------- the check, as a repo runs it: a copy of check.mjs and nothing else ----------

const repo = mkdtempSync(join(dir, "repo-"));
copyFileSync(join(here, "check.mjs"), join(repo, "check.mjs"));
const run = (doc, edit = (css) => css, ...args) => {
  writeFileSync(join(repo, "t.json"), JSON.stringify(doc));
  writeFileSync(join(repo, "t.css"), edit(render(hard())));
  return spawnSync("node", ["check.mjs", "t.json", "t.css", ...args], { cwd: repo, encoding: "utf8" });
};

test("the copied check passes a current file, also with CRLF line ends", () => {
  for (const edit of [undefined, (css) => css.replaceAll("\n", "\r\n")]) {
    const got = run(hard(), edit);
    assert.equal(got.status, 0, got.stderr);
    assert.match(got.stdout, /tokens ok/);
  }
});

const drifts = {
  "a CSS value edited by hand": [() => {}, (css) => css.replace("#101014", "#101015")],
  "a CSS line deleted": [() => {}, (css) => css.replace("  --bold: 700;\n", "")],
  "a CSS line added": [() => {}, (css) => css.replace("--bold: 700;", "--bold: 700;\n  --extra: 1;")],
  "two CSS lines swapped": [() => {}, (css) => css.replace(/( {2}--bold.*\n)( {2}--lead.*\n)/, "$2$1")],
  "a token deleted": [(d) => delete d.sets.light.primitive.bold],
  "a token added": [(d) => { d.sets.light.primitive.more = of("number", 3); }],
  "a token changed": [(d) => { d.sets.light.primitive.lead.$value = 1.5; }],
  "the css spelling changed, $value not": [(d) => { d.sets.light.primitive.paper.$extensions[NS].css = "#fffffe"; }, (css) => css.replace("#FFF", "#fffffe")],
  "$value.components changed, spelling not": [(d) => { d.sets.light.primitive.paper.$value.components = [1, 1, 0.99]; }],
  "$value.hex changed, components not": [(d) => { d.sets.light.primitive.ink.$value.hex = "#111111"; }],
  "alpha changed, spelling not": [(d) => { d.sets.light.primitive.veil.$value.alpha = 0.6; }],
  "a dimension changed, spelling not": [(d) => { d.sets.light.primitive.half.$value.value = 0.75; }],
  "a unit changed, spelling not": [(d) => { d.sets.light.primitive.half.$value.unit = "px"; }],
  "a font list changed, spelling not": [(d) => { d.sets.light.primitive.body.$value = ["DM Sans", "sans-serif", "O'Hara"]; }],
  "a string changed, spelling not": [(d) => { d.sets.light.primitive.wide.$extensions = { [NS]: { css: "100%" } }; }, (css) => css.replace("min(100%, 40rem)", "100%")],
  "a spelling on an alias that is not its var()": [(d) => { d.sets.light.semantic.text.$extensions = { [NS]: { css: "#000" } }; }],
  "a spelling the check cannot read": [(d) => { d.sets.light.primitive.ink.$extensions = { [NS]: { css: "black" } }; }, (css) => css.replace("#101014", "black")],
  "drift in a set that no target prints": [(d) => { d.sets.spare = { primitive: { paper: hex("ffffff", "#000") } }; }],
  "an alias that does not resolve": [(d) => { d.sets.light.semantic.text.$value = "{primitive.gone}"; }],
};
for (const [name, [change, edit]] of Object.entries(drifts)) {
  test(`the copied check fails on ${name}`, () => {
    const doc = hard();
    change(doc);
    const got = run(doc, edit);
    assert.equal(got.status, 1, got.stdout);
    assert.match(got.stderr, /tokens FAILED/);
  });
}

test("--write builds the file that the check then passes, and writes nothing when $value and spelling differ", () => {
  const doc = hard();
  doc.sets.light.primitive.lead.$value = 1.5;
  assert.equal(run(doc, () => "old\n", "--write").status, 0);
  assert.equal(readFileSync(join(repo, "t.css"), "utf8"), render(doc));
  doc.sets.light.primitive.paper.$value.components = [0, 0, 0];
  assert.equal(run(doc, () => "old\n", "--write").status, 1);
  assert.equal(readFileSync(join(repo, "t.css"), "utf8"), "old\n");
});
