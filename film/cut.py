"""Fills frames between rendered keys with optical flow, grades, letterboxes and encodes the picture.  cut.py <out.mp4>"""
import cv2,json,numpy as np,subprocess,sys,os
K=json.load(open('film/keys.json')); dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); W,H=1920,804; rng=np.random.default_rng(4)
# shot, first, last, frames on screen
EDL=[('01',1,96,96),('02',1,72,72),('03',1,48,48),('04',1,120,120),('06',6,90,85),('07',1,48,48),('08',1,72,72),('09',1,54,54),('10',1,60,60),('11',1,48,48),('12',13,72,60),('12b',6,36,30),('13',1,60,60),('14',1,60,60),('15',1,48,47),('16a',1,18,18),('16d',1,18,18),('16b',1,18,18),('16f',1,18,18),('16c',1,18,18),('17',1,48,48),('18',1,59,65),(None,0,0,36),('20',1,190,235)]
if __name__=='__main__':
    if len(sys.argv)>2: EDL=[e for e in EDL if str(e[0]) in sys.argv[2].split(',')]
    t=0
    for s,a,b,n in EDL: print(s,t,round(t/24,2)); t+=n
    print('total',t,t/24)
    ff=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','24','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv',sys.argv[1]],stdin=subprocess.PIPE)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); vig=(1-.30*(((xx/W-.5)*2)**2*.6+((yy/H-.5)*2)**2*.4)**1.4)[...,None]; grains=[cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),.7)[...,None]*9 for _ in range(8)]; G=0
    for s,a,b,n in EDL:
        if s:
            ks=K[s]; ims={}; fl={}
            def im(k):
                if k not in ims:
                    i=cv2.imread(f'film/frames/{s}_{k:04d}.jpg'); assert i is not None,(s,k); ims[k]=i
                return ims[k]
        for j in range(n):
            if not s: f=np.zeros((H,W,3),np.float32)
            else:
                p=a+(b-a)*j/(n-1) if s!='20' else min(b,a+j); lo=max(k for k in ks if k<=p+1e-6); hi=min(k for k in ks if k>=p-1e-6); u=(p-lo)/(hi-lo) if hi>lo else 0
                if s=='04' and lo==19: lo=hi=19 if p<21 or 22<=p<23.5 else 26; u=0
                if u and (s in ('12','13','14','15') or s=='20' and lo>=44):   # changing text on a flat surface: move the whole plane, swap the text cleanly
                    if (lo,hi) not in fl:
                        fl.clear(); A,B=[cv2.cvtColor(im(k),cv2.COLOR_BGR2GRAY) for k in (lo,hi)]; h,w=A.shape; F=dis.calc(A,B,None); g_=np.mgrid[8:h-8:8,8:w-8:8].reshape(2,-1); tex=cv2.GaussianBlur(np.abs(cv2.Laplacian(A,cv2.CV_32F)),(0,0),6)[g_[0],g_[1]]; g_=g_[:,tex>np.percentile(tex,55)]; P0=g_[::-1].T.astype(np.float32); fl[(lo,hi)]=cv2.findHomography(P0,P0+F[g_[0],g_[1]],cv2.RANSAC,.8)[0]
                    Hm=fl[(lo,hi)]; h,w=im(lo).shape[:2]; c0=np.float32([[0,0],[w,0],[w,h],[0,h]]); c1=cv2.perspectiveTransform(c0[None],Hm)[0]; cu=c0+(c1-c0)*u
                    src,cs=(im(lo),c0) if u<.5 else (im(hi),c1); f=cv2.warpPerspective(src,cv2.getPerspectiveTransform(cs,cu.astype(np.float32)),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
                elif u==0: f=im(lo).astype(np.float32)
                else:
                    if (lo,hi) not in fl:
                        fl.clear(); A,B=[cv2.cvtColor(im(k),cv2.COLOR_BGR2GRAY) for k in (lo,hi)]; e=cv2.createCLAHE(3,(8,8)); A,B=e.apply(A),e.apply(B); fl[(lo,hi)]=[cv2.GaussianBlur(dis.calc(P,Q,None),(0,0),3) for P,Q in ((A,B),(B,A))]
                    F,Bk=fl[(lo,hi)]; h,w=F.shape[:2]; gy,gx=np.mgrid[0:h,0:w].astype(np.float32); wp=lambda I,q,c:cv2.remap(I,gx-q[...,0]*c,gy-q[...,1]*c,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
                    f=wp(im(lo),F,u).astype(np.float32)*(1-u)+wp(im(hi),Bk,1-u).astype(np.float32)*u
                f=cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4); f+= .45*(f-cv2.GaussianBlur(f,(0,0),1.6))
                g=1.
                if s=='01': g=min(1,j/60)
                if s=='18':
                    g=.75
                    for t0,q in ((0,1.5),(4,1.0),(30,1.9),(34,1.2)): 
                        if j>=t0: g+=q*np.exp(-(j-t0)/4)*(j-t0>=0)
                    if j>44: g*=(.35 if j%5<2 else .9)
                if s=='20': g=1-np.clip((j-205)/28,0,1)
                f=f*g; l=f.mean(2,keepdims=True); hl=cv2.GaussianBlur(cv2.resize(np.clip(f-165,0,None),(480,201)),(0,0),7); f+=cv2.resize(hl,(W,H))*.35   # halation
                k=np.clip(l/255,0,1); f=f+np.array([7,1,-5],np.float32)*(1-k)*g*.5; f=f*vig+grains[rng.integers(8)]*(.35+.65*(1-abs(k-.4)))*min(1,g+.2)*.55
            o=np.zeros((1080,1920,3),np.uint8); o[138:942]=np.clip(f,0,255).astype(np.uint8); ff.stdin.write(o.tobytes())
    ff.stdin.close(); ff.wait()
