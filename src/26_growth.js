/* ================= A TOWN OF 1889 THAT GROWS INTO TODAY'S =================
   The map holds today's town. In 1889 only the old grid, the harbour and a few villages stood, and even the grid
   was low wooden houses with yards and gardens, not today's blocks. Around it: meadow, fields round the farms,
   birch and pine in clumps, and the old country roads. A "front" spreads out from the old town as the population
   grows; behind it today's streets and buildings appear. A business built ahead of the front raises its building at once. */
let BRANK=null,GROWD=0;
const CORE={x0:-470,x1:390,y0:-480,y1:470};
const VILLAGES=[[640,470,170],[800,-200,140],[-1150,250,150],[420,1350,120],[250,-850,110],[1000,700,130],[-60,-900,100]];
// how far a point lies outside the old town and its villages
function oldDist(x,y){let d=Math.max(0,CORE.x0-x,x-CORE.x1)+Math.max(0,CORE.y0-y,y-CORE.y1);for(const [vx,vy,r] of VILLAGES)d=Math.min(d,Math.max(0,hyp(x-vx,y-vy)-r));return d}
const growProg=()=>clamp(((S&&S.wsim?S.wsim.pop:14000)-14000)/26000,0,1);
const growFront=()=>40+growProg()*3400;
function growInit(){BRANK=1;for(const b of BLD){b.od=oldDist(b.x,b.y);b.j=(b.hue%997)/997}
  for(const k in CLS)for(const p of CLS[k]){let cx=0,cy=0;for(const q of p){cx+=q[0];cy+=q[1]}p.od=oldDist(cx/p.length,cy/p.length)}
  for(const k in ROADS)for(const l of ROADS[k]){const m=l[Math.floor(l.length/2)];l.od=Math.min(oldDist(l[0][0],l[0][1]),oldDist(m[0],m[1]),oldDist(l[l.length-1][0],l[l.length-1][1]))}}
function bldStands(b,D,prog){if(b.gone)return false;if(b.tag)return true;const big=b.area>650;
  if(b.od<=0){// the old grid: wooden houses on their lots, a garden behind every third one; the big blocks come much later
    if(big)return prog>.45+b.j*.4;if(b.hue%3===0)return prog>.15+b.j*.3;return true}
  if(b.od+b.j*220<D)return !big||prog>.35+b.j*.5;
  return b.hue%41===0&&b.area<260}// a lone farmhouse out in the fields
function growApply(force){if(!BRANK)growInit();const D=growFront(),prog=growProg();
  const want=new Uint8Array(BLD.length);for(const b of BLD)if(bldStands(b,D,prog))want[b.i]=1;
  for(const p of W.plotList)if(p.b&&S.biz[p.id]&&(S.biz[p.id].owner||p.id[0]==="p"))want[p.b.i]=1;
  for(const p of Object.values(W.plc))if(p.kind!=="plot"&&p.b)want[p.b.i]=1;
  let ch=0;for(let i=0;i<BLD.length;i++)if(want[i]!==BVIS[i])ch++;
  if(ch||force||Math.abs(D-GROWD)>60){BVIS.set(want);GROWD=D;W.growN=Math.round(D);TCACHE.clear()}return ch}
// is this patch of ground still countryside?
const rural=od=>od>GROWD+60;
const ROAD_OLD={pr:1,se:1,te:1,tr:1};// the old country roads; motorways, estate streets and service lanes come later
function roadShows(k,l){if(!BRANK)growInit();return !rural(l.od)||ROAD_OLD[k]}
function clsRural(p){if(!BRANK)growInit();return rural(p.od)}
// the countryside: fields round each farm, trees in clumps, only out where the town hasn't reached
const FIELDC=[["#a7b96c","#9fb062","#b5c27a","#8ea65a"],["#8fae5a","#c9b85a","#7fa04e","#b8c068"],["#c9a24a","#b08a46","#9fa25a","#d0b062"],["#e8ebe6","#dfe3dc","#e4e6e0","#d6dcd4"]];
function drawCountry(g,x0,y0,x1,y1,s){if(!BRANK)growInit();const si=S&&S.t!=null?seasonIdx(S.t):0,P=FIELDC[si];
  for(const p of W.plotList||[]){if(p.biz!=="farm"||p.x<x0-200||p.x>x1+200||p.y<y0-200||p.y>y1+200)continue;const h=(((p.x|0)*73856093)^((p.y|0)*19349663))>>>0,a=(h%180)*D2R,c=Math.cos(a),sn=Math.sin(a);
    for(let k=0;k<8;k++){const hh=((h>>>(k*3))^Math.imul(k+1,2654435761))>>>0,ox=(hh%240)-120,oy=((hh>>>8)%240)-120,w=40+hh%50,ht=18+(hh>>>5)%26,cx=p.x+ox*c-oy*sn,cy=p.y+ox*sn+oy*c;
      if(isWater(cx,cy)||isForest(cx,cy)||!rural(oldDist(cx,cy)))continue;
      g.fillStyle=P[(hh>>>3)%4];g.globalAlpha=.65;g.beginPath();for(const [u,v] of [[-w/2,-ht/2],[w/2,-ht/2],[w/2,ht/2],[-w/2,ht/2]])g.lineTo(cx+u*c-v*sn,cy+u*sn+v*c);g.closePath();g.fill();
      g.globalAlpha=.45;g.strokeStyle="#8a7c62";g.lineWidth=Math.max(.4,.8/s);g.stroke();
      if(s>=1.5&&si!==3){g.globalAlpha=.22;g.strokeStyle="#5a4a2a";g.lineWidth=.25;g.beginPath();for(let t=-w/2+2;t<w/2;t+=2.4){g.moveTo(cx+t*c+ht/2*sn,cy+t*sn-ht/2*c);g.lineTo(cx+t*c-ht/2*sn,cy+t*sn+ht/2*c)}g.stroke()}}}
  g.globalAlpha=1;if(s<.45)return;const C=26,T=[];
  for(let x=Math.floor(x0/C)*C;x<x1;x+=C)for(let y=Math.floor(y0/C)*C;y<y1;y+=C){const h=((Math.floor(x/C)*92837111)^(Math.floor(y/C)*689287499))>>>0;
    const clump=(((Math.floor(x/(C*5))*73856093)^(Math.floor(y/(C*5))*19349663))>>>0)%6===0;if(h%100>(clump?55:6))continue;
    const tx=x+(h%C),ty=y+((h>>>7)%C);if(isWater(tx,ty)||isForest(tx,ty)||!rural(oldDist(tx,ty))||bldAt(tx,ty))continue;T.push([tx,ty,2.4+(h>>>12)%3,h])}
  T.sort((a,b)=>b[1]-a[1]);g.fillStyle="rgba(25,35,20,.3)";g.beginPath();for(const [x,y,r] of T){g.moveTo(x+r+1,y-1);g.arc(x+1,y-1,r,0,6.28)}g.fill();
  for(const [x,y,r,h] of T){g.fillStyle=PALC.trees[h%PALC.trees.length];g.beginPath();g.arc(x,y,r,0,6.28);g.fill();g.fillStyle=PALC.tint;g.beginPath();g.arc(x-r*.3,y+r*.3,r*.45,0,6.28);g.fill()}}
// in the old grid, the lots without a house are yards and kitchen gardens, with an apple tree or two
function drawGardens(g,bl,s){const si=S&&S.t!=null?seasonIdx(S.t):0,gc=["#9cb46a","#86a85a","#a9a05a","#dfe3dc"][si];
  for(const b of bl){if(BVIS[b.i]||b.gone||b.od>0)continue;g.fillStyle=gc;g.globalAlpha=.75;g.beginPath();tracePoly(g,b.p);g.fill();g.globalAlpha=1;
    if(s>=.8){const n=1+b.hue%2;for(let k=0;k<n;k++){const u=((b.hue>>>(k*5))%100)/100-.5,v=((b.hue>>>(k*5+3))%100)/100-.5,x=b.x+u*b.w*.6,y=b.y+v*b.h*.6,r=2.2+(b.hue>>>k)%2;
      g.fillStyle="rgba(25,35,20,.3)";g.beginPath();g.arc(x+.8,y-.8,r,0,6.28);g.fill();g.fillStyle=PALC.trees[(b.hue+k)%PALC.trees.length];g.beginPath();g.arc(x,y,r,0,6.28);g.fill()}}}}
