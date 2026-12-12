import json,math
from collections import defaultdict
exec(open('tools/fixbld.py').read().split("b=R['bld'];out=[]")[0])
b=R['bld'];bad=set()
for k,(ax,ay,bx,by,c) in enumerate(segs):
    cx_,cy_=(ax+bx)/2,(ay+by)/2
    for i in range(0,len(b),5):
        cx,cy,w,h,a=b[i:i+5]
        if abs(cx-cx_)>60 or abs(cy-cy_)>60:continue
        r=math.radians(a)
        if seg_rect(ax,ay,bx,by,cx,cy,w/2,h/2,math.cos(r),math.sin(r),-1.0):bad.add(k);break
E=[(e[i],e[i+1],e[i+2]) for i in range(0,len(e),3)]
def comp(skip):
    adj=defaultdict(list)
    for k,(a,c,_) in enumerate(E):
        if k in skip:continue
        adj[a].append(c);adj[c].append(a)
    seen={E[0][0]};st=[E[0][0]]
    while st:
        x=st.pop()
        for y in adj[x]:
            if y not in seen:seen.add(y);st.append(y)
    return seen
full=len(comp(set()))
removed=set(bad)
print('full',full,'after removing all',len(comp(removed)))
# nodes only reachable via removed edges become isolated; that's fine if they have no other edges
keep=[E[k] for k in range(len(E)) if k not in removed]
R['graph']['e']=[v for t in keep for v in t]
json.dump(R,open('data/world.json','w'),separators=(',',':'))
print('removed',len(removed),'of',len(bad))
