// TOKENS=design/tokens.json OUT=dir [STOCK=1] tz build --config terrazzo.config.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "@terrazzo/cli";
import css from "@terrazzo/plugin-css";

const { TOKENS, OUT, STOCK } = process.env;
const NS = "com.apcanario.toolkit";
const doc = JSON.parse(readFileSync(TOKENS, "utf8"));
const contexts = Object.fromEntries(Object.entries(doc.sets).map(([name, tree]) => [name, name === "light" ? [] : [tree]]));
// Terrazzo refuses a name that only an override defines ("No token primitive.rail"):
// give the base a placeholder for each. The base permutation does not print it.
const base = {};
for (const tree of [...Object.values(doc.sets), doc.sets.light])
  for (const [tier, group] of Object.entries(tree)) base[tier] = { ...base[tier], ...group };
mkdirSync(OUT, { recursive: true });
const resolver = resolve(OUT, "tokens.resolver.json");
writeFileSync(resolver, JSON.stringify({
  version: "2025.10",
  sets: { base: { sources: [base] } },
  modifiers: { block: { default: "light", contexts } },
  resolutionOrder: [{ $ref: "#/sets/base" }, { $ref: "#/modifiers/block" }],
}));

const wrap = (preludes) => (body) => preludes.reduceRight((inner, p) => `${p} {\n${inner}\n}`, body);
const permutations = doc.$extensions[NS].targets.map((t) => ({
  input: { block: t.set },
  include: Object.entries(doc.sets[t.set]).flatMap(([tier, group]) => Object.keys(group).map((k) => `${tier}.${k}`)),
  prepare: wrap([...t.at, t.selector]),
}));
const spelled = (token) => (token.$extensions ?? token.originalValue?.$extensions)?.[NS]?.css;

export default defineConfig({
  tokens: [resolver],
  outDir: `${resolve(OUT)}/`,
  plugins: [css({
    permutations,
    legacyHex: true,
    variableName: (token) => `--${token.id.split(".").pop()}`,
    ...(STOCK ? {} : { transform: spelled }),
  })],
});
