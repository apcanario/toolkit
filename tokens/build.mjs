// Token file to CSS custom properties.
//   node build.mjs design/tokens.json design/tokens.css [--stock]
// The printing is render() of check.mjs, the file that repos copy to check their CSS.
// --stock leaves out the stored source spelling (used by the builder trial).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { render } from "./check.mjs";

const [input, output, flag] = process.argv.slice(2);
if (!output) throw new Error("usage: node build.mjs <tokens.json> <out.css> [--stock]");
const css = render(JSON.parse(readFileSync(input, "utf8")), { stock: flag === "--stock" });
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, css);
