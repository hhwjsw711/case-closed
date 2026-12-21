# Score (synthesised here, no samples), mix with the game's recorded sound, and final edit.
import json,os,subprocess,wave,numpy as np
from concurrent.futures import ThreadPoolExecutor
T=os.environ["TRAILER_TMP"]; E=json.load(open("trailer/edl.json"))["shots"]; R=48000; F=30
def ff(*a): subprocess.run(["ffmpeg","-v","error","-y",*map(str,a)],check=True)
t=0
for s in E: s["at"]=t; s["n"]=round(s["d"]*F); t+=s["n"]/F
L=t; at={s["id"]:s["at"] for s in E if "id" in s}; print("length",round(L,2),{k:round(v,2) for k,v in at.items()})
def rd(f):
    w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),"<i2").reshape(-1,2)/32768
N=int(L*R)+R; mus=np.zeros((N,2)); game=np.zeros((N,2)); rng=np.random.default_rng(3)
def put(b,x,when,g=1,pan=0):
    i=int(when*R); 
    if i<0 or i>=len(b): return
    x=x[:len(b)-i]; b[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.2; b[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.2
def env(n,a,d): q=np.arange(n)/R; return np.minimum(1,q/a)*np.exp(-q/d)
def piano(f,d=2.6):
    n=int(R*d*2); q=np.arange(n)/R; return sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*q)*np.exp(-q*k*.75/d)/k**1.7 for k in range(1,8))*np.minimum(1,q/.006)*np.minimum(1,(q[-1]-q)/.2)
def boom(): n=R*3; q=np.arange(n)/R; return np.sin(2*np.pi*(38*q+9*(1-np.exp(-q*7))))*env(n,.004,.8)
def tick(h): n=int(R*.09); q=np.arange(n)/R; return (np.sin(2*np.pi*h*q)*.5+rng.normal(0,.5,n))*np.exp(-q/.007)+np.sin(2*np.pi*h*.31*q)*np.exp(-q/.02)*.5
def riser(d): n=int(R*d); q=np.arange(n)/R; x=np.cumsum(rng.normal(0,1,n)); x-=np.convolve(x,np.ones(400)/400,"same"); return x/np.abs(x).max()*(q/d)**3
def drone(f,d,a=1.5,r=2.0):
    n=int(R*d); q=np.arange(n)/R; x=sum(np.sin(2*np.pi*f*m*(1+e)*q+p)/m**1.5 for m in(1,2,3,4) for e,p in((-.0016,0),(.0017,1.3),(0,2.1)))/4; return x*np.minimum(1,q/a)*np.clip((d-q)/r,0,1)*(1+.12*np.sin(2*np.pi*.13*q))
turn=at["reel"]+(3.85-1.4); lamp=at["lines"]+(10.55-2.7); D=36.71
put(mus,drone(D*2,lamp+1,3),0,.10); 
sec=np.arange(0,turn-.4,1.0)
for i,x in enumerate(sec): put(mus,tick(2100 if i%2 else 1750),x,.10 if x<lamp else .14,-.35 if i%2 else .35)
put(mus,boom(),lamp,.5)
# D minor, moving every four seconds after the lamp comes on; busier once the interviews start
chords=[(73.42,[146.8,174.6,220]),(58.27,[146.8,174.6,233.1]),(87.31,[130.8,174.6,220]),(55.0,[138.6,164.8,220])]
x=lamp; k=0
while x<turn-1:
    base,ns=chords[k%4]; d=min(4,turn-x); put(mus,drone(base,d+1.2,.5,1.2),x,.13); put(mus,piano(base*2),x,.10)
    busy=x>=at["ask"]; full=x>=at["split"]
    for j in range(8 if busy else 4):
        b=x+j*(.5 if busy else 1)
        if b<turn-.6: put(mus,piano(ns[[0,1,2,1][j%4]]*2,1.3),b,.055 if busy else .07,.3*(-1)**j)
    if full:
        for j in range(4):
            if x+j<turn-.6: put(mus,boom()[:int(R*.7)]*np.linspace(1,0,int(R*.7)),x+j,.20)
    x+=4;k+=1
put(mus,riser(4),turn-4,.16); put(mus,boom(),turn,.55)
for x in np.arange(turn+1,at["end"]-.3,1.0): put(mus,tick(1500),x,.16)   # the hour, a second time
e=at["end"]; put(mus,boom(),e,.6); put(mus,drone(D*2,6.6,.05,4.5),e,.2)
for i,f in enumerate([146.8,220,293.7,349.2,440]): put(mus,piano(f,3.4),e+.02+i*.11,.10,-.4+.2*i)
put(mus,tick(1750),e+4,.12); put(mus,tick(1750),e+5,.09)
dl=int(.27*R); wet=np.zeros_like(mus); 
for r,g in((1,.26),(2,.15),(3,.08),(5,.04)): wet[dl*r:]+=mus[:-dl*r][:,::-1 if r%2 else 1]*g
mus+=wet
for s in E:
    names=[("left",.6),("right",.6)] if s["c"]=="split" else [] if s["c"]=="end" else [(s["c"],1)]
    for f,g in names:
        a=rd(f"{T}/{f}.wav")[int(s["in"]*R):int((s["in"]+s["n"]/F)*R)].copy(); h=int(.04*R); a[:h]*=np.linspace(0,1,h)[:,None]; a[-h:]*=np.linspace(1,0,h)[:,None]; i=int(s["at"]*R); game[i:i+len(a)]+=a*g*4.2
mix=(mus*.9+game)[:int(L*R)]; mix[:R]*=np.linspace(0,1,R)[:,None]; z=int(1.6*R); mix[-z:]*=np.linspace(1,0,z)[:,None]; 
g=np.interp(np.arange(len(mix))/R,[0,lamp-.05,lamp,at["ask"],at["split"],turn-.1,turn,at["end"],L],[.5,.62,.8,.8,1,1.1,.95,1,1]); mix*=g[:,None]  # quiet before the lamp, fullest before the hour turns
mix/=np.abs(mix).max()/.98
print("levels rms music/game",*(round(20*np.log10(np.sqrt((v**2).mean())),1) for v in(mus,game)))
w=wave.open(f"{T}/mix.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix*32000).astype("<i2").tobytes()); w.close()
def seg(a):
    i,s=a; n=s["n"]; o=f"{T}/seg{i:02d}.mp4"; z0,z1,cx,cy=s["z"]; inp=[]
    if s["c"]=="split": 
        for f in("left","right"): inp+=["-ss",s["in"],"-t",s["d"]+.3,"-i",f"{T}/{f}.mp4"]
        g="[0]crop=800:900:60:0,scale=960:1080:flags=lanczos,crop=956:1080:0:0,pad=960:1080:0:0:black[l];[1]crop=800:900:60:0,scale=960:1080:flags=lanczos,crop=956:1080:4:0,pad=960:1080:4:0:black[r];[l][r]hstack,fps=30[v]"; k=2
    elif s["c"]=="end": inp=["-loop",1,"-t",s["d"]+.3,"-r",30,"-i",f"{T}/end.png"]; g="[0]fps=30[v]"; k=1
    else: inp=["-ss",s["in"],"-t",s["d"]+.3,"-i",f"{T}/{s['c']}.mp4"]; g="[0]fps=30[v]"; k=1
    if z0!=z1 or z0!=1: g+=f";[v]scale=3840:2160:flags=bicubic,zoompan=z='{z0}+({z1}-{z0})*(1-cos(PI*on/{n}))/2':x='(iw-iw/zoom)*{cx}':y='(ih-ih/zoom)*{cy}':d=1:s=1920x1080:fps=30[v]"
    if s.get("t"):
        same_prev=i and E[i-1].get("t")==s["t"]; same_next=i+1<len(E) and E[i+1].get("t")==s["t"]; inp+=["-loop",1,"-t",s["d"]+.3,"-r",30,"-i",f"{T}/cap{i}.png"]
        fx="format=rgba"+("" if same_prev else ",fade=in:st=0.25:d=0.45:alpha=1")+("" if same_next else f",fade=out:st={s['d']-.35:.2f}:d=0.3:alpha=1"); g+=f";[{k}]{fx}[c];[v][c]overlay=0:0[v]"
    if i==0: g+=";[v]fade=in:d=1.2[v]"
    if s["c"]=="end": g+=f";[v]fade=in:d=0.25,fade=out:st={s['d']-1.3}:d=1.3[v]"
    ff(*inp,"-filter_complex",g+";[v]tpad=stop_mode=clone:stop_duration=1,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709[v]","-map","[v]","-frames:v",n,"-c:v","h264_videotoolbox","-b:v","28M","-r",30,o); return o
with ThreadPoolExecutor(2) as ex: segs=list(ex.map(seg,enumerate(E)))
open(f"{T}/segs.txt","w").write("".join(f"file '{x}'\n" for x in segs))
m=subprocess.run(["ffmpeg","-i",f"{T}/mix.wav","-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr; vol=-16-float(m.split("I:")[-1].split("LUFS")[0]); print("gain",round(vol,1))
ff("-f","concat","-safe",0,"-i",f"{T}/segs.txt","-i",f"{T}/mix.wav","-c:v","libx264","-preset","fast","-crf",19,"-pix_fmt","yuv420p","-color_range","tv","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-af",f"volume={vol:.2f}dB,alimiter=limit=0.84:attack=3:release=120:level=0","-ar",48000,"-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest","trailer/case-closed-trailer.mp4")
