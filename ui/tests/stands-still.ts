import { test, type Browser, type CDPSession, type Page } from '@playwright/test';
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync } from 'node:fs';

type Said = string;
const rest = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
/** The answer, or `null` after `ms`: a page that hangs answers never, and what waits for it must end all the same. */
const until = <T>(work: Promise<T>, ms: number): Promise<T | null> => { let t: ReturnType<typeof setTimeout>; return Promise.race([work, new Promise<null>(r => { t = setTimeout(() => r(null), ms); })]).finally(() => clearTimeout(t)); };
const within = async (work: Promise<unknown>, ms = 4000): Promise<Said> => await until(work.then(v => `yes (${JSON.stringify(v)})`, e => `no: ${String(e).split('\n')[0]}`), ms) ?? `no answer in ${ms} ms`;
const frame = () => new Promise<string>(done => { const from = performance.now(); requestAnimationFrame(() => done(`${Math.round(performance.now() - from)} ms`)); });

// ---- what must be on before the page hangs, for a page that hangs takes no new order. Chromium alone
/** What the browser writes of its own work, by name: its tasks, layout, the calls of scripts, the hand-over of a frame, what it loads, and where a thread waits for another one (`base`). With `blink`, `v8`, `viz` and `gpu` too a test took 17 % longer, and with these 2 % (docs/plans/tk-61/README.md). */
const KINDS = ['toplevel', 'cc', 'loading', 'devtools.timeline', 'base'];
const traces = new WeakMap<Browser, CDPSession>(), stops = new WeakMap<Page, CDPSession>();
const isChromium = (browser: Browser | null) => browser?.browserType().name() === 'chromium';
/** The browser writes a trace into a ring from now on; nobody reads it when all is green. */
export async function begin(browser: Browser, kinds = KINDS) {
  if (!isChromium(browser) || traces.has(browser)) return;
  const cdp = await browser.newBrowserCDPSession();
  await cdp.send('Tracing.start', { transferMode: 'ReturnAsStream', traceConfig: { recordMode: 'recordContinuously', traceBufferSizeInKb: 8192, includedCategories: kinds } });
  traces.set(browser, cdp);
}
/** The end of the trace, and its text when it is asked for. */
export async function finish(browser: Browser, read = false) {
  const cdp = traces.get(browser); let text = '';
  if (!cdp) return text;
  traces.delete(browser);
  const over = new Promise<string>(done => cdp.once('Tracing.tracingComplete', e => done(e.stream!)));
  await cdp.send('Tracing.end');
  const handle = await over;
  while (read) { const part = await cdp.send('IO.read', { handle, size: 1 << 20 }); text += part.data; if (part.eof) break; }
  await cdp.send('IO.close', { handle });
  await cdp.detach();
  return text;
}
/** A page whose script can be stopped from outside later, also in the middle of a loop. */
export async function arm(page: Page) {
  if (!isChromium(page.context().browser())) return;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Debugger.enable');
  stops.set(page, cdp);
  void watch(page, cdp).catch(() => {});
}
/** What was read of a page when it had been silent for ten seconds. */
const silences = new WeakMap<Page, { trace: string; threads: Said }>();
/** The trace is a ring, and a test is red up to 90 s after its page hung: by then the ticks of the compositor had written over all that the main thread did (docs/plans/tk-62/README.md). So a page is asked for a frame each second, and what is known is read as soon as it is silent for ten. A page that was only slow and answers again: it is thrown away. */
async function watch(page: Page, cdp: CDPSession) {
  while (!page.isClosed()) {
    const ask = cdp.send('Runtime.evaluate', { expression: 'new Promise(done => requestAnimationFrame(() => done(1)))', awaitPromise: true }).catch(() => {});
    if (await until(ask.then(() => true), 10_000) === null && !page.isClosed()) {
      const browser = page.context().browser()!, said = await threads(browser).catch(e => `no: ${String(e).split('\n')[0]}`), trace = await finish(browser, true);
      silences.set(page, { trace, threads: said });
      await begin(browser);
      await ask;
      silences.delete(page);
    }
    await rest(1000);
  }
}

// ---- what is asked of a page that hangs
/** The script is stopped where it is: its calls, the last one first. No answer: no script runs, so the thread is in the browser's own code. */
async function calls(page: Page): Promise<Said> {
  const cdp = stops.get(page);
  if (!cdp) return 'not armed';
  const paused = new Promise<Said>(done => cdp.once('Debugger.paused', e => done(e.callFrames.slice(0, 12).map(f => `${f.functionName || '(no name)'} ${f.url.split('/').pop()}:${f.location.lineNumber + 1}:${(f.location.columnNumber ?? 0) + 1}`).join(' < '))));
  void cdp.send('Debugger.pause').catch(() => {});
  const said = await until(paused, 3000);
  void cdp.send('Debugger.resume').catch(() => {});
  return said ?? 'no script could be stopped in 3000 ms: the thread is in the code of the browser';
}
const pages = async (browser: Browser) => { const cdp = await browser.newBrowserCDPSession(), { processInfo } = await cdp.send('SystemInfo.getProcessInfo'); await cdp.detach(); return processInfo; };
/** Does it burn or does it wait? What each thread of the pages and of the drawing took of a processor in one second, and how long it stood in the queue for one: on a full machine a loop gets a small part, and stands in the queue for the rest (Linux). */
async function burns(browser: Browser): Promise<Said> {
  if (!existsSync('/proc/self/task')) return 'not known on this system';
  const all = (await pages(browser)).filter(p => /renderer|GPU/.test(p.type)), file = (id: number, t: string, name: string) => { try { return readFileSync(`/proc/${id}/task/${t}/${name}`, 'utf8').trim(); } catch { return ''; } };
  const read = (id: number) => { let threads: string[] = []; try { threads = readdirSync(`/proc/${id}/task`); } catch { /* it ended */ } return Object.fromEntries(threads.map(t => [t, file(id, t, 'schedstat').split(' ').map(Number)])); };
  const from = performance.now(), was = all.map(p => read(p.id)); await rest(1000);
  const now = all.map(p => read(p.id)), part = (ns: number) => Math.round(ns / (performance.now() - from) / 1e4);
  return all.map((p, i) => {
    const lines = Object.entries(now[i]).map(([t, [took, stood]]) => ({ t, main: t === String(p.id), took: part(took - (was[i][t]?.[0] ?? 0)), stood: part(stood - (was[i][t]?.[1] ?? 0)) })).filter(l => l.main || l.took + l.stood >= 5);
    return `${p.type} ${p.id}: ${lines.map(l => { const at = file(p.id, l.t, 'wchan').replace(/^0$/, ''); return `${l.main ? 'main thread' : file(p.id, l.t, 'comm')} ${l.took + l.stood >= 50 ? 'burns' : 'waits'}, ${l.took} % and ${l.stood} % in the queue${at && `, in ${at}`}`; }).join('; ')}`;
  }).join('. ');
}
/** Each thread of the pages that waits, and for what: the lock and the thread that holds it, when the lock says so (a mutex of the C library does), and the places of its code on the stack, as offsets in the file of the browser: it has no names in it, but two hangs can be compared (Linux). */
export async function threads(browser: Browser): Promise<Said> {
  if (!existsSync('/proc/self/task')) return 'not known on this system';
  return (await pages(browser)).filter(p => p.type === 'renderer').map(({ id }) => {
    const text = (t: string, name: string) => { try { return readFileSync(`/proc/${id}/task/${t}/${name}`, 'utf8').trim(); } catch { return ''; } }, all = readdirSync(`/proc/${id}/task`);
    let memory: number;
    try { memory = openSync(`/proc/${id}/mem`, 'r'); } catch (e) { return `renderer ${id}: its memory is shut (${(e as NodeJS.ErrnoException).code}). ${all.map(t => `${text(t, 'comm')} ${t} in ${text(t, 'wchan')}`).join(', ')}`; }
    const read = (at: bigint, n: number) => { const b = Buffer.alloc(n); try { return b.subarray(0, readSync(memory, b, 0, n, at)); } catch { return b.subarray(0, 0); } };
    const code = readFileSync(`/proc/${id}/maps`, 'utf8').split('\n').flatMap(l => { const m = l.match(/^(\w+)-(\w+) ..x. (\w+) \S+ \S+\s+(\/.*)$/); return m ? [{ from: BigInt(`0x${m[1]}`), to: BigInt(`0x${m[2]}`), at: BigInt(`0x${m[3]}`), file: m[4].split('/').pop()! }] : []; });
    const lines = all.map(t => {
      const call = text(t, 'syscall').split(' '), lock = call[0] === '202' ? read(BigInt(call[1]), 16) : Buffer.alloc(0), holder = lock.length === 16 ? String(lock.readInt32LE(8)) : '', places: string[] = [];
      if (call.length > 3) { const stack = read(BigInt(call.at(-2)!), 16384); for (let i = 0; i + 8 <= stack.length && places.length < 30; i += 8) { const v = stack.readBigUInt64LE(i), m = code.find(c => v >= c.from && v < c.to); if (!m) continue; const before = read(v - 7n, 7); /* a place to come back to stands after a call */ if (before.length === 7 && (before[2] === 0xe8 || [0, 1, 3, 4, 5].some(k => before[k] === 0xff))) places.push(`${m.file.startsWith('chrom') ? '' : `${m.file}+`}${(v - m.from + m.at).toString(16)}`); } }
      return `${text(t, 'comm')} ${t} ${text(t, 'stat').match(/\) (\w)/)?.[1]} in ${text(t, 'wchan')}${lock.length ? ` of ${call[1]}` : ''}${all.includes(holder) ? `, HELD BY ${text(holder, 'comm')} ${holder}` : ''}: ${places.join(' ')}`;
    });
    closeSync(memory);
    return `renderer ${id}\n    ${lines.join('\n    ')}`;
  }).join('\n  ');
}
type Event = { ph: string; name: string; pid: number; tid: number; ts: number; args?: any };
/** What began and did not end, for each thread that is in one thing for more than a second: the stack of the browser's own code, by names. And what a thread did most in the last second, for one that goes round. */
export function unfinished(text: string, alive: number[]): Said {
  const threads = new Map<string, { name: string; open: Event[]; all: Event[] }>(); let end = 0;
  const events: Event[] = JSON.parse(text).traceEvents;
  for (const e of events) { const id = `${e.pid}/${e.tid}`, at = threads.get(id) ?? { name: id, open: [], all: [] }; threads.set(id, at); if (e.ph === 'M') { if (e.name === 'thread_name') at.name = `${e.args.name} ${e.pid}`; } else { at.all.push(e); if (e.ts > end) end = e.ts; } }
  const out: string[] = [];
  for (const [id, { name, open, all }] of threads) {
    if (!alive.includes(parseInt(id))) continue; // the second page is closed by now, in the middle of something
    all.sort((a, b) => a.ts - b.ts);
    // a new task says that the one before it is over, also when the trace has lost its end
    for (const e of all) { if (e.name.startsWith('ThreadControllerImpl::RunTask') && 'BX'.includes(e.ph)) open.length = 0; if (e.ph === 'B') open.push(e); else if (e.ph === 'E') open.pop(); }
    const word = (e: Event) => { const d = e.args?.data ?? {}, from = e.args?.src_func ?? [d.functionName, d.url && `${String(d.url).split('/').pop()}:${d.lineNumber}`].filter(Boolean).join(' '); return e.name + (from ? ` (${from})` : ''); };
    if (open.length && end - open[0].ts > 1e6) out.push(`${name} is since ${((end - open[0].ts) / 1e6).toFixed(1)} s in: ${open.map(word).join(' > ')}`);
    const last = all.filter(e => 'BX'.includes(e.ph) && end - e.ts < 1e6), count: Record<string, number> = {};
    for (const e of last) count[e.name] = (count[e.name] ?? 0) + 1;
    // a thread that got no more work, or lost it, is in nothing: then its last tasks and their age say where the chain broke
    if (/^(CrRendererMain|Compositor|VizCompositor)/.test(name) && !open.length) out.push(`${name} is in no task that the trace knows. It ended at last: ${all.filter(e => 'BX'.includes(e.ph)).slice(-3).reverse().map(e => `${word(e)} ${((end - e.ts) / 1e6).toFixed(1)} s ago`).join(', ')}`);
    if (last.length > 1000) out.push(`${name} did in the last second: ${Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, k]) => `${k} x ${n}`).join(', ')}`);
  }
  // the picture that the compositor paints now, in the page that it did for last: were the tasks for its tiles done?
  const mine = events.filter(e => 'BX'.includes(e.ph) && alive.includes(e.pid)).sort((a, b) => a.ts - b.ts), given = mine.findLast(e => e.name === 'TileManager::ScheduleTasks');
  if (given) { const since = mine.filter(e => e.pid === given.pid && e.ts > given.ts), did = since.filter(e => e.name === 'TaskGraphRunner::RunTask'), junk = since.find(e => /^(MajorGC|V8\.GC_MC)/.test(e.name)); out.push(`The last picture of ${given.pid}: ${given.args?.count} tasks for its tiles were given ${((end - given.ts) / 1e6).toFixed(1)} s ago, ${did.length} ran since${junk ? `, and a garbage collection came ${((junk.ts - given.ts) / 1e3).toFixed(1)} ms after them` : ''}`); }
  return out.join('\n  ') || 'nothing that the trace knows';
}

/** A test is red, perhaps for a page that stood still: what stood still? No script and no frame here: the thread of the page is blocked. The script and no frame here: the browser draws no more for this page, or, when a second page has none either, for all. All of them: it was slow, or the test waited for something else. When something stands still, up to three lines more: does it burn or does it wait, where the script is, where the browser is. For a red test alone; it changes no result. `say` gets each line when it is there: the time of a hook can end before the last one. */
export async function standsStill(page: Page, say: (line: Said) => void = () => {}) {
  const browser = page.context().browser()!, other = async () => { const second = await page.context().newPage(); try { return await second.evaluate(frame); } finally { void second.close().catch(() => {}); } };
  const [script, drawn, beside] = await Promise.all([within(page.evaluate(() => document.visibilityState)), within(page.evaluate(frame)), within(other(), 8000)]);
  const said = `what stands still? The script of the page answers: ${script}. The page gets a frame: ${drawn}. A second page of this browser gets one: ${beside}.`;
  say(said);
  if (![script, drawn, beside].some(s => s.startsWith('no answer')) || !isChromium(browser)) return said;
  const lines: [string, () => Promise<Said>, number][] = [['Processor time in one second', () => burns(browser), 8000], ['The script is in', () => calls(page), 5000], ['The threads', async () => silences.get(page)?.threads ?? threads(browser), 8000], ['The browser is in', async () => { const text = silences.get(page)?.trace || await finish(browser, true); return text ? unfinished(text, (await pages(browser)).map(p => p.id)) : 'no trace'; }, 45_000]];
  let more = '', named = false;
  // one after the other: the pause takes processor time too
  for (const [what, ask, ms] of lines) {
    if (what.startsWith('The script') && !script.startsWith('no answer')) continue; // it answers, so nothing holds it
    if (named) break; // the script is named: a loop fills the trace with what it does, and to read that takes half a minute
    const got = await until(ask().catch(e => `no: ${String(e).split('\n')[0]}`), ms) ?? `no answer in ${ms} ms`;
    named = /:\d+:\d+/.test(got) && what.startsWith('The script');
    say(`  ${what}: ${got}`);
    more += `\n  ${what}: ${got}`;
  }
  return said + more;
}
/** One time in a file of tests, for one that opens many new pages and measures no time: V8 collects its garbage on the main thread alone. Chromium paints the tiles of a page on the threads that V8 collects on, and one time in some hundred opens it leaves the tiles undone when both come at once: then the page stands still for good (docs/plans/tk-62/README.md). What the page is and does is the same. Away when Chromium has it repaired: hunt.mjs there counts. */
export function collectsOnOneThread() {
  test.use({ launchOptions: [async ({ launchOptions, browserName }, use) => { await use(browserName === 'chromium' ? { ...launchOptions, args: [...launchOptions.args ?? [], '--js-flags=--single-threaded-gc'] } : launchOptions); }, { scope: 'worker' }] });
}
/** One time in a file of tests: when a test is red and its page stands still, the log says where. Not in a file that measures time: the trace costs some. */
export function saysWhatStandsStill() {
  // a tool that cannot begin makes no test red: board-stands-still.spec.ts asks if it does its work
  test.beforeAll(({ browser }) => begin(browser).catch(() => {}));
  test.afterAll(async ({ browser }) => { await until(finish(browser).catch(() => {}), 20_000); });
  test.beforeEach(({ page }) => arm(page).catch(() => {}));
  test.afterEach(async ({ page }, info) => { if (info.status !== info.expectedStatus) await standsStill(page, line => console.log(line.startsWith(' ') ? line : `${info.title}: ${line}`)); });
}
