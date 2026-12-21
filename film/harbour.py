"""Original night harbour painting seen through the window: python3 film/harbour.py"""
import numpy as np, subprocess
W,H=2400,1000; r=np.random.default_rng(1998); y,x=np.mgrid[0:H,0:W].astype(np.float32); hz=520
def noise(f,ax=1):
    k=np.sqrt((np.fft.fftfreq(H)[:,None]*H*ax)**2+(np.fft.fftfreq(W)[None]*W)**2); a=np.fft.ifft2(np.fft.fft2(r.standard_normal((H,W)))/(1+(k/f)**2)**1.2).real; a-=a.min(); return a/a.max()
c=noise(9,2); sky=(.035+.075*np.clip(y/hz,0,1)**2)*(.35+1.3*c); img=np.stack([sky*.42,sky*.68,sky],-1)
ridge=hz-34-60*noise(10)[300]-25*np.exp(-((x[0]-1900)/300)**2); m=(y>ridge)&(y<=hz); img[m]=(.004,.006,.009)
sea=y>hz; rip=noise(160,9)**3; d=(y-hz)/(H-hz); s=.012+.03*(1-np.clip(d,0,1))*(.4+2.4*rip); img[sea]=np.stack([s*.4,s*.7,s],-1)[sea]
def glow(cx,cy,col,sz):
    x0,x1=max(0,int(cx-70)),min(W,int(cx+70)); q=np.exp(-((x[:,x0:x1]-cx)**2+(y[:,x0:x1]-cy)**2)/(2*sz*sz)); img[:,x0:x1]+=q[...,None]*np.array(col)
    dy=y[:,x0:x1]-hz; w=2+dy*.05; ref=np.where(dy>0,np.exp(-((x[:,x0:x1]-cx)/np.maximum(w,1))**2)*np.exp(-dy/150)*(rip[:,x0:x1]*1.9),0); img[:,x0:x1]+=ref[...,None]*np.array(col)*.5
for i in range(120):
    cx=r.choice([r.normal(620,260),r.normal(1650,330)]); cy=hz-r.exponential(26)-3; t=r.random(); glow(cx,cy,np.array([1,.58,.24] if t<.72 else ([.75,.85,1] if t<.93 else [1,.2,.12]))*r.uniform(.5,1.7),r.uniform(1.2,2.6))
for cx in range(980,1400,60): glow(cx,hz-9,(1.3,.7,.3),2.2)
img=np.clip(img,0,1)**(1/2.2)*255
subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-i','-','-q:v','2','film/tex/harbour.jpg'],input=img.astype(np.uint8).tobytes(),check=True)
