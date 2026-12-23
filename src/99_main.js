/* ================= INPUT ================= */
const ptrs=new Map();let drag=null,pinch=null;
function hitTest(px,py){const x=wx(px),y=wy(py),z=CAM.z;
  if(S.me&&!S.me.inside&&!S.me.aboard&&hyp(sx(S.me.x)-px,sy(S.me.y)-py)<16)return {k:"me"};
  const boats=S.boats.concat(W.npcShips).filter(b=>b.state!=="away");let best=null,bd=1e9;
  for(const b of boats){const d=hyp(b.x-x,b.y-y)*z,r=Math.max(14,BOATS[b.type].len*.55*Math.max(z,.6));if(d<r&&d-(b.owner==="you"?8:0)<bd){bd=d-(b.owner==="you"?8:0);best={k:"boat",id:b.id}}}
  if(best)return best;
  if(W.air&&W.air.state!=="out"&&hyp(W.air.x-x,W.air.y-y)<30)return {k:"air"};
  // place labels
  for(const p of Object.values(W.plc)){if(p.kind==="plot"&&CAM.z<.7)continue;const dx=sx(p.x)-px,dy=sy(p.y)-py;if(Math.abs(dx)<60&&Math.abs(dy)<11)return {k:"place",id:p.id}}
  if(z>=.9){let pb=null,pd=1e9;for(const p of W.people){if(p.state==="in"||p.state==="aboard")continue;const d=hyp(sx(p.x)-px,sy(p.y)-py);if(d<12&&d<pd){pd=d;pb=p}}if(pb)return {k:"person",id:pb.id}}
  if(z>=.45)for(const v of W.veh){if(v.hidden)continue;if(hyp(sx(v.x)-px,sy(v.y)-py)<12)return {k:"veh",id:v.id}}
  const b=bldAt(x,y);if(b){const pl=Object.values(W.plc).find(p=>p.b===b);return pl?{k:"place",id:pl.id}:{k:"bld",id:b.i}}
  if(wet(x,y))return {k:"water",x,y};return null}
function tap(px,py){if(S.spectate){specTap(px,py);return}if(S.me&&S.me.sleeping){wake();UI.refresh(true);return}const h=hitTest(px,py),s=S.sel;
  const run=tapRun(px,py),walk=(x,y)=>{if(S.me&&!S.me.aboard&&!S.me.working){meWalkTo(x,y,run);S.sel={k:"me"};S.follow=true;UI.refresh(true);return true}return false};
  if(h&&h.k==="bld"){if(walk(wx(px),wy(py)))return}
  if(!h&&!wet(wx(px),wy(py))){if(walk(wx(px),wy(py)))return}
  if(h&&h.k==="water"){const b=(s&&s.k==="boat"&&boatById(s.id))||(S.me&&S.me.aboard&&boatById(S.me.aboard));if(b&&b.owner==="you"&&!b.manual&&b.state!=="away"){
      // a tap near a quay moors there; in a shoal it fishes there
      const q=Object.values(W.plc).find(p=>p.qx!==undefined&&hyp(p.qx-h.x,p.qy-h.y)<35&&(p.kind!=="plot"||S.biz[p.id].owner==="you"));b.routine=null;
      if(q){goQuay(b,q.id);toast(`Heading for ${q.n}`)}else{const sh=shoalAt(h.x,h.y);if(sh&&BOATS[b.type].nets){goTo(b,{k:"shoal",i:sh.i},h.x,h.y);b.shoal=sh.i;toast(`Heading out to fish at ${sh.n}`)}else if(goTo(b,{k:"pt"},h.x,h.y)){}}
      W.fx.push({x:h.x,y:h.y,r:2,c:"#ffd56a",t:S.t,a:.9});UI.refresh(true);return}
    if(!b&&S.me&&!S.me.aboard&&standNear(h.x,h.y,S.me.x,S.me.y)&&walk(h.x,h.y))return;
    S.sel=null;S.follow=false;stopHelm();UI.refresh(true);return}
  if(h&&h.k==="boat"&&s&&s.k==="boat"&&s.id!==h.id)stopHelm();
  S.sel=h;if(!h){S.follow=false;stopHelm()}S.panelMin=false;UI.refresh(true)}
cv.addEventListener("pointerdown",e=>{if(CUT.on)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:hyp(a[0]-b[0],a[1]-b[1]),z:CAM.z};drag=null}else drag={x:e.clientX,y:e.clientY,cx:CAM.x,cy:CAM.y,moved:false,t:performance.now()}});
cv.addEventListener("pointermove",e=>{if(CUT.on)return;routeHover(e);if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()];const d=hyp(a[0]-b[0],a[1]-b[1]);zoomAt(clamp(pinch.z*d/pinch.d,.06,20),(a[0]+b[0])/2,(a[1]+b[1])/2);return}
  if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(hyp(dx,dy)>7)drag.moved=true;if(drag.moved){CAM.x=drag.cx-dx/CAM.z;CAM.y=drag.cy+dy/CAM.z;S.follow=false}}});
const endPtr=e=>{if(drag&&!drag.moved&&ptrs.size===1)tap(e.clientX,e.clientY);ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(!ptrs.size)drag=null};
cv.addEventListener("pointerup",endPtr);cv.addEventListener("pointercancel",e=>{ptrs.delete(e.pointerId);drag=null;pinch=null});
cv.addEventListener("contextmenu",e=>e.preventDefault());cv.addEventListener("wheel",e=>{e.preventDefault();if(CUT.on)return;zoomAt(clamp(CAM.z*Math.pow(1.0015,-e.deltaY),.06,20),e.clientX,e.clientY)},{passive:false});
function zoomMin(){return S.started&&S.me&&!S.me.aboard?.35:.06}
function zoomAt(z,px,py){CAM.man=performance.now();z=Math.max(z,zoomMin());const x=wx(px),y=wy(py);CAM.z=z;CAM.x=x-(px-VW/2)/z;CAM.y=y+(py-VH/2)/z}
const KEYS=new Set();
window.addEventListener("keydown",e=>{audioInit();if(e.target.tagName==="INPUT")return;const k=e.key.toLowerCase();if(CUT.on){e.preventDefault();cutKey(k);return}if(k==="n"&&!e.ctrlKey&&!e.metaKey){toggleMusic();return}
  if((e.ctrlKey||e.metaKey)&&k==="s"){e.preventDefault();saveGame();toast("Saved");return}if(e.ctrlKey||e.metaKey||e.altKey)return;
  KEYS.add(e.code);
  if(MINI.open&&(k===" "||k==="enter")){e.preventDefault();miniTap();return}
  if(k==="o"&&S.me&&S.me.aboard){const b=boatById(S.me.aboard);if(b){b.lightsOff=!b.lightsOff;toast(b.lightsOff?"Lights out":"Lights on");UI.refresh(true)}return}
  if(k==="c"&&S.me&&!S.me.aboard){S.me.sneak=!S.me.sneak;toast(S.me.sneak?"Sneaking":"Walking normally");UI.refresh(true);return}
  if(k===" "){e.preventDefault();S.speed=S.speed?0:(S.lastSpeed||1);if(S.speed)S.lastSpeed=S.speed;UI.top();return}
  if(k>="1"&&k<="9"){if(pickNumbered(+k-1))return;if(!UI.open&&k<="6"){useAbility(+k-1);return}return}
  if(k==="-"||k==="="||k==="+"){const L=[0,1,3,8,20],i=L.indexOf(S.speed);S.speed=L[clamp(i+(k==="-"?-1:1),0,4)];if(S.speed)S.lastSpeed=S.speed;UI.top();return}
  if(k==="m"){document.body.classList.toggle("nomap");try{localStorage.setItem("idyll-nomap",document.body.classList.contains("nomap")?"1":"")}catch(e){}return}
  if(k==="j"){UI.open==="journal"?UI.close():UI.modal("journal");return}
  if(k==="h"&&!(S.sel&&S.sel.k==="boat")&&!(S.me&&S.me.aboard)){UI.open==="house"?UI.close():UI.modal("house");return}
  if(k==="escape"){if(UI.open)UI.close();else{S.sel=null;stopHelm();UI.refresh(true)}return}
  if(k==="l"){UI.open==="ledger"?UI.close():UI.modal("ledger");return}if(k==="?"||k==="f1"){e.preventDefault();UI.modal("help");return}
  const b=S.sel&&S.sel.k==="boat"&&boatById(S.sel.id);
  if(k==="h"&&b&&b.owner==="you"){b.manual?stopHelm():startHelm(b);UI.refresh(true);return}
  if(k==="f"&&S.sel){S.follow=!S.follow;UI.refresh(true);return}
  if(k==="g"&&b&&b.owner==="you"){b.routine=null;stopHelm();goQuay(b,b.home);toast(`The ${b.name} is heading home`);return}
  if(e.code==="Tab"){e.preventDefault();const mine=S.boats.filter(o=>o.owner==="you"&&o.state!=="away");if(!mine.length)return;const i=mine.findIndex(o=>b&&o.id===b.id);const n=mine[(i+1)%mine.length];stopHelm();S.sel={k:"boat",id:n.id};CAM.x=n.x;CAM.y=n.y;UI.refresh(true);return}
  if(/^(Arrow|Key[WASDQE])/.test(e.code))e.preventDefault()});
window.addEventListener("keyup",e=>KEYS.delete(e.code));window.addEventListener("blur",()=>KEYS.clear());
function keysStep(dt){const kd=(...c)=>c.some(x=>KEYS.has(x));const helm=S.boats.find(b=>b.manual);
  const up=kd("KeyW","ArrowUp"),dn=kd("KeyS","ArrowDown"),lf=kd("KeyA","ArrowLeft"),rt=kd("KeyD","ArrowRight");
  if(helm){if(up||dn){helm.thr=clamp(helm.thr+(up?1:-1)*dt*.8,-.5,1);syncHelm()}helm.rud=lf?1:rt?-1:(HELM.r||0)}
  else{const s=480*dt/CAM.z;if(up)CAM.y+=s;if(dn)CAM.y-=s;if(lf)CAM.x-=s;if(rt)CAM.x+=s;if(up||dn||lf||rt)S.follow=false}
  if(kd("KeyQ"))zoomAt(clamp(CAM.z*Math.pow(.25,dt),.06,20),VW/2,VH/2);if(kd("KeyE"))zoomAt(clamp(CAM.z*Math.pow(4,dt),.18,20),VW/2,VH/2)}
// on-screen helm: a throttle lever and a wheel strip
const HELM={r:0};
function syncHelm(){const b=S.boats.find(o=>o.manual);if(!b)return;$("#thrK").style.bottom=`${(b.thr+.5)/1.5*100}%`;$("#thrV").textContent=b.thr>0?`ahead ${Math.round(b.thr*100)}%`:b.thr<0?`astern ${Math.round(-b.thr*200)}%`:"stop"}
function helmInput(){const th=$("#thr"),wh=$("#wheel");
  const thSet=e=>{const r=th.getBoundingClientRect();const v=clamp(1-(e.clientY-r.top)/r.height,0,1)*1.5-.5;const b=S.boats.find(o=>o.manual);if(b){b.thr=Math.abs(v)<.07?0:v;syncHelm()}};
  th.addEventListener("pointerdown",e=>{th.setPointerCapture(e.pointerId);thSet(e)});th.addEventListener("pointermove",e=>{if(e.buttons)thSet(e)});
  const whSet=e=>{const r=wh.getBoundingClientRect();HELM.r=-clamp(((e.clientX-r.left)/r.width-.5)*2.4,-1,1);$("#wheelK").style.left=`${(-HELM.r/2.4+.5)*100}%`;const b=S.boats.find(o=>o.manual);if(b)b.rud=HELM.r};
  wh.addEventListener("pointerdown",e=>{wh.setPointerCapture(e.pointerId);whSet(e)});wh.addEventListener("pointermove",e=>{if(e.buttons)whSet(e)});
  const rel=()=>{HELM.r=0;$("#wheelK").style.left="50%"};wh.addEventListener("pointerup",rel);wh.addEventListener("pointercancel",rel)}

/* ================= SAVE ================= */
let SAVEKEY="idyll2-slot1";
function saveGame(quiet){if(!S||!S.started)return;try{fogSave();const people=W.people.map(p=>p.emp&&p.emp!=="npc"?[p.id,p.emp,p.kind,p.job,p.boat||null]:null).filter(Boolean);
  storeSet(SAVEKEY,JSON.stringify({meta:saveMeta(),S:Object.assign({},S,{sel:null,follow:false}),people,cam:CAM,shoals:W.shoals.map(s=>s.d)}))}catch(e){if(!quiet)toast("Couldn't save: "+e.message)}}
function loadGame(){try{const d=JSON.parse(storeGet(SAVEKEY)||"null");if(!d)return false;S=d.S;S.sel=null;
  for(const b of S.boats){b.manual=false;b.crew=0;b.wake=[];if(b.state==="move"&&b.dest){const d=b.dest;b.state="idle";if(d.k==="quay")goQuay(b,d.id);else if(d.k==="exit")voyage(b,d.port,d.back);else if(d.k==="shoal")goShoal(b,W.shoals[d.i])}}
  return d}catch(e){console.error(e);return false}}

function loadSlot(key){SAVEKEY=key;const d=loadGame();if(!d)return false;econInit();if(S.fac)worldRestore();else worldInit();growApply(true);if(d.cam)Object.assign(CAM,d.cam);if(d.shoals)d.shoals.forEach((v,i)=>{if(W.shoals[i])W.shoals[i].d=v});
    for(const [id,emp,kind,job,boat] of d.people){const p=W.people[id];if(!p)continue;p.emp=emp;p.kind=kind;p.job=job;p.boat=boat}
    // rebuild the cached street path in progress etc.
    for(const p of W.people){p.state="in";p.atN=p.homeN;const n=NODES[p.homeN];p.x=n.x;p.y=n.y;p.next=0}
    if(S.me){S.me.path=null;if(S.me.working){S.me.working=false}if(S.me.aboard&&!boatById(S.me.aboard)?.owner==="you")S.me.aboard=null;if(S.me.aboard){const b=boatById(S.me.aboard);if(!b||b.owner!=="you"){S.me.aboard=null;const n=NODES[P("fiske").node];S.me.x=n.x;S.me.y=n.y}}if(S.me.sleeping){S.me.sleeping=false;S.speed=1}}
    S.robbed=S.robbed||{};if(S.me){S.me.inv=S.me.inv||{};S.me.heat=S.me.heat||0;S.me.chased=false;S.me.crime=null;for(const k of Object.keys(SKILL))if(S.me.sk[k]===undefined)S.me.sk[k]=0}
    S.started=!!S.me;if(S.started)toast(`Welcome back. ${dateStr(S.t)}, ${clockStr(S.t)}.`)
  return S.started}
/* ================= START ================= */
let last=0;
function loop(ts){const dt=Math.min(.1,(ts-(last||ts))/1000);last=ts;if(TITLE.on)titleDrift(dt);if(S&&S.wx){skyStep(dt);if(!S.spectate||SPEC.rate<=SEASON_DAYS*24)applySeason()}if(CUT.on)cutStep(dt);
  if(S.spectate){specStep(dt);specRender()}
  if((W.ownDirty||W.growDirty)&&ts-(W.ownT||0)>1500){W.ownDirty=W.growDirty=false;W.ownT=ts;growApply();plotColours()}
  if(S.started){if(!CUT.on)keysStep(dt);moveStep(dt);if(S.speed)simStep(dt);miniStep(dt);audioStep(dt);musicTick();if(ts-(W.lifeT||0)>500){W.lifeT=ts;errandsStep();fogStep();voiceStep()}if(S.speed){famStep(dt*60*S.speed);dockStep(dt*60*S.speed)}
    if(!S.sel&&S.me&&!S.me.aboard&&S.follow!==false){}
    if(S.follow&&!CUT.on){const s=S.sel||{k:"me"};const o=s.k==="me"?(S.me.aboard?boatById(S.me.aboard):S.me):s.k==="boat"?(boatById(s.id)||W.npcShips.find(b=>b.id===s.id)):s.k==="person"?W.people[s.id]:s.k==="veh"?W.veh.find(v=>v.id===s.id):null;if(o&&o.state!=="away"){CAM.x+=(o.x-CAM.x)*Math.min(1,dt*4);CAM.y+=(o.y-CAM.y)*Math.min(1,dt*4)}}
    // smart zoom: close on you on foot, pulling back with the size and speed of your boat; your own zooming wins for a while
    if(!CUT.on&&S.follow&&S.me&&(!S.sel||S.sel.k==="me"||S.me.aboard&&S.sel.k==="boat"&&S.sel.id===S.me.aboard)&&performance.now()-(CAM.man||0)>10000){const b=S.me.aboard&&boatById(S.me.aboard);
      const tz=b?clamp(380/(BOATS[b.type].len*5+Math.abs(b.v)*45),1.2,10):S.me.chased?11:16;CAM.z=Math.exp(lerp(Math.log(CAM.z),Math.log(tz),Math.min(1,dt*1.2)))}
    CAM.x=clamp(CAM.x,X0,X1);CAM.y=clamp(CAM.y,Y0,Y1)}
  draw();specOverlay();if(S.started){UI.refresh();if(ts-(W.mmT||0)>250){W.mmT=ts;drawMinimap()}}requestAnimationFrame(loop)}
function boot(){resize();addEventListener("resize",resize);
  STORE.onSync=()=>{if(!S.started){titleOpen();return}const d=JSON.parse(storeGet(SAVEKEY)||"null");if(!d)return;
    UI.event={text:()=>`<h2>A newer game</h2><p>Your account has a more recent saved game than this browser (${dateStr(d.S.t)}, ${clockStr(d.S.t)}). Load it?</p>`,opts:[["Load the newer game",()=>location.reload()],["Keep playing this one",()=>saveGame(true)]]};UI.modal("event")};
  $("#cut .skip").onclick=()=>{if(CUT.armed&&performance.now()-CUT.armed<1500)cutEnd(true);else{CUT.armed=performance.now();toast("Tap again to skip")}};
  $("#cut .sb").addEventListener("click",()=>{});
  setupPlaces();setupShoals();setupLamps();setupProps();setupHarbours();
  newGame();econInit();setupPeople();setupTraffic();setupCops();setupMoorings();worldInit();S.started=false;specInit();
  titleOpen();
  growApply(true);plotColours();spawnShip("freighter","tangen",15);
  helmInput();
  document.querySelectorAll("#speeds button").forEach(b=>b.onclick=()=>{S.speed=+b.dataset.s;if(S.speed)S.lastSpeed=S.speed;UI.top()});
  $("#bLedger").onclick=()=>UI.open==="ledger"?UI.close():UI.modal("ledger");
  $("#bFleet").onclick=()=>{const mine=S.boats.filter(o=>o.owner==="you"&&o.state!=="away");if(!mine.length){toast("You don't own a boat yet.");return}const cur=S.sel&&S.sel.k==="boat"?mine.findIndex(o=>o.id===S.sel.id):-1;const n=mine[(cur+1)%mine.length];stopHelm();S.sel={k:"boat",id:n.id};CAM.x=n.x;CAM.y=n.y;if(CAM.z<1.2)CAM.z=1.8;UI.refresh(true)};
  $("#bHelp").onclick=()=>UI.modal("help");$("#bSnd").innerHTML=SND_ICON(AU.muted);$("#bSnd").onclick=()=>{audioInit();toggleMute()};document.addEventListener("pointerdown",audioInit,{passive:true});$("#bHouse").onclick=()=>UI.open==="house"?UI.close():UI.modal("house");$("#bMap").onclick=()=>{document.body.classList.toggle("nomap");try{localStorage.setItem("idyll-nomap",document.body.classList.contains("nomap")?"1":"")}catch(e){}};try{if(localStorage.getItem("idyll-nomap"))document.body.classList.add("nomap")}catch(e){}
  $("#abil").onclick=e=>{const b=e.target.closest("button[data-ab]");if(b)useAbility(+b.dataset.ab)};const _meClick=()=>{if(!S.me)return;S.sel={k:"me"};S.follow=true;if(CAM.z<10)CAM.z=16;CAM.man=0;UI.refresh(true)};
  $("#mini").addEventListener("pointerdown",e=>{e.preventDefault();if(e.target.id==="miniX"){miniClose(false,"You back away.");return}miniTap()});
  $("#modal").addEventListener("click",e=>{if(e.target.id==="modal")UI.close()});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)saveGame(true)});
  UI.refresh(true);requestAnimationFrame(loop)}
boot();
