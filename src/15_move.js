/* ================= MOVING ABOUT, the Beyond the Vale way =================
   Direct control in real time: WASD / arrows (Shift runs), a thumb-stick on touch screens (double-tap and hold to run),
   or a gamepad's left stick. You speed up and slow down quickly, slide along walls and round corners, and the camera
   follows. Tapping a far street still walks you there along the roads. */
const MV={vx:0,vy:0,stick:null,sx:0,sy:0,kx:0,ky:0,lastTap:0,run:false,touch:matchMedia("(pointer:coarse)").matches,pad:null,padPrev:{}};
const WALK=11,RUN=19,SNEAK=5.5;
function stickPos(){const R=clamp(Math.min(VW,VH)*.12,40,62),pn=$("#panel"),ab=$("#abil");let bot=12;
  if(pn&&pn.classList.contains("show")&&innerWidth<700)bot+=pn.offsetHeight+6;if(ab&&ab.style.display!=="none"&&innerWidth<700)bot+=ab.offsetHeight+10;
  return {R,x:R+26,y:VH-bot-R-18}}
const canWalk=()=>S.started&&S.me&&!S.me.aboard&&!S.me.working&&!S.me.sleeping&&!CUT.on&&!UI.open&&!MINI.open;
function moveInput(){let mx=0,my=0;const k=KEYS;
  if(k.has("KeyD")||k.has("ArrowRight"))mx++;if(k.has("KeyA")||k.has("ArrowLeft"))mx--;if(k.has("KeyW")||k.has("ArrowUp"))my++;if(k.has("KeyS")||k.has("ArrowDown"))my--;
  let run=k.has("ShiftLeft")||k.has("ShiftRight");
  if(MV.stick!=null){const p=stickPos(),dx=MV.kx-MV.sx,dy=MV.ky-MV.sy,l=hyp(dx,dy);if(l>6){const f=Math.min(1,l/p.R);mx=dx/l*f;my=-dy/l*f}if(MV.run)run=true}
  const g=padPoll();if(g){mx+=g.lx;my-=g.ly;if(g.run)run=true}
  const ml=hyp(mx,my);if(ml>1){mx/=ml;my/=ml}return {mx,my,ml:Math.min(1,ml),run}}
// can a person stand here (a little room either side, so you don't brush through corners)?
function walkable(x,y,inB){if(isWater(x,y)&&!onBridge(x,y))return false;if(inB)return true;if(bldAt(x,y)||propBlock(x,y))return false;for(const [a,b] of [[.3,0],[-.3,0],[0,.3],[0,-.3]])if(bldAt(x+a,y+b))return false;return true}
function walkLOS(ax,ay,bx,by){const L=hyp(bx-ax,by-ay),n=Math.ceil(L/.6);for(let i=1;i<=n;i++){const t=i/n;if(!walkable(ax+(bx-ax)*t,ay+(by-ay)*t))return false}return true}
function moveStep(dt){const m=S.me;if(!m||!S.speed)return;let I=canWalk()?moveInput():{mx:0,my:0,ml:0,run:false};m.running=I.run&&I.ml>.2;
  // following a tapped route: steer for the next point with the same feet as the stick
  if(I.ml<=.05&&m.path&&m.path.length&&!m.working&&!m.aboard&&!m.sleeping){let [tx,ty]=m.path[0];while(hyp(tx-m.x,ty-m.y)<(m.path.length>1?1.6:.4)){m.path.shift();if(!m.path.length)break;[tx,ty]=m.path[0]}
    if(!m.path.length){m.path=null;const n=nearestNode(m.x,m.y);m.atN=n&&hyp(n.x-m.x,n.y-m.y)<6?n.i:null;UI.refresh(true)}
    else{const L=hyp(tx-m.x,ty-m.y);I={mx:(tx-m.x)/L,my:(ty-m.y)/L,ml:Math.min(1,L/1.2+.35),run:!!m.chased,route:true}}}
  if(I.ml>.05&&!I.route){m.path=null;m.inside=false;if(S.sel&&S.sel.k!=="me"&&!MV.keepSel){}S.follow=true;if(!S.sel||S.sel.k==="me")S.sel={k:"me"};CAM.man=0}
  const top=(m.sneak?SNEAK:I.run||m.chased?RUN+lvl("agi")*.4:WALK)*(m.energy<5?.6:1),tx=I.mx*top,ty=I.my*top,a=1-Math.exp(-(I.ml>.05?12:16)*dt);
  MV.vx+=(tx-MV.vx)*a;MV.vy+=(ty-MV.vy)*a;const sp=hyp(MV.vx,MV.vy);
  if(sp<.05){MV.vx=MV.vy=0;if(!m.path)m.moving=false;return}
  m.moving=true;const inB=!!bldAt(m.x,m.y),ok=(x,y)=>walkable(x,y,inB);
  // try straight on, then glance off at growing angles, then slide along one axis
  const dx=MV.vx*dt,dy=MV.vy*dt,ox=m.x,oy=m.y;let moved=false;
  if(ok(m.x+dx,m.y+dy)){m.x+=dx;m.y+=dy;moved=true}
  else for(const t of [.35,-.35,.7,-.7,1.05,-1.05]){const c=Math.cos(t),s=Math.sin(t),ex=(dx*c-dy*s)*.85,ey=(dx*s+dy*c)*.85;if(ok(m.x+ex,m.y+ey)){m.x+=ex;m.y+=ey;moved=true;break}}
  if(!moved){if(ok(m.x+dx,m.y)){m.x+=dx;MV.vy*=.5}else if(ok(m.x,m.y+dy)){m.y+=dy;MV.vx*=.5}else{MV.vx*=.3;MV.vy*=.3}}
  if(I.route){if(hyp(m.x-ox,m.y-oy)<sp*dt*.25)m.stuck=(m.stuck||0)+dt;else m.stuck=0;if(m.stuck>.8&&m.path){m.stuck=0;if(m.path.length>1)m.path.shift();else m.path=null}}
  const want=Math.atan2(MV.vy,MV.vx);let d=want-(m.hd||0);while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;m.hd=(m.hd||0)+d*Math.min(1,dt*14);
  m.walked=(m.walked||0)+sp*dt;m.energy=Math.max(0,m.energy-sp*dt*(m.running?.004:.0012));const n=nearestNode(m.x,m.y);m.atN=n&&hyp(n.x-m.x,n.y-m.y)<6?n.i:null}

// ---------- the thumb-stick ----------
function stickDown(e){if(e.pointerType!=="touch"||!canWalk())return false;MV.touch=true;const p=stickPos();if(hyp(e.clientX-p.x,e.clientY-p.y)>p.R*1.9)return false;
  MV.stick=e.pointerId;MV.sx=p.x;MV.sy=p.y;MV.kx=e.clientX;MV.ky=e.clientY;const now=performance.now();MV.run=now-MV.lastTap<320;if(MV.run)toast("Running");MV.downT=now;
  if(S.sel&&S.sel.k==="me")S.panelMin=true;return true}
function stickMove(e){if(e.pointerId!==MV.stick)return false;MV.kx=e.clientX;MV.ky=e.clientY;return true}
function stickUp(e){if(e.pointerId!==MV.stick)return false;MV.stick=null;MV.run=false;if(performance.now()-MV.downT<220)MV.lastTap=performance.now();return true}
function drawStick(){if(!MV.touch||!(canWalk()||SK.on&&!SK.over&&!SK.turn.on))return;const p=stickPos(),on=MV.stick!=null;ctx.save();
  ctx.fillStyle=on?"rgba(243,236,220,.28)":"rgba(243,236,220,.16)";ctx.strokeStyle="rgba(243,236,220,.55)";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.x,p.y,p.R,0,6.283);ctx.fill();ctx.stroke();
  ctx.fillStyle="rgba(243,236,220,.45)";for(let i=0;i<4;i++){const a=i*Math.PI/2,r=p.R*.78;ctx.save();ctx.translate(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);ctx.rotate(a);ctx.beginPath();ctx.moveTo(4,0);ctx.lineTo(-3,-4);ctx.lineTo(-3,4);ctx.closePath();ctx.fill();ctx.restore()}
  let kx=p.x,ky=p.y;if(on){const dx=MV.kx-p.x,dy=MV.ky-p.y,l=hyp(dx,dy),c=Math.min(l,p.R*.8);if(l>0){kx+=dx/l*c;ky+=dy/l*c}}
  ctx.fillStyle=MV.run&&on?"#ffd56a":"#f3ecdc";ctx.shadowColor="rgba(0,0,0,.35)";ctx.shadowBlur=6;ctx.beginPath();ctx.arc(kx,ky,p.R*.42,0,6.283);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle="#2b2219";ctx.lineWidth=1.2;ctx.stroke();
  ctx.font="600 9px 'Iowan Old Style',Palatino,Georgia,serif";ctx.textAlign="center";ctx.fillStyle="rgba(243,236,220,.85)";ctx.strokeStyle="rgba(0,0,0,.4)";ctx.lineWidth=2.2;const t="MOVE · DOUBLE-TAP TO RUN";ctx.strokeText(t,p.x+6,p.y+p.R+14);ctx.fillText(t,p.x+6,p.y+p.R+14);ctx.restore()}

// ---------- gamepads: left stick moves, ✕ □ △ ○ are actions 1–4, Options opens the journal ----------
let PAD_BLOCKED=false;
function padPoll(){if(PAD_BLOCKED||!navigator.getGamepads)return null;let gs;try{gs=navigator.getGamepads()||[]}catch(e){PAD_BLOCKED=true;return null}const g=[...gs].find(x=>x&&x.connected);if(!g)return null;
  const dz=(x,y,d)=>{const l=hyp(x,y);if(l<d)return [0,0];const k=Math.min(1,(l-d)/(1-d))/l;return [x*k,y*k]};const [lx,ly]=dz(g.axes[0]||0,g.axes[1]||0,.18);
  const b=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.35)),pr=i=>{const v=b(i),was=MV.padPrev[i];MV.padPrev[i]=v;return v&&!was};
  if(UI.open){for(let i=0;i<4;i++)if(pr(i)){if(i===1){UI.close();continue}pickNumbered(i)}if(pr(9))UI.close()}
  else if(CUT.on){if(pr(0))cutKey("enter");if(pr(1))cutKey("escape")}
  else{[0,2,3,1].forEach((bi,i)=>{if(pr(bi))useAbility(i)});if(pr(9))UI.modal("journal");if(pr(12))S.speed=Math.min(20,[0,1,3,8,20][[0,1,3,8,20].indexOf(S.speed)+1]||20);if(pr(13)){const L=[0,1,3,8,20];S.speed=L[Math.max(0,L.indexOf(S.speed)-1)]}}
  return {lx,ly,run:b(6)||b(7)||b(10)}}
