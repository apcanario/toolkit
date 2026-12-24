"""Sixteen frames of one drop that falls on water, computed (no photograph): python3 drop.py"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
W,H,S=240,150,2; w,h=W*S,H*S; R=np.random.default_rng(3)
X,Y=np.meshgrid((np.arange(w)-w/2)/h,(np.arange(h)-h*.30)/h)
def fbm(x,y,t=0):
    v=0
    for i,(a,b,c) in enumerate([(3,1.1,.5),(7,-2.3,.3),(13,4.1,.2),(23,-7.,.12)]): v=v+c*np.sin(a*x+b*y+i*1.7+t*(1+i))*np.cos(b*1.3*x-a*.8*y+i+t)
    return v
def env(dx,dy,dz):   # a cold sky with one bright window low over the water
    e=.10+.30*np.clip(dy,0,1)**.7
    e+=2.6*np.exp(-((dx/.34)**2+((dy-.30)/.13)**2)*1.6)+.5*np.exp(-(((dx+.75)/.2)**2+((dy-.5)/.3)**2))
    return e
def frame(k):
    t=k/15; hit=.20; q=t-hit; cam=.55; below=Y>.01; d=cam/np.clip(Y,.01,None); px=X*d*.9; pz=d-1.55
    def height(px,pz):
        r=np.sqrt(px**2+pz**2)+1e-6; v=.010*fbm(px*1.4,pz*1.4,t*2)
        if q>0:
            front=q*2.7; v=v+.085*np.exp(-q*1.1)*np.sin(17*(r-front))*np.exp(-((r-front*.62)/(.10+front*.42))**2)/(1+1.2*r)
            v=v+.16*np.exp(-((q-.17)/.10)**2)*np.exp(-(r/.07)**2)-.10*np.exp(-((q-.05)/.05)**2)*np.exp(-(r/.16)**2)
        return v
    e=.004; h0=height(px,pz); nx=-(height(px+e,pz)-h0)/e; nz=-(height(px,pz+e)-h0)/e; n=np.sqrt(nx**2+nz**2+1); nx,ny,nz=nx/n,1/n,nz/n
    vx,vy,vz=X*.9,-Y,np.ones_like(X); m=np.sqrt(vx**2+vy**2+1); vx,vy,vz=vx/m,vy/m,vz/m; dn=vx*nx+vy*ny+vz*nz; rx,ry=vx-2*dn*nx,vy-2*dn*ny
    f=.06+.94*(1-np.clip(-dn,0,1))**4; water=env(rx,np.abs(ry),0)*(.25+f)*1.15
    sky=env(X*.9,-Y+.02,0)*.8; img=np.where(below,water,sky)
    # the drop, and the column that jumps back
    def ball(cx,cy,r,str_=1):
        nonlocal img
        d=np.hypot(X-cx,(Y-cy)); a=np.clip((r-d)*h/1.6,0,1); u=(X-cx)/r; v=(Y-cy)/r; body=.12+1.5*np.exp(-(((u+.35)/.28)**2+((v+.4)/.25)**2))+.8*np.exp(-((np.hypot(u,v)-.86)/.12)**2)*(v>0)
        img=img*(1-a)+a*body
    cy=.355
    if q<=0: ball(0,cy-.50*(1-(t/hit)**2)-.03,.030)
    if .10<q<.42:
        s=np.sin((q-.10)/.32*np.pi)*.17; a=np.clip((.013+.012*(np.clip(cy-Y,0,None)<.02)-np.abs(X))*h/1.5,0,1)*((Y<cy)&(Y>cy-s)); img=img*(1-a)+a*(.2+1.3*np.exp(-((X+.004)/.004)**2)); ball(0,cy-s-.012,.021)
    if 0<q<.22:
        for g in np.linspace(0,2*np.pi,9)[:-1]+.2: ball(.17*q/.1*np.cos(g)*.7,cy+.05*np.sin(g)-1.1*q+4.2*q*q,.007)
    img=img+.35*G(np.clip(img-.8,0,2),9); img=img*(1-.35*(X**2+(Y-.2)**2)); img=1-np.exp(-1.5*np.clip(img,0,None)); img+=R.normal(0,.018,img.shape)
    return np.clip(img,0,1)
out=np.zeros((H*4,W*4))
for k in range(16):
    im=Image.fromarray((frame(k)*255).astype('uint8')).resize((W,H),Image.LANCZOS); out[(k//4)*H:(k//4+1)*H,(k%4)*W:(k%4+1)*W]=np.asarray(im)
v=out[...,None]/255; c=np.array([4,14,24])*(1-v)**1.4+np.array([70,132,168])*(4*v*(1-v))*.55+np.array([236,250,255])*v**1.35
Image.fromarray(np.clip(c,0,255).astype('uint8')).save('drop.webp',quality=70)
