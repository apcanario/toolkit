import { ask, take, isNew } from './forced.mjs'; import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}); const only=['bloom','card','handpan','harmony-pad','pager','radar','scenes','slider','sphere','sphere-swap','strip','touch-pad'];
for (const t of process.argv.slice(2)) { const d=await take(t); const r=await ask(b,d,{only}); console.log(t,r.asked,'bad',r.bad,'cut',r.cut.filter(isNew(t,d))); } await b.close();
