/* ================= WALKING BY TAP: routes you can see =================
   Tap or click where you want to go; double-tap to hurry. The route is planned along the streets, corners cut where
   you can see past them, and drawn as a lit trail with the time it will take. On a computer, hovering shows the route
   you would take before you click. */
const MV={vx:0,vy:0,lastTap:0,lastTapX:0,lastTapY:0,hover:null,hoverT:0};
const WALK=11,SNEAK=5.5;
// running: speed and wind both come from practice. Every stretch you run trains Running (and a little Agility and Constitution).
const runSpeed=()=>14+(S.me.sk.run||0)*1.1+lvl("agi")*.5;
const staminaMax=()=>6+lvl("con")*1.5+(S.me.sk.run||0)*2.2;// seconds of running on a full breath
// can a person stand here (a little room either side, so you don't brush through corners)?
const wet=(x,y)=>isWater(x,y)&&!onBridge(x,y)&&!onPier(x,y);
function walkable(x,y,inB){if(wet(x,y))return false;if(inB)return true;if(bldAt(x,y)||propBlock(x,y))return false;for(const [a,b] of [[.3,0],[-.3,0],[0,.3],[0,-.3]])if(bldAt(x+a,y+b))return false;return true}
function walkLOS(ax,ay,bx,by){const L=hyp(bx-ax,by-ay),n=Math.ceil(L/.6);for(let i=1;i<=n;i++){const t=i/n;if(!walkable(ax+(bx-ax)*t,ay+(by-ay)*t))return false}return true}
// the nearest spot a person could stand, for taps on roofs, water or clutter
function standNear(x,y,fx,fy){if(walkable(x,y))return [x,y];let best=null,bd=1e9;for(let r=1;r<=24;r+=1)for(let a=0;a<6.283;a+=.35){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(!walkable(px,py))continue;const d=r*4+hyp(px-fx,py-fy)*.05;if(d<bd){bd=d;best=[px,py]}}return best}
// plan a route without walking it (for the hover preview and for meWalkTo)
function planRoute(fx,fy,x,y){let end=standNear(x,y,fx,fy);if(!end){const n=nearestNode(x,y);if(!n)return null;end=[n.x,n.y]}[x,y]=end;
  if(hyp(x-fx,y-fy)<90&&walkLOS(fx,fy,x,y))return [[x,y]];const a=nearestNode(fx,fy),b=nearestNode(x,y);if(!a||!b||COMP[a.i]!==COMP[b.i])return null;
  const path=streetPath(a.i,b.i,false);if(!path)return null;const pts=path.map(i=>[NODES[i].x,NODES[i].y]);if(hyp(x-b.x,y-b.y)<60||walkLOS(b.x,b.y,x,y)||pts.length>1&&walkLOS(pts[pts.length-2][0],pts[pts.length-2][1],x,y))pts.push([x,y]);return smoothPath(fx,fy,pts)}
const routeLen=(fx,fy,p)=>{let L=0,cx=fx,cy=fy;for(const [x,y] of p){L+=hyp(x-cx,y-cy);cx=x;cy=y}return L};
function moveStep(dt){const m=S.me;if(!m||!S.speed)return;let I={mx:0,my:0,ml:0};
  if(m.path&&m.path.length&&!m.working&&!m.aboard&&!m.sleeping){let [tx,ty]=m.path[0];while(hyp(tx-m.x,ty-m.y)<(m.path.length>1?1.6:.4)){m.path.shift();if(!m.path.length)break;[tx,ty]=m.path[0]}
    if(!m.path.length){m.path=null;m.runRoute=false;const n=nearestNode(m.x,m.y);m.atN=n&&hyp(n.x-m.x,n.y-m.y)<6?n.i:null;UI.refresh(true)}
    else{const L=hyp(tx-m.x,ty-m.y);I={mx:(tx-m.x)/L,my:(ty-m.y)/L,ml:Math.min(1,L/1.2+.35)}}}
  if(m.sk.run==null)m.sk.run=0;const SM=staminaMax();if(m.stam==null)m.stam=SM;
  m.running=!!(m.path&&(m.runRoute||m.runMode||m.chased)&&!m.sneak&&!m.winded&&m.stam>0);
  if(m.running){m.stam-=dt*(m.chased?1.1:1);if(m.stam<=0){m.stam=0;m.winded=true;addXP("con",.12);toast(m.chased?"Out of breath! They're gaining…":"Out of breath. You slow to a walk.","bad");if(typeof say==="function")say(m,pick(["Hah… hah…","Need… a minute…","My lungs…"]))}}
  else{m.stam=Math.min(SM,m.stam+dt*(m.moving?.35:.8));if(m.winded&&m.stam>SM*.35)m.winded=false}
  const top=(m.sneak?SNEAK:m.running?runSpeed():WALK)*(m.energy<5?.6:1),tx=I.mx*top,ty=I.my*top,a=1-Math.exp(-(I.ml>.05?10:16)*dt);
  MV.vx+=(tx-MV.vx)*a;MV.vy+=(ty-MV.vy)*a;const sp=hyp(MV.vx,MV.vy);
  if(sp<.05){MV.vx=MV.vy=0;m.moving=false;return}
  m.moving=true;const inB=!!bldAt(m.x,m.y),ok=(x,y)=>walkable(x,y,inB);
  const dx=MV.vx*dt,dy=MV.vy*dt,ox=m.x,oy=m.y;let moved=false;
  if(ok(m.x+dx,m.y+dy)){m.x+=dx;m.y+=dy;moved=true}
  else for(const t of [.35,-.35,.7,-.7,1.05,-1.05]){const c=Math.cos(t),s=Math.sin(t),ex=(dx*c-dy*s)*.85,ey=(dx*s+dy*c)*.85;if(ok(m.x+ex,m.y+ey)){m.x+=ex;m.y+=ey;moved=true;break}}
  if(!moved){if(ok(m.x+dx,m.y)){m.x+=dx;MV.vy*=.5}else if(ok(m.x,m.y+dy)){m.y+=dy;MV.vx*=.5}else{MV.vx*=.3;MV.vy*=.3}}
  if(hyp(m.x-ox,m.y-oy)<sp*dt*.25)m.stuck=(m.stuck||0)+dt;else m.stuck=0;if(m.stuck>.8&&m.path){m.stuck=0;if(m.path.length>1)m.path.shift();else m.path=null}
  const want=Math.atan2(MV.vy,MV.vx);let d=want-(m.hd||0);while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;m.hd=(m.hd||0)+d*Math.min(1,dt*12);
  m.walked=(m.walked||0)+sp*dt;if(m.running){const d=hyp(m.x-ox,m.y-oy);addXP("run",d*.0028);addXP("agi",d*.0002);m.ranM=(m.ranM||0)+d}m.energy=Math.max(0,m.energy-sp*dt*(m.running?.004:.0012))}
// a double tap on the same spot means hurry
function tapRun(px,py){const now=performance.now(),dbl=now-MV.lastTap<380&&hyp(px-MV.lastTapX,py-MV.lastTapY)<40;MV.lastTap=now;MV.lastTapX=px;MV.lastTapY=py;return dbl}

// ---------- the lit trail ----------
function trail(pts,col,w,dash,flow,alpha){if(pts.length<2)return;ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
  ctx.globalAlpha=alpha;ctx.strokeStyle="rgba(20,14,8,.45)";ctx.lineWidth=w+4;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  ctx.strokeStyle=col;ctx.globalAlpha=alpha*.35;ctx.lineWidth=w+6;ctx.stroke();ctx.globalAlpha=alpha;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.lineDashOffset=-flow;ctx.stroke();ctx.restore()}
function drawRoute(){const m=S.me;if(!m||m.aboard||!m.path||!m.path.length)return;const t=performance.now()/1000,run=m.running,col=run?"#ff9a4a":"#ffd56a";
  const pts=[[sx(m.x),sy(m.y)]].concat(m.path.map(([x,y])=>[sx(x),sy(y)]));trail(pts,col,3,[2,9],t*(run?60:32),.95);
  for(let i=0;i<pts.length-1;i++){ctx.fillStyle=col;ctx.beginPath();ctx.arc(pts[i+1][0],pts[i+1][1],i===pts.length-2?0:2.5,0,6.28);ctx.fill()}
  const [ex,ey]=pts[pts.length-1],pr=1+.25*Math.sin(t*5);ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(ex,ey,11*pr,6*pr,0,0,6.28);ctx.stroke();ctx.fillStyle=col+"55";ctx.beginPath();ctx.ellipse(ex,ey,6,3.4,0,0,6.28);ctx.fill();
  // how long it will take, in town time
  const L=routeLen(m.x,m.y,m.path),mins=Math.max(1,Math.round(L/((run?runSpeed():m.sneak?SNEAK:WALK)*MK*60)));routeLabel(ex,ey,`${run?"running · ":""}${mins<60?mins+" min":Math.floor(mins/60)+" h "+mins%60+" min"}`)}
function routeLabel(x,y,txt){ctx.font="600 11px 'Iowan Old Style',Palatino,Georgia,serif";ctx.textAlign="center";const w=ctx.measureText(txt).width+12;ctx.fillStyle="rgba(31,42,51,.88)";ctx.beginPath();ctx.roundRect(x-w/2,y-30,w,17,8);ctx.fill();ctx.fillStyle="#f3ecdc";ctx.fillText(txt,x,y-18)}
// hovering with a mouse: a faint preview of the route you would take
function routeHover(e){if(e.pointerType!=="mouse"||e.buttons){MV.hover=null;return}MV.hx=e.clientX;MV.hy=e.clientY;MV.hoverAt=performance.now()}
function drawHoverRoute(){const m=S.me;if(!m||!S.started||m.aboard||m.working||m.sleeping||UI.open||CUT.on||MV.hx==null||CAM.z<1.2)return;const now=performance.now();if(now-(MV.hoverAt||0)>4000)return;
  const x=wx(MV.hx),y=wy(MV.hy);if(!MV.hover||hyp(MV.hover.x-x,MV.hover.y-y)>1.5&&now-MV.hoverT>140){MV.hoverT=now;const p=planRoute(m.x,m.y,x,y);MV.hover={x,y,p}}
  const p=MV.hover.p;if(!p){ctx.strokeStyle="rgba(226,113,92,.85)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(MV.hx-6,MV.hy-6);ctx.lineTo(MV.hx+6,MV.hy+6);ctx.moveTo(MV.hx+6,MV.hy-6);ctx.lineTo(MV.hx-6,MV.hy+6);ctx.stroke();return}
  if(m.path&&m.path.length)return;const pts=[[sx(m.x),sy(m.y)]].concat(p.map(([a,b])=>[sx(a),sy(b)]));trail(pts,"#f3ecdc",2,[3,7],0,.55);const [ex,ey]=pts[pts.length-1];
  ctx.strokeStyle="rgba(243,236,220,.8)";ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(ex,ey,9,5,0,0,6.28);ctx.stroke();const L=routeLen(m.x,m.y,p),mins=Math.max(1,Math.round(L/(WALK*MK*60)));routeLabel(ex,ey,mins+" min")}
