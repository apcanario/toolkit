#!/usr/bin/env node
// Tiles and gallery in WebKitGTK, for a machine that cannot get the WebKit of Playwright: real clicks and keys over WebDriver, on the page of all looks. The full tests in WebKit: ui/tests/lib-shop.spec.ts on GitHub.
//   apt-get install webkit2gtk-driver xvfb;  xvfb-run -a node docs/plans/lib-shop/webkitgtk.mjs      exit 1: a fault
import { spawn } from 'node:child_process';

const MINI = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', PAGE = new URL('shop.html', import.meta.url).href, PORT = 4500 + process.pid % 400, KEY = { Escape: '\uE00C', Right: '\uE014', Enter: '\uE007' };
const driver = spawn('WebKitWebDriver', [`--port=${PORT}`], { stdio: 'ignore' }), wait = ms => new Promise(done => setTimeout(done, ms));
const ask = async (method, path, body) => { const { value } = await (await fetch(`http://127.0.0.1:${PORT}${path}`, { method, ...body && { body: JSON.stringify(body) } })).json(); if (value?.error) throw new Error(`${value.error}: ${value.message}`); return value; };
let fail = 0, S = null;
const check = (name, got, want) => { const good = JSON.stringify(got) === JSON.stringify(want); if (!good) { fail++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); } };
const run = code => ask('POST', `${S}/execute/sync`, { script: `const root = part => document.querySelector('.host[data-of="' + part + '"]').shadowRoot, each = (part, s) => [...root(part).querySelectorAll(s)]; ${code}`, args: [] });
/** Waits for a state; the time only ends a hang. */
const until = async (name, code, want) => { let got; for (let i = 0; i < 100; i++) { got = await run(code); if (JSON.stringify(got) === JSON.stringify(want)) return; await wait(40); } check(name, got, want); };
const click = async code => { const el = await run(`const el = ${code}; el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };`); await ask('POST', `${S}/actions`, { actions: [{ type: 'pointer', id: 'hand', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', duration: 0, ...el }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }] }] }); };
const press = key => ask('POST', `${S}/actions`, { actions: [{ type: 'key', id: 'keys', actions: [{ type: 'keyDown', value: KEY[key] }, { type: 'keyUp', value: KEY[key] }] }] });
const OPEN = `return [each('tiles', '[aria-expanded="true"]').map(t => t.value).join(), each('tiles', '[data-el="panel"]').filter(p => !p.hidden).map(p => p.id).join()];`, LARGE = `return [each('gallery', '[data-el="picture"]')[0].alt, each('gallery', '[aria-checked="true"] img')[0].alt, each('gallery', '[data-changing]').length];`;
try {
  for (let i = 0; i < 50; i++) try { await ask('GET', '/status'); break; } catch { await wait(100); }
  const { sessionId, capabilities } = await ask('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: MINI, args: ['--automation'] } } } });
  S = `/session/${sessionId}`;
  await ask('POST', `${S}/window/rect`, { x: 0, y: 0, width: 460, height: 900 });
  await ask('POST', `${S}/url`, { url: `${PAGE}#look=esc&mode=light` });
  const looks = await run(`return Object.keys(JSON.parse(document.getElementById('data').textContent).looks);`);
  for (const look of looks) {
    await run(`const s = document.getElementById('look'); s.value = '${look}'; s.dispatchEvent(new Event('change'));`);
    await click(`each('tiles', '[value="lamp"]')[0]`); await until(`${look}: a tap opens another one`, OPEN, ['lamp', 'tile-lamp']);
    await click(`each('tiles', '#tile-lamp [data-el="close"]')[0]`); await until(`${look}: the close button, and the panel goes when its place has folded`, OPEN, ['', '']);
    check(`${look}: the focus is on the tile`, await run(`return root('tiles').activeElement?.value`), 'lamp');
    await press('Enter'); await until(`${look}: Enter opens it`, OPEN, ['lamp', 'tile-lamp']);
    await press('Escape'); await until(`${look}: Escape closes it`, OPEN, ['', '']);
    await click(`each('gallery', '[data-el="item"]')[1]`); await until(`${look}: a small picture shows large`, LARGE, ['The tent with its door open', 'The tent with its door open', 0]);
    await run(`each('gallery', '[aria-checked="true"]')[0].focus()`); await press('Right'); await until(`${look}: an arrow key too`, LARGE, ['The tent in its bag', 'The tent in its bag', 0]);
    const squares = part => `return each('${part}', '[data-el="tile"] img, [data-el="item"] img, [data-el="whole"] img').filter(i => i.getClientRects().length).map(i => i.getBoundingClientRect()).filter(r => Math.abs(r.width - r.height) > 1 || r.width < 10).length`;
    check(`${look}: equal squares`, [await run(squares('tiles')), await run(squares('gallery'))], [0, 0]);
    await click(`each('gallery', '[data-el="more"]')[0]`); await until(`${look}: the sheet has all five`, `return [each('gallery', 'dialog:modal').length, each('gallery', '[data-el="whole"]').filter(a => a.getClientRects().length).length];`, [1, 5]);
    check(`${look}: equal squares in the sheet`, await run(squares('gallery')), 0);
    await press('Escape'); await until(`${look}: Escape closes the sheet, and the focus goes back`, `return [each('gallery', 'dialog[open]').length, root('gallery').activeElement?.dataset.el];`, [0, 'more']);
    if (process.env.SHOTS) { const { writeFileSync } = await import('node:fs'); await run('scrollTo(0, 0)'); writeFileSync(`${process.env.SHOTS}/${look}.png`, Buffer.from(await ask('GET', `${S}/screenshot`), 'base64')); }
  }
  console.log(`WebKitGTK ${capabilities.browserVersion}: ${looks.length} looks, ${fail} faults`);
  await ask('DELETE', S);
} finally { driver.kill(); }
process.exitCode = fail ? 1 : 0;
