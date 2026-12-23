"use strict";
/* ================= BRASS & BRINE — Kristiansand, a steam age =================
   World units are metres: x east, y north. Map data is a simplified cut of the real
   Kvadraturen, Lund, Tangen and Odderøya. */
const $=s=>document.querySelector(s);
const D2R=Math.PI/180,R2D=180/Math.PI;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
const normA=a=>((a%360)+540)%360-180;
function mulberry(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let RND=mulberry(1889);const rnd=()=>RND(),pick=a=>a[Math.floor(rnd()*a.length)],rint=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const WD=WORLD,[X0,X1,Y0,Y1]=WD.bounds;
// the old wooden quarter north of the grid, named after the soldiers billeted there
WD.labels.push(["Posebyen",-59,387,0,0]);
const dec=a=>{const p=[];let x=0,y=0;for(let i=0;i+1<a.length;i+=2){x+=a[i];y+=a[i+1];p.push([x,y])}return p};
const LAND=WD.land.map(dec),CLS={};for(const k in WD.cls)CLS[k]=WD.cls[k].map(dec);
const ROADS={};for(const k in WD.roads)ROADS[k]=WD.roads[k].map(dec);
const PIERS=WD.piers.map(dec),PIERP=WD.pierp.map(dec),BRIDGES=WD.bridges.map(b=>({c:b[0],p:dec(b.slice(1))}));
/* ---------- things we add to the world: the Lodge of the Brass Compass on Bragdøya ---------- */
const CUSTOM={
  bld:[[-100,-3000,34,22,-12,"lodge"],[-128,-2972,10,8,-12],[-70,-3030,12,9,-12],[-500,-2852,7,7,0,"tower"],[215,-3292,22,11,25,"boathouse"],[180,-3250,9,7,30],
       [-300,-3150,10,7,15],[-262,-3178,9,7,20],[50,-3100,9,6,-10],[96,-3148,10,7,-25],[-650,-3002,10,7,5],[-318,-2788,9,6,0,"landing"],[-372,-2805,7,6,10]],
  roads:[[[-305,-2768],[-290,-2830],[-230,-2900],[-150,-2955],[-112,-2985]],[[-90,-3012],[-20,-3060],[60,-3120],[130,-3200],[180,-3262],[200,-3300]],
         [[-112,-2985],[-200,-3060],[-300,-3120],[-400,-3000],[-470,-2900],[-500,-2862]],[[-300,-3120],[-480,-3070],[-645,-3010]],[[-300,-3120],[-280,-3172]],[[60,-3120],[96,-3140]],[[-290,-2830],[-372,-2812]]],
  piers:[[[-305,-2768],[-306,-2722]],[[-325,-2760],[-326,-2725]],[[200,-3300],[205,-3330]],[[230,-3303],[236,-3332]],[[180,-3312],[183,-3335]]],
};
for(const r of CUSTOM.roads)WD.roads.tr=(WD.roads.tr||[]).concat([[r[0][0],r[0][1],...r.slice(1).flatMap((p,i)=>[p[0]-r[i][0],p[1]-r[i][1]])]]);
for(const p of CUSTOM.piers)WD.piers.push([p[0][0],p[0][1],p[1][0]-p[0][0],p[1][1]-p[0][1]]);
for(const b of CUSTOM.bld)WD.bld.push(b[0],b[1],b[2],b[3],b[4]);
ROADS.tr=(ROADS.tr||[]).concat(CUSTOM.roads.map(r=>r.map(p=>[p[0],p[1]])));for(const p of CUSTOM.piers)PIERS.push(p.map(q=>[q[0],q[1]]));
// buildings: rotated rectangles
const BLD=[];{const b=WD.bld;for(let i=0;i<b.length;i+=5){const [x,y,w,h,a]=b.slice(i,i+5);const r=a*D2R,c=Math.cos(r),s=Math.sin(r);
  BLD.push({i:BLD.length,x,y,w,h,a,area:w*h,p:[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c]),hue:((x*73856093)^(y*19349663))>>>0})}}
const BVIS=new Uint8Array(BLD.length).fill(1);// which buildings stand yet (see 26_growth)
for(const c of CUSTOM.bld)if(c[5]){const b=BLD.find(b=>b.x===c[0]&&b.y===c[1]);if(b)b.tag=c[5]}
// Domkirken (1885): the neo-gothic cathedral fills the block on the west side of Torvet, its tower and doors facing the square (east), the choir to the west
{const cx=-140,cy=13,w=58,h=24,a=183,r=a*D2R,c=Math.cos(r),s=Math.sin(r),inside=(x,y)=>{const u=(x-cx)*c+(y-cy)*s,v=-(x-cx)*s+(y-cy)*c;return Math.abs(u)<w/2+3&&Math.abs(v)<h/2+5};
  let ch=null;for(const b of BLD)if(inside(b.x,b.y)||b.p.filter(([x,y])=>inside(x,y)).length>=2){if(!ch)ch=b;else b.gone=true}
  if(ch)Object.assign(ch,{x:cx,y:cy,w,h,a,area:w*h,tag:"church",p:[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[cx+u*c-v*s,cy+u*s+v*c])})}
const BCELL=60,BGRID=new Map();for(const b of BLD){if(b.gone)continue;const k=Math.floor(b.x/BCELL)+","+Math.floor(b.y/BCELL);(BGRID.get(k)||BGRID.set(k,[]).get(k)).push(b)}
function bldNear(x,y,r){const out=[];const c0=Math.floor((x-r)/BCELL),c1=Math.floor((x+r)/BCELL),d0=Math.floor((y-r)/BCELL),d1=Math.floor((y+r)/BCELL);
  for(let i=c0;i<=c1;i++)for(let j=d0;j<=d1;j++){const g=BGRID.get(i+","+j);if(g)for(const b of g)if(hyp(b.x-x,b.y-y)<r)out.push(b)}return out}
function inPoly(p,x,y){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function bldAt(x,y){for(const b of bldNear(x,y,40))if(BVIS[b.i]&&inPoly(b.p,x,y))return b;return null}

/* ---------- water: a 4 m raster of the land, a distance field, and an 8 m navigation grid ---------- */
const G=5,GW=Math.ceil((X1-X0)/G),GH=Math.ceil((Y1-Y0)/G);
const LANDM=new Uint8Array(GW*GH),DF=new Uint16Array(GW*GH);
{const c=document.createElement("canvas");c.width=GW;c.height=GH;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,GW,GH);
  g.setTransform(1/G,0,0,-1/G,-X0/G,Y1/G);g.fillStyle="#000";g.strokeStyle="#000";
  for(const p of LAND){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
  for(const p of PIERP){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
  g.lineWidth=3;for(const p of PIERS){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
  const d=g.getImageData(0,0,GW,GH).data;for(let i=0;i<GW*GH;i++)LANDM[i]=d[i*4]<128?1:0;
  // the west, north and east edges are closed; the south edge opens to the Skagerrak
  for(let i=0;i<GW;i++)LANDM[i]=1;for(let j=0;j<GH;j++){LANDM[j*GW]=1;LANDM[j*GW+GW-1]=1}
  const q=new Int32Array(GW*GH);let h=0,t=0;for(let i=0;i<GW*GH;i++){if(LANDM[i]){DF[i]=0;q[t++]=i}else DF[i]=65535}
  while(h<t){const i=q[h++],x=i%GW,y=(i/GW)|0,v=DF[i]+1;
    if(x>0&&DF[i-1]>v){DF[i-1]=v;q[t++]=i-1}if(x<GW-1&&DF[i+1]>v){DF[i+1]=v;q[t++]=i+1}if(y>0&&DF[i-GW]>v){DF[i-GW]=v;q[t++]=i-GW}if(y<GH-1&&DF[i+GW]>v){DF[i+GW]=v;q[t++]=i+GW}}
}
const gIdx=(x,y)=>{const i=Math.floor((x-X0)/G),j=Math.floor((Y1-y)/G);return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i};
// metres from the nearest land; open sea beyond the south edge
function clearance(x,y){if(y<Y0+2)return x>X0+40&&x<X1-40?200:0;const i=gIdx(x,y);return i<0?0:DF[i]*G}
const isWater=(x,y)=>clearance(x,y)>0;
function nearestWater(x,y,minC){let best=null,bd=1e9;for(let r=0;r<260;r+=4)for(let a=0;a<360;a+=r<20?45:12){const px=x+Math.cos(a*D2R)*r,py=y+Math.sin(a*D2R)*r;
  if(clearance(px,py)>=minC){const d=hyp(px-x,py-y);if(d<bd){bd=d;best=[px,py]}}if(best&&r>bd+8)return best}return best||[x,y]}

const NG=10,NW=Math.ceil((X1-X0)/NG),NH=Math.ceil((Y1-Y0)/NG)+6; // six extra rows of open sea below the map
function navClear(i,j){const x=X0+(i+.5)*NG,y=Y1-(j+.5)*NG;return clearance(x,y)}
const NAVC=new Float32Array(NW*NH);for(let j=0;j<NH;j++)for(let i=0;i<NW;i++)NAVC[j*NW+i]=navClear(i,j);
// connected bodies of navigable water: a trip between two different ones is impossible, so don't search
const NAVL=new Int32Array(NW*NH).fill(-1);{const q=new Int32Array(NW*NH);let id=0;for(let s=0;s<NW*NH;s++){if(NAVL[s]>=0||NAVC[s]<4)continue;let h=0,t=0;q[t++]=s;NAVL[s]=id;
  while(h<t){const i=q[h++],x=i%NW;if(x>0&&NAVL[i-1]<0&&NAVC[i-1]>=4){NAVL[i-1]=id;q[t++]=i-1}if(x<NW-1&&NAVL[i+1]<0&&NAVC[i+1]>=4){NAVL[i+1]=id;q[t++]=i+1}if(i>=NW&&NAVL[i-NW]<0&&NAVC[i-NW]>=4){NAVL[i-NW]=id;q[t++]=i-NW}if(i+NW<NW*NH&&NAVL[i+NW]<0&&NAVC[i+NW]>=4){NAVL[i+NW]=id;q[t++]=i+NW}}id++}}
class Heap{constructor(){this.a=[]}push(n,f){const a=this.a;a.push([f,n]);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p][0]<=a[i][0])break;[a[p],a[i]]=[a[i],a[p]];i=p}}
  pop(){const a=this.a,top=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<a.length&&a[l][0]<a[m][0])m=l;if(r<a.length&&a[r][0]<a[m][0])m=r;if(m===i)break;[a[m],a[i]]=[a[i],a[m]];i=m}}return top[1]}get size(){return this.a.length}}
// line of sight across water with a given clearance (metres)
function waterLOS(x0,y0,x1,y1,c){const L=hyp(x1-x0,y1-y0),n=Math.ceil(L/3);for(let k=1;k<n;k++){const t=k/n;if(clearance(x0+(x1-x0)*t,y0+(y1-y0)*t)<c)return false}return true}
const SP_COST=new Float64Array(NW*NH),SP_FROM=new Int32Array(NW*NH),SP_SEEN=new Uint32Array(NW*NH);let SP_GEN=0;
function seaPath(x0,y0,x1,y1,c){
  c=c||6;const ci=x=>clamp(Math.floor((x-X0)/NG),0,NW-1),cj=y=>clamp(Math.floor((Y1-y)/NG),0,NH-1);
  if(waterLOS(x0,y0,x1,y1,c))return [[x1,y1]];
  let s=cj(y0)*NW+ci(x0),g=cj(y1)*NW+ci(x1);
  const ok=i=>NAVC[i]>=c;
  const snap=i=>{if(ok(i))return i;const x=i%NW,y=(i/NW)|0;let best=-1,bd=1e9;for(let dy=-10;dy<=10;dy++)for(let dx=-10;dx<=10;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=NW||yy>=NH)continue;const k=yy*NW+xx;if(NAVC[k]>=Math.min(c,NAVC[i]+4)&&NAVC[k]>0&&dx*dx+dy*dy<bd){bd=dx*dx+dy*dy;best=k}}return best<0?i:best};
  s=snap(s);g=snap(g);if(NAVL[s]<0||NAVL[g]<0||NAVL[s]!==NAVL[g])return null;
  const gx=g%NW,gy=(g/NW)|0,cost=SP_COST,from=SP_FROM,H=new Heap();SP_GEN++;const seen=SP_SEEN,gen=SP_GEN;const C=i=>seen[i]===gen?cost[i]:1e9;cost[s]=0;seen[s]=gen;from[s]=-1;H.push(s,0);
  const pass=i=>NAVC[i]>=Math.min(c,4)||i===g;let n=0;
  while(H.size&&n<400000){const i=H.pop();n++;if(i===g)break;const x=i%NW,y=(i/NW)|0;
    for(let d=0;d<8;d++){const dx=[1,-1,0,0,1,1,-1,-1][d],dy=[0,0,1,-1,1,-1,1,-1][d],xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=NW||yy>=NH)continue;const k=yy*NW+xx;if(!pass(k))continue;
      const near=NAVC[k]<c?1.6:NAVC[k]<c*2?1.15:1;const nc=cost[i]+(dx&&dy?1.414:1)*near;if(nc<C(k)){cost[k]=nc;seen[k]=gen;from[k]=i;H.push(k,nc+hyp(xx-gx,yy-gy)*1.8)}}}
  if((seen[g]!==gen||from[g]<0)&&g!==s)return null;
  const pts=[];for(let i=g;i!==-1&&i!==s;i=from[i])pts.push([X0+(i%NW+.5)*NG,Y1-(((i/NW)|0)+.5)*NG]);pts.reverse();pts.push([x1,y1]);
  // string-pull
  const out=[];let cx=x0,cy=y0,k=0;while(k<pts.length){let j=pts.length-1;while(j>k&&!waterLOS(cx,cy,pts[j][0],pts[j][1],Math.min(c,4)))j--;out.push(pts[j]);[cx,cy]=pts[j];k=j+1}
  return out}

/* ---------- streets: a graph built from the road lines ---------- */
const NODES=[];const CARCLS={tk:1,pr:1,se:1,te:1,mi:1},GCLS=["tk","pr","se","te","mi","sv","tr"];
{const n=WD.graph.n,e=WD.graph.e;for(let i=0;i<n.length;i+=2)NODES.push({i:i/2,x:n[i],y:n[i+1],e:[],car:false});
  for(let k=0;k<e.length;k+=3){const a=e[k],b=e[k+1],cls=GCLS[e[k+2]],d=hyp(NODES[a].x-NODES[b].x,NODES[a].y-NODES[b].y),car=!!CARCLS[cls];
    NODES[a].e.push({to:b,d,car,cls});NODES[b].e.push({to:a,d,car,cls});if(car){NODES[a].car=NODES[b].car=true}}}
// our own roads join the graph, connected to whatever lies within a few metres
{const key=new Map();NODES.forEach(n=>key.set(Math.round(n.x)+","+Math.round(n.y),n.i));
  const add=(x,y)=>{for(const n of NODES)if(hyp(n.x-x,n.y-y)<4)return n.i;const n={i:NODES.length,x,y,e:[],car:false};NODES.push(n);return n.i};
  for(const r of CUSTOM.roads)for(let k=1;k<r.length;k++){const a=add(r[k-1][0],r[k-1][1]),b=add(r[k][0],r[k][1]);const d=hyp(NODES[a].x-NODES[b].x,NODES[a].y-NODES[b].y);NODES[a].e.push({to:b,d,car:false,cls:"tr"});NODES[b].e.push({to:a,d,car:false,cls:"tr"})}}
// parks and squares: people cut across them instead of walking round
const PARKS=[];{const add=(x,y)=>{const n={i:NODES.length,x,y,e:[],car:false,park:true};NODES.push(n);return n};
  const area=p=>Math.abs(p.reduce((a,[x,y],i)=>{const [x2,y2]=p[(i+1)%p.length];return a+x*y2-x2*y},0))/2;
  for(const p of CLS.grass||[]){const cx=p.reduce((a,q)=>a+q[0],0)/p.length,cy=p.reduce((a,q)=>a+q[1],0)/p.length;if(!(cx>-750&&cx<1950&&cy>-1450&&cy<1550))continue;const A=area(p);if(A<1200||A>30000)continue;
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y] of p){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
    const step=14,grid=new Map();for(let x=x0+step/2;x<x1;x+=step)for(let y=y0+step/2;y<y1;y+=step)if(inPoly(p,x,y))grid.set(Math.round((x-x0)/step)+","+Math.round((y-y0)/step),add(x,y));
    const link=(a,b)=>{const d=hyp(a.x-b.x,a.y-b.y);a.e.push({to:b.i,d,car:false,cls:"park"});b.e.push({to:a.i,d,car:false,cls:"park"})};
    for(const [k,n] of grid){const [i,j]=k.split(",").map(Number);for(const [di,dj] of [[1,0],[0,1],[1,1],[1,-1]]){const m=grid.get((i+di)+","+(j+dj));if(m)link(n,m)}}
    // join the edge of the park to the streets around it
    for(const n of grid.values()){let best=null,bd=22;for(const s of NODES){if(s.park)continue;const d=hyp(s.x-n.x,s.y-n.y);if(d<bd){bd=d;best=s}}if(best)link(n,best)}
    if(grid.size)PARKS.push({p,cx,cy,A})}}
// separate street networks (town, villages, islands): each node knows its network
const COMP=new Int32Array(NODES.length).fill(-1),COMPN=[];
for(const n of NODES){if(COMP[n.i]>=0)continue;const id=COMPN.length;const st=[n.i];COMP[n.i]=id;let c=0;while(st.length){const i=st.pop();c++;for(const e of NODES[i].e)if(COMP[e.to]<0){COMP[e.to]=id;st.push(e.to)}}COMPN.push(c)}
const WALKOK=NODES.map(n=>COMPN[COMP[n.i]]>=6&&n.e.length>0);
const CAROK=NODES.map(n=>WALKOK[n.i]&&n.car);
const NCELL=40,NGRID=new Map();NODES.forEach(n=>{if(!WALKOK[n.i])return;const k=Math.floor(n.x/NCELL)+","+Math.floor(n.y/NCELL);(NGRID.get(k)||NGRID.set(k,[]).get(k)).push(n)});
function nearestNode(x,y,car,comp){let best=null,bd=1e9;for(let r=1;r<14&&!best;r++){const c0=Math.floor(x/NCELL),d0=Math.floor(y/NCELL);
  for(let i=c0-r;i<=c0+r;i++)for(let j=d0-r;j<=d0+r;j++){const g=NGRID.get(i+","+j);if(!g)continue;for(const n of g){if(car&&!CAROK[n.i])continue;if(comp!==undefined&&COMP[n.i]!==comp)continue;const d=hyp(n.x-x,n.y-y);if(d<bd){bd=d;best=n}}}}return best}
const PCACHE=new Map();
function streetPath(a,b,car){if(a===b)return [a];const key=a+">"+b+(car?"c":"");const c=PCACHE.get(key);if(c)return c;
  const N=NODES.length,cost=new Float64Array(N).fill(1e9),from=new Int32Array(N).fill(-1),H=new Heap(),gx=NODES[b].x,gy=NODES[b].y;cost[a]=0;H.push(a,0);let n=0;
  while(H.size&&n<40000){const i=H.pop();n++;if(i===b)break;for(const e of NODES[i].e){if(car&&!e.car)continue;const w=car?(e.cls==="mi"?1.25:e.cls==="pr"||e.cls==="tk"?.8:1):(e.cls==="tk"?1.6:1);const nc=cost[i]+e.d*w;if(nc<cost[e.to]){cost[e.to]=nc;from[e.to]=i;H.push(e.to,nc+hyp(NODES[e.to].x-gx,NODES[e.to].y-gy)*.8)}}}
  if(from[b]<0)return null;const p=[];for(let i=b;i!==-1;i=from[i])p.push(i);p.reverse();if(PCACHE.size>4000)PCACHE.clear();PCACHE.set(key,p);return p}

/* ---------- forest: everything inland, away from the coast ---------- */
const FR=WD.forest.r,FW=WD.forest.w,FH=WD.forest.h,FOREST=new Uint8Array(FW*FH);
WD.forest.rows.forEach((row,j)=>{let x=0,on=false;for(const n of row){if(on)FOREST.fill(1,j*FW+x,j*FW+x+n);x+=n;on=!on}});
// mapped woodland on the coast becomes forest too
{const c=document.createElement("canvas");c.width=FW;c.height=FH;const g=c.getContext("2d");g.setTransform(1/FR,0,0,-1/FR,-X0/FR,Y1/FR);g.fillStyle="#000";
  for(const p of CLS.wood||[]){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
  const d=g.getImageData(0,0,FW,FH).data;for(let i=0;i<FW*FH;i++)if(d[i*4+3]>100)FOREST[i]=1;CLS.wood=[]}
// clear the woods around what we built
for(const b of CUSTOM.bld){const r=Math.max(b[2],b[3])/2+25;for(let y=b[1]-r;y<=b[1]+r;y+=FR)for(let x=b[0]-r;x<=b[0]+r;x+=FR){const i=Math.floor((x-X0)/FR),j=Math.floor((Y1-y)/FR);if(i>=0&&j>=0&&i<FW&&j<FH)FOREST[j*FW+i]=0}}
for(const r of CUSTOM.roads)for(let k=1;k<r.length;k++){const [ax,ay]=r[k-1],[bx,by]=r[k],L=hyp(bx-ax,by-ay);for(let d=0;d<=L;d+=8){const x=ax+(bx-ax)*d/L,y=ay+(by-ay)*d/L;for(const [ox,oy] of [[0,0],[12,0],[-12,0],[0,12],[0,-12]]){const i=Math.floor((x+ox-X0)/FR),j=Math.floor((Y1-y-oy)/FR);if(i>=0&&j>=0&&i<FW&&j<FH)FOREST[j*FW+i]=0}}}
function onBridge(x,y){for(const b of BRIDGES){const p=b.p;for(let i=1;i<p.length;i++){const [ax,ay]=p[i-1],[bx,by]=p[i];const dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy;if(!L2)continue;const t=clamp(((x-ax)*dx+(y-ay)*dy)/L2,0,1);if(hyp(ax+dx*t-x,ay+dy*t-y)<6)return true}}return false}
// a free berth near (x,y): whole hull in water, lying along the shore, clear of other moored boats
function berthSpot(x,y,len,beam,others,skip){let best=null,bs=1e9;const need=beam/2+.8;
  for(let r=0;r<=150;r+=r<20?5:8)for(let a=0;a<360;a+=r?Math.max(8,60/Math.max(1,r/10)):360){const px=x+Math.cos(a*D2R)*r,py=y+Math.sin(a*D2R)*r,c=clearance(px,py);if(c<need||c>need+14)continue;
    // lie along the shore: the heading perpendicular to the clearance gradient
    const gx=clearance(px+3,py)-clearance(px-3,py),gy=clearance(px,py+3)-clearance(px,py-3);const h0=Math.atan2(gy,gx)+Math.PI/2;
    for(const h of [h0,h0+Math.PI]){let ok=true;for(const t of [-.5,-.25,0,.25,.5]){const hx=px+Math.cos(h)*len*t,hy=py+Math.sin(h)*len*t;if(clearance(hx,hy)<need*.8||typeof onPier==="function"&&(onPier(hx,hy)||onPier(hx-Math.sin(h)*(beam/2+.6),hy+Math.cos(h)*(beam/2+.6))||onPier(hx+Math.sin(h)*(beam/2+.6),hy-Math.cos(h)*(beam/2+.6)))){ok=false;break}}if(!ok)continue;
      for(const o of others){if(o===skip)continue;const ol=o.len||BOATS[o.type].len;if(hyp(o.x-px,o.y-py)<(len+ol)*.5+1.5){ok=false;break}}if(!ok)continue;
      const sc=r+(c-need)*2;if(sc<bs){bs=sc;best={x:px,y:py,h}}}if(best&&r>bs+10)return best}
  return best}
const isForest=(x,y)=>{const i=Math.floor((x-X0)/FR),j=Math.floor((Y1-y)/FR);return i>=0&&j>=0&&i<FW&&j<FH&&FOREST[j*FW+i]===1};
