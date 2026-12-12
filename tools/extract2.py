import json,math,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
d=json.load(open('data/source/kristiansand_map.json'))
X0,X1,Y0,Y1=-9000,7200,-9600,1600
TOWN=(-750,1950,-1450,1550)   # Kvadraturen, Lund, Odderøya kept whole
BAND=260
def dec(a):
    p=[];x=y=0
    for i in range(0,len(a)-1,2):x+=a[i];y+=a[i+1];p.append((x,y))
    return p
def enc(p):
    out=[];px=py=0
    for x,y in p:x=round(x);y=round(y);out+=[x-px,y-py];px,py=x,y
    return out
def clip_poly(P):
    def cl(P,inside,inter):
        out=[]
        for i in range(len(P)):
            a,b=P[i-1],P[i]
            if inside(b):
                if not inside(a):out.append(inter(a,b))
                out.append(b)
            elif inside(a):out.append(inter(a,b))
        return out
    def ix(a,b,x):t=(x-a[0])/(b[0]-a[0]);return (x,a[1]+t*(b[1]-a[1]))
    def iy(a,b,y):t=(y-a[1])/(b[1]-a[1]);return (a[0]+t*(b[0]-a[0]),y)
    for f in [(lambda p:p[0]>=X0,lambda a,b:ix(a,b,X0)),(lambda p:p[0]<=X1,lambda a,b:ix(a,b,X1)),(lambda p:p[1]>=Y0,lambda a,b:iy(a,b,Y0)),(lambda p:p[1]<=Y1,lambda a,b:iy(a,b,Y1))]:
        if not P:return P
        P=cl(P,*f)
    return P
def rdp(P,eps):
    if len(P)<3 or eps<=0:return P
    a,b=P[0],P[-1];dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy) or 1e-9
    i,dm=0,0
    for k in range(1,len(P)-1):
        dd=abs(dy*(P[k][0]-a[0])-dx*(P[k][1]-a[1]))/L
        if dd>dm:i,dm=k,dd
    if dm>eps:return rdp(P[:i+1],eps)[:-1]+rdp(P[i:],eps)
    return [a,b]
def rdpc(P,eps):
    k=max(range(len(P)),key=lambda i:(P[i][0]-P[0][0])**2+(P[i][1]-P[0][1])**2)
    return rdp(P[:k+1],eps)[:-1]+rdp(P[k:]+[P[0]],eps)[:-1]
def area(P):return abs(sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P))))/2
import sys
sys.setrecursionlimit(100000)
# 1) land raster at 10 m and distance from the sea
R=10;W=int((X1-X0)/R);H=int((Y1-Y0)/R)
img=Image.new('L',(W,H),0);dr=ImageDraw.Draw(img)
landP=[]
for a in d['land']:
    P=clip_poly(dec(a))
    if len(P)<3:continue
    landP.append(P)
    dr.polygon([((x-X0)/R,(Y1-y)/R) for x,y in P],fill=255)
land=np.array(img)>127
dist=ndimage.distance_transform_edt(land)*R   # metres to nearest sea
yy,xx=np.mgrid[0:H,0:W];wxg=X0+(xx+.5)*R;wyg=Y1-(yy+.5)*R
town=(wxg>TOWN[0])&(wxg<TOWN[1])&(wyg>TOWN[2])&(wyg<TOWN[3])
forest=land&(dist>BAND)&~town
# smooth the forest edge a bit
forest=ndimage.binary_opening(forest,iterations=2)
def inForest(x,y):
    i=int((x-X0)/R);j=int((Y1-y)/R)
    if i<0 or j<0 or i>=W or j>=H:return True
    return bool(forest[j,i])
def coastal(x,y):
    i=int((x-X0)/R);j=int((Y1-y)/R)
    if i<0 or j<0 or i>=W or j>=H:return False
    return not forest[j,i]
# forest mask at 20 m, RLE per row
F2=forest[::2,::2];FW,FH=F2.shape[1],F2.shape[0]
rle=[]
for j in range(FH):
    row=F2[j];runs=[];cur=False;n=0
    for v in row:
        if bool(v)==cur:n+=1
        else:runs.append(n);cur=not cur;n=1
    runs.append(n);rle.append(runs)
out={'bounds':[X0,X1,Y0,Y1]}
out['land']=[enc(rdpc(P,3.5)) for P in landP if area(P)>=40]
out['land']=[l for l in out['land'] if len(l)>=6]
out['forest']={'r':20,'w':FW,'h':FH,'rows':rle}
def keepPoly(P):
    cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P)
    return coastal(cx,cy)
cls={}
for k in ('grass','wood','res','ind','civic','sand','rock','lake','farm'):
    L=[]
    for a in d['cls'].get(k,[]):
        P=clip_poly(dec(a))
        if len(P)<3:continue
        if not keepPoly(P):continue
        P=rdpc(P,4)
        if len(P)>=3 and area(P)>=150:L.append(enc(P))
    cls[k]=L
out['cls']=cls
def lines(L,eps=0,keep=coastal):
    o=[]
    for a in L:
        P=dec(a);seg=[]
        for p in P:
            if X0<=p[0]<=X1 and Y0<=p[1]<=Y1 and keep(*p):seg.append(p)
            else:
                if len(seg)>1:o.append(enc(rdp(seg,eps)))
                seg=[]
        if len(seg)>1:o.append(enc(rdp(seg,eps)))
    return o
out['roads']={k:lines(v) for k,v in d['roads'].items() if k in ('tk','pr','se','te','mi','sv','tr')}
out['rail']=[]
out['piers']=lines(d['piers'],1,lambda x,y:True)
out['pierp']=[enc(P) for P in (clip_poly(dec(a)) for a in d['pierp']) if len(P)>=3 and area(P)>=5]
out['bridges']=[[b[0]]+e for b in d['bridges'] for e in lines([b[1:]],1,lambda x,y:True)]
b=d['bld'];B=[]
for i in range(0,len(b),5):
    x,y,w,h,a=b[i:i+5]
    if X0<=x<=X1 and Y0<=y<=Y1 and w*h>=12 and coastal(x,y):B+=b[i:i+5]
out['bld']=B
out['labels']=[l for l in d['labels'] if X0<=l[1]<=X1 and Y0<=l[2]<=Y1]
out['harb']=[]
s=json.dumps(out,separators=(',',':'))
open('data/world.json','w').write(s)
print('bytes',len(s),'land',len(out['land']),'bld',len(B)//5,'roads',sum(len(v) for v in out['roads'].values()),'forest cells',int(F2.sum()),'labels',len(out['labels']))
