# Sound effects and score, all synthesised here, placed from cues.json.  sound.py <music.wav|original> <out.wav>
import json,os,sys,wave,numpy as np
T=os.environ["TRAILER_TMP"]; Q=json.load(open(T+"/cues.json")); R=48000; L=Q["LEN"]; N=int(L*R)+4*R; rng=np.random.default_rng(11); TT=Q["TITLE"]; S=Q["shots"]
def rd(f):
    w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),"<i2").reshape(-1,2)/32768
def q(d): return np.arange(int(R*d))/R
def filt(x,lo=0,hi=24000,sl=1.5):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/R)+1e-6; g=1/(1+(lo/f)**(2*sl)) if lo else 1; return np.fft.irfft(X*g/(1+(f/hi)**(2*sl)),len(x))
def ir(d,hi): n=q(d); return np.stack([filt(rng.normal(0,1,len(n))*np.exp(-n*6.9/d),120,hi) for _ in(0,1)],1)*np.minimum(1,n/.012)[:,None]
def verb(b,I): 
    n=len(b)+len(I); m=1<<int(np.ceil(np.log2(n))); return np.stack([np.fft.irfft(np.fft.rfft(b[:,c],m)*np.fft.rfft(I[:,c]/np.sqrt((I[:,c]**2).sum()),m),m)[:len(b)] for c in(0,1)],1)
def put(b,x,t,g=1,pan=0):
    i=int(t*R); j=0
    if i<0: j=-i; i=0
    x=x[j:j+len(b)-i]; b[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4)*1.3; b[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)*1.3
nz=lambda d: rng.normal(0,1,int(R*d))
# --- effects
def key():
    n=q(.11); return filt(nz(.11)*np.exp(-n/.004),900,6500)*.8+np.sin(2*np.pi*rng.uniform(150,190)*n)*np.exp(-n/.018)*.5+np.roll(filt(nz(.11)*np.exp(-n/.006),2500,9000),int(.032*R))*.3
def bell(): n=q(1.6); return sum(np.sin(2*np.pi*f*n)*np.exp(-n*k)*a for f,k,a in((2093,3,.5),(4310,5,.25),(5630,8,.15)))
def carriage(): n=q(.42); return filt(nz(.42)*(.5+.5*np.sign(np.sin(2*np.pi*46*n)))*np.minimum(1,n/.05),1200,7000)*.5*np.clip((.42-n)/.05,0,1)
def ring():
    n=q(1.6); on=((n%.6)<.4)&(n<1.0); e=np.zeros(len(n)); last=0
    strike=np.zeros(len(n)); 
    for k in range(40):
        t=k/24.; 
        if t<1 and (t%.6)<.4: strike[int(t*R)]=1
    out=np.zeros(len(n))
    for j,(f0) in enumerate((1180,1490)):
        m=q(.5); one=sum(np.sin(2*np.pi*f0*r*m)*np.exp(-m*d)*a for r,d,a in((1,9,.6),(2.02,12,.35),(2.76,15,.3),(5.4,30,.12)))
        for i in np.flatnonzero(strike)[j::2]: s=one[:len(n)-i]; out[i:i+len(s)]+=s
    return out*.4+filt(np.convolve(strike,np.exp(-q(.02)/.002),"same"),800,5000)*.15
def paper(d=.42): 
    n=q(d); e=np.zeros(len(n))
    for _ in range(int(26*d/.42)): c=rng.uniform(.01,d*.8); e+=np.exp(-np.abs(n-c)/rng.uniform(.002,.02))*rng.uniform(.15,1)
    return filt(nz(d)*e,1100,8500)*np.minimum(1,n/.01)*np.clip((d-n)/.1,0,1)*.5
def slap(): n=q(.25); return filt(nz(.25)*np.exp(-n/.012),250,5200)*.9+np.sin(2*np.pi*(95*n+2*(1-np.exp(-n*40))))*np.exp(-n/.05)*.8
def tick(h=2000,b=1): n=q(.14); return filt(nz(.14)*np.exp(-n/.003),1500,9000)*.7+np.sin(2*np.pi*h*n)*np.exp(-n/.008)*.4+np.sin(2*np.pi*h*.27*n)*np.exp(-n/.028)*.35*b
def boom(f=40,d=1.4,drop=10): n=q(d*3); return np.tanh(1.7*np.sin(2*np.pi*(f*n+drop*(1-np.exp(-n*9)))))*np.exp(-n/d*1.9)*np.minimum(1,n/.002)
def crack(): n=q(.5); return filt(nz(.5)*np.exp(-n/.03),180,4800)+filt(nz(.5)*np.exp(-n/.006),1500,12000)*.6
def whoosh(d=.7,hi=3200): n=q(d); return filt(nz(d)*(n/d)**3,250,hi)*np.clip((d-n)/.015,0,1)
def riser(d): 
    n=q(d); x=n/d; return (filt(nz(d),500,7000)*.5*x**3+sum(np.sin(2*np.pi*np.cumsum(f*2**(x*1.0))/R) for f in(110,164.8,220.6))*.16*x**2)*np.clip((d-n)/.01,0,1)
def lamp(): n=q(.3); c=filt(nz(.3)*np.exp(-n/.003),900,9000); return c+.7*np.roll(c,int(.07*R))+np.sin(2*np.pi*100*n)*np.exp(-n/.12)*.12
fx=np.zeros((N,2)); wet=np.zeros((N,2)); game=np.zeros((N,2)); sp=np.zeros((N,2)); P=lambda x,t,g=1,pan=0,w=.25: (put(fx,x,t,g,pan),put(wet,x,t,g*w,pan))
rain=np.stack([filt(nz(L+4),300,2600,1)+filt(nz(L+4),3000,9000)*.35 for _ in(0,1)],1)[:N]*.02
t=np.arange(N)/R; fx+=rain*np.interp(t,[0,1.5,11.9,12.1,30,71.7,72,73.1,73.3,L-1,L],[0,2,1.7,.8,.5,.4,1.3,1.3,.5,.5,0])[:,None]
for c in [c for c in Q["caps"] if c.get("typed")]+[{"a":a,"text":x} for a,x in Q["typed"]]:
    for i,ch in enumerate(c["text"]):
        if ch!=" ": P(key(),c["a"]+i/Q["CPS"]+rng.uniform(-.005,.005),.42*rng.uniform(.75,1.1),-.2+.4*i/len(c["text"]),.15)
end=Q["typed"][-1]; P(bell(),end[0]+len(end[1])/Q["CPS"]+.15,.16,.3,.6)
for i,x in enumerate(np.arange(4.5,12,.75)): P(tick(2100 if i%2 else 1750),x,.32,.3*(-1)**i,.45)
P(lamp(),12,.7,0,.35); P(boom(38,1.8),12,.5,0,.5)
for x,g in((16.3,.5),(20.8,.4),(25.3,.4),(59.8,.5),(61.2,.4)): P(paper(.7),x,g,rng.uniform(-.25,.25),.3)
for x in(36.0,37.5): P(ring(),x,.42,-.2,.7)
P(tick(700),39,.6,-.1,.4)
for i,x in enumerate(np.arange(66,69,.75)): P(tick(1500),x,.7,.25*(-1)**i,.7)
P(boom(34,2.4,12),69,.7,0,.6)
P(tick(1500),72.0,.6,-.1,.9); P(tick(1250),72.6,.6,.1,.9)
hitT=TT+.12; P(boom(33,2.6,14),hitT,.85,0,.6); P(slap(),hitT,1.1,0,.6); P(crack(),hitT,.35,0,.7); P(paper(.8),hitT+.06,.35,.2,.5)
for s in S:  # the game's own recorded sound under its own footage
    if s.get("clip") in("crewe","rennie","terminal","legman","strips") and s["rate"]==1:
        a=rd(f"{T}/{s['clip']}.wav")[int(s["in"]*R):int((s["in"]+s["d"])*R)].copy(); h=int(.05*R); a[:h]*=np.linspace(0,1,h)[:,None]; a[-h:]*=np.linspace(1,0,h)[:,None]; i=int(s["t"]*R); game[i:i+len(a)]+=a*3.2
hall=ir(2.6,5200); sfx=fx+game+verb(wet,hall)*.9
# --- music
def splice(f):
    a=rd(f); m=np.zeros((N,2)); A,B=246.70,324.70; h=int(.05*R); i=12*R  # both cues sit on the recording's own downbeats
    x=a[int(A*R):int(A*R)+i+h].copy(); x[-h:]*=np.linspace(1,0,h)[:,None]; m[:len(x)]+=x*10**(11/20)
    y=a[int(B*R)-h:int(B*R)+int((L-12)*R)].copy(); y[:h]*=np.linspace(0,1,h)[:,None]; m[i-h:i-h+len(y)]+=y
    return m*np.interp(t,[0,.8,11.99,12,45,69,71.9,72.6,73.1,73.4,L-2.5,L],[0,1,1,1.15,1.1,1.0,1.0,.2,.15,2.2,2.2,0])[:,None]
def score():
    m=np.zeros((N,2)); mf=lambda k:440*2**((k-69)/12)
    def string(k,d,br,at=.012): 
        n=q(d+.12); f=mf(k); return sum(np.sin(2*np.pi*f*h*(1+dt)*n+p)*np.exp(-h/br)/h**.5 for h in range(1,15) for dt,p in((-.0012,0),(.0014,1.9)))*np.minimum(1,n/at)*np.exp(-n/(d*1.1))*np.clip((d+.12-n)/.08,0,1)*.33
    def brass(k,d,b0,b1,at=.25):
        n=q(d); x=n/d; f=mf(k); br=b0+(b1-b0)*x; return sum(np.sin(2*np.pi*f*h*(1+dt)*n+p)*np.exp(-h/br)/h**.4 for h in range(1,17) for dt,p in((-.002,.4),(.0023,2.2)))*np.minimum(1,n/at)*np.clip((d-n)/.25,0,1)*.3
    def choir(k,d): 
        n=q(d); f=mf(k)*(1+.004*np.sin(2*np.pi*5.1*n)); ph=2*np.pi*np.cumsum(f)/R; return sum(np.sin(h*ph+h)*(np.exp(-((h*mf(k)-650)/260)**2)+.6*np.exp(-((h*mf(k)-1080)/220)**2)+.12/h) for h in range(1,12))*np.minimum(1,n/.7)*np.clip((d-n)/.7,0,1)*.5
    def piano(k,d=2.6): n=q(d*1.6); f=mf(k); return sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*n)*np.exp(-n*h*.8/d)/h**1.6 for h in range(1,9))*np.minimum(1,n/.004)*np.clip((d*1.6-n)/.3,0,1)*.6
    roots=[38,34,31,33,38,41,34,33]; tri={38:(50,53,57),34:(46,50,53),31:(43,46,50),33:(45,49,52),41:(48,53,57)}  # D minor
    for b in range(4):  # quiet opening: sparse piano over a held fifth
        r=roots[b]; put(m,brass(r,3.4,1.0,1.3,1.0),b*3,.10); [put(m,piano(k+12,3),b*3+x,.16,p) for k,x,p in((tri[r][2],0,-.2),(tri[r][1],1.5,.2),(tri[r][0]+(0 if b<3 else 4),2.25,.1))]
    pat=(0,2,1,2,0,2,1,3)
    for b in range(4,23):
        r=roots[(b-4)%8]; ns=(*tri[r],tri[r][0]+12); x0=b*3; w=(b-4)/18
        for j in range(8): put(m,string(ns[pat[j]],.34,1.6+3.4*w),x0+j*.375,(.15+.15*w)*(1.25 if j in(0,3,6) else .85),-.45)
        if b>=9: [put(m,string(ns[pat[j]]+12,.17,2+3*w,.006),x0+j*.375+k,(.06+.08*w),.5) for j in range(8) for k in(0,.1875)]
        put(m,brass(r,3.15,1.4+w,1.8+3*w),x0,.12+.10*w); put(m,brass(r-12,3.15,1.5,2+2*w),x0,.08+.08*w)
        if b>=8: [put(m,brass(k,3.15,1.2,1.6+4*w,.8),x0,.035+.085*w,p) for k,p in zip(tri[r],(-.5,0,.5))]
        if b>=13: [put(m,choir(k+12,3.4),x0,.035+.06*w,p) for k,p in zip(tri[r],(.5,-.3,.1))]
        for j in((0,) if b<9 else (0,1.125) if b<15 else (0,1.125,2.25) if b<20 else (0,.75,1.5,2.25)): put(m,boom(46,.55,5),x0+j,.18+.25*w)
    for k in(26,38,45,50,53,57,62,65): put(m,brass(k,2.75,5,3,.02),69,.13,(k%5-2)/4)
    for k in(62,65,69): put(m,choir(k,2.8),69,.10)
    for k in(26,33,38,50,53): put(m,brass(k,5.2,3.2,.8,.02),TT+.09,.12)
    for i,(k,x) in enumerate(((62,0),(57,1.5),(65,3),(64,4.5),(62,6),(50,6))): put(m,piano(k,4),TT+.09+x,.24,-.3+.12*i)
    m=filt(m[:,0],28,9000),filt(m[:,1],28,9000); m=np.stack(m,1); m=m+verb(m,ir(3.2,4200))*.55; return m*np.interp(t,[0,.8,11.95,12,30,45,66,69,71.7,71.78,TT,TT+.05,L-2.5,L],[0,.8,.8,1.9,1.8,1.3,1.0,1,1,.12,.05,.9,.8,0])[:,None]
src=sys.argv[1]; mus=score() if src=="original" else splice(src); lv=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*R):int(b*R)]**2).mean())+1e-9)
mus*=10**((-15-lv(mus,60,69))/20)
duck=np.ones(N) # music breathes under the things you must hear
for a,b,g in((36,38.6,.7),(TT+.05,TT+.8,.5)): duck=np.minimum(duck,np.interp(t,[a-.06,a,b,b+.5],[1,g,g,1]))
sfx*=.58; mix=(mus*duck[:,None]+sfx)[:int(L*R)]
for a,b in((0,12),(12,35),(35.25,37.5),(37.5,60),(60,69),(69,71.7),(72.7,73.1),(73.2,75)): print(f"{a:5}-{b:<5} music {lv(mus,a,b):6.1f} fx {lv(sfx,a,b):6.1f}")
k=1.0/np.percentile(np.abs(mix),99.97); mix=np.tanh(mix*k*1.05)*.93
w=wave.open(sys.argv[2],"wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix*32767).astype("<i2").tobytes()); w.close()
