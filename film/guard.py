"""Runs one Blender job at low priority and stops it if this Mac gets short of memory or disk.
python3 film/guard.py <shot> <out> <frames|all> <scale%> <samples>     exit 0 done, 3 stopped by the guard"""
import subprocess,sys,time,re,shutil
def sh(c): return subprocess.run(c,shell=True,capture_output=True,text=True).stdout
def state():
    m=re.search(r'percentage: (\d+)',sh('memory_pressure -Q')); s=re.search(r'used = ([\d.]+)M',sh('sysctl vm.swapusage')); return int(m[1]) if m else 0,float(s[1])/1024,shutil.disk_usage('.').free/2**30
MINF,MAXS,MIND=5,5.0,7.0; bad=0   # disk was 2.3G when the Mac ran out of swap
f,s,d=state(); print(f'START free {f}% swap {s:.1f}G disk {d:.1f}G',flush=True)
if f<8 or s>4 or d<MIND+.5: print('GUARD not started'); sys.exit(3)
p=subprocess.Popen(['nice','-n','15','blender','-b','film/office.blend','-P','film/shots.py','--',*sys.argv[1:]],stdout=open('/private/tmp/claude-501/s/738852435309/scratchpad/tr/r.log','w'),stderr=subprocess.STDOUT); lo,hi,rss=100,0,0
while p.poll() is None:
    time.sleep(1); f,s,d=state(); lo=min(lo,f); hi=max(hi,s); r=sh("ps -axo rss,command | grep 'MacOS/Blende[r]' | awk '{print $1}'").split(); rss=max(rss,*[int(x)/2**20 for x in r],0)
    n=globals().get('n',0)+1; n%5==0 and print(n,f'free {f}% swap {s:.1f}G rss {rss:.2f}G',flush=True)
    bad=bad+1 if f<MINF else 0
    if bad>12 or s>MAXS or d<MIND: T=sh("ps -axo rss,comm | sort -rn | head -5 | awk '{print int($1/1024)\"MB\",$2,$3}' | sed 's#/.*/##'"); p.terminate(); time.sleep(3); p.poll() is None and p.kill(); subprocess.run(['pkill','-f','film/office.blend -P film/shots.py']); print('TOP',T.replace(chr(10),'; ')); print(f'GUARD stopped: free {f}% swap {s:.1f}G disk {d:.1f}G'); sys.exit(3)
print(f'END lowest free {lo}% highest swap {hi:.1f}G blender rss {rss:.2f}G'); print('\n'.join(l for l in open('/private/tmp/claude-501/s/738852435309/scratchpad/tr/r.log').read().split('\n') if l.startswith('FRAME') or 'Error' in l and 'directory' not in l))
