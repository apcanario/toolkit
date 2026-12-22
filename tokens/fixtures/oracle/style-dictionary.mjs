// The builder of v0.22.0, with Style Dictionary 5: check.test.mjs compares render() of ../../check.mjs with it.
//   node style-dictionary.mjs tokens.json out.css [--stock]
// --stock leaves out the stored source spelling (used by the builder trial).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import StyleDictionary from "style-dictionary";

const [input, output, flag] = process.argv.slice(2);
if (!output) throw new Error("usage: node build.mjs <tokens.json> <out.css> [--stock]");
const NS = "com.apcanario.toolkit";
const doc = JSON.parse(readFileSync(input, "utf8"));
const base = doc.sets[doc.$extensions[NS].base ?? "light"]; // the set of :root
const spelled = (token) => (token.$extensions ?? token.original?.$extensions)?.[NS]?.css;
StyleDictionary.registerTransform({ name: "name/leaf", type: "name", transform: (token) => token.path.at(-1) });
StyleDictionary.registerTransform({ name: "value/spelled", type: "value", filter: (t) => spelled(t) !== undefined, transform: spelled });
const transforms = [...StyleDictionary.hooks.transformGroups.css.filter((n) => n !== "name/kebab"), "name/leaf"];
if (flag !== "--stock") transforms.push("value/spelled");

let out = "";
for (const target of doc.$extensions[NS].targets) {
  const own = doc.sets[target.set];
  const tokens = structuredClone(base);
  for (const [tier, group] of Object.entries(own)) tokens[tier] = { ...tokens[tier], ...structuredClone(group) };
  const sd = new StyleDictionary({
    tokens,
    log: { verbosity: "silent", warnings: "disabled" },
    platforms: { css: { transforms, files: [{
      destination: "block.css",
      format: "css/variables",
      filter: (token) => token.path.at(-1) in (own[token.path[0]] ?? {}),
      options: { outputReferences: true, selector: [...target.at, target.selector], showFileHeader: false },
    }] } },
  });
  const [file] = await sd.formatPlatform("css");
  out += file.output;
}
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, out);
