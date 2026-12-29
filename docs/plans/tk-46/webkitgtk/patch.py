"""The WebKit that Playwright knows as "a web view of a phone" (webkit.connectOverCDP) gets real keys, a real mouse and a size, from app.py. Written for Playwright 1.66; another version may have other names."""
import re,sys
p=sys.argv[1]; t=open(p).read()
def rep(a,b,n=1):
    global t
    assert t.count(a)>=1,(a,t.count(a)); t=t.replace(a,b) if n==0 else t.replace(a,b,n)
i=t.index('async function listTabs('); j=t.index('async function connectOverRDP',i)
t=t[:i]+'async function listTabs(proxyBase){ const port=new URL(proxyBase).port; return [{webSocketDebuggerUrl:`ws://127.0.0.1:${port}/socket/1/1/WebPage`}]; }\n'+t[j:]
i=t.index('RawKeyboardImpl5 = class {'); j=t.index('RawTouchscreenImpl5 = class',i)
t=t[:i]+'''RawKeyboardImpl5 = class { constructor(page){this._page=page;}
 async keydown(pr,mods,name,d){ const k = (d.key==='Unidentified'&&d.text)||d.key; await gtkDo(this._page,{do:'key',down:true,key:k,mods:[...mods]}); }
 async keyup(pr,mods,name,d){ await gtkDo(this._page,{do:'key',down:false,key:d.key,mods:[...mods]}); }
 async sendText(pr,text){ await this._page._session.send("Runtime.evaluate",{expression:`(() => { let a=document.activeElement; while(a?.shadowRoot?.activeElement) a=a.shadowRoot.activeElement; document.execCommand('insertText', false, ${JSON.stringify(text)}); })()`, emulateUserGesture:true}); } };
RawMouseImpl5 = class { constructor(page){this._page=page;}
 async move(pr,x,y,button,buttons,mods){ await gtkDo(this._page,{do:'move',x,y,buttons:[...buttons],mods:[...mods]}); }
 async down(pr,x,y,button,buttons,mods,n){ await gtkDo(this._page,{do:'down',n,x,y,button,buttons:[...buttons].filter(b=>b!==button),mods:[...mods]}); }
 async up(pr,x,y,button,buttons,mods,n){ await gtkDo(this._page,{do:'up',x,y,button,buttons:[...buttons,button],mods:[...mods]}); }
 async wheel(pr,x,y,buttons,mods,dx,dy){ await gtkDo(this._page,{do:'wheel',x,y,dx,dy,mods:[...mods]}); } };
    '''+t[j:]
rep('async function listTabs(','''async function gtkDo(page,c){ const app=globalThis.__gtk.get(page._browserContext._browser._proxyBase); await app.send(c);
 // the web process takes the event before the next question
 await new Promise(r=>setTimeout(r,c.do==='move'?4:8)); await page._session.sendMayFail("Runtime.evaluate",{expression:'0',returnByValue:true}); }
async function listTabs(''')
i=t.index('WVPage = class'); k=t.index('updateEmulatedViewportSize(preserveWindowBoundaries) {',i); e=t.index('}',k)
t=t[:k]+'async updateEmulatedViewportSize() { const v=this._page.emulatedSize()?.viewport; if(!v) return; await gtkDo(this,{do:"size",w:v.width,h:v.height}); for (let i=0;i<60;i++) { const r=await this._session.sendMayFail("Runtime.evaluate",{expression:"innerWidth+\\"x\\"+innerHeight",returnByValue:true}); if (r?.result?.value===`${v.width}x${v.height}`) break; await new Promise(r=>setTimeout(r,10)); }'+t[e:]
rep('super(browser, {}, "");\n        this.authenticateProxyViaHeader();','super(browser, globalThis.__gtkNext ?? {}, "");\n        this.authenticateProxyViaHeader();')
# a page is opened as a person opens it, and not by a script of the page before: from about:blank that one may not go to a file
i=t.index('async _navigateMainFrame(frame, url3)',t.index('WVPage = class')); a=t.index('void this._session.sendMayFail("Runtime.evaluate"',i); b=t.index('});',a)+3
t=t[:a]+'void globalThis.__gtk.get(this._browserContext._browser._proxyBase).send({do:"goto",url:url3});'+t[b:]
# GTK has no key for the way back
rep("        scripts.push(bindingBridgeSource);\n","""        scripts.push(bindingBridgeSource);
        scripts.push("addEventListener('keydown', e => { if (e.isTrusted && !e.defaultPrevented && e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'z') document.execCommand(e.shiftKey ? 'redo' : 'undo'); })");
""")
open(p,'w').write(t)
