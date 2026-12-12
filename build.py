#!/usr/bin/env python3
"""Build Brass & Brine into one self-contained index.html (no network needed to play)."""
import glob,os
root=os.path.dirname(os.path.abspath(__file__))
src=sorted(glob.glob(os.path.join(root,"src","[0-9][0-9]_*.js")))
code="\n".join(open(f,encoding="utf-8").read() for f in src)
shell=open(os.path.join(root,"src","shell.html"),encoding="utf-8").read()
world=open(os.path.join(root,"data","world.json"),encoding="utf-8").read()
out=shell.replace("__WORLD__",world).replace("__CODE__",code)
os.makedirs(os.path.join(root,"dist"),exist_ok=True)
open(os.path.join(root,"dist","index.html"),"w",encoding="utf-8").write(out)
print("dist/index.html",len(out),"bytes from",len(src),"source files")
