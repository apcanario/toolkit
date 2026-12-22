"""Writes the markup of ui/fronts/grv: the icons of the app and its patterns of notes as short paths. Change a drawing here.

    python3 docs/plans/s7b/grv.py <clone of groovebox>
"""
import math, pathlib, re, sys
src=(pathlib.Path(sys.argv[1])/'src/ui/icon-paths.ts').read_text('utf-8'); P=dict(re.findall(r'^  (\w+): "([^"]+)"',src,re.M))
def r1(p): return re.sub(r'-?\d+\.\d+',lambda m:('%.1f'%float(m[0])).rstrip('0').rstrip('.'),p)
ic=lambda n,c='ic':f'<svg class="{c}" viewBox="0 -960 960 960" aria-hidden="true"><path d="{r1(P[n])}"/></svg>'
def lane(notes,rows,cls='notes',steps=64,h=.7):
    """notes: (first step, row, length). A note is h of its row; the svg takes the size of its window."""
    p=''.join(f'M{x} {round((y+(1-h)/2)*10,1):g}h{w}v{h*10:g}h-{w}z' for x,y,w in notes)
    return f'<svg class="{cls}" viewBox="0 0 {steps} {rows*10}" preserveAspectRatio="none" aria-hidden="true"><path d="{p}"/></svg>'
def pt(a,r): return 39+r*math.cos(math.radians(a)),39+r*math.sin(math.radians(a))
ticks=''.join('M%.1f %.1fL%.1f %.1f'%(*pt(135+27*i,28.5),*pt(135+27*i,35 if i%5==0 else 33)) for i in range(11))
dial=f'<svg class="dial" viewBox="5 3 68 62" aria-hidden="true"><path class="ticks" d="{ticks}"/><circle class="disc" cx="39" cy="39" r="26"/><path class="point" d="M39 18v12"/></svg>'
beats='<i class="beats"><i></i><i></i><i></i><i></i></i>'
head='<i class="head"></i>'
hats=[(x,0,2) for x in (4,8,12,20,24,28,36,40,44,52,56,60)]; four=[(0,3,2),(16,3,2),(32,3,2),(48,3,2),(16,2,2),(48,2,2)]
stabs=[(x,y,6) for x in (2,14,26,46,56) for y in range(4)]
off=[(8,0,7),(24,0,7),(40,0,7),(56,0,7)]
lead=[(0,3,4),(12,4,4),(20,3,4),(28,2,4),(40,3,4),(48,2,4),(56,0,4)]
pad=[(0,0,64),(0,1,64),(0,2,64)]
M={}
M['button']=f'''<div class="tile">
  <button data-el="button" class="drop">{ic("keyboard_double_arrow_down")}<i class="leds"></i></button>
  <div class="pair"><button data-el="button" class="key lit teal">{ic("repeat")}<i class="led"></i></button><button data-el="button" class="key"></button></div>
  <div class="deck"><button data-el="button" class="key play"><i class="tri"></i><i class="stop"></i></button><i class="win"><i class="run">{lane(hats+four,4,"notes coral")}{head}</i>{beats}</i></div>
</div>'''
low=[(0,3,28),(36,3,28)]; mid=[(0,3,12),(17,2,12),(34,3,12),(52,1,12)]
high=[(x,3,4) for x in range(0,64,12)]+[(x,1,4) for x in (0,24,48)]+[(x,2,4) for x in (12,36,60)]+[(x,0,4) for x in (24,36,60)]
pads=''.join(f'<button data-el="item" class="key pad"><i class="run">{lane(n,4,h=.8)}{head}</i><i class="led"></i></button>' for n in (low,mid,high))
M['choice']=f'''<div class="tile">
  <div data-el="choice" class="sections">{pads}</div>
  <div data-el="choice" class="three"><button data-el="item" class="key lit coral"><i class="led"></i></button><button data-el="item" class="key lit blue"><i class="led"></i></button><button data-el="item" class="key lit yellow"><i class="led"></i></button></div>
</div>'''
sw=lambda c,n,rows:f'<button data-el="switch" class="track {c}"><i class="win"><i class="run">{lane(n,rows)}</i><i class="slug"></i></i></button>'
M['switch']=f'''<div class="tile">
  {sw("coral",hats[::2]+four,4)}
  {sw("blue",stabs,4)}
  {sw("purple",lead,5)}
</div>'''
bars=''.join(f'M{i*4} {40-h}h3v{h}h-3z' for i,h in enumerate((4,6,9,8,12,15,14,18,22,20,25,29,27,33,36,40)))
bar=lambda c:f'<svg class="{c}" viewBox="0 0 63 40" preserveAspectRatio="none" aria-hidden="true"><path d="{bars}"/></svg>'
M['slider']=f'''<div class="tile">
  <div data-el="slider" class="send">
    {dial}<output data-el="output" class="val"></output><label data-el="label" class="name"></label>
    <i class="win"><i class="run">{bar("dim")}{bar("loud")}</i></i>
    <input data-el="input" class="fader">
  </div>
</div>'''
day=[(18,0,3),(24,1,12),(48,2,6)]
week=[(1,2,6),(10,1,6),(19,2,6),(37,0,6)]
year=[(0,3,4),(5,3,4),(11,2,4),(16,2,4),(22,2,4),(27,1,4),(32,1,4),(38,2,4),(43,2,4),(48,3,4),(54,3,4),(59,3,4)]
view=lambda c,s:f'<div data-el="panel" class="win view {c}"><h3 data-el="title" class="vibe"></h3><p data-el="text" class="sub"></p><i class="run">{s}{head}</i></div>'
M['tabs']=f'''<div class="tile low">
  {view("vday",lane(day[:1],3,"notes coral")+lane(day[1:2],3,"notes blue")+lane(day[2:],3,"notes yellow"))}
  {view("vweek",lane(week,3,"notes purple",63))}
  {view("vyear",lane(year,4,"notes teal",63)+lane([(16,0,8),(43,0,8)],4,"notes yellow",63)+lane([(32,3,4)],4,"notes coral",63))}
  <div data-el="tabs" class="bar"><button data-el="tab" class="tab">{ic("adjust")}</button><button data-el="tab" class="tab">{ic("view_week")}</button><button data-el="tab" class="tab">{ic("apps")}</button></div>
</div>'''
G={'coral':'1101','teal':'0101','blue':'1111','purple':'0110','yellow':'0110'}
grid=''.join(f'<i class="cells {c}">{ic(n)}'+''.join(f'<i class="{"on" if b=="1" else "off"}{" now" if k==1 and b=="1" else ""}"></i>' for k,b in enumerate(bits))+'</i>' for (c,bits),n in zip(G.items(),('adjust','graphic_eq','airwave','layers','stacks')))
M['sheet']=f'''<div class="tile">
  <i class="jam">{grid}</i>
  <div class="rise"><i class="sends">{ic("repeat")}<i></i>{ic("waves")}<i></i></i><button data-el="opener" class="key open">{ic("tune")}</button></div>
</div>
<dialog data-el="sheet" class="sheet">
  <div class="top"><h2 data-el="heading" class="title"></h2><button data-el="close" class="key"></button></div>
  <i class="win"><i class="run">{lane(lead+[(4,1,4),(36,1,4)],5,"notes purple")}{head}</i></i>
  <div data-el="body" class="body">
    <p data-el="text" class="words"></p>
    <label data-el="label" class="name"></label>
    <input data-el="field" class="write">
    <button data-el="next" class="key idea">{ic("casino")}</button>
  </div>
</dialog>'''
knob='<svg class="turn" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13"/><path d="m11.5 8.5 5.5 5.5-5.5 5.5"/></svg>'
M['disclosure']=f'''<div class="tile">
  <details data-el="disclosure" class="part coral"><summary data-el="summary" class="lid">{knob}</summary><div data-el="body" class="win says"></div></details>
  <details data-el="disclosure" class="part blue"><summary data-el="summary" class="lid">{knob}</summary><div data-el="body" class="win says"></div></details>
</div>'''
A=[[(0,3,28)],[(0,3,12),(16,3,12),(8,1,10)],[(0,3,6),(8,2,6),(16,1,6),(24,0,4),(0,0,6)],[(0,1,28),(0,2,28)],[(0,2,12)]]
M['pager']=f'''<div class="tile">
  <div data-el="pager" class="vibes">
    <i class="win song">'''+''.join(f'<i class="{c}">{lane(n,4,"notes",28)}</i>' for n,c in zip(A,('coral','teal','purple','yellow','blue')))+f'''</i>
    <button data-el="step" class="key">{ic("chevron_left")}</button>
    <output data-el="output" class="read"></output>
    <button data-el="step" class="key">{ic("chevron_right")}</button>
  </div>
</div>'''
M['field']='''<div class="tile">
  <div data-el="field" class="entry">
    <label data-el="label" class="name"></label>
    <input data-el="input" class="number">
    <i class="win scale"></i>
    <p data-el="hint" class="hint"></p>
    <p data-el="error" class="hint bad"></p>
  </div>
</div>'''
rain=[(x,y,2) for x,y in ((2,0),(7,2),(11,1),(17,0),(22,2),(26,1),(33,0),(37,2),(43,1),(47,0),(54,2),(59,1))]
M['card']=f'''<div class="tile"><article data-el="card" class="slow">
  <h3 data-el="title" class="vibe"></h3>
  <p data-el="text" class="sub"></p>
  <i class="win"><i class="run">{lane(rain,6,"notes blue")}{lane([(0,4,14),(20,3,10),(34,4,18),(56,3,8)],6,"notes yellow",64,1)}{head}</i></i>
  <p data-el="meta" class="read"></p>
</article></div>'''
M['row']='''<div class="tile">
  <ul data-el="list" class="win lanes">
    <li data-el="row" class="coral"><span data-el="name"></span><span data-el="meta"></span></li>
    <li data-el="row" class="teal"><span data-el="name"></span><span data-el="meta"></span></li>
    <li data-el="row" class="yellow"><span data-el="name"></span><span data-el="meta"></span></li>
  </ul>
</div>'''
lv=[6,10,8,16,12,22,30,24,34,28,38,30,36,26,32,20,24,14,18,10,14,8,6,4]
lvl=''.join(f'M{i*4} {20-h/2:g}h2.4v{h}h-2.4z' for i,h in enumerate(lv))
met=lambda c:f'<svg class="{c}" viewBox="0 0 94.4 40" preserveAspectRatio="none" aria-hidden="true"><path d="{lvl}"/></svg>'
M['toast']=f'''<div class="tile rec">
  <i class="win"><i class="run">{met("dim")}{met("loud")}{head}</i>{beats}</i>
  <button data-el="opener" class="key save"><i class="ring"></i></button>
</div>
<div data-el="toast">
  <div data-el="note" class="note"><i class="ring"></i><span data-el="text" class="said"></span>{beats}<button data-el="action" class="key">{ic("undo")}</button><button data-el="close" class="key shut"><i class="cross"></i></button></div>
</div>'''
for k,v in M.items(): (pathlib.Path(__file__).resolve().parents[3]/'ui/fronts/grv/markup'/(k+'.html')).write_text(v+'\n','utf-8')
