"""Keyframes for the finished cut; film/cut.py fills the frames between."""
import subprocess,sys,os,json
st=lambda a,b,k:sorted(set(range(a,b,k))|{b})
PLAN=[('04',st(1,19,9)+st(26,120,8)),('20',[1,12]+st(14,36,2)+st(44,160,8)+[175,190]),('01',st(1,96,12)),('12',[13]+st(20,72,8)),('08',st(1,72,8)),('11',st(1,48,8)),('13',st(1,60,8)),('02',st(1,72,6)),('06',[6,9,12,15,18]+list(range(20,52))+[54,57,60,63,66,69,72,80,90]),('09',[1,5,9,11]+st(13,22,3)+st(28,54,8)),('18',st(1,59,8)),('17',st(1,24,8)+list(range(25,49))),('03',st(1,48,8)),('10',st(1,60,6)),('14',st(1,60,8)),('07',st(1,48,6)),('15',st(1,48,8)),('12b',[6]+st(12,36,8)),('16a',[1,9,18]),('16d',[1,9,18]),('16b',[1,9,18]),('16f',[1,9,18]),('16c',[1,9,18])]
json.dump(dict(PLAN),open('film/keys.json','w')); print(sum(len(k) for _,k in PLAN),flush=True)
for s,k in PLAN:
    k=[f for f in k if not os.path.exists(f'film/frames/{s}_{f:04d}.jpg')]
    if k and subprocess.run([sys.executable,'-u','film/guard.py',s,'film/frames',','.join(map(str,k))+',','60','20'],env={**os.environ,'KEYS':'1'}).returncode==3: print('RETRY LATER',s,flush=True)
