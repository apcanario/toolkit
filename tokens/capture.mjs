// What a built app looks like, so that a change of its styles can be proved to change nothing.
//   node capture.mjs <dist> <out> <states.mjs> [--mut "<css>"]
//   node capture.mjs --diff <before> <after>
// Writes per state and width: computed styles with pseudo-elements, canvas pixels, a full-page PNG.
// The states file of the app exports:
//   states  { name: async (page, run) => {} }, or { name: { init: "script", go: async (page, run) => {} } }
//   and, if the app needs them: widths [[w, h], [w, h]], path "/index.html", init "script", ready async (page) => {}
// The clock stands still: run(ms) moves it. Math.random has a fixed seed.
// A state that fails is named and the others are taken (exit 1). The same command again takes only what is not there: until all is
// taken, <out>/unfinished.json says from which build, states file, --mut and browser the pictures are, and another one is refused.
// --mut adds CSS to every page: the control. A capture with it must differ, or the capture sees nothing.
// Needs playwright or @playwright/test in the folder it is run from. What it does not see: README.md.
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const WIDTHS = [[375, 812], [1280, 800]];
const OPEN = "unfinished.json";
const sha = (data) => createHash("sha256").update(data).digest("hex");
const shaOf = (file) => { try { return sha(readFileSync(file)); } catch { return null; } };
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

/** served gets { file: sha, or null when it is not there } of all that the pages asked for. */
function serve(dist, served) {
  const root = resolve(dist);
  const server = createServer((req, res) => {
    let path;
    try { path = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { return void res.writeHead(400).end(); }
    let file = resolve(root, `.${path}`);
    if (file === root) file = join(root, "index.html");
    if (req.url === "/favicon.ico" && !existsSync(file)) return void res.writeHead(204).end(); // else a page error in every capture
    try {
      if (!file.startsWith(root + sep)) throw new Error("outside");
      const name = relative(root, file);
      if (!(name in served)) served[name] = shaOf(file);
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
  const marker = join(out, OPEN), there = new Set(readdirSync(out));
  const used = () => new Error(`${out} is not empty: old pictures would be compared as new ones`);
  if (there.size && !there.has(OPEN)) throw used();
  const served = {};
  const server = await serve(dist, served);
  const own = "/opt/pw-browsers/chromium"; // a cloud session's browser, as media/common.py
  let browser;
  const failed = [];
  let count = 0, before = 0;
  // what a state leaves behind (a promise that nobody waits for) would end the process: it is a fault of that state
  let loose = null;
  const stray = (e) => { loose ??= e ?? new Error("a promise failed with no reason"); };
  const changed = (files) => Object.entries(files).some(([name, was]) => shaOf(join(dist, name)) !== was);
  try {
    const exe = process.env.VERIFY_CHROMIUM || (existsSync(own) ? own : undefined);
    browser = await chromium.launch({ executablePath: exe });
    const from = sha(JSON.stringify([shaOf(fileURLToPath(import.meta.url)), shaOf(statesFile), mut ?? "", browser.version(), exe ?? ""]));
    if (there.has(OPEN)) {
      let old;
      try { old = JSON.parse(readFileSync(marker, "utf8")); } catch { throw used(); }
      if (old.from !== from || changed(old.served))
        throw new Error(`${out} is not empty: it has a part of the pictures of another build, states file, --mut or browser. Empty it`);
      Object.assign(served, old.served);
    }
    // under another name first: a run that is stopped leaves no half file under the real one
    const write = (name, data) => { writeFileSync(join(out, `${name}.part`), data); renameSync(join(out, `${name}.part`), join(out, name)); };
    const mark = () => write(OPEN, JSON.stringify({ from, served }));
    mark();
    process.on("uncaughtException", stray);
    for (const [width, height] of app.widths ?? WIDTHS) {
      for (const name of names) {
        const id = `${width}-${name}`;
        if (there.has(`${id}.txt`) && there.has(`${id}.png`)) { before++; continue; }
        const state = typeof app.states[name] === "function" ? { go: app.states[name] } : app.states[name];
        let context;
        try {
          context = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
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
          const text = `${await page.evaluate(dump)}\nerrors=${JSON.stringify(errors)}\n`;
          const picture = await page.screenshot({ fullPage: true, animations: "disabled" });
          await context.close();
          await new Promise((done) => { setImmediate(done); });
          if (loose) throw loose;
          mark(); // before the files: what they were made of is known when they are there
          write(`${id}.txt`, text);
          write(`${id}.png`, picture);
          if (errors.length) console.log(`${id}: page errors: ${errors.join(" | ")}`);
          count++;
        } catch (e) {
          failed.push(id);
          console.log(`FAILED ${id}: ${e?.message ?? e}`);
        }
        await context?.close().catch(() => {});
        await new Promise((done) => { setImmediate(done); });
        loose = null;
      }
    }
    if (changed(served)) throw new Error(`${dist} changed while the capture ran: empty ${out} and run it again`);
  } finally {
    process.off("uncaughtException", stray);
    await browser?.close();
    server.close();
  }
  console.log(`${count} captures in ${out}${before ? `, and ${before} that were there` : ""}`);
  if (failed.length) {
    console.log(`${failed.length} FAILED: ${failed.join(", ")}\nThe same command again takes only these. After a change of the build or the states file: empty ${out} first`);
    return 1;
  }
  rmSync(marker);
  return 0;
}

/** The first byte that differs, or the end of the shorter one. */
function differs(a, b) {
  const end = Math.min(a.length, b.length), step = 65536;
  let i = 0;
  while (i + step <= end && !a.compare(b, i, i + step, i, i + step)) i += step;
  while (i < end && a[i] === b[i]) i++;
  return i;
}
function lineAt(data, at) {
  const end = data.indexOf(10, at);
  return data.toString("utf8", at ? data.lastIndexOf(10, at - 1) + 1 : 0, end < 0 ? data.length : end);
}

function diff(before, after) {
  const names = [...new Set([...readdirSync(before), ...readdirSync(after)])].filter((n) => /\.(txt|png)$/.test(n)).sort();
  const read = (dir, name) => { try { return readFileSync(join(dir, name)); } catch { return null; } };
  const bad = [before, after].filter((dir) => existsSync(join(dir, OPEN))).map((dir) => `${dir}: not finished, states are missing: run its capture again`);
  const open = bad.length;
  for (const name of names) {
    const a = read(before, name), b = read(after, name);
    if (!a || !b) { bad.push(`${name}: only in ${a ? before : after}`); continue; }
    if (a.equals(b)) continue;
    if (!name.endsWith(".txt")) { bad.push(`${name}: pixels differ`); continue; }
    // one line of each file as text: a whole one is many MB
    const at = differs(a, b), x = lineAt(a, at), y = lineAt(b, at), p = x.split("; "), q = y.split("; ");
    let j = 0;
    while (j < p.length && p[j] === q[j]) j++;
    const said = `${name}: ${(x || y).split(" | ")[0].slice(0, 60)}: ${(p[j] ?? "").slice(-80)} -> ${(q[j] ?? "").slice(-80)}`;
    bad.push(Buffer.from(said).toString()); // a copy: a slice of a text keeps the whole text in memory
  }
  if (!names.length) bad.push("nothing to compare");
  console.log(bad.length ? `DIFFERENT, ${bad.length - open} of ${names.length} files\n  ${bad.join("\n  ")}` : `EQUAL, ${names.length} files`);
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
