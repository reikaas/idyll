import json,math
R=json.load(open('data/world.json'))
g=R['graph'];n=g['n'];e=g['e'];CLS=['tk','pr','se','te','mi','sv','tr']
segs=[(n[2*e[i]],n[2*e[i]+1],n[2*e[i+1]],n[2*e[i+1]+1],CLS[e[i+2]]) for i in range(0,len(e),3)]
from collections import defaultdict
C=40;grid=defaultdict(list)
for k,(ax,ay,bx,by,c) in enumerate(segs):
    for i in range(int(min(ax,bx)//C),int(max(ax,bx)//C)+1):
        for j in range(int(min(ay,by)//C),int(max(ay,by)//C)+1):grid[(i,j)].append(k)
HW={'tk':4,'pr':3.5,'se':3,'te':2.5,'mi':2,'sv':1,'tr':.5}
def seg_rect(ax,ay,bx,by,cx,cy,hw,hh,ca,sa,pad):
    # to local frame
    def loc(x,y):dx,dy=x-cx,y-cy;return (dx*ca+dy*sa,-dx*sa+dy*ca)
    (x0,y0),(x1,y1)=loc(ax,ay),loc(bx,by)
    hw+=pad;hh+=pad
    # Liang-Barsky clip
    t0,t1=0,1;dx,dy=x1-x0,y1-y0
    for p,q in [(-dx,x0+hw),(dx,hw-x0),(-dy,y0+hh),(dy,hh-y0)]:
        if p==0:
            if q<0:return False
        else:
            t=q/p
            if p<0:
                if t>t1:return False
                t0=max(t0,t)
            else:
                if t<t0:return False
                t1=min(t1,t)
    return t0<=t1
b=R['bld'];out=[];drop=shrunk=0
for i in range(0,len(b),5):
    cx,cy,w,h,a=b[i:i+5];r=math.radians(a);ca,sa=math.cos(r),math.sin(r)
    hit=None
    cands=set()
    for gi in range(int((cx-max(w,h))//C)-1,int((cx+max(w,h))//C)+2):
        for gj in range(int((cy-max(w,h))//C)-1,int((cy+max(w,h))//C)+2):cands.update(grid[(gi,gj)])
    def hits(w_,h_):
        for k in cands:
            ax,ay,bx,by,c=segs[k]
            if c in ('tr','sv'):continue
            if seg_rect(ax,ay,bx,by,cx,cy,w_/2,h_/2,ca,sa,HW[c]-1.2):return True
        return False
    if not hits(w,h):out+=b[i:i+5];continue
    # try shrinking to fit between the streets
    ok=False
    for f in (.85,.7,.55):
        if not hits(w*f,h*f) and w*f*h*f>=30:out+=[cx,cy,round(w*f,1),round(h*f,1),a];ok=True;shrunk+=1;break
    if not ok:drop+=1
R['bld']=out
json.dump(R,open('data/world.json','w'),separators=(',',':'))
print('kept',len(out)//5,'shrunk',shrunk,'dropped',drop)
