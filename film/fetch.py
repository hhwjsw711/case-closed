"""Fetch CC0 models from Poly Haven at 1k: python3 film/fetch.py name..."""
import json,os,sys,urllib.request as u
def get(x): return u.urlopen(u.Request(x,headers={"User-Agent":"asset-fetch"}),timeout=60).read()
for n in sys.argv[1:]:
    g=json.loads(get(f"https://api.polyhaven.com/files/{n}"))["gltf"]["1k"]["gltf"]; d=f"film/assets/{n}"; os.makedirs(d,exist_ok=True); open(f"{d}/{n}.gltf","wb").write(get(g["url"])); t=0
    for p,f in g["include"].items():
        q=os.path.normpath(os.path.join(d,p)); assert q.startswith(d+"/"); os.makedirs(os.path.dirname(q),exist_ok=True); b=get(f["url"]); t+=len(b); open(q,"wb").write(b)
    print(n,t//1024,"KB")
