import json,math
from collections import defaultdict
R=json.load(open('data/world.json'))
def dec(a):
    p=[];x=y=0
    for i in range(0,len(a)-1,2):x+=a[i];y+=a[i+1];p.append((float(x),float(y)))
    return p
segs=[]
for cls,ls in R['roads'].items():
    for l in ls:
        P=dec(l)
        for i in range(1,len(P)):
            if P[i]!=P[i-1]:segs.append([P[i-1],P[i],cls])
for b in R['bridges']:
    c=b[0] if b[0] in ('tk','pr','se','te','mi','sv','tr') else 'mi';P=dec(b[1:])
    for i in range(1,len(P)):
        if P[i]!=P[i-1]:segs.append([P[i-1],P[i],c])
print('segs',len(segs))
C=30
grid=defaultdict(list)
for k,(a,b,c) in enumerate(segs):
    for i in range(int(math.floor(min(a[0],b[0])/C)),int(math.floor(max(a[0],b[0])/C))+1):
        for j in range(int(math.floor(min(a[1],b[1])/C)),int(math.floor(max(a[1],b[1])/C))+1):grid[(i,j)].append(k)
splits=defaultdict(list) # seg -> list of t
def inter(a,b,c,d):
    r=(b[0]-a[0],b[1]-a[1]);s=(d[0]-c[0],d[1]-c[1]);den=r[0]*s[1]-r[1]*s[0]
    if abs(den)<1e-9:return None
    t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/den;u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/den
    return t,u
seen=set()
for cell,ks in grid.items():
    for x in range(len(ks)):
        for y in range(x+1,len(ks)):
            i,j=ks[x],ks[y]
            if (i,j) in seen:continue
            seen.add((i,j))
            a,b,_=segs[i];c,d,_=segs[j]
            r=inter(a,b,c,d)
            if not r:continue
            t,u=r
            if -1e-6<=t<=1+1e-6 and -1e-6<=u<=1+1e-6:
                splits[i].append(t);splits[j].append(u)
# T-junctions: endpoints near a segment (within 7 m)
def proj(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];L2=dx*dx+dy*dy
    t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2));q=(a[0]+t*dx,a[1]+t*dy);return t,math.hypot(p[0]-q[0],p[1]-q[1]),q
ends=defaultdict(int)
for a,b,c in segs:ends[a]+=1;ends[b]+=1
extra=[]
for k,(a,b,c) in enumerate(segs):
    for p in (a,b):
        if ends[p]!=1:continue  # dangling end
        best=None
        for i in range(int(p[0]//C)-1,int(p[0]//C)+2):
            for j in range(int(p[1]//C)-1,int(p[1]//C)+2):
                for m in grid[(i,j)]:
                    if m==k:continue
                    a2,b2,_=segs[m]
                    if p in (a2,b2):continue
                    t,d,q=proj(p,a2,b2)
                    if d<7 and (best is None or d<best[0]):best=(d,m,t,q)
        if best:
            d,m,t,q=best;splits[m].append(t);extra.append((p,q,c))
# build nodes with merge radius
nodes=[];ngrid=defaultdict(list)
def node(p):
    i0,j0=int(p[0]//4),int(p[1]//4)
    for i in range(i0-1,i0+2):
        for j in range(j0-1,j0+2):
            for n in ngrid[(i,j)]:
                if math.hypot(nodes[n][0]-p[0],nodes[n][1]-p[1])<1.6:return n
    nodes.append(p);ngrid[(i0,j0)].append(len(nodes)-1);return len(nodes)-1
edges={}
def edge(a,b,c):
    if a==b:return
    k=(min(a,b),max(a,b))
    if k not in edges:edges[k]=c
for k,(a,b,c) in enumerate(segs):
    ts=sorted(set([0.0,1.0]+[min(1,max(0,t)) for t in splits[k]]))
    pts=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t) for t in ts]
    ids=[node(p) for p in pts]
    for i in range(1,len(ids)):edge(ids[i-1],ids[i],c)
for p,q,c in extra:edge(node(p),node(q),c)
# components
adj=defaultdict(list)
for (a,b),c in edges.items():adj[a].append(b);adj[b].append(a)
seen=[-1]*len(nodes);comp=[]
for s in range(len(nodes)):
    if seen[s]>=0:continue
    st=[s];seen[s]=len(comp);n=0
    while st:
        x=st.pop();n+=1
        for y in adj[x]:
            if seen[y]<0:seen[y]=len(comp);st.append(y)
    comp.append(n)
print('nodes',len(nodes),'edges',len(edges),'biggest comp',max(comp),'comps',len(comp))
CLS=['tk','pr','se','te','mi','sv','tr']
out={'n':[v for p in nodes for v in (round(p[0],1),round(p[1],1))],'e':[v for (a,b),c in edges.items() for v in (a,b,CLS.index(c))]}
R['graph']=out
json.dump(R,open('data/world.json','w'),separators=(',',':'))
# ---- stitch components: link nearby nodes of different components (≤14 m), repeat
import itertools
def comps_of():
    adj=defaultdict(list)
    for (a,b) in edges:adj[a].append(b);adj[b].append(a)
    lab=[-1]*len(nodes);k=0
    for s in range(len(nodes)):
        if lab[s]>=0:continue
        st=[s];lab[s]=k
        while st:
            x=st.pop()
            for y in adj[x]:
                if lab[y]<0:lab[y]=k;st.append(y)
        k+=1
    return lab
for rnd_ in range(6):
    lab=comps_of();added=0
    best={}
    for i,p in enumerate(nodes):
        i0,j0=int(p[0]//4),int(p[1]//4)
        for a in range(i0-4,i0+5):
            for b in range(j0-4,j0+5):
                for j in ngrid[(a,b)]:
                    if lab[j]==lab[i]:continue
                    d=math.hypot(nodes[j][0]-p[0],nodes[j][1]-p[1])
                    key=(min(lab[i],lab[j]),max(lab[i],lab[j]))
                    if d<30 and (key not in best or d<best[key][0]):best[key]=(d,i,j)
    for d,i,j in best.values():edge(i,j,'mi');added+=1
    print('round',rnd_,'links',added)
    if not added:break
lab=comps_of()
from collections import Counter
print('comps now',Counter(lab).most_common(5))
out={'n':[v for p in nodes for v in (round(p[0],1),round(p[1],1))],'e':[v for (a,b),c in edges.items() for v in (a,b,CLS.index(c))]}
R['graph']=out
json.dump(R,open('data/world.json','w'),separators=(',',':'))
big=[c for c,_ in Counter(lab).most_common(3)]
for x,y in itertools.combinations(big,2):
    A=[i for i in range(len(nodes)) if lab[i]==x];B=[i for i in range(len(nodes)) if lab[i]==y]
    bd=(1e9,0,0)
    for i in A[::1]:
        for j in B:
            d=math.hypot(nodes[i][0]-nodes[j][0],nodes[i][1]-nodes[j][1])
            if d<bd[0]:bd=(d,i,j)
    print(x,y,round(bd[0],1),nodes[bd[1]],nodes[bd[2]])
