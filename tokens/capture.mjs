// What a built app looks like, so that a change of its styles can be proved to change nothing.
//   node capture.mjs <dist> <out> <states.mjs> [--mut "<css>"]
//   node capture.mjs --diff <before> <after>
// Writes per state and width: computed styles with pseudo-elements, canvas pixels, a full-page PNG.
// The states file of the app exports:
//   states  { name: async (page, run) => {} }, or { name: { init: "script", go: async (page, run) => {} } }
//   and, if the app needs them: widths [[w, h], [w, h]], path "/index.html", init "script", ready async (page) => {}
// The clock stands still: run(ms) moves it. Math.random has a fixed seed.
// --mut adds CSS to every page: the control. A capture with it must differ, or the capture sees nothing.
// Needs playwright or @playwright/test in the folder it is run from. What it does not see: README.md.
import { createServer } from "node:http";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const WIDTHS = [[375, 812], [1280, 800]];
// Time stands still until run(ms): Date, performance.now, timers, animation frames (every 16 ms), the Web Audio clock and
// onended all read one counter. Math.random is seeded. Playwright's page.clock keeps a few real milliseconds, enough to
// move what an animation frame draws, so it is not used.
const STILL = `(() => {
  let t = 0, ids = 0, seed = 1;
  const epoch = Date.UTC(2026, 0, 1), queue = new Map();
  const add = (fn, at, every, args) => { queue.set(++ids, { fn, at, every, args }); return ids; };
  const wait = (ms) => Math.max(1, Number(ms) || 0);
  window.setTimeout = (fn, ms, ...args) => add(fn, t + wait(ms), 0, args);
  window.setInterval = (fn, ms, ...args) => add(fn, t + wait(ms), wait(ms), args);
  window.requestAnimationFrame = (fn) => add(fn, (Math.floor(t / 16) + 1) * 16, 0);
  window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = (id) => { queue.delete(id); };
  const Real = Date;
  window.Date = class extends Real {
    constructor(...a) { super(...(a.length ? a : [epoch + t])); }
    static now() { return epoch + t; }
  };
  performance.now = () => t;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (window.BaseAudioContext) Object.defineProperty(BaseAudioContext.prototype, "currentTime", { get: () => t / 1000 });
  if (window.AudioScheduledSourceNode) {
    const node = AudioScheduledSourceNode.prototype, stop = node.stop, ended = new WeakMap();
    Object.defineProperty(node, "onended", { get() { return ended.get(this) ?? null; }, set(f) { ended.set(this, f); } });
    node.stop = function (when = 0) {
      stop.call(this, when);
      window.setTimeout(() => ended.get(this)?.call(this, new Event("ended")), when * 1000 - t);
    };
  }
  window.__run = async (ms) => {
    const end = t + ms;
    for (let steps = 0; steps < 100000; steps++) {
      let id, next;
      for (const [k, v] of queue) if (v.at <= end && (!next || v.at < next.at)) { id = k; next = v; }
      if (!next) break;
      t = next.at;
      if (next.every) next.at += next.every; else queue.delete(id);
      try { if (typeof next.fn === "function") next.fn(...(next.args ?? [t])); } catch (e) { console.error(String(e)); }
      await null;
    }
    t = end;
  };
})();`;

function dump() {
  const pseudo = [null, "::before", "::after", "::marker", "::placeholder", "::selection", "::-webkit-scrollbar",
    "::-webkit-slider-thumb", "::-webkit-slider-runnable-track"];
  const rows = [];
  [document.documentElement, document.body, ...document.body.querySelectorAll("*")].forEach((el, i) => {
    for (const p of pseudo) {
      const style = getComputedStyle(el, p);
      const values = [...style].filter((k) => !k.startsWith("--")).sort().map((k) => `${k}:${style.getPropertyValue(k)}`);
      rows.push(`${i} ${el.tagName}${el.id ? `#${el.id}` : ""}${p ?? ""} | ${values.join("; ")}`);
    }
  });
  document.querySelectorAll("canvas").forEach((c, i) => {
    let pixels;
    try { pixels = c.toDataURL(); } catch (e) { pixels = `not readable: ${e.name}`; }
    rows.push(`CANVAS ${i} ${c.id} ${c.width}x${c.height} ${pixels}`);
  });
  return rows.join("\n");
}

function serve(dist) {
  const root = resolve(dist);
  const server = createServer((req, res) => {
    let file = resolve(root, `.${decodeURIComponent(new URL(req.url, "http://x").pathname)}`);
    if (file === root) file = join(root, "index.html");
    if (req.url === "/favicon.ico" && !existsSync(file)) return void res.writeHead(204).end(); // else a page error in every capture
    try {
      if (!file.startsWith(root + sep)) throw new Error("outside");
      const body = readFileSync(file);
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

async function capture(dist, out, statesFile, mut) {
  const need = createRequire(join(process.cwd(), "x.js"));
  let chromium;
  try { ({ chromium } = need("playwright")); } catch { ({ chromium } = need("@playwright/test")); }
  const app = await import(pathToFileURL(resolve(statesFile)));
  const names = Object.keys(app.states ?? {});
  if (!names.length) throw new Error(`${statesFile}: exports no states`);
  mkdirSync(out, { recursive: true });
  if (readdirSync(out).length) throw new Error(`${out} is not empty: old pictures would be compared as new ones`);
  const server = await serve(dist);
  const own = "/opt/pw-browsers/chromium"; // a cloud session's browser, as media/common.py
  const browser = await chromium.launch({ executablePath: process.env.VERIFY_CHROMIUM || (existsSync(own) ? own : undefined) });
  let count = 0;
  try {
    for (const [width, height] of app.widths ?? WIDTHS) {
      for (const name of names) {
        const state = typeof app.states[name] === "function" ? { go: app.states[name] } : app.states[name];
        const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
        for (const script of [STILL, app.init, state.init]) if (script) await page.addInitScript(script);
        await page.goto(`http://127.0.0.1:${server.address().port}${app.path ?? "/index.html"}`);
        if (mut) await page.addStyleTag({ content: mut });
        await page.evaluate(() => document.fonts.ready.then(() => { dispatchEvent(new Event("resize")); }));
        await app.ready?.(page);
        const run = (ms) => page.evaluate((n) => window.__run(n), ms);
        await run(100);
        await state.go(page, run);
        await page.evaluate(() => document.fonts.ready.then(() => {}));
        // a transition or a finite animation is taken at its end, an endless one at its start
        await page.evaluate(() => document.getAnimations().forEach((a) => {
          if (a.effect?.getComputedTiming().endTime === Infinity) a.cancel(); else a.finish();
        }));
        const id = `${width}-${name}`;
        writeFileSync(join(out, `${id}.txt`), `${await page.evaluate(dump)}\nerrors=${JSON.stringify(errors)}\n`);
        await page.screenshot({ path: join(out, `${id}.png`), fullPage: true, animations: "disabled" });
        if (errors.length) console.log(`${id}: page errors: ${errors.join(" | ")}`);
        count++;
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`${count} captures in ${out}`);
  return 0;
}

function diff(before, after) {
  const names = [...new Set([...readdirSync(before), ...readdirSync(after)])].filter((n) => /\.(txt|png)$/.test(n)).sort();
  const read = (dir, name) => { try { return readFileSync(join(dir, name)); } catch { return null; } };
  const bad = [];
  for (const name of names) {
    const a = read(before, name), b = read(after, name);
    if (!a || !b) { bad.push(`${name}: only in ${a ? before : after}`); continue; }
    if (a.equals(b)) continue;
    if (!name.endsWith(".txt")) { bad.push(`${name}: pixels differ`); continue; }
    const x = a.toString().split("\n"), y = b.toString().split("\n");
    const i = Math.max(0, x.findIndex((line, n) => line !== y[n]));
    const p = (x[i] ?? "").split("; "), q = (y[i] ?? "").split("; ");
    const j = p.findIndex((v, n) => v !== q[n]);
    bad.push(`${name}: ${(x[i] ?? "").split(" | ")[0].slice(0, 60)}: ${(p[j] ?? "").slice(-80)} -> ${(q[j] ?? "").slice(-80)}`);
  }
  if (!names.length) bad.push("nothing to compare");
  console.log(bad.length ? `DIFFERENT, ${bad.length} of ${names.length} files\n  ${bad.join("\n  ")}` : `EQUAL, ${names.length} files`);
  return bad.length ? 1 : 0;
}

const args = process.argv.slice(2);
const usage = () => { console.error('usage: capture.mjs <dist> <out> <states.mjs> [--mut "<css>"] | capture.mjs --diff <before> <after>'); return 2; };
if (args[0] === "--diff") process.exitCode = args.length === 3 ? diff(args[1], args[2]) : usage();
else {
  const i = args.indexOf("--mut");
  const mut = i < 0 ? undefined : args.splice(i, 2)[1];
  process.exitCode = args.length === 3 && (i < 0 || mut) ? await capture(...args, mut) : usage();
}
