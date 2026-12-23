/* ================= DRAWING ================= */
const cv=$("#cv"),ctx=cv.getContext("2d");let DPR=1,VW=0,VH=0;
const CAM={x:300,y:-330,z:1.6};
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR;cv.height=VH*DPR;cv.style.width=VW+"px";cv.style.height=VH+"px"}
const sx=x=>(x-CAM.x)*CAM.z+VW/2,sy=y=>-(y-CAM.y)*CAM.z+VH/2;
const wx=px=>(px-VW/2)/CAM.z+CAM.x,wy=py=>-(py-VH/2)/CAM.z+CAM.y;
const COL={water:"#2b5965",water2:"#3f7a83",land:"#d6c9aa",grass:"#a7b07a",wood:"#5f7a52",res:"#dccfb0",ind:"#c4b79b",civic:"#d3c3a2",sand:"#e8d9a8",rock:"#c4b1a0",lake:"#3d6670",
  road:"#efe5cb",roadE:"#3a2a1c",pier:"#7a5a36",roof:["#b0432e","#a03a28","#c0562f","#b0432e","#2f2a29","#a8452f"],ink:"#1a1210"};
// static map is drawn into cached tiles at a few resolutions
const TILE=256,TCACHE=new Map();
function tracePoly(g,p){g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.closePath()}
function drawStatic(g,x0,y0,x1,y1,s){
  const vis=p=>{let b=p._bb;if(!b){let a=1e9,c=-1e9,d=1e9,e=-1e9;for(const [x,y] of p){if(x<a)a=x;if(x>c)c=x;if(y<d)d=y;if(y>e)e=y}b=p._bb=[a,c,d,e]}return b[1]>=x0-40&&b[0]<=x1+40&&b[3]>=y0-40&&b[2]<=y1+40};
  g.lineJoin="round";g.strokeStyle="rgba(120,190,185,.35)";g.lineWidth=22;g.beginPath();for(const p of LAND)if(vis(p))tracePoly(g,p);g.stroke();g.strokeStyle="rgba(140,205,195,.35)";g.lineWidth=10;g.stroke();
  g.strokeStyle="#c9b3a2";g.lineWidth=6;g.stroke();
  g.fillStyle=COL.land;g.beginPath();for(const p of LAND)if(vis(p))tracePoly(g,p);g.fill();
  for(const k of ["res","ind","civic","grass","sand","rock","wood","lake"]){if(!CLS[k])continue;const urb=k==="res"||k==="ind"||k==="civic";g.fillStyle=COL[k];g.beginPath();for(const p of CLS[k])if(vis(p)&&(!urb||!clsRural(p)))tracePoly(g,p);g.fill();
    if(urb){g.fillStyle=COL.grass;g.globalAlpha=.55;g.beginPath();for(const p of CLS[k])if(vis(p)&&clsRural(p))tracePoly(g,p);g.fill();g.globalAlpha=1}}
  // the inland forest: soft blobs, with tree crowns when close enough
  {const fi0=Math.max(0,Math.floor((x0-X0)/FR)-1),fi1=Math.min(FW-1,Math.floor((x1-X0)/FR)+1),fj0=Math.max(0,Math.floor((Y1-y1)/FR)-1),fj1=Math.min(FH-1,Math.floor((Y1-y0)/FR)+1);
    const fo=(i,j)=>i>=0&&j>=0&&i<FW&&j<FH&&FOREST[j*FW+i],edge=(i,j)=>!fo(i-1,j)||!fo(i+1,j)||!fo(i,j-1)||!fo(i,j+1);
    // a soft halo of scrub and young trees where the forest gives way to fields
    for(const [r,c] of [[24,"rgba(93,118,80,.16)"],[19,"rgba(93,118,80,.26)"]]){g.fillStyle=c;g.beginPath();for(let j=fj0;j<=fj1;j++)for(let i=fi0;i<=fi1;i++)if(FOREST[j*FW+i]&&edge(i,j)){const h=((i*2654435761)^(j*40503))>>>0,x=X0+(i+.5)*FR+(h%9-4),y=Y1-(j+.5)*FR+((h>>5)%9-4);g.moveTo(x+r,y);g.arc(x,y,r,0,6.28)}g.fill()}
    g.fillStyle=PALC.forest;g.beginPath();for(let j=fj0;j<=fj1;j++)for(let i=fi0;i<=fi1;i++)if(FOREST[j*FW+i]){const e=edge(i,j),h=((i*2654435761)^(j*40503))>>>0,r=e?10+h%4:15,x=X0+(i+.5)*FR+(e?(h%11-5):0),y=Y1-(j+.5)*FR+(e?((h>>6)%11-5):0);g.moveTo(x+r,y);g.arc(x,y,r,0,6.28)}g.fill();
    if(s>=.9){const T=[];for(let j=fj0;j<=fj1;j++)for(let i=fi0;i<=fi1;i++)if(FOREST[j*FW+i]){for(let k=0;k<3;k++){const h=((i*73856093)^(j*19349663)^(k*83492791))>>>0;T.push([X0+i*FR+(h%997)/997*FR,Y1-j*FR-((h>>10)%991)/991*FR,3.2+(h%5),h])}
        // stray trees and bushes spilling out past the edge
        if(edge(i,j))for(const [di,dj] of [[-1,0],[1,0],[0,-1],[0,1]])if(!fo(i+di,j+dj))for(let k=0;k<3;k++){const h=((i*92821)^(j*68917)^((k+di*3+dj*7+20)*83492791))>>>0,d=(h%1000)/1000;if(d>.7)continue;
          const x=X0+(i+.5)*FR+di*FR*(.45+d*.7)+((h>>11)%13-6),y=Y1-(j+.5)*FR-dj*FR*(.45+d*.7)+((h>>15)%13-6);if(isWater(x,y)||bldAt(x,y))continue;T.push([x,y,(1.6+(h%3))*(1-d*.5),h])}}
      T.sort((a,b)=>b[1]-a[1]);
      g.fillStyle="rgba(25,35,20,.35)";g.beginPath();for(const [x,y,r] of T){g.moveTo(x+r+1.2,y-1.2);g.arc(x+1.2,y-1.2,r,0,6.28)}g.fill();
      for(const [x,y,r,h] of T){g.fillStyle=PALC.trees[h%PALC.trees.length];g.beginPath();g.arc(x,y,r,0,6.28);g.fill();if(s>=2){g.strokeStyle="rgba(20,18,10,.6)";g.lineWidth=.25;g.stroke()}
        g.fillStyle=PALC.tint;g.beginPath();g.arc(x-r*.3,y+r*.3,r*.45,0,6.28);g.fill()}}}
  drawCountry(g,x0,y0,x1,y1,s);
  // a soft darker rim where land meets water
  g.strokeStyle=COL.ink;g.globalAlpha=.75;g.lineWidth=Math.max(.6,1.4/s);g.beginPath();for(const p of LAND)if(vis(p))tracePoly(g,p);g.stroke();g.globalAlpha=1;
  // streets: edge then fill, wider for big roads
  const W_={tk:10,pr:9,se:8,te:7,mi:6,sv:3.5,tr:2.5};
  for(const pass of [0,1]){for(const [k,ls] of Object.entries(ROADS)){const w=W_[k]||4;g.lineWidth=pass?w:w+(s>1?1:1.6);g.strokeStyle=pass?(k==="tr"?"#c9b48a":k==="sv"?"#ddd0b2":COL.road):COL.roadE;g.lineCap="round";g.lineJoin="round";
    g.beginPath();for(const l of ls){if(!vis(l)||!roadShows(k,l))continue;if(rural(l.od)&&k!=="tr")continue;g.moveTo(l[0][0],l[0][1]);for(let i=1;i<l.length;i++)g.lineTo(l[i][0],l[i][1])}g.stroke();
    if(k in ROAD_OLD&&k!=="tr"){g.lineWidth=pass?3.2:4.4;g.strokeStyle=pass?"#cdb58a":"rgba(110,90,60,.55)";g.beginPath();for(const l of ls){if(!vis(l)||!rural(l.od))continue;g.moveTo(l[0][0],l[0][1]);for(let i=1;i<l.length;i++)g.lineTo(l[i][0],l[i][1])}g.stroke()}}}
  // cobble texture hint on big streets at high res
  if(s>=1.5){const cp=cobblePattern(g);cp.setTransform(new DOMMatrix().scaleSelf(.045,.045));g.strokeStyle=cp;g.lineCap="round";g.lineJoin="round";
    for(const k of ["tk","pr","se","te","mi"]){const w=(W_[k]||4)-.8;g.lineWidth=w;g.beginPath();for(const l of ROADS[k]||[]){if(!vis(l)||rural(l.od))continue;g.moveTo(l[0][0],l[0][1]);for(let i=1;i<l.length;i++)g.lineTo(l[i][0],l[i][1])}g.stroke()}
    // gutters along the kerbs
    g.strokeStyle="rgba(60,48,32,.35)";g.lineWidth=.18;for(const k of ["pr","se","te"]){const w=(W_[k]||4)/2-.6;for(const l of ROADS[k]||[]){if(!vis(l)||l.length<2)continue;for(const sd of [1,-1]){g.beginPath();for(let i=0;i<l.length;i++){const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],L=hyp(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L*sd*w,ny=(b[0]-a[0])/L*sd*w;i?g.lineTo(l[i][0]+nx,l[i][1]+ny):g.moveTo(l[i][0]+nx,l[i][1]+ny)}g.stroke()}}}}
  for(const b of BRIDGES){if(!vis(b.p))continue;g.strokeStyle="#5b4630";g.lineWidth=11;g.beginPath();b.p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.strokeStyle="#cbb791";g.lineWidth=8;g.stroke()}
  {const pat=plankPattern(g);pat.setTransform(new DOMMatrix().scaleSelf(.06,.06));const wood=s>=1.5?pat:COL.pier;
  g.fillStyle=wood;for(const p of PIERP)if(vis(p)){g.beginPath();tracePoly(g,p);g.fill();g.strokeStyle="#3a2a1c";g.lineWidth=Math.max(.15,.6/s);g.stroke()}
  g.lineCap="butt";g.strokeStyle="#3a2a1c";g.lineWidth=3.2;g.beginPath();for(const l of PIERS){if(!vis(l))continue;g.moveTo(l[0][0],l[0][1]);for(let i=1;i<l.length;i++)g.lineTo(l[i][0],l[i][1])}g.stroke();g.strokeStyle=wood;g.lineWidth=2.6;g.stroke()}
  drawQuayEdges(g,vis,s);drawPiersStatic(g,vis,s);drawPropsStatic(g,x0,y0,x1,y1,s);
  // buildings: shadow, walls, roof with ridge
  const bl=[];for(let i=Math.floor((x0-40)/BCELL);i<=Math.floor((x1+40)/BCELL);i++)for(let j=Math.floor((y0-40)/BCELL);j<=Math.floor((y1+40)/BCELL);j++){const c=BGRID.get(i+","+j);if(c)bl.push(...c)}
  // Sørlandet houses: white-painted wooden walls, red tile roofs, drawn slightly from the south
  drawGardens(g,bl,s);  for(let k=bl.length-1;k>=0;k--)if(!BVIS[bl[k].i])bl.splice(k,1);
  bl.sort((a,b)=>b.y-a.y);
  g.fillStyle="rgba(40,30,20,.28)";g.beginPath();for(const b of bl){const hgt=bH(b);g.moveTo(b.p[0][0]+hgt*.45,b.p[0][1]-hgt*.25);for(let i=1;i<4;i++)g.lineTo(b.p[i][0]+hgt*.45,b.p[i][1]-hgt*.25);g.closePath()}g.fill();
  for(const b of bl){if(b.tag==="church"){drawCathedral(g,b,s);continue}const pl=PLOTB.get(b.i),hgt=bH(b),off=hgt*.32,wear=((b.i*2654435761)>>>0)%100,big=b.area>900,boat=!big&&b.area<320&&clearance(b.x,b.y-6)<14&&clearance(b.x,b.y-6)>=0&&nearWaterB(b);
    let wall=pl?pl:big?"#d9d2c4":boat?"#9b3b26":(b.hue%11===0?"#e9cf86":b.hue%13===0?"#a9c3c8":"#f4f0e6");
    let roof=COL.roof[b.hue%6];if(big)roof=["#5b6a6e","#6b5a52","#4e5a5e"][b.hue%3];if(boat)roof="#2f2a29";roof=roofSeason(roof);
    if(wear<5&&!pl&&!b.tag&&!big){wall=shade(wall,-.18);roof=shade(roof,-.2)}else if(wear%7===0&&!pl&&wall[0]==="#")wall=shade(wall,-.07);
    if(b.tag==="lodge"){wall="#4a4038";roof="#4f7f6a"}else if(b.tag==="tower"){wall="#8f877a";roof="#3a3530"}else if(b.tag==="boathouse"||b.tag==="landing"){wall="#2f2a26";roof="#4a3a2c"}
    g.fillStyle=wall;g.beginPath();tracePoly(g,b.p);g.fill();g.strokeStyle=COL.ink;g.lineWidth=Math.max(.35,.9/s);g.stroke();
    // windows on the south face
    if(s>=2&&!big){let lo=0;for(let k=1;k<4;k++)if(b.p[k][1]<b.p[lo][1])lo=k;const a=b.p[lo],c=b.p[(lo+1)%4][1]<b.p[(lo+3)%4][1]?b.p[(lo+1)%4]:b.p[(lo+3)%4];const L=hyp(c[0]-a[0],c[1]-a[1]),n=Math.floor(L/3.2);
      g.fillStyle=wear<5&&!pl?"#6b5236":"#2b3a44";for(let k=1;k<n;k++){const t=k/n,x=a[0]+(c[0]-a[0])*t,y=a[1]+(c[1]-a[1])*t;g.fillRect(x-.5,y+off*.25,1,Math.min(1.4,off*.45))}
      // weather streaks and peeling paint under the windows
      if(wear%3===0){g.strokeStyle="rgba(70,58,44,.22)";g.lineWidth=.25;g.beginPath();for(let k=1;k<n;k+=2){const t=k/n+.04,x=a[0]+(c[0]-a[0])*t,y=a[1]+(c[1]-a[1])*t;g.moveTo(x,y+off*.25);g.lineTo(x+.1,y-.1)}g.stroke()}}
    // old roofs sag and sit a little crooked on their walls
    const rp=wear<22&&!big?b.p.map(([x,y],k)=>{const h=((b.i+k*7919)*2654435761)>>>0;return [x+((h%100)/100-.5)*.9,y+(((h>>8)%100)/100-.5)*.9]}):b.p;
    g.save();g.translate(0,off);g.fillStyle=roof;g.beginPath();tracePoly(g,rp);g.fill();g.strokeStyle=COL.ink;g.lineWidth=Math.max(.35,.9/s);g.stroke();
    if(s>=2&&!big)roofWear(g,rp,roof,wear,b,s);
    if(s>=1){const [a,b2,c2,d]=rp,long=b.w>=b.h;const m1=long?[(a[0]+d[0])/2,(a[1]+d[1])/2]:[(a[0]+b2[0])/2,(a[1]+b2[1])/2],m2=long?[(b2[0]+c2[0])/2,(b2[1]+c2[1])/2]:[(d[0]+c2[0])/2,(d[1]+c2[1])/2];
      g.fillStyle="rgba(255,235,200,.16)";g.beginPath();if(long){g.moveTo(a[0],a[1]);g.lineTo(b2[0],b2[1]);g.lineTo(m2[0],m2[1]);g.lineTo(m1[0],m1[1])}else{g.moveTo(a[0],a[1]);g.lineTo(d[0],d[1]);g.lineTo(m2[0],m2[1]);g.lineTo(m1[0],m1[1])}g.closePath();g.fill();
      // tile courses across the roof
      if(s>=2&&!big){g.strokeStyle="rgba(40,15,8,.28)";g.lineWidth=.18;const ux=(m2[0]-m1[0]),uy=(m2[1]-m1[1]),L=hyp(ux,uy);const n=Math.floor(L/.9);const ex=long?(a[0]-d[0])/2:(a[0]-b2[0])/2,ey=long?(a[1]-d[1])/2:(a[1]-b2[1])/2;
        g.beginPath();for(let k=1;k<n;k++){const t=k/n,x=m1[0]+ux*t,y=m1[1]+uy*t;g.moveTo(x-ex,y-ey);g.lineTo(x+ex,y+ey)}g.stroke()}
      g.strokeStyle=COL.ink;g.lineWidth=Math.max(.3,.6/s);g.beginPath();g.moveTo(m1[0],m1[1]);g.lineTo(m2[0],m2[1]);g.stroke();
      // a chimney
      if(!big&&b.area>40){const t=.3+(b.hue%5)*.1,x=m1[0]+(m2[0]-m1[0])*t,y=m1[1]+(m2[1]-m1[1])*t;g.fillStyle="#7d4030";g.fillRect(x-.6,y-.6,1.2,1.2);g.strokeStyle=COL.ink;g.lineWidth=.2;g.strokeRect(x-.6,y-.6,1.2,1.2)}}
    g.restore()}
}
// patched tiles, moss on the shady side, and here and there a hole with the rafters showing
function roofWear(g,p,roof,wear,b,s){const [p0,p1,p2,p3]=p,at=(u,v)=>[p0[0]*(1-u)*(1-v)+p1[0]*u*(1-v)+p2[0]*u*v+p3[0]*(1-u)*v,p0[1]*(1-u)*(1-v)+p1[1]*u*(1-v)+p2[1]*u*v+p3[1]*(1-u)*v];
  const quad=(u,v,du,dv)=>{const a=at(u,v),b_=at(u+du,v),c=at(u+du,v+dv),d=at(u,v+dv);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b_[0],b_[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath()};
  const r=mulberry(b.i*31+7);
  const np=wear%4+(wear<30?1:0);for(let i=0;i<np;i++){const u=.08+r()*.75,v=.08+r()*.75,du=.05+r()*.1,dv=.05+r()*.09;g.fillStyle=roof[0]==="#"?shade(roof,r()<.6?-.2:.08):"rgba(0,0,0,.15)";quad(u,v,du,dv);g.fill()}
  if(wear%5===0||wear<12){g.fillStyle="rgba(86,108,52,.38)";for(let i=0;i<2+wear%3;i++){const [x,y]=at(.1+r()*.8,.55+r()*.4);g.beginPath();g.ellipse(x,y,.6+r()*1.2,.4+r()*.8,r()*3,0,6.28);g.fill()}}
  if(wear<5&&!b.tag&&!PLOTB.get(b.i)){const u=.25+r()*.4,v=.2+r()*.4;g.fillStyle="#1d1611";quad(u,v,.18,.22);g.fill();g.strokeStyle="#6b5236";g.lineWidth=.3;g.beginPath();for(let k=1;k<4;k++){const a=at(u+.18*k/4,v),c=at(u+.18*k/4,v+.22);g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1])}g.stroke()}}
// Domkirken: grey stone, slate roofs, buttresses, a transept and a tall west tower with its spire
function drawCathedral(g,b,s){const r=b.a*D2R,c=Math.cos(r),sn=Math.sin(r),L=(u,v,h=0)=>[b.x+u*c-v*sn,b.y+u*sn+v*c+h*.4];
  const poly=(pts,fill,stroke)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke!==false){g.strokeStyle=COL.ink;g.lineWidth=Math.max(.3,.8/s);g.stroke()}};
  const rect=(u0,u1,v0,v1,h)=>[L(u0,v0,h),L(u1,v0,h),L(u1,v1,h),L(u0,v1,h)];
  const STONE="#b8b2a6",STONE2="#9d968a",SLATE="#4b5560",SLATE2="#5f6b77";
  // shadows: the body, then the long shadow of the spire
  g.fillStyle="rgba(40,30,20,.3)";const sh=(pts,h)=>pts.map(([x,y])=>[x+h*.45,y-h*.25]);
  poly(sh(rect(-20,26,-9,9),16),"rgba(40,30,20,.3)",false);poly(sh(rect(3,14,-15,15),16),"rgba(40,30,20,.3)",false);
  {const base=rect(-31,-19,-6,6,0),tip=L(-25,0,0);const tp=[tip[0]+68*.45,tip[1]-68*.25];g.fillStyle="rgba(40,30,20,.32)";g.beginPath();g.moveTo(base[0][0],base[0][1]);g.lineTo(base[1][0],base[1][1]);g.lineTo(tp[0],tp[1]);g.lineTo(base[3][0],base[3][1]);g.closePath();g.fill();
    poly(sh(base,34),"rgba(40,30,20,.3)",false)}
  // walls at ground level
  for(const q of [rect(-20,26,-9,9),rect(3,14,-15,15)])poly(q,STONE);
  {const apse=[];for(let k=0;k<=6;k++){const a=-Math.PI/2+k*Math.PI/6;apse.push(L(26+Math.cos(a)*6,Math.sin(a)*8))}poly(apse,STONE)}
  // buttresses along the aisles and the transept ends
  for(let u=-17;u<=24;u+=5.5){if(u>1&&u<16)continue;for(const v of [-1,1])poly(rect(u-.8,u+.8,v*9,v*10.8,0),STONE2)}
  for(const u of [3.4,13.6])for(const v of [-1,1])poly(rect(u-.7,u+.7,v*15,v*16.4,0),STONE2);
  // tall lancet windows on the south walls
  if(s>=1){g.fillStyle="#2d3a4a";for(let u=-14.2;u<=22;u+=5.5){if(u>1&&u<16)continue;const [x,y]=L(u,-9,0);g.beginPath();g.ellipse(x,y+1.2,.55,1.4,0,0,6.28);g.fill()}}
  // roofs: nave and chancel, then the transept across it, then the apse
  const ridge=(u0,u1,v,h,hr)=>{poly([L(u0,-v,h),L(u1,-v,h),L(u1,0,hr),L(u0,0,hr)],SLATE);poly([L(u0,0,hr),L(u1,0,hr),L(u1,v,h),L(u0,v,h)],SLATE2)};
  ridge(-20,26,9,15,24);
  {const t0=3,t1=14,v=15;poly([L(t0,-v,15),L(t1,-v,15),L((t0+t1)/2,-v+5,24),L((t0+t1)/2,0,24)],SLATE);poly([L((t0+t1)/2,0,24),L((t0+t1)/2,v-5,24),L(t1,v,15),L(t0,v,15)],SLATE2);
    poly([L(t0,-v,15),L((t0+t1)/2,-v+5,24),L((t0+t1)/2,v-5,24),L(t0,v,15)],SLATE2);poly([L(t1,-v,15),L((t0+t1)/2,-v+5,24),L((t0+t1)/2,v-5,24),L(t1,v,15)],SLATE)}
  {const tip=L(26,0,22);for(let k=0;k<6;k++){const a0=-Math.PI/2+k*Math.PI/6,a1=a0+Math.PI/6;poly([L(26+Math.cos(a0)*6,Math.sin(a0)*8,15),L(26+Math.cos(a1)*6,Math.sin(a1)*8,15),tip],k%2?SLATE:SLATE2)}}
  // crossing flèche
  {const fx=8.5,b0=[L(fx-1.2,-1.2,24),L(fx+1.2,-1.2,24),L(fx+1.2,1.2,24),L(fx-1.2,1.2,24)],t=L(fx,0,40);for(let k=0;k<4;k++)poly([b0[k],b0[(k+1)%4],t],k%2?SLATE2:SLATE)}
  // the tower: south face rising from the ground, belfry top, four pinnacles and the spire
  const T0=-31,T1=-19,TV=6,TH=34;
  poly([L(T0,-TV,0),L(T1,-TV,0),L(T1,-TV,TH),L(T0,-TV,TH)],STONE2);poly([L(T1,-TV,0),L(T1,TV,0),L(T1,TV,TH),L(T1,-TV,TH)],"#a8a194");
  if(s>=1){const [x,y]=L(-25,-TV,TH*.6);g.fillStyle="#2d3a4a";g.beginPath();g.ellipse(x,y,1.3,2.6,0,0,6.28);g.fill();const [cx,cy]=L(-25,-TV,TH*.85);g.fillStyle="#e8e0cc";g.beginPath();g.arc(cx,cy,1.3,0,6.28);g.fill();g.strokeStyle=COL.ink;g.lineWidth=.3;g.stroke();
    g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,cy+.9);g.moveTo(cx,cy);g.lineTo(cx+.7,cy);g.stroke();const [dx,dy]=L(-25,-TV,0);g.fillStyle="#3a2a1c";g.beginPath();g.ellipse(dx,dy+1,1.1,1.8,0,0,6.28);g.fill()}
  poly(rect(T0,T1,-TV,TV,TH),STONE);
  const oct=[];for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8;oct.push(L(-25+Math.cos(a)*5,Math.sin(a)*5,TH))}const sp=L(-25,0,80);
  for(let k=0;k<8;k++){const a=oct[k],b_=oct[(k+1)%8];poly([a,b_,sp],[SLATE,SLATE2,"#56616c","#6a7682"][(k+2)%4])}
  for(const [u,v] of [[T0+1,-TV+1],[T1-1,-TV+1],[T1-1,TV-1],[T0+1,TV-1]]){const b0=[L(u-.9,v-.9,TH),L(u+.9,v-.9,TH),L(u+.9,v+.9,TH),L(u-.9,v+.9,TH)],t=L(u,v,TH+9);for(let k=0;k<4;k++)poly([b0[k],b0[(k+1)%4],t],k%2?STONE2:STONE)}
  {const [x,y]=sp;g.strokeStyle="#c9a24a";g.lineWidth=.5;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+2.5);g.moveTo(x-.8,y+1.7);g.lineTo(x+.8,y+1.7);g.stroke()}}
const bH=b=>Math.min(8,3+Math.sqrt(b.area)*.22);
function nearWaterB(b){for(const [x,y] of b.p)if(clearance(x,y-8)>0||clearance(x+8,y)>0||clearance(x-8,y)>0)return true;return false}
let PLOTB=new Map();
function plotColours(){PLOTB=new Map();for(const p of W.plotList){const bz=S.biz[p.id];if(p.b)PLOTB.set(p.b.i,bz&&bz.owner?shade(HOUSES[bz.owner].col,-.15):"#7c6a52")}TCACHE.clear()}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>clamp(Math.round(k<0?v*(1+k):v+(255-v)*k),0,255);return `rgb(${f(r)},${f(g)},${f(b)})`}
const LS=[.5,1,2,4,8,16],TPX=512,TW=LS.map(v=>TPX/v);
function tile(level,i,j){const key=level+":"+i+":"+j;let t=TCACHE.get(key);if(t){t.used=FRAME;return t}
  const s=LS[level],T=TW[level],c=document.createElement("canvas");c.width=c.height=TPX;const g=c.getContext("2d");
  const x0=i*T,y1=(j+1)*T;g.setTransform(s,0,0,-s,-x0*s,y1*s);drawStatic(g,x0,j*T,x0+T,y1,s);
  t={c,used:FRAME};TCACHE.set(key,t);if(TCACHE.size>70){const old=[...TCACHE.entries()].sort((a,b)=>a[1].used-b[1].used).slice(0,20);for(const [k] of old)TCACHE.delete(k)}return t}
let FRAME=0,tileBudget=0;
function drawMap(){const need=CAM.z*DPR;let level=0;while(level<LS.length-1&&LS[level]*1.35<need)level++;const T=TW[level];
  const i0=Math.floor(wx(0)/T),i1=Math.floor(wx(VW)/T),j0=Math.floor(wy(VH)/T),j1=Math.floor(wy(0)/T);tileBudget=3;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){if((i+1)*T<X0||i*T>X1||(j+1)*T<Y0||j*T>Y1)continue;
    let t=TCACHE.get(level+":"+i+":"+j);if(!t&&tileBudget-->0)t=tile(level,i,j);
    if(t){t.used=FRAME;ctx.drawImage(t.c,sx(i*T),sy((j+1)*T),T*CAM.z+.6,T*CAM.z+.6);continue}
    // not drawn yet: borrow a coarser tile for this frame
    for(let l=level-1;l>=0;l--){const T2=TW[l],ii=Math.floor(i*T/T2),jj=Math.floor(j*T/T2),t2=TCACHE.get(l+":"+ii+":"+jj);if(!t2)continue;
      const k=TPX/T2,sxp=(i*T-ii*T2)*k,syp=((jj+1)*T2-(j+1)*T)*k;ctx.drawImage(t2.c,sxp,syp,T*k,T*k,sx(i*T),sy((j+1)*T),T*CAM.z+.6,T*CAM.z+.6);break}}}
// light from the time of day
// October: dark from about half past seven in the evening to six in the morning
function daylight(){if(S.spectate&&SPEC.rate>=24)return 1;const h=hourOf(S.t),[r,s]=sunTimes(S.t),dusk=s>22?.55:0;// summer nights never get fully dark
  if(h<r-1.4||h>s+1.5)return dusk;if(h<r)return Math.max(dusk,(h-(r-1.4))/1.4);if(h>s)return Math.max(dusk,(s+1.5-h)/1.5);return 1}
function drawWater(){const dl=daylight();ctx.fillStyle=COL.water;ctx.fillRect(0,0,VW,VH);
  drawWaves();
  if(false){ctx.strokeStyle=`rgba(220,235,235,${.05+.05*dl})`;ctx.lineWidth=1;const step=34,t=S.t/40;const x0=Math.floor(wx(0)/step)*step,x1=wx(VW),y0=Math.floor(wy(VH)/step)*step,y1=wy(0);
    ctx.beginPath();for(let x=x0;x<x1;x+=step)for(let y=y0;y<y1;y+=step){const h=((x*7+y*13)&255)/255;const ox=x+Math.sin(t*.7+h*9)*6,oy=y+Math.cos(t*.5+h*7)*4;if(clearance(ox,oy)<6)continue;const px=sx(ox),py=sy(oy),L=(4+h*5)*Math.min(2,CAM.z);ctx.moveTo(px-L,py);ctx.quadraticCurveTo(px,py-2,px+L,py)}ctx.stroke()}}
function drawShoals(){for(const s of W.shoals){if(s.d<.15)continue;const px=sx(s.x),py=sy(s.y),r=s.r*CAM.z;if(px<-r||px>VW+r||py<-r||py>VH+r)continue;
  const n=Math.round(10+s.d*14);for(let k=0;k<n;k++){const a=k*2.4+s.ph,rr=Math.sqrt((k+.5)/n)*r,tw=Math.sin(S.t/25+k*1.7);if(tw<.2)continue;ctx.fillStyle=`rgba(225,240,245,${.25*tw*s.d})`;
    const x=px+Math.cos(a+S.t/900)*rr,y=py+Math.sin(a+S.t/900)*rr;ctx.fillRect(x-1.2,y-.4,2.4,.8)}
  if(CAM.z>.7){ctx.fillStyle="rgba(235,225,190,.75)";ctx.font="italic 11px Georgia,serif";ctx.textAlign="center";ctx.fillText(`${s.n} ${"✦".repeat(Math.ceil(s.d*2.5))}`,px,py+r+12)}}}
function boatShape(b){const T=BOATS[b.type],L=T.len,B=T.beam;return [[L*.5,0],[L*.28,B*.5],[-L*.44,B*.46],[-L*.5,B*.3],[-L*.5,-B*.3],[-L*.44,-B*.46],[L*.28,-B*.5]]}
function drawBoat(b){const T=BOATS[b.type],z=CAM.z,px=sx(b.x),py=sy(b.y);if(px<-80||px>VW+80||py<-80||py>VH+80)return;
  // wake
  ctx.strokeStyle="rgba(235,240,240,.35)";for(const [x,y,t] of b.wake){const age=(S.t-t)/60;if(age>6)continue;const r=(T.beam*.5+age*2.2)*z;ctx.globalAlpha=Math.max(0,.6-age/10);ctx.lineWidth=1;ctx.beginPath();ctx.arc(sx(x),sy(y),r,0,6.28);ctx.stroke()}ctx.globalAlpha=1;
  ctx.save();ctx.translate(px,py);ctx.rotate(-b.h);const s=z;ctx.scale(s,s);
  const sh=boatShape(b);ctx.fillStyle="rgba(10,20,25,.35)";ctx.beginPath();sh.forEach(([x,y],i)=>i?ctx.lineTo(x+.8,y-.8):ctx.moveTo(x+.8,y-.8));ctx.fill();
  ctx.fillStyle=T.col;ctx.beginPath();sh.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.lineWidth=Math.max(.25,1/s);ctx.strokeStyle="#1a1210";ctx.stroke();
  // gunwale stripe, then a planked deck
  ctx.strokeStyle=T.trim||"#2f4f3c";ctx.lineWidth=.35;ctx.beginPath();sh.forEach(([x,y],i)=>i?ctx.lineTo(x*.93,y*.88):ctx.moveTo(x*.93,y*.88));ctx.closePath();ctx.stroke();
  ctx.fillStyle="#c49a62";ctx.beginPath();sh.forEach(([x,y],i)=>i?ctx.lineTo(x*.86,y*.78):ctx.moveTo(x*.86,y*.78));ctx.fill();
  if(s*T.beam>14){ctx.strokeStyle="rgba(90,60,30,.45)";ctx.lineWidth=.08;ctx.beginPath();for(let k=-3;k<=3;k++){const yy=k*T.beam*.11;ctx.moveTo(-T.len*.42,yy);ctx.lineTo(T.len*.38,yy)}ctx.stroke()}
  const L=T.len,B=T.beam;
  if(b.type==="liner"||b.type==="coaster"||b.type==="freighter"){ctx.fillStyle="#e6dcc6";ctx.fillRect(-L*.12,-B*.3,L*.3,B*.6);ctx.fillStyle="#efe6d2";ctx.fillRect(-L*.05,-B*.22,L*.12,B*.44);
    for(const fx of b.type==="liner"?[-.02,-.14]:[-.06]){ctx.fillStyle="#1b1b1b";ctx.beginPath();ctx.ellipse(L*fx,0,B*.16,B*.13,0,0,6.28);ctx.fill();ctx.fillStyle="#b8862f";ctx.fillRect(L*fx-B*.17,-B*.03,B*.34,B*.06)}
    ctx.fillStyle="#6a4c2c";for(const hx of [.32,-.3])ctx.fillRect(L*hx-L*.05,-B*.25,L*.1,B*.5)}
  else{ctx.fillStyle="#e9dfca";ctx.fillRect(-L*.22,-B*.3,L*.26,B*.6);ctx.fillStyle="#7a5a36";ctx.fillRect(-L*.22,-B*.3,L*.26,B*.08);
    ctx.fillStyle="#1b1b1b";ctx.beginPath();ctx.arc(-L*.06,0,Math.max(.45,B*.15),0,6.28);ctx.fill();ctx.strokeStyle="#c79a3a";ctx.lineWidth=.35;ctx.stroke();
    if(T.nets&&b.state==="fish"){ctx.strokeStyle="rgba(240,230,200,.7)";ctx.lineWidth=.25;ctx.setLineDash([.6,.5]);ctx.beginPath();ctx.arc(-L*.5,0,L*.45,Math.PI*.6,Math.PI*1.4);ctx.stroke();ctx.setLineDash([])}
    if(b.cargo&&cargoN(b)){const f=cargoN(b)/T.cap;ctx.fillStyle="#9cc3cf";for(let k=0;k<Math.ceil(f*6);k++)ctx.fillRect(L*.1+(k%3)*L*.07,-B*.22+Math.floor(k/3)*B*.24,L*.055,B*.18)}}
  // a mast with the sail furled on its boom, for everything bigger than a launch
  if(b.type==="schooner"){for(const mx of [L*.3,-L*.12]){ctx.strokeStyle="#5a3e22";ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(mx,0);ctx.lineTo(mx-L*.3,0);ctx.stroke();ctx.fillStyle="#d8ccb0";ctx.beginPath();ctx.ellipse(mx-L*.15,0,L*.15,.55,0,0,6.28);ctx.fill();ctx.strokeStyle="#1a1210";ctx.lineWidth=.12;ctx.stroke();ctx.fillStyle="#3b2a18";ctx.beginPath();ctx.arc(mx,0,.6,0,6.28);ctx.fill()}ctx.strokeStyle="#5a3e22";ctx.lineWidth=.3;ctx.beginPath();ctx.moveTo(L*.5,0);ctx.lineTo(L*.75,0);ctx.stroke()}
  if(T.len>=14&&!b.ship||b.type==="freighter"||b.type==="sloop"){const mx=L*.28;ctx.strokeStyle="#5a3e22";ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(mx,0);ctx.lineTo(mx-L*.28,0);ctx.stroke();ctx.fillStyle="#e8dcc0";ctx.beginPath();ctx.ellipse(mx-L*.14,0,L*.13,.45,0,0,6.28);ctx.fill();ctx.strokeStyle="#1a1210";ctx.lineWidth=.12;ctx.stroke();ctx.fillStyle="#3b2a18";ctx.beginPath();ctx.arc(mx,0,.5,0,6.28);ctx.fill()}
  if(b.guns){ctx.fillStyle="#b8862f";ctx.fillRect(L*.3,-.25,L*.12,.5);ctx.fillStyle="#1a1210";ctx.beginPath();ctx.arc(L*.3,0,.5,0,6.28);ctx.fill()}
  // running lights after dark: red to port, green to starboard
  if(daylight()<.5&&!b.lightsOff&&b.state!=="moored"){ctx.fillStyle="#ff4a3a";ctx.beginPath();ctx.arc(L*.15,B*.45,.45,0,6.28);ctx.fill();ctx.fillStyle="#5aff7a";ctx.beginPath();ctx.arc(L*.15,-B*.45,.45,0,6.28);ctx.fill();ctx.fillStyle="#fff4c8";ctx.beginPath();ctx.arc(L*.05,0,.4,0,6.28);ctx.fill()}
  if(b.type==="cutter"){ctx.fillStyle="#e8e2d6";ctx.fillRect(-L*.05,-B*.28,L*.25,B*.56);ctx.fillStyle="#c9a24a";ctx.beginPath();ctx.arc(L*.12,0,.8,0,6.28);ctx.fill();ctx.fillStyle="#b0432e";ctx.fillRect(-L*.48,-.6,1.4,1.2)}
  // owner pennant
  if(HOUSES[b.owner]){ctx.fillStyle=HOUSES[b.owner].col;ctx.beginPath();ctx.moveTo(-L*.48,0);ctx.lineTo(-L*.48-2.2,.7);ctx.lineTo(-L*.48-2.2,-.7);ctx.fill()}
  ctx.restore();
  if(b.owner==="you"&&z>.35){ctx.fillStyle="#f3deaa";ctx.strokeStyle="rgba(20,14,8,.8)";ctx.lineWidth=3;ctx.font="600 11px Georgia,serif";ctx.textAlign="center";ctx.strokeText(b.name,px,py-T.len*Math.max(z,.6)*.5-8);ctx.fillText(b.name,px,py-T.len*Math.max(z,.6)*.5-8)}}
// ---------- people: little top-down figures, a touch larger than life so they read on a phone ----------
const EXP=1.15;
const LOOK={fisher:{b:"#d9b23a",hat:"sou",hc:"#e8c440"},crew:{b:"#d9b23a",hat:"sou",hc:"#e8c440"},dock:{b:"#4f5f78",hat:"cap",hc:"#2a2622"},vendor:{b:"#8a4b2a",hat:"cap",hc:"#4a3020",apron:"#e9e0cc"},
  clerk:{b:"#2a2a2e",hat:"top",hc:"#1a1a1c"},server:{b:"#7a2f22",hat:null,apron:"#efe7d6"},yard:{b:"#3f4f5f",hat:"cap",hc:"#2a2622"},shop:{b:"#5b4a7a",hat:"bowler",hc:"#2a2420"},
  seeker:{b:"#7a705f",hat:"cap",hc:"#3a3228"},worker:{b:"#6f7a52",hat:"cap",hc:"#2e2a22"},home:{b:"#55524c",hat:"bowler",hc:"#2a2622"}};
const DRESS=["#7a3f5a","#3f5f7a","#6a4a2a","#2f4a3a","#8a5a3a","#4a3a5a"],SKIN=["#e9c9a6","#e3bd96","#d9b08a","#f0d3b4"];
// people stand upright, seen a little from the south like the houses: feet at (x,y)
function figure(x,y,hd,L,phase,walk,k,sel){const fs=Math.sin(hd),fc=Math.cos(hd);const face=fs<-.55?"down":fs>.55?"up":"side",flip=fc<0?-1:1;
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);const sw=walk?Math.sin(phase):0,lw=Math.max(.035,.8/k);ctx.lineWidth=lw;ctx.strokeStyle="#1a1210";ctx.lineJoin="round";
  ctx.fillStyle="rgba(20,14,8,.3)";ctx.beginPath();ctx.ellipse(.06,0,.32,.11,0,0,6.28);ctx.fill();
  if(sel){ctx.strokeStyle="#ffd56a";ctx.lineWidth=.06;ctx.beginPath();ctx.ellipse(0,0,.42,.15,0,0,6.28);ctx.stroke();ctx.strokeStyle="#1a1210";ctx.lineWidth=lw}
  if(face==="side")ctx.scale(flip,1);
  const bob=walk?Math.abs(sw)*.03:0;ctx.translate(0,-bob);
  // legs or skirt
  if(L.skirt){ctx.fillStyle="#2a221a";ctx.fillRect(-.1+sw*.06,-.12,.08,.12);ctx.fillRect(.02-sw*.06,-.12,.08,.12);
    ctx.fillStyle=L.skirt;ctx.beginPath();ctx.moveTo(-.17,-.88);ctx.lineTo(.17,-.88);ctx.lineTo(.27+(walk?sw*.03:0),-.1);ctx.lineTo(-.27-(walk?sw*.03:0),-.1);ctx.closePath();ctx.fill();ctx.stroke()}
  else{const tr=shadeC(L.b,-.45);ctx.fillStyle=tr;if(face==="side"){ctx.save();ctx.translate(0,-.85);ctx.rotate(sw*.45);ctx.fillRect(-.06,0,.12,.82);ctx.strokeRect(-.06,0,.12,.82);ctx.restore();ctx.save();ctx.translate(0,-.85);ctx.rotate(-sw*.45);ctx.fillRect(-.06,0,.12,.82);ctx.strokeRect(-.06,0,.12,.82);ctx.restore()}
    else{const l1=.82-Math.max(0,sw)*.1,l2=.82-Math.max(0,-sw)*.1;ctx.fillRect(-.15,-.85,.13,l1);ctx.strokeRect(-.15,-.85,.13,l1);ctx.fillRect(.02,-.85,.13,l2);ctx.strokeRect(.02,-.85,.13,l2)}
    ctx.fillStyle="#1a1410";if(face!=="side"){ctx.fillRect(-.16,-.05-Math.max(0,sw)*.1,.15,.06);ctx.fillRect(.02,-.05-Math.max(0,-sw)*.1,.15,.06)}}
  // arms behind the body when walking sideways
  const arm=(ox,a)=>{ctx.save();ctx.translate(ox,-1.36);ctx.rotate(a);ctx.fillStyle=shadeC(L.b,-.18);ctx.beginPath();ctx.roundRect(-.055,0,.11,.5,.05);ctx.fill();ctx.stroke();ctx.fillStyle=L.skin;ctx.beginPath();ctx.arc(0,.52,.05,0,6.28);ctx.fill();ctx.restore()};
  if(face==="side")arm(-.02,-sw*.5);else{arm(-.25,face==="down"?sw*.15:-sw*.15);arm(.25,face==="down"?-sw*.15:sw*.15)}
  // torso
  ctx.fillStyle=L.b;ctx.beginPath();ctx.roundRect(face==="side"?-.14:-.22,-1.42,face==="side"?.28:.44,.6,.09);ctx.fill();ctx.stroke();
  if(L.apron&&face!=="up"){ctx.fillStyle=L.apron;ctx.fillRect(face==="side"?.02:-.13,-1.2,face==="side"?.12:.26,.5)}
  if(face!=="up"&&!L.apron){ctx.strokeStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.moveTo(0,-1.38);ctx.lineTo(0,-.88);ctx.stroke();ctx.strokeStyle="#1a1210"}
  if(face==="side")arm(.02,sw*.5);
  // head
  ctx.fillStyle=L.skin;ctx.beginPath();ctx.arc(0,-1.6,.15,0,6.28);ctx.fill();ctx.stroke();
  if(face==="up"){ctx.fillStyle=L.hair;ctx.beginPath();ctx.arc(0,-1.6,.14,0,6.28);ctx.fill()}
  else{ctx.fillStyle=L.hair;ctx.beginPath();ctx.arc(face==="side"?-.03:0,-1.64,.14,Math.PI*1.05,Math.PI*1.95+(face==="side"?.5:0));ctx.fill();
    ctx.fillStyle="#1a1210";if(face==="down"){ctx.fillRect(-.07,-1.6,.03,.035);ctx.fillRect(.04,-1.6,.03,.035)}else ctx.fillRect(.07,-1.6,.03,.035)}
  const h=L.hat;ctx.fillStyle=L.hc||"#333";
  if(h==="sou"){ctx.beginPath();ctx.ellipse(0,-1.7,.27,.08,0,0,6.28);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,-1.72,.15,Math.PI,0);ctx.fill();ctx.stroke()}
  else if(h==="cap"){ctx.beginPath();ctx.arc(0,-1.68,.155,Math.PI,0);ctx.fill();ctx.stroke();ctx.fillRect(face==="side"?.05:-.12,-1.7,face==="side"?.17:.24,.05)}
  else if(h==="top"){ctx.fillRect(-.21,-1.75,.42,.05);ctx.fillRect(-.12,-2.05,.24,.31);ctx.strokeRect(-.12,-2.05,.24,.31)}
  else if(h==="bowler"){ctx.fillRect(-.2,-1.73,.4,.04);ctx.beginPath();ctx.arc(0,-1.73,.14,Math.PI,0);ctx.fill();ctx.stroke()}
  else if(h==="helmet"){ctx.beginPath();ctx.ellipse(0,-1.78,.16,.24,0,0,6.28);ctx.fill();ctx.stroke();ctx.fillStyle="#c9a24a";ctx.beginPath();ctx.arc(0,-1.75,.04,0,6.28);ctx.fill();ctx.fillStyle=L.hc;ctx.fillRect(-.2,-1.62,.4,.05)}
  else if(h==="bonnet"){ctx.beginPath();ctx.arc(face==="side"?-.03:0,-1.64,.18,Math.PI*.9,Math.PI*2.1);ctx.fill();ctx.stroke()}
  else if(h==="scarf"){ctx.beginPath();ctx.arc(0,-1.65,.165,Math.PI*.95,Math.PI*2.05);ctx.fill();ctx.stroke();ctx.fillRect(-.03,-1.5,.06,.12)}
  ctx.restore()}
function shadeC(hex,k){if(!hex||hex[0]!=="#")return hex;return shade(hex,k)}
function lookOf(p){if(p._look)return p._look;const base=LOOK[p.kind]||LOOK.home;const L=Object.assign({skin:SKIN[p.id%4],hair:["#3a2618","#7a5a30","#c9a35a","#2a1e14"][p.id%4]},base);
  if(p.fem){L.skirt=DRESS[p.id%6];L.b=p.kind==="fisher"||p.kind==="crew"?base.b:shade(DRESS[(p.id+2)%6],.1);if(!["sou"].includes(L.hat)){L.hat=p.id%2?"bonnet":"scarf";L.hc=["#efe6d2","#6a3a4a","#3a4a6a","#c9a24a"][p.id%4]}}
  return p._look=L}
function drawPeople(){if(CAM.z<.9)return;const k=CAM.z*EXP,Q=[],x0=wx(-10),x1=wx(VW+10),y0=wy(VH+10),y1=wy(-10);
  for(const p of W.people){if(p.state==="in"||p.state==="aboard")continue;if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;
    const walk=p.state==="walk"||p.state==="loiter"&&p.tx!==undefined&&hyp(p.tx-p.x,p.ty-p.y)>.5,off=(p.state==="walk"?p.lane*1.3:0),hd=p.hd||0;
    const x=sx(p.x+Math.sin(hd)*off),y=sy(p.y-Math.cos(hd)*off);const sel=S.sel&&S.sel.k==="person"&&S.sel.id===p.id;
    if(CAM.z<2.6){ctx.fillStyle=lookOf(p).b;ctx.beginPath();ctx.arc(x,y,Math.max(1.8,CAM.z*.7),0,6.28);ctx.fill();if(sel||p.emp==="you"){ctx.strokeStyle="#ffd56a";ctx.lineWidth=1;ctx.stroke()}continue}
    Q.push([y,()=>figure(x,y,hd,lookOf(p),S.t*1.6+p.id,walk,k,sel||p.emp==="you")])}
  for(const a of W.amb||[]){if(a.veh)continue;const off=a.lane*1.3,x=sx(a.x+Math.sin(a.hd)*off),y=sy(a.y-Math.cos(a.hd)*off);if(x<-20||x>VW+20||y<-20||y>VH+20)continue;
    if(CAM.z<2.6){ctx.fillStyle=lookOf(a).b;ctx.beginPath();ctx.arc(x,y,Math.max(1.8,CAM.z*.7),0,6.28);ctx.fill();continue}Q.push([y,()=>figure(x,y,a.hd,lookOf(a),S.t*1.6+a.id,true,k,false)])}
  Q.sort((a,b)=>a[0]-b[0]);for(const q of Q)q[1]()}
function drawMe(){const m=S.me;if(!m||m.inside||m.aboard)return;const px=sx(m.x),py=sy(m.y);const k=Math.max(CAM.z*EXP,9);
  const L=m.look||m._look||(m._look=m.fem?{b:"#3f6f8f",skirt:"#2f4f6a",hat:"scarf",hc:"#c9a24a",skin:"#f0d3b4",hair:"#7a4a24"}:{b:"#7a3a22",hat:"cap",hc:"#3a2a1a",skin:"#e9c9a6",hair:"#5a3a1e"});
  const walk=!!m.moving;
  // a soft gold pool of light marks you
  const g=ctx.createRadialGradient(px,py,0,px,py,k*1.1);g.addColorStop(0,"rgba(255,213,106,.35)");g.addColorStop(1,"rgba(255,213,106,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,k*1.1,0,6.28);ctx.fill();
  figure(px,py,m.hd||0,L,(m.walked||0)*2.4,walk,k,true);

}
// ---------- traffic at true scale ----------
function wheel(x,y,r,w){ctx.fillStyle="#1a1210";ctx.fillRect(x-r,y-w/2,r*2,w)}
function horse(x,phase){ctx.fillStyle="#6b4a2b";ctx.beginPath();ctx.ellipse(x,0,.95,.3,0,0,6.28);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(x+1.05,0,.32,.16,0,0,6.28);ctx.fill();ctx.stroke();
  ctx.fillStyle="#3a2618";ctx.fillRect(x-.2,-.05,1,.1);const s=Math.sin(phase)*.25;ctx.fillStyle="#4a3018";ctx.beginPath();ctx.ellipse(x+.55+s,-.27,.12,.06,0,0,6.28);ctx.ellipse(x+.55-s,.27,.12,.06,0,0,6.28);ctx.ellipse(x-.6-s,-.25,.12,.06,0,0,6.28);ctx.ellipse(x-.6+s,.25,.12,.06,0,0,6.28);ctx.fill()}
const VSC=1.7;
function drawVehicles(){if(CAM.z<.8)return;for(const v of W.veh.concat((W.amb||[]).filter(a=>a.veh))){if(v.hidden||(!v.path&&v.kind!=="tram"&&!v.task&&!v.veh))continue;const T=VEH[v.kind];const px=sx(v.x+Math.sin(v.h)*3),py=sy(v.y-Math.cos(v.h)*3);if(px<-60||px>VW+60||py<-60||py>VH+60)continue;
  ctx.save();ctx.translate(px,py);ctx.rotate(-v.h);ctx.scale(CAM.z*VSC,CAM.z*VSC);ctx.lineWidth=Math.max(.05,.8/CAM.z);ctx.strokeStyle="#1a1210";const ph=S.t*2+v.id;
  ctx.fillStyle="rgba(20,14,8,.3)";ctx.fillRect(-T.len/2+.25,-T.w/2+.25,T.len,T.w);
  if(v.kind==="cart"){horse(1.9,v.v>.2?ph:0);ctx.strokeStyle="#3a2618";ctx.beginPath();ctx.moveTo(.4,-.45);ctx.lineTo(1.1,-.3);ctx.moveTo(.4,.45);ctx.lineTo(1.1,.3);ctx.stroke();ctx.strokeStyle="#1a1210";
    wheel(-1,-.82,.55,.14);wheel(-1,.82,.55,.14);ctx.fillStyle=v.owner?HOUSES[v.owner].col:"#8a6a42";ctx.fillRect(-2.2,-.75,2.6,1.5);ctx.strokeRect(-2.2,-.75,2.6,1.5);
    ctx.strokeStyle="rgba(40,25,10,.5)";ctx.beginPath();for(let k=1;k<4;k++){ctx.moveTo(-2.2+k*.65,-.75);ctx.lineTo(-2.2+k*.65,.75)}ctx.stroke();
    if(v.load&&Object.keys(v.load).length||!v.owner&&v.id%2){ctx.fillStyle="#c9a97a";ctx.fillRect(-2,-.55,1.1,1.1);ctx.fillStyle="#a8743f";ctx.fillRect(-.85,-.5,.95,1);ctx.strokeStyle="#1a1210";ctx.strokeRect(-2,-.55,1.1,1.1)}
    ctx.fillStyle="#7a705f";ctx.beginPath();ctx.arc(.15,0,.22,0,6.28);ctx.fill();ctx.fillStyle="#2a2622";ctx.beginPath();ctx.arc(.15,0,.13,0,6.28);ctx.fill()}
  else if(v.kind==="wagon"){wheel(1.6,-.95,.45,.16);wheel(1.6,.95,.45,.16);wheel(-1.7,-.95,.55,.18);wheel(-1.7,.95,.55,.18);ctx.fillStyle="#3b3f44";ctx.fillRect(-2.75,-.9,5.5,1.8);ctx.strokeRect(-2.75,-.9,5.5,1.8);
    ctx.fillStyle="#8a6a3e";ctx.fillRect(-2.6,-.8,2.6,1.6);ctx.fillStyle="#c9a97a";for(let k=0;k<3;k++)ctx.fillRect(-2.45+k*.8,-.6,.65,.55),ctx.fillRect(-2.45+k*.8,.08,.65,.55);
    ctx.fillStyle="#5a5f66";ctx.beginPath();ctx.ellipse(1.5,0,1.05,.62,0,0,6.28);ctx.fill();ctx.stroke();ctx.fillStyle="#b8862f";ctx.fillRect(1.2,-.62,.12,1.24);ctx.fillRect(1.9,-.62,.12,1.24);
    ctx.fillStyle="#1a1a1a";ctx.beginPath();ctx.arc(2.1,0,.22,0,6.28);ctx.fill();ctx.fillStyle="#6b3f2a";ctx.fillRect(.1,-.8,.6,1.6);ctx.strokeRect(.1,-.8,.6,1.6)}
  else if(v.kind==="cab"){wheel(1.3,-.85,.45,.14);wheel(1.3,.85,.45,.14);wheel(-1.3,-.85,.55,.14);wheel(-1.3,.85,.55,.14);ctx.fillStyle="#1f1f26";ctx.beginPath();ctx.roundRect(-2.1,-.8,4.2,1.6,.4);ctx.fill();ctx.stroke();
    ctx.fillStyle="#3a3a46";ctx.fillRect(-1.3,-.65,1.9,1.3);ctx.fillStyle="#d9b23a";ctx.beginPath();ctx.arc(2.05,-.6,.12,0,6.28);ctx.arc(2.05,.6,.12,0,6.28);ctx.fill();ctx.fillStyle="#111";ctx.beginPath();ctx.arc(-1.75,0,.18,0,6.28);ctx.fill()}
  else if(v.kind==="tram"){ctx.fillStyle="#7a3b22";ctx.beginPath();ctx.roundRect(-5.5,-1.25,11,2.5,.6);ctx.fill();ctx.stroke();ctx.fillStyle="#e8dcbc";ctx.fillRect(-4.9,-.95,9.8,1.9);
    ctx.fillStyle="#6a3420";for(let k=0;k<6;k++)ctx.fillRect(-4.6+k*1.6,-.9,1.1,1.8);ctx.fillStyle="#2a2420";ctx.beginPath();ctx.arc(4.7,0,.3,0,6.28);ctx.fill();ctx.fillStyle="#b8862f";ctx.fillRect(-5.5,-.12,11,.24)}
  else if(v.kind==="bike"){ctx.strokeStyle="#1a1210";ctx.lineWidth=.12;ctx.beginPath();ctx.moveTo(-.7,0);ctx.lineTo(.6,0);ctx.stroke();ctx.fillStyle="#1a1210";ctx.fillRect(.15,-.06,.9,.12);ctx.fillRect(-.85,-.04,.35,.08);
    figure(0,0,0,{b:"#3a4a3a",hat:"cap",hc:"#2a2622",skin:"#e9c9a6"},ph*3,false,1,false)}
  ctx.restore();
  if(T.smoke&&v.v>.5&&rnd()<.05*S.speed)puff(v.x,v.y,.6,"#8a8a8a")}}
function puff(x,y,r,c){if(W.fx.length<400)W.fx.push({x,y,r,c,t:S.t,a:.5})}
function drawFx(){const wind=S.wx.wind*.04,wd=S.wx.dir*D2R;W.fx=W.fx.filter(f=>S.t-f.t<240);
  for(const f of W.fx){const age=(S.t-f.t)/240;const x=f.x+Math.sin(wd)*-age*60*wind*4,y=f.y+Math.cos(wd)*-age*60*wind*4;const r=(f.r+age*5)*CAM.z;
    ctx.fillStyle=f.c;ctx.globalAlpha=f.a*(1-age);ctx.beginPath();ctx.arc(sx(x),sy(y),Math.max(1,r),0,6.28);ctx.fill()}ctx.globalAlpha=1}
function drawAirship(){const A=W.air;if(!A||A.state==="out")return;const z=CAM.z,alt=A.state==="moored"?18:60;const px=sx(A.x),py=sy(A.y);
  ctx.fillStyle="rgba(20,20,20,.18)";ctx.beginPath();ctx.ellipse(sx(A.x+alt*.6),sy(A.y-alt*.6),28*z,8*z,-A.h,0,6.28);ctx.fill();
  ctx.save();ctx.translate(px,py-alt*z*.15);ctx.rotate(-A.h);ctx.scale(z,z);
  const g=ctx.createLinearGradient(0,-8,0,8);g.addColorStop(0,"#d8cdb4");g.addColorStop(.5,"#b9a987");g.addColorStop(1,"#7d6d52");ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,28,8,0,0,6.28);ctx.fill();
  ctx.strokeStyle="rgba(90,70,40,.6)";ctx.lineWidth=.4;for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(-26,k*2.2);ctx.quadraticCurveTo(0,k*2.6,26,k*2.2);ctx.stroke()}
  ctx.fillStyle="#7a3b22";ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(-33,7);ctx.lineTo(-30,0);ctx.lineTo(-33,-7);ctx.fill();
  ctx.fillStyle="#5a4128";ctx.fillRect(-6,-2,12,4);ctx.fillStyle="#c79a3a";const pr=S.t*3;for(const sy_ of [-9,9]){ctx.save();ctx.translate(-8,sy_);ctx.rotate(pr);ctx.fillRect(-2.5,-.3,5,.6);ctx.restore()}
  ctx.restore();if(A.state==="fly"&&rnd()<.1)puff(A.x-Math.cos(A.h)*26,A.y-Math.sin(A.h)*26,2,"#cfcfcf");
  // the mast
  const m=P("mast");ctx.strokeStyle="#4a3a28";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx(m.x),sy(m.y));ctx.lineTo(sx(m.x),sy(m.y)-14*z);ctx.stroke()}
function drawMapNames(){const z=CAM.z;ctx.textAlign="center";for(const [n,x,y,sz,water] of WD.labels){if(sz===2&&z>2.2||sz===1&&(z>4||z<.06)||sz===0&&(z<.6||z>6))continue;if(sz===2&&z<.04)continue;
    const px=sx(x),py=sy(y);if(px<-120||px>VW+120||py<-30||py>VH+30)continue;const f=water?`italic ${sz===2?17:sz===1?14:12}px Georgia,serif`:`600 ${sz===2?17:sz===1?14:11}px Georgia,serif`;ctx.font=f;
    const txt=water?n:n.toUpperCase().split("").join(String.fromCharCode(8202));ctx.lineWidth=3.5;ctx.strokeStyle=water?"rgba(20,40,50,.6)":"rgba(245,236,214,.75)";ctx.strokeText(txt,px,py);ctx.fillStyle=water?"#bfe0e6":"#2a1d12";ctx.fillText(txt,px,py)}}
function drawPlaces(){drawMapNames();if(CAM.z<.3||TITLE.on)return;ctx.textAlign="center";
  for(const p of Object.values(W.plc)){const px=sx(p.x),py=sy(p.y);if(px<-80||px>VW+80||py<-40||py>VH+40)continue;const bz=S.biz[p.id];
    if(p.kind==="plot"&&CAM.z<.7)continue;
    const label=p.kind==="plot"?(bz.owner?`${p.n}`:`${p.n} · for sale`):p.n;const col=p.kind==="plot"?(bz.owner?HOUSES[bz.owner].col:"#7d6c55"):"#9c3424";
    ctx.font=`${p.kind==="plot"?"italic ":"600 "}11px "Iowan Old Style",Palatino,Georgia,serif`;const w=ctx.measureText(label).width+14;
    ctx.shadowColor="rgba(0,0,0,.3)";ctx.shadowBlur=4;ctx.shadowOffsetY=1;ctx.fillStyle="rgba(243,236,220,.94)";ctx.beginPath();ctx.roundRect(px-w/2,py-8,w,16,5);ctx.fill();ctx.shadowColor="transparent";
    ctx.fillStyle=col;ctx.fillRect(px-w/2,py-5,2,10);ctx.fillStyle="#2b2219";ctx.fillText(label,px+1,py+3.8);
    if(p.qx!==undefined&&CAM.z>1&&p.kind!=="mast"){ctx.strokeStyle="rgba(243,222,170,.45)";ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(sx(p.qx),sy(p.qy),10*CAM.z,0,6.28);ctx.stroke();ctx.setLineDash([])}}}
let LAMPS=null;function setupLamps(){LAMPS=[];const seen=new Set();const put=(x,y)=>{const k=Math.round(x/12)+","+Math.round(y/12);if(seen.has(k)||isWater(x,y)||bldAt(x,y))return;seen.add(k);LAMPS.push([x,y])};
  for(const n of NODES){if(!n.car||n.e.length<3||isForest(n.x,n.y))continue;
    // a lamp on the corner, set back from the middle of the crossing, away from the streets
    let vx=0,vy=0;for(const e of n.e){const m=NODES[e.to],L=hyp(m.x-n.x,m.y-n.y)||1;vx+=(m.x-n.x)/L;vy+=(m.y-n.y)/L}let L=hyp(vx,vy);let ax,ay;if(L<.3){const e0=NODES[n.e[0].to],l0=hyp(e0.x-n.x,e0.y-n.y)||1;ax=-(e0.y-n.y)/l0;ay=(e0.x-n.x)/l0}else{ax=-vx/L;ay=-vy/L}
    put(n.x+ax*6+ay*3,n.y+ay*6-ax*3)}
  for(const k of ["pr","se","tk"])for(const l of ROADS[k]||[])for(let i=1;i<l.length;i++){const [ax,ay]=l[i-1],[bx,by]=l[i],L=hyp(bx-ax,by-ay);if(L<30)continue;const nx=-(by-ay)/L,ny=(bx-ax)/L;for(let d=22;d<L-10;d+=44){const s=(Math.floor(d/44)%2?1:-1)*6;put(ax+(bx-ax)*d/L+nx*s,ay+(by-ay)*d/L+ny*s)}}}
function drawLampPosts(){if(CAM.z<2.2||!LAMPS)return;const dark=1-daylight(),x0=wx(-10),x1=wx(VW+10),y0=wy(VH+10),y1=wy(-10),r=Math.max(1.2,CAM.z*.18);
  for(const [x,y] of LAMPS){if(x<x0||x>x1||y<y0||y>y1)continue;const px=sx(x),py=sy(y);ctx.fillStyle="rgba(20,14,8,.35)";ctx.beginPath();ctx.ellipse(px+r*2,py+r*.6,r*2.2,r*.8,0,0,6.28);ctx.fill();
    ctx.strokeStyle="#1a1410";ctx.lineWidth=Math.max(1,r*.6);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,py-r*7);ctx.stroke();ctx.fillStyle=dark>.3?"#ffd98a":"#3a3a36";ctx.beginPath();ctx.arc(px,py-r*7.6,r*1.3,0,6.28);ctx.fill();ctx.strokeStyle="#1a1410";ctx.lineWidth=1;ctx.stroke()}}
const NIGHT=document.createElement("canvas"),NG_=NIGHT.getContext("2d");
function drawNight(){const dl=daylight(),dark=1-dl;if(dark<.02)return;if(NIGHT.width!==cv.width||NIGHT.height!==cv.height){NIGHT.width=cv.width;NIGHT.height=cv.height}
  const g=NG_;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation="source-over";g.clearRect(0,0,NIGHT.width,NIGHT.height);g.fillStyle=`rgba(8,14,34,${.8*dark})`;g.fillRect(0,0,NIGHT.width,NIGHT.height);
  g.setTransform(DPR,0,0,DPR,0,0);g.globalCompositeOperation="destination-out";
  const lamp=(x,y,r,a)=>{const px=sx(x),py=sy(y);if(px<-r||px>VW+r||py<-r||py>VH+r)return;const gr=g.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(px-r,py-r,r*2,r*2)};
  const lr=Math.max(8,11*CAM.z);for(const [x,y] of LAMPS)lamp(x,y,lr,.7);
  for(const c of COPS)if(c.state!=="in")lamp(c.x,c.y,Math.max(8,7*CAM.z),.8);
  for(const b of S.boats.concat(W.npcShips,W.cutters||[]))if(b.state!=="away"&&!b.lightsOff)lamp(b.x,b.y,Math.max(8,BOATS[b.type].len*CAM.z*.8),.8);
  for(const p of Object.values(W.plc))lamp(p.x,p.y,Math.max(12,18*CAM.z),.45);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(NIGHT,0,0);ctx.restore();
  // warm glow on top
  if(CAM.z>.6){ctx.globalCompositeOperation="lighter";for(const [x,y] of LAMPS){const px=sx(x),py=sy(y);if(px<-5||px>VW+5||py<-5||py>VH+5)continue;ctx.fillStyle=`rgba(255,190,90,${.5*dark})`;ctx.fillRect(px-1.2,py-1.2,2.4,2.4)}ctx.globalCompositeOperation="source-over"}}
function drawSelection(){const s=S.sel;if(!s)return;
  if(s.k==="boat"){const b=boatById(s.id);if(!b||b.state==="away")return;const r=BOATS[b.type].len*.6*Math.max(CAM.z,.6)+6;ctx.strokeStyle="#ffd56a";ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.arc(sx(b.x),sy(b.y),r,0,6.28);ctx.stroke();ctx.setLineDash([]);
    if(b.path&&b.path.length){ctx.strokeStyle="rgba(255,213,106,.7)";ctx.lineWidth=1.5;ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(sx(b.x),sy(b.y));for(const [x,y] of b.path)ctx.lineTo(sx(x),sy(y));ctx.stroke();ctx.setLineDash([]);
      const e=b.path[b.path.length-1];ctx.beginPath();ctx.arc(sx(e[0]),sy(e[1]),5,0,6.28);ctx.stroke()}}
  if(s.k==="place"){const p=P(s.id);if(p.b){ctx.strokeStyle="#ffd56a";ctx.lineWidth=2;ctx.beginPath();p.b.p.forEach(([x,y],i)=>i?ctx.lineTo(sx(x),sy(y)):ctx.moveTo(sx(x),sy(y)));ctx.closePath();ctx.stroke()}}
  if(s.k==="bld"){const b=BLD[s.id];ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.beginPath();b.p.forEach(([x,y],i)=>i?ctx.lineTo(sx(x),sy(y)):ctx.moveTo(sx(x),sy(y)));ctx.closePath();ctx.stroke()}}
function drawWeather(){if(S.wx.w==="fair")return;const n=S.wx.w==="gale"?140:40;ctx.strokeStyle=`rgba(210,220,230,${S.wx.w==="gale"?.35:.18})`;ctx.lineWidth=1;ctx.beginPath();
  for(let i=0;i<n;i++){const x=((i*97.3+S.t*2.2*(1+i%3))%(VW+40))-20,y=((i*53.7+S.t*7)%(VH+40))-20;ctx.moveTo(x,y);ctx.lineTo(x-3,y+10)}ctx.stroke();
  if(S.wx.w==="gale"){ctx.fillStyle="rgba(60,70,80,.15)";ctx.fillRect(0,0,VW,VH)}}
function drawLighthouse(){const dark=1-daylight();if(dark<.15)return;const L=P("oksoy");if(!L)return;const a=S.t/9;const px=sx(L.x),py=sy(L.y),len=Math.max(VW,VH)*1.5;
  ctx.save();ctx.globalCompositeOperation="lighter";for(const off of [0,Math.PI]){const g=ctx.createRadialGradient(px,py,0,px,py,len);g.addColorStop(0,`rgba(255,230,160,${.35*dark})`);g.addColorStop(1,"rgba(255,230,160,0)");ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,len,-(a+off)-.06,-(a+off)+.06);ctx.closePath();ctx.fill()}
  ctx.fillStyle=`rgba(255,240,190,${dark})`;ctx.beginPath();ctx.arc(px,py,Math.max(2.5,CAM.z*3),0,6.28);ctx.fill();ctx.restore()}
let VIG=null;
function draw(){FRAME++;ctx.setTransform(DPR,0,0,DPR,0,0);drawWater();drawShoals();drawMap();
  for(const b of W.moor||[])drawBoat(b);for(const b of W.npcShips)drawBoat(b);for(const b of W.cutters||[])drawBoat(b);for(const b of S.boats)if(b.state!=="away")drawBoat(b);
  drawLampPosts();drawVehicles();drawPeople();drawDockers();drawCopsV();drawRoute();drawMe();drawFx();drawCloudShadows();drawSkyOverlay();drawSelection();drawPlaces();drawAirship();drawFog();drawNight();drawClouds();drawCones();drawSearchlights();drawLighthouse();drawPrecip();drawHoverRoute();bubblesStep();drawBubbles();drawEye();drawSeaEye();
  if(!VIG||VIG.w!==VW||VIG.h!==VH){const g=ctx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.75);g.addColorStop(0,"rgba(60,40,20,0)");g.addColorStop(1,"rgba(60,38,18,.38)");VIG={g,w:VW,h:VH}}ctx.fillStyle=VIG.g;ctx.fillRect(0,0,VW,VH);
  // smoke from funnels
  for(const b of S.boats.concat(W.npcShips))if(b.state!=="away"&&(Math.abs(b.v)>.4||b.state==="fish")&&rnd()<.25*Math.min(3,S.speed)){const T=BOATS[b.type];puff(b.x-Math.cos(b.h)*T.len*.08,b.y-Math.sin(b.h)*T.len*.08,T.beam*.25,T.len>25?"#5a5a5a":"#7a7a7a")}
  for(const id of ["p_smoke1","p_smoke2","p_can1","yard"]){const p=P(id),bz=S.biz[id];if((id==="yard"||bz&&bz.owner&&bz.w)&&rnd()<.1*Math.min(3,S.speed))puff(p.x,p.y,3,"#8b8478")}}
