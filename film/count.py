import subprocess
from cut import EDL
t=0
for s,a,b,n in EDL:
    c=int(subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',f'film/seg/{s}.mp4'],capture_output=True,text=True).stdout.strip().strip(',') or 0); t+=c
    if c!=n: print('SHORT',s,c,n)
print('total',t)
