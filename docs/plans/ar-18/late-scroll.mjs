// Does the page move when the picked card takes the focus right after another focus()? In WebKitGTK, 20 times for each case, for each commit that is named:
//   apt-get install webkit2gtk-driver xvfb && xvfb-run -a node docs/plans/ar-18/late-scroll.mjs e99ced46 HEAD HEAD+boxes      +boxes: with menu, popover and tooltip loaded
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';

const ROOT = new URL('../../../', import.meta.url).pathname, kept = {}, file = (ref, path) => kept[`${ref}:ui/${path}`] ??= execFileSync('git', ['show', `${ref}:ui/${path}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }), wait = ms => new Promise(r => setTimeout(r, ms)), T = { js: 'text/javascript' };
const page = (which, shadow, boxes) => { const read = p => file(which, p), own = `<style>${read('lib/lib.css')}${read('lib/instruments/picked-card.css')} body{margin:0} .box{width:360px;height:340px;font:14px sans-serif}</style>`, html = `<ul><li><button id="rose">Rose</button></li><li><button id="oak">Oak</button></li></ul><div class="box">${read('lib/instruments/picked-card.html')}</div>`;
  return `<!doctype html><meta charset=utf-8>${own}<button>before</button><main id=host>${shadow ? `<template shadowrootmode=open>${own}${html}</template>` : html}</main><div style="height:2000px"></div><script type=module>import {mount} from './lib/core.js'; import * as card from './lib/instruments/picked-card.js'; ${boxes ? "import './lib/menu.js'; import './lib/popover.js'; import './lib/tooltip.js';" : ''}
  const host=document.getElementById('host'),root=host.shadowRoot??document,part=root.querySelector('[data-part]'); window.root=root; window.part=part; const oak=root.getElementById('oak'); window.oak=oak; window.go=()=>card.show(part,{id:'oak',kind:'Trees',role:1,name:'Oak',near:[{id:'rose',name:'Rose'}],actions:[]}); window.closeCard=()=>card.close(part); oak.addEventListener('click',go); mount(root); window.ready=true;</script>`; };
const srv = createServer((q, r) => { const u = new URL(q.url, 'http://x'), [, which, ...rest] = u.pathname.split('/'); if (u.pathname === '/frame') return r.setHeader('content-type', 'text/html').end('<!doctype html><body style="margin:0"><iframe id=f style="border:0;width:400px;height:160px"></iframe>'); try { if (rest[0] === 'page') return r.setHeader('content-type', 'text/html').end(page(which, u.searchParams.has('s'), u.searchParams.has('b'))); const p = rest.join('/'); r.setHeader('content-type', T[p.split('.').pop()] ?? 'text/plain').end(file(which, p)); } catch { r.writeHead(404).end(); } }).listen(0, '127.0.0.1');
await new Promise(d => srv.once('listening', d)); const home = `http://127.0.0.1:${srv.address().port}`, port = 4777, drv = spawn('WebKitWebDriver', [`--port=${port}`], { stdio: 'ignore' });
const ask = async (m, p, b) => { const r = await fetch(`http://127.0.0.1:${port}${p}`, { method: m, ...b && { body: JSON.stringify(b) } }), { value } = await r.json(); if (value?.error) throw new Error(value.error + ': ' + value.message); return value; };
for (let i = 0; i < 50; i++) try { await ask('GET', '/status'); break; } catch { await wait(100); }
const { sessionId } = await ask('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } } } }), P = `/session/${sessionId}`;
const run = async code => ask('POST', `${P}/execute/async`, { script: `const done=arguments[0]; (async()=>{ const f=document.getElementById('f'), wait=ms=>new Promise(r=>setTimeout(r,ms)); ${code} })().then(done,e=>done('ERR '+e))`, args: [] });
const CASES = {
  'the card alone, nothing before (go)': 'w.go();',
  'cause 1: oak.focus(), then the card in the same task': 'w.oak.focus(); w.go();',
  'oak.focus({preventScroll}), then the card': 'w.oak.focus({preventScroll:true}); w.go();',
  'oak.focus(), 300 ms, then the card (a person)': 'w.oak.focus(); await wait(300); w.go();',
  'cause 3: a resize, then the card, no focus before': 'f.style.height="600px"; await wait(100); f.style.height="160px"; w.go();',
};
try { await ask('POST', `${P}/url`, { url: home + '/frame' });
for (const which of process.argv.slice(2)) for (const s of ['', 's']) for (const [name, does] of Object.entries(CASES)) {
  const [r, b] = which.split('+'), n = 20, got = await run(`f.style.height='160px'; const out=[]; for (let i=0;i<${n};i++){ await new Promise(ok=>{f.onload=ok; f.src='${home}/${r}/page?${s}&${b ? 'b' : ''}&i='+i+Math.random()}); const w=f.contentWindow; for(let k=0;k<200&&!w.ready;k++) await wait(5); w.focus(); ${does} await wait(60); out.push(Math.round(w.scrollY)); } return out;`);
  console.log(which.padEnd(11), (s ? 'shadow' : 'doc').padEnd(7), name.padEnd(56), Array.isArray(got) ? `moved ${got.filter(Boolean).length} of ${n}, to ${[...new Set(got)]}` : got);
} } finally { await ask('DELETE', P).catch(() => {}); drv.kill(); srv.close(); srv.closeAllConnections(); }
