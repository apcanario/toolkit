// The page of esc under the copy that board.js draws the other looks on, painted whole (`whole`) before each picture: 0 differences in each pair. Without that Chromium keeps parts from an earlier paint, and 10,000 to 65,000 pixels differ by up to 29 of 255 when the copy comes or goes.
//   node docs/plans/train-9/grain.mjs ["opacity:.01"]     CSS for the copy: a copy that is seen must differ. After ui/gallery/board_build.py --one-file --files. VERIFY_CHROMIUM: another Chromium
import { chromium } from '@playwright/test';
(async()=>{const b=await chromium.launch({...process.env.VERIFY_CHROMIUM && { executablePath: process.env.VERIFY_CHROMIUM }});
const css=process.argv[2]||'';
const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',colorScheme:'dark'});
await p.addInitScript(css=>{const w=window,append=Element.prototype.append,frame=w.requestAnimationFrame;let n=0;
 Element.prototype.append=function(...a){append.apply(this,a);if(this!==document.body||!a[0]?.inert)return;w.copy=a[0];if(css)a[0].style.cssText+=';'+css;w.requestAnimationFrame=f=>{if(++n<8)return frame.call(w,f);w.held=true;return 0;};};},css);
await p.goto(`${new URL('../../../ui/gallery/out/switchboard.html', import.meta.url)}?theme=esc`);
await p.waitForFunction(()=>window.held,null,{polling:50});
const settle=async()=>{let a=await p.screenshot(),t;for(let i=0;i<8;i++){t=await p.screenshot();if(t.equals(a))return t;a=t;}return a;};
const diff=(x,y)=>p.evaluate(async([a,b])=>{const of=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const g=new OffscreenCanvas(i.width,i.height).getContext('2d');g.drawImage(i,0,0);return g.getImageData(0,0,i.width,i.height).data;};const p=await of(a),q=await of(b);let n=0,m=0,x0=1e9,x1=0,y0=1e9,y1=0;for(let k=0;k<p.length;k+=4){const d=Math.max(Math.abs(p[k]-q[k]),Math.abs(p[k+1]-q[k+1]),Math.abs(p[k+2]-q[k+2]));if(d){n++;m=Math.max(m,d);const i=k/4,x=i%1440,y=i/1440|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}return [n,m,x0,y0,x1,y1].join(',');},[x.toString('base64'),y.toString('base64')]);
const vis=v=>p.evaluate(v=>{window.copy.style.display=v;},v);
const whole=(how)=>p.evaluate(async(how)=>{const h=document.documentElement;const T=ms=>new Promise(r=>setTimeout(r,ms));
 h.style.display='none';await T(60);h.style.display='';await T(60);},how);
const names=[],pics=[];const add=async n=>{names.push(n);pics.push(await settle());};
await add('load');await whole();await add('over,w');await whole();await add('over,w2');await vis('none');await whole();await add('off,w');await whole();await add('off,w2');await vis('');await whole();await add('over,w3');await vis('none');await whole();await add('off,w3');
for(let i=1;i<pics.length;i++)console.log(names[i-1],'->',names[i],await diff(pics[i-1],pics[i]));console.log('over,w vs over,w3',await diff(pics[1],pics[5]),'off',await diff(pics[3],pics[6]));
await b.close();})()
