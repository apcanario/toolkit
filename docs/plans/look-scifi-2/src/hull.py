import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
R=np.random.default_rng(4);N=600
def n(s,k=1): 
    a=G(R.standard_normal((N,N)),s,mode='wrap'); return a/a.std()*k
# worn paint: grey-green over bare metal, chips, scratches, grime (a multiply map, white is untouched)
base=np.array([112,108,94.]);bare=np.array([168,166,160.]);prim=np.array([92,58,38.])
im=np.ones((N,N,3))*base+ (n(40,6)+n(6,3)+n(.6,5))[...,None]
chip=n(9)+.8*n(3)+.5*n(1.2); m=chip>3.05; pr=(chip>2.75)&~m
im[pr]=prim+R.normal(0,6,(pr.sum(),1)); im[m]=bare+R.normal(0,9,(m.sum(),1))
S=np.zeros((N,N))
for _ in range(90):
    x,y=R.integers(0,N,2);L=R.integers(15,160);a=R.normal(.35,.5);t=np.arange(L)
    S[(y+np.sin(a)*t).astype(int)%N,(x+np.cos(a)*t).astype(int)%N]=R.uniform(.2,1)
S=G(S,.45,mode='wrap')
im+=S[...,None]*70; im-=np.roll(S,1,0)[...,None]*60
im-=np.clip(n(30),0,3)[...,None]*np.array([7,9,11])
Image.fromarray(np.clip(im,0,255).astype('uint8')).save('hull.webp',quality=62)
# dust and fine scratches on the glass, light on nothing
A=np.zeros((N,N))
for _ in range(26):
    x,y=R.integers(0,N,2);L=R.integers(20,140);a=R.normal(-.6,.6);t=np.arange(L);c=R.normal(0,.003)
    A[(y+np.sin(a+c*t)*t).astype(int)%N,(x+np.cos(a+c*t)*t).astype(int)%N]=R.uniform(.15,.5)
A=G(A,.5,mode='wrap')+ (R.random((N,N))>.9993)*.55; A=G(A,.4,mode='wrap')+np.clip(n(26)-.6,0,3)*.022*(1+.3*n(.7))
o=np.zeros((N,N,4),'uint8');o[...,:3]=(255,240,215);o[...,3]=np.clip(A*255,0,120);Image.fromarray(o).save('dust.webp',quality=45,alpha_quality=40)
