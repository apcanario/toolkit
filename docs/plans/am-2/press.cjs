// node docs/plans/am-2/press.cjs <folder of a page> <picture>: tabs, switch and slider of a page that an agent built, by touch and by key. Exit 1 at a fault
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [dir,pic]=process.argv.slice(2),T={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2'};
(async()=>{
 const s=http.createServer((q,r)=>{let f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(q.url=='/favicon.ico')return r.writeHead(204).end();if(f.endsWith('/'))f+='index.html';if(!fs.existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':T[path.extname(f)]||'text/plain'}).end(fs.readFileSync(f))});await new Promise(d=>s.listen(0,d));
 const b=await chromium.launch(process.env.VERIFY_CHROMIUM?{executablePath:process.env.VERIFY_CHROMIUM}:{}),bad=[],out={};
 for(const width of [390,1440]){
  const c=await b.newContext({viewport:{width,height:width<700?844:900},hasTouch:true,isMobile:width<700,deviceScaleFactor:width<700?2:1}),p=await c.newPage();
  p.on('console',m=>['error','warning'].includes(m.type())&&bad.push(m.text()));p.on('pageerror',e=>bad.push(String(e)));p.on('response',r=>r.status()>399&&bad.push(r.status()+' '+r.url()));
  await p.goto(`http://127.0.0.1:${s.address().port}/`);await p.waitForTimeout(500);await p.screenshot({path:`${pic}-${width}.png`,fullPage:true});
  const say=(ok,w)=>{(out[width]??=[]).push((ok?'ok ':'BAD ')+w);if(!ok)bad.push(width+': '+w)};
  const shown=()=>p.evaluate(()=>[...document.querySelectorAll('[role=tabpanel]')].filter(e=>e.checkVisibility()).map(e=>e.id).join());
  const tabs=p.locator('[role=tab]'),n=await tabs.count();say(n>=2,'tabs '+n);
  let was='';for(let i=0;i<n;i++){await tabs.nth(i).tap();await p.waitForTimeout(100);const now=await shown();say(await tabs.nth(i).getAttribute('aria-selected')=='true'&&now!=was&&now&&!now.includes(','),'tap tab '+i+' shows '+now);was=now;
   for(const kind of ['switch','range']){const all=kind=='switch'?p.locator('[role=switch]'):p.locator('input[type=range]');
    for(let k=0;k<await all.count();k++){const e=all.nth(k);if(!await e.isVisible()||!await e.isEnabled())continue;await e.scrollIntoViewIfNeeded();
     if(kind=='switch'){const g=()=>e.getAttribute('aria-checked'),a=await g();await e.tap();const x=await g();await e.focus();await p.keyboard.press('Space');say(x!=a&&await g()==a,'switch tap and Space: '+(await e.innerText()).trim())}
     else{const g=()=>e.inputValue(),a=await g(),r=await e.boundingBox();await p.touchscreen.tap(r.x+r.width*((+a-(+await e.getAttribute("min")||0))/((+await e.getAttribute("max")||100)-(+await e.getAttribute("min")||0))>.5?.2:.8),r.y+r.height/2);await p.waitForTimeout(50);const x=await g();await e.focus();await p.keyboard.press('ArrowRight');say(x!=a&&await g()!=x,`slider tap ${a} to ${x}, arrow to ${await g()}`)}}}}
  await tabs.nth(0).focus();await p.keyboard.press('ArrowRight');say(await tabs.nth(1).getAttribute('aria-selected')=='true','arrow key goes to the next tab');
  say(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no scroll to the side');
  const cut=await p.evaluate(()=>[...document.querySelectorAll('[data-cell] [data-cell]')].length);say(!cut,'no box in a box');
  const dark=await p.evaluate(()=>getComputedStyle(document.body).backgroundColor+getComputedStyle(document.documentElement).backgroundColor+document.documentElement.dataset.mode);say(/dark/.test(dark),dark);
  await c.close()}
 console.log(dir,JSON.stringify(out,null,1),'FAULTS',bad);await b.close();s.close();process.exit(bad.length?1:0)})()
