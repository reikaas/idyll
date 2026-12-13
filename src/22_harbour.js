/* ================= HARBOURS OF WOOD =================
   Every quay gets what an 1880s Sørlandet harbour had: plank piers on tarred pilings, bollards, a wooden derrick
   crane at the busy ones, red and white sjøbuer (boathouses and stores) along the shore, fish-drying racks, nets,
   crates and barrels stacked everywhere, and dockers carrying loads between ship and shed. */
const HPIERS=[];const HP_CELL=40,HPGRID=new Map();
Object.assign(PT,{
  crane:{w:3,h:3,hi:true,col:"#6b4a2a"},shed:{w:7,h:5.5,hi:true,col:"#a8402c"},shedw:{w:6.5,h:5,hi:true,col:"#efe8da"},
  hjell:{w:5,h:1.4,hi:false,col:"#7a5a36"},bollard:{r:.25,hi:false,col:"#2a2420"},rope:{r:.45,hi:false,soft:true,col:"#b89a6a"}});
function onPier(x,y){const L=HPGRID.get(Math.floor(x/HP_CELL)+","+Math.floor(y/HP_CELL));if(!L)return false;for(const p of L)if(inPoly(x,y,p.p))return true;return false}
function addPier(p){HPIERS.push(p);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const [x,y] of p.p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}
  for(let i=Math.floor(a/HP_CELL);i<=Math.floor(b/HP_CELL);i++)for(let j=Math.floor(c/HP_CELL);j<=Math.floor(d/HP_CELL);j++){const k=i+","+j;if(!HPGRID.has(k))HPGRID.set(k,[]);HPGRID.get(k).push(p)}}
// which way is open water from a quay point?
function seaward(x,y){let best=null,bs=-1;for(let a=0;a<6.283;a+=.2){let w=0;for(let d=4;d<=30;d+=2)if(isWater(x+Math.cos(a)*d,y+Math.sin(a)*d))w++;if(w>bs){bs=w;best=a}}return best}
function shorePoint(x,y,a){// walk back from the water toward land until we hit it
  for(let d=0;d<40;d+=1){const px=x-Math.cos(a)*d,py=y-Math.sin(a)*d;if(!isWater(px,py))return [px,py]}return [x,y]}
const BUSY={gjeste:3,fiske:3,tangen:3,kongs:2,voie:2,flekk:2,dverg:1,tommer:1,silo:2,landing:1,cove:1};
// timber bulkheads along the shore around each harbour: the old wooden quay edge
const QEDGE=[];
function setupQuayEdges(){const Q=Object.values(W.plc).filter(p=>p.qx!==undefined).map(p=>[p.qx,p.qy,(BUSY[p.id]||1)*22+14]);
  for(const poly of LAND){let run=[];const flush=()=>{if(run.length>1)QEDGE.push(run);run=[]};
    for(let i=0;i<=poly.length;i++){const [x,y]=poly[i%poly.length];if(Q.some(([qx,qy,R])=>hyp(qx-x,qy-y)<R))run.push([x,y]);else flush()}flush()}}
function drawQuayEdges(g,vis,s){if(!QEDGE.length)return;const pat=plankPattern(g);pat.setTransform(new DOMMatrix().scaleSelf(.06,.06));
  g.lineCap="round";g.lineJoin="round";g.strokeStyle="#3a2a1c";g.lineWidth=4.2;g.beginPath();for(const l of QEDGE){if(!vis(l))continue;l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}g.stroke();
  g.strokeStyle=s>=1.5?pat:"#8a6a42";g.lineWidth=3.4;g.stroke();
  if(s>=1.5){g.fillStyle="#2a2018";for(const l of QEDGE){if(!vis(l))continue;for(let i=1;i<l.length;i++){const [ax,ay]=l[i-1],[bx,by]=l[i],L=hyp(bx-ax,by-ay);for(let d=0;d<L;d+=2.4){const x=ax+(bx-ax)*d/L,y=ay+(by-ay)*d/L;g.beginPath();g.arc(x,y,.3,0,6.28);g.fill()}}}}}
function setupHarbours(){const r=mulberry(1650),pk=a=>a[Math.floor(r()*a.length)];W.dock=[];setupQuayEdges();
  for(const pl of Object.values(W.plc)){if(pl.qx===undefined)continue;const busy=BUSY[pl.id]||(pl.kind==="plot"?1:1);const a=seaward(pl.qx,pl.qy);if(a==null)continue;
    const [sx0,sy0]=shorePoint(pl.qx,pl.qy,a),ux=Math.cos(a),uy=Math.sin(a),nx=-uy,ny=ux;
    // piers: one per quay, two or three at the busy ones, spread along the shore
    const nP=busy>=3?3:busy>=2?2:1;for(let i=0;i<nP;i++){const off=(i-(nP-1)/2)*16,bx=sx0+nx*off-ux*2,by=sy0+ny*off-uy*2,L=14+r()*10+(busy>=3?6:0),w=busy>=2?5.5:3.5;
      // the pier must actually reach out over water
      if(!isWater(bx+ux*(L*.6),by+uy*(L*.6)))continue;
      const p={p:[[bx+nx*w/2,by+ny*w/2],[bx+ux*L+nx*w/2,by+uy*L+ny*w/2],[bx+ux*L-nx*w/2,by+uy*L-ny*w/2],[bx-nx*w/2,by-ny*w/2]],a,L,w,x:bx,y:by};addPier(p);
      for(let d=3;d<L;d+=4){for(const sd of [1,-1])if(r()<.55)addProp("bollard",bx+ux*d+nx*sd*(w/2-.35),by+uy*d+ny*sd*(w/2-.35),0)}
      if(busy>=2&&i===0)addProp("crane",bx+ux*(L-2.2)+nx*(w/2-1.6),by+uy*(L-2.2)+ny*(w/2-1.6),a);
      for(let k=0;k<busy*2;k++){const d=3+r()*(L-6),sd=(r()<.5?1:-1)*(w/2-.9);addProp(pk(["crates","crate","barrel","barrel","fishbox","rope"]),bx+ux*d+nx*sd*r(),by+uy*d+ny*sd*r(),a+r()*.4)}}
    // sjøbuer along the shore, gable to the water
    const nS=busy+1;for(let i=0;i<nS;i++){const off=(i-(nS-1)/2)*9+(r()-.5)*2,bx=sx0+nx*off-ux*(6+r()*2),by=sy0+ny*off-uy*(6+r()*2);const nn=nearestNode(bx,by);if(nn&&hyp(nn.x-bx,nn.y-by)<4.5)continue;addProp(r()<.65?"shed":"shedw",bx,by,a)}
    // drying racks and nets where fish is handled
    if(["fiske","voie","flekk","dverg","tommer","cove","landing"].includes(pl.id)||pl.biz==="saltery"||pl.biz==="smokehouse")for(let i=0;i<busy+1;i++){const off=(r()-.5)*36,bx=sx0+nx*off-ux*(12+r()*8),by=sy0+ny*off-uy*(12+r()*8);addProp(r()<.6?"hjell":"nets",bx,by,a+Math.PI/2)}
    for(let k=0;k<busy*3;k++){const off=(r()-.5)*30,bx=sx0+nx*off-ux*(2+r()*4),by=sy0+ny*off-uy*(2+r()*4);addProp(pk(["crates","barrel","crate","fishbox","cart","barrel","rope"]),bx,by,r()*Math.PI)}
    // dockers, at the working quays
    if(busy>=2){const piers=HPIERS.filter(p=>hyp(p.x-sx0,p.y-sy0)<40);for(let k=0;k<busy+1&&piers.length;k++){const p=pick(piers),hx=sx0-ux*(5+r()*3)+nx*(r()-.5)*20,hy=sy0-uy*(5+r()*3)+ny*(r()-.5)*20;
      W.dock.push({a:[p.x+Math.cos(p.a)*(p.L-3),p.y+Math.sin(p.a)*(p.L-3)],b:[hx,hy],t:r(),sp:.03+r()*.02,look:{b:pk(["#5a4632","#3f4f5f","#6a5a3a","#4f5a3a"]),hat:pk(["cap","sou","none"]),hc:"#3a2a1a",skin:pk(SKINS),hair:pk(HAIRS)},carry:pk(["crate","sack","barrel"]),place:pl.id})}}}
  TCACHE.clear()}
// planks, pilings and a tarred edge: baked into the map tiles
let PLANKPAT=null;
function plankPattern(g){if(PLANKPAT)return PLANKPAT;const c=document.createElement("canvas");c.width=c.height=64;const q=c.getContext("2d");q.fillStyle="#8a6a42";q.fillRect(0,0,64,64);
  for(let i=0;i<8;i++){q.fillStyle=["#93714a","#806240","#8c6c45","#7a5c3c"][i%4];q.fillRect(i*8,0,7,64);q.fillStyle="rgba(30,20,10,.5)";q.fillRect(i*8+7,0,1,64);q.fillStyle="rgba(30,20,10,.35)";q.fillRect(i*8,(i*23)%64,7,1);q.fillRect(i*8+3,((i*23)%64+5)%64,1,1)}
  PLANKPAT=g.createPattern(c,"repeat");return PLANKPAT}
function drawPiersStatic(g,vis,s){for(const p of HPIERS){if(!vis(p.p))continue;
    g.fillStyle="rgba(10,25,30,.35)";g.beginPath();p.p.forEach(([x,y],i)=>i?g.lineTo(x+.6,y-.8):g.moveTo(x+.6,y-.8));g.closePath();g.fill();
    const pat=plankPattern(g);pat.setTransform(new DOMMatrix().rotateSelf(0,0,p.a*180/Math.PI).scaleSelf(.06,.06));g.fillStyle=s>=1.5?pat:"#8a6a42";g.beginPath();p.p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
    g.strokeStyle="#3a2a1c";g.lineWidth=Math.max(.15,.6/s);g.stroke();
    if(s>=1){const ux=Math.cos(p.a),uy=Math.sin(p.a),nx=-uy,ny=ux;g.fillStyle="#2a2018";for(let d=1;d<p.L;d+=2.5)for(const sd of [1,-1]){g.beginPath();g.arc(p.x+ux*d+nx*sd*(p.w/2+.15),p.y+uy*d+ny*sd*(p.w/2+.15),.28,0,6.28);g.fill()}
      for(const sd of [1,-1]){g.beginPath();g.arc(p.x+ux*p.L+nx*sd*(p.w/2-.2),p.y+uy*p.L+ny*sd*(p.w/2-.2),.32,0,6.28);g.fill()}}}}
// cobblestones: a stone pattern stroked over the streets at close zoom
let COBPAT=null;
function cobblePattern(g){if(COBPAT)return COBPAT;const c=document.createElement("canvas");c.width=c.height=96;const q=c.getContext("2d"),r=mulberry(77);q.fillStyle="#9a8e7a";q.fillRect(0,0,96,96);
  for(let row=0;row<12;row++)for(let col=0;col<13;col++){const x=col*8+(row%2?4:0)+(r()-.5)*1.4,y=row*8+(r()-.5)*1.2,w=6.4+r()*.8,h=6.2+r()*.8;const v=Math.floor(196+r()*36);q.fillStyle=`rgb(${v},${v-8},${v-24})`;q.beginPath();q.roundRect(x-w/2,y-h/2,w,h,2.2);q.fill();
    q.fillStyle="rgba(255,255,255,.18)";q.beginPath();q.roundRect(x-w/2+1,y-h/2+.6,w-2,1.6,1);q.fill();if(x<8){q.fillStyle=`rgb(${v},${v-8},${v-24})`;q.beginPath();q.roundRect(x-w/2+96,y-h/2,w,h,2.2);q.fill()}}
  COBPAT=g.createPattern(c,"repeat");return COBPAT}
// dockers carrying loads between the pier heads and the sheds
function dockStep(gdt){if(!W.dock)return;const h=hourOf(S.t);if(h<6||h>20)return;for(const d of W.dock){d.t+=d.sp*gdt*MK*.25;if(d.t>2)d.t-=2}}
function drawDockers(){if(!W.dock||CAM.z<2)return;const h=hourOf(S.t);if(h<6||h>20)return;const k=CAM.z*EXP;
  for(const d of W.dock){const f=d.t<1?d.t:2-d.t,x=d.a[0]+(d.b[0]-d.a[0])*f,y=d.a[1]+(d.b[1]-d.a[1])*f,px=sx(x),py=sy(y);if(px<-30||px>VW+30||py<-30||py>VH+30)continue;
    const hd=Math.atan2((d.b[1]-d.a[1])*(d.t<1?1:-1),(d.b[0]-d.a[0])*(d.t<1?1:-1));figure(px,py,hd,d.look,d.t*40,true,k,false);
    if(d.t<1){ctx.fillStyle=d.carry==="sack"?"#c9b48a":d.carry==="barrel"?"#6a4a2a":"#a07a48";ctx.strokeStyle="#1d1611";ctx.lineWidth=1;const s=k*.42;ctx.beginPath();if(d.carry==="barrel")ctx.arc(px,py-k*1.85,s*.6,0,6.28);else ctx.rect(px-s*.6,py-k*1.85-s*.5,s*1.2,s);ctx.fill();ctx.stroke()}}}
