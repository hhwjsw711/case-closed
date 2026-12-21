"""Soundtrack for the short film, with the trailer's synthesised effects and score.  sound.py <music.wav|original> <out.wav>"""
import os,sys,json,re
from cut import EDL
T='/private/tmp/claude-501/s/738852435309/scratchpad/tr'; os.environ['TRAILER_TMP']=T; OL=83.0; SH=23.25; json.dump(dict(LEN=OL,TITLE=73.2,shots=[],caps=[],typed=[[0,'x']],CPS=20),open(T+'/cues.json','w'))
src=open('trailer/sound.py').read(); head,rest=src.split('fx=np.zeros((N,2))',1); music=rest[rest.index('def splice'):rest.index('src=sys.argv[1]')]
exec(head); OT=np.arange(N)/R; t=OT; hall=ir(2.6,5200); exec(music); a=sys.argv[1]; old=score() if a=='original' else splice(a)
FR=lambda s:sum(n for q,_,_,n in EDL[:[e[0] for e in EDL].index(s)])/24
L2=OL-SH; M=int(L2*R); c=9*R; h=int(.03*R); mus=np.zeros((M,2)); q0=0 if a!='original' else 3*R; x=old[q0:q0+c].copy(); x[-h:]*=np.linspace(1,0,h)[:,None]; mus[:c]=x; y=old[int((9+SH)*R):][:M-c].copy(); y[:240]*=np.linspace(0,1,240)[:,None]; mus[c:c+len(y)]+=y; mus*=np.interp(np.arange(M)/R,[0,2,L2-2.2,L2-.1],[0,1,1,0])[:,None]
fx=np.zeros((M,2)); wet=np.zeros((M,2)); P=lambda x,t,g=1,pan=0,w=.25:(put(fx,x,t,g,pan),put(wet,x,t,g*w,pan)); tt=np.arange(M)/R
rain=np.stack([filt(nz(L2+4),300,2600,1)+filt(nz(L2+4),3000,9000)*.35 for _ in(0,1)],1)[:M]*.02; T0=FR('20'); B0=FR(None); lt=9+20/24
fx+=rain*np.interp(tt,[0,1.5,3.9,4,6.9,7,lt,lt+1,40,B0,B0+.05,T0,T0+.2,L2-1,L2],[0,2,2,3.2,3,1.6,1.4,.7,.5,.5,1.2,1.0,.6,.6,0])[:,None]
n=q(L2)[:M]; hum=(np.sin(2*np.pi*60*n)+.5*np.sin(2*np.pi*120*n)+.2*np.sin(2*np.pi*240*n))*np.interp(tt,[lt,lt+.1,20,30,FR('12'),FR('12')+.1,FR('14'),B0,B0+.01],[0,.012,.008,.006,.006,.02,.008,.008,0]); fx+=hum[:,None]
for i in range(5): P(filt(nz(.2)*np.exp(-q(.2)/.03),60,520)*1.6,5.2+i*.72,.35+.07*i,-.5+.12*i,.6)          # footsteps, off screen
for i,x in enumerate(np.arange(7,lt-.2,.75)): P(tick(2100 if i%2 else 1750),x,.6,.1,.5)
P(lamp(),lt,.9,.1,.35); P(boom(38,1.8),lt+.05,.45,0,.5)
s=FR('06'); P(paper(1.6),s+.3,.7,-.1,.3); P(slap(),s+2.6,.25,-.4,.3); P(paper(.5),FR('07')+.05,.4,.1)
s=FR('09'); P(slap(),s+12/24,.8,.1,.4); P(tick(900),s+12/24,.6,.1,.3); n2=q(.5); P(np.sin(2*np.pi*(150+90*np.exp(-n2*9))*n2)*np.exp(-n2/.09),s+14/24,.25,-.2,.4)
P(ring(),FR('11')+.05,.8,.1,.7); P(tick(700),FR('11')+1.95,.5)
s=FR('12'); P(crack(),s,.25,0,.3); [P(key(),s+.15+i*.095+rng.uniform(-.02,.02),.35,-.1,.12) for i in range(23) if i%7]; P(crack(),FR('12b'),.3,0,.3)
P(carriage(),FR('14')+.1,.3,.3); [P(key(),FR('14')+.5+i*.09,.4,.1,.15) for i in range(19) if i%6]; P(paper(.7),FR('15')+.1,.5); P(paper(.6),FR('15')+1.1,.45,.2)
for k in('16a','16d','16b','16f'): P(slap(),FR(k),.55,rng.uniform(-.3,.3),.4); P(boom(48,.5,8),FR(k),.4)
P(ring(),FR('16c'),.45,.1,.6); s=FR('17'); [P(tick(1500),s+i*.5,.8,0,.7) for i in(0,1)]; P(riser(1.0),s+1.0,.45,0,.5)
s=FR('18'); P(boom(34,2.4,12),s,.8,0,.6); th=filt(nz(3.5)*np.exp(-q(3.5)/.9),25,260); P(th*3,s+.05,.6,-.2,.6); P(th*3,s+30/24,.7,.2,.6); [P(crack(),s+x/24,.12,.2,.2) for x in(46,51,56)]
P(tick(1500),B0+.3,.7,-.1,.9); P(tick(1250),B0+.9,.7,.1,.9)
P(boom(33,2.6,14),T0,.9,0,.6); P(slap(),T0,1.2,0,.6); P(crack(),T0,.4,0,.7); P(paper(.4),T0+.6,.25)
for i,ch in enumerate('One of them is lying about the time.'):
    if ch!=' ': P(key(),T0+(62+i*2.2)/24,.42*rng.uniform(.75,1.1),-.2+.01*i,.15)
P(bell(),T0+151/24,.16,.2,.6)
sfx=(fx+verb(wet,hall)*.9)*.85; lv=lambda x,a,b:20*np.log10(np.sqrt((x[int(a*R):int(b*R)]**2).mean())+1e-9); s=FR('18'); mus*=10**((-15-lv(mus,s-8,s))/20)
duck=np.ones(M)
for a_,b_,g in((FR('11'),FR('11')+2,.65),(T0,T0+.7,.5)): duck=np.minimum(duck,np.interp(tt,[a_-.06,a_,b_,b_+.5],[1,g,g,1]))
mix=mus*duck[:,None]+sfx
for a_,b_ in((0,4),(4,9),(10,20),(20,30),(30,s),(s,B0),(B0+.2,T0-.1),(T0,T0+4),(T0+5,L2)): print(f'{a_:5.1f}-{b_:<5.1f} music {lv(mus,a_,b_):6.1f} fx {lv(sfx,a_,b_):6.1f}')
mix=np.tanh(mix/np.percentile(np.abs(mix),99.97)*1.05)*.93; w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close()
