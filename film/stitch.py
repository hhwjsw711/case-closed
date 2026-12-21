"""Joins the tiles of a large still with feathered seams.  stitch.py <dir> <shot> <out.jpg> [quality]"""
import sys,glob,re,numpy as np
from PIL import Image
d,s,out=sys.argv[1:4]; T=[]
for f in glob.glob(f'{d}/{s}_*_*_*_*.png'): T.append((*map(int,re.findall(r'_(\d+)_(\d+)_(\d+)_(\d+)\.png',f)[0]),f))
W,H=max(t[2] for t in T),max(t[3] for t in T); A=np.zeros((H,W,3)); K=np.zeros((H,W,1))
for x0,y0,x1,y1,f in T:
    im=np.asarray(Image.open(f).convert('RGB'),float); h,w=im.shape[:2]; r=lambda n,a,b:np.minimum(np.minimum(1,(np.arange(n)+1)/48 if a else 1),(n-np.arange(n))/48 if b else 1)*np.ones(n)
    k=(r(h,y1<H,y0>0)[:,None]*r(w,x0>0,x1<W)[None])[...,None]; Y=H-y0-h; A[Y:Y+h,x0:x0+w]+=im*k; K[Y:Y+h,x0:x0+w]+=k
Image.fromarray((A/K).round().clip(0,255).astype('uint8')).save(out,quality=int((sys.argv+[86])[4]) if len(sys.argv)>4 else 86,progressive=True,optimize=True); print(out,W,H)
