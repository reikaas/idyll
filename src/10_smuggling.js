/* ================= SMUGGLING RUNS: Danish aquavit, dark water and the customs cutters ================= */
GOODS.contra={n:"Danish aquavit",u:"crates",b:0,c:"#8a5a2a"};
BOATS.cutter={n:"Customs cutter",len:24,beam:5,v:5,acc:.3,turn:15,cap:0,nets:0,crew:0,coal:0,price:0,col:"#3c4650",trim:"#c9a24a"};
BOATS.schooner={n:"Danish schooner",len:28,beam:6.5,v:3,acc:.1,turn:6,cap:0,nets:0,crew:0,coal:0,price:0,col:"#4a3426",trim:"#d8c8a0"};
const PATROL=[[800,-1800],[300,-2550],[-650,-3300],[1200,-3600],[2500,-3000],[600,-4600],[-950,-4700],[1900,-2200],[-300,-1900]];
const DROPS=[[2000,-5150,"Kinnskjæret"],[3600,-6400,"the Grønningen skerries"],[-1400,-5900,"Kjerregårdsbukta"],[-3700,-7400,"the Vågsbygd skerries"],[4700,-5000,"Kalvøy"]];
let PATROLW=null;const patrolPts=()=>PATROLW||(PATROLW=PATROL.map(([x,y])=>nearestWater(x,y,30)));
const seaLOS=(x0,y0,x1,y1)=>{const L=hyp(x1-x0,y1-y0),n=Math.ceil(L/15);for(let k=1;k<n;k++){const t=k/n;if(!isWater(x0+(x1-x0)*t,y0+(y1-y0)*t))return false}return true};
const nightNow=()=>{const h=hourOf(S.t);return h>=19.5||h<6};
function cuttersStep(gdt){const night=nightNow(),home=P("office");
  W.cutters=W.cutters||[];if(night&&W.cutters.length<2){const q=nearestWater(home.qx,home.qy,8);W.cutters.push({id:-900-W.cutters.length,type:"cutter",owner:"customs",name:W.cutters.length?"Toll II":"Toll I",x:q[0],y:q[1],h:-Math.PI/2,v:0,thr:0,rud:0,cargo:{},state:"idle",wake:[],crew:5,wp:W.cutters.length*4,beam:0,det:0,ship:true})}
  for(const c of W.cutters){
    if(!night&&c.state!=="chase"&&c.state!=="return"&&c.state!=="gone"){c.state="return";goToShip(c,home.qx,home.qy)}
    if(c.state==="return"&&!c.path){c.gone=true;continue}
    if(c.state==="idle"||c.state==="patrol"&&!c.path){const P_=patrolPts();c.wp=(c.wp+1+Math.floor(rnd()*3))%P_.length;c.state="patrol";goToShip(c,P_[c.wp][0],P_[c.wp][1])}
    if(c.state==="chase")cutterChase(c,gdt);
    shipStepC(c,gdt);c.beam=c.h+Math.sin(S.t/22+c.id)*1.1;cutterLook(c,gdt)}
  W.cutters=W.cutters.filter(c=>!c.gone)}
function goToShip(c,x,y){const p=seaPath(c.x,c.y,x,y,6);if(p){c.path=p;c.dest={k:"pt"}}else c.path=null}
function shipStepC(c,gdt){const T=BOATS.cutter,dm=gdt*MK;let tgt=0,rud=0;
  if(c.path&&c.path.length){const wp=c.path[0],dx=wp[0]-c.x,dy=wp[1]-c.y,d=hyp(dx,dy);if(d<20){c.path.shift();if(!c.path.length)c.path=null}const dh=normA((Math.atan2(dy,dx)-c.h)*R2D);rud=clamp(dh/25,-1,1);tgt=T.v*(c.state==="chase"?1:.6)*(Math.abs(dh)>70?.4:1)}
  c.v+=clamp(tgt-c.v,-T.acc*2*dm,T.acc*dm);c.h+=rud*T.turn*D2R*dm*(.3+.7*Math.abs(c.v)/T.v);const nx=c.x+Math.cos(c.h)*c.v*dm,ny=c.y+Math.sin(c.h)*c.v*dm;if(clearance(nx,ny)>3){c.x=nx;c.y=ny}else{c.v*=-.3;c.path=null}
  if(Math.abs(c.v)>.6&&(c.wk=(c.wk||0)+dm)>1.2){c.wk=0;c.wake.push([c.x-Math.cos(c.h)*10,c.y-Math.sin(c.h)*10,S.t]);if(c.wake.length>22)c.wake.shift()}}
// is that boat worth a look, and can we see it?
function suspectBoat(b){return b.owner==="you"&&b.state!=="away"&&((b.cargo.contra||0)>0||S.me&&S.me.noto>=4&&capAboard(b))}
function cutterLook(c,gdt){let best=null;if(c.cool>S.t){c.det=0;return}
  for(const b of S.boats){if(!suspectBoat(b))continue;const dx=b.x-c.x,dy=b.y-c.y,d=hyp(dx,dy);if(d>520)continue;
    const inBeam=d<460&&Math.abs(normA((Math.atan2(dy,dx)-c.beam)*R2D))<8,lit=!b.lightsOff&&d<300,close=d<70;if(!(inBeam||lit||close))continue;if(!seaLOS(c.x,c.y,b.x,b.y))continue;
    const v=(inBeam?1.4:0)+(lit?.8:0)+(close?1:0);best=b;if(c.state!=="chase"){c.det=Math.min(1,c.det+v*gdt/420);if(inBeam)c.beam=Math.atan2(dy,dx)}}
  if(!best&&c.state!=="chase")c.det=Math.max(0,c.det-gdt/700);
  if(c.det>=1&&c.state!=="chase"&&best){if(W.cutters.some(o=>o!==c&&o.state==="chase")){c.det=.8;return}c.state="chase";c.target=best.id;c.lost=0;c.repath=0;sfx("whistle");S.speed=Math.min(S.speed,1);toast(`🚨 The customs cutter ${c.name} has seen the ${best.name}! Lose her among the islands, or dump the crates.`,"bad")}
  if(S.me&&S.me.aboard)S.me.seaDet=Math.max(...W.cutters.map(o=>o.state==="chase"?1:o.det),0)}
function cutterChase(c,gdt){const b=boatById(c.target);if(!b||b.state==="away"||!suspectBoat(b)&&(b.cargo.contra||0)===0&&c.det<1.5){cutterGiveUp(c,b&&!(b.cargo.contra>0)?"They find nothing to chase you for.":"");return}
  const d=hyp(b.x-c.x,b.y-c.y);const see=seaLOS(c.x,c.y,b.x,b.y)&&(d<(b.lightsOff?380:700));c.beam=Math.atan2(b.y-c.y,b.x-c.x);
  if(!see||d>900){c.lost+=gdt;if(c.lost>300){cutterGiveUp(c,"The cutter's searchlight sweeps empty water. You've lost her.");return}}else{c.lost=0;c.last=[b.x,b.y]}
  if((c.repath-=gdt)<=0){c.repath=40;const [tx,ty]=c.last||[b.x,b.y];const p=seaPath(c.x,c.y,tx,ty,5);if(p)c.path=p}
  if(d<32)caughtAtSea(c,b)}
function cutterGiveUp(c,msg){c.state="patrol";c.path=null;c.det=0;c.target=null;if(msg)toast(msg,"good")}
function caughtAtSea(c,b){deed("caught");cutterGiveUp(c,"");for(const o of W.cutters)o.cool=S.t+2400,o.det=0,o.state=o.state==="chase"?"patrol":o.state;b.v=0;const q=b.cargo.contra||0;S.speed=Math.min(S.speed,1);
  UI.event={text:()=>`<h2>"Heave to, in the King's name!"</h2><p>The cutter ${c.name} comes alongside, searchlight full in your face. Customs officers with lanterns and carbines jump onto your deck.</p>${q?`<p>${q} crates of Danish aquavit sit in plain sight.</p>`:`<p>They search the hold and find nothing. Grumbling, they let you go.</p>`}`,
    opts:q?[["Submit: they'll fine you and take the crates",()=>{const f=Math.round(40+q*4);pay("you",f,"fine");delete b.cargo.contra;S.me.noto+=1;note(`Fined ${f} kr and the crates confiscated.`,"bad");if(S.job)S.job.failed=true}],
      ["Offer the officer a 'tip' (30 kr)",()=>{if(S.money<30){note("You don't have the money. They fine you double.","bad");pay("you",80+q*4,"fine");delete b.cargo.contra;S.me.noto+=1;return}S.money-=30;if(rnd()<.35+lvl("cha")*.06){note("He pockets the coins, looks at the stars and climbs back aboard. \"Fine night for fishing.\"","good")}else{pay("you",60+q*5,"fine");delete b.cargo.contra;S.me.noto+=2;note("Bribing a King's officer! They take the crates, your money and your name.","bad")}}],
      ["Ram her and run",()=>{b.dmg+=25;c.v=0;c.state="patrol";if(rnd()<.45+BOATS[b.type].v*.04){S.me.noto+=2;note("You shove her off and pour on coal. Shots crack past your funnel. You're away, but they'll know your boat.","good")}else{const f=Math.round(80+q*6);pay("you",f,"fine");delete b.cargo.contra;S.me.noto+=3;b.dmg+=20;note(`A volley into the wheelhouse ends it. Fined ${f} kr and the crates seized.`,"bad")}if(b.dmg>=100)sinkBoat(b)}]]
      :[["Wish them good night",()=>{}]]};UI.modal("event")}
function dumpContra(b){const q=b.cargo.contra||0;if(!q)return;delete b.cargo.contra;sfx("splash");toast(`${q} crates go over the side with a gurgle. Expensive, but now they've nothing on you.`);for(const c of W.cutters||[])if(c.target===b.id)c.det=.5;if(S.job&&!S.job.loaded2)S.job.failed=true}
/* ---------- the night-run jobs ---------- */
function offerRun(from){const m=S.me;if(S.job&&!S.job.done&&!S.job.failed){UI.event={text:()=>jobText(),opts:[["Right",()=>{}],["Give it up",()=>{S.job=null;m.noto=Math.max(0,m.noto);toast("They'll find someone else.")}]]};UI.modal("event");return}
  const h=hourOf(S.t);if(h>=1&&h<17){toast(from==="lodge"?"Come back at dusk. Runs are planned in the evening.":"\"After dark, friend.\"");return}
  const mine=S.boats.filter(b=>b.owner==="you"&&BOATS[b.type].cap>=3);if(!mine.length){toast("\"No boat, no job.\" Get yourself a boat first.");return}
  const [dx,dy,dn]=pick(DROPS),dest=from==="lodge"?pick(["cove","cove","voie"]):pick(["silo","voie","cove"]),q=from==="lodge"?rint(12,22):rint(8,16),per=from==="lodge"?8:6.5;
  const day=hourOf(S.t)>=17?dayOf(S.t)+1:dayOf(S.t);
  const job={from,drop:nearestWater(dx,dy,40),dn,dest,qty:q,pay:Math.round(q*per),until:day*DAY+6*3600,start:(hourOf(S.t)>=17?dayOf(S.t):dayOf(S.t)-1)*DAY+22*3600};
  UI.event={text:()=>`<h2>${from==="lodge"?"A run for the Brass Compass":"The man in the bowler hat"}</h2><p>${from==="lodge"?"The grey-bearded captain unrolls a chart and taps a skerry with his pipe.":"He leans in, smelling of tar and aniseed."}</p><p>"The Danish schooner <b>Dorthea</b> lies off <b>${dn}</b> from ten o'clock tonight. Take on <b>${q} crates</b> of aquavit and bring them to <b>${P(dest).n}</b> before first light. <b>${job.pay} kr</b> on delivery."</p><p class="dim">The customs cutters patrol at night with searchlights. Run without lights, keep islands between you and them, and if they get you in the beam, dump the crates or run.</p>`,
    opts:[["Take the job",()=>{S.job=job;note(`Night run accepted: ${q} crates from the Dorthea off ${dn} to ${P(dest).n} before 06:00. ${job.pay} kr.`,"good")}],["Not tonight",()=>{}]]};UI.modal("event")}
function jobText(){const j=S.job;return `<h2>Tonight's run</h2><p>Take on <b>${j.qty} crates</b> from the schooner <b>Dorthea</b> off <b>${j.dn}</b> (from 22:00), and land them at <b>${P(j.dest).n}</b> before 06:00 for <b>${j.pay} kr</b>.</p><p>${j.loaded?"✓ The crates are aboard.":"Not loaded yet."}</p>`}
function jobStep(){const j=S.job;if(!j||j.done||j.failed)return;
  if(S.t>=j.start-1800&&!W.npcShips.some(s=>s.type==="schooner")&&S.t<j.until-2*3600){W.npcShips.push({id:-800,type:"schooner",owner:"ship",name:"Dorthea",x:j.drop[0],y:j.drop[1],h:1.2,v:0,thr:0,rud:0,cargo:{},state:"moored",berth:[j.drop[0],j.drop[1]],wake:[],crew:0,ship:true,at:null,schooner:true});if(S.t-j.start<3600)toast("A sail without lights has been seen off "+j.dn+".")}
  if(S.t>j.until){j.failed=true;W.npcShips=W.npcShips.filter(s=>s.type!=="schooner");note(`Dawn, and the run is a failure. ${j.from==="lodge"?"The lodge":"The bowler hat"} won't be pleased.`,"bad");if(j.from==="lodge")S.ev.lodgeRep=(S.ev.lodgeRep||0)-1}}
function schoonerNear(b){return W.npcShips.find(s=>s.type==="schooner"&&hyp(s.x-b.x,s.y-b.y)<60)}
function loadContra(b){const j=S.job;if(!j)return;const room=BOATS[b.type].cap-cargoN(b);const q=Math.min(room,j.qty);if(q<=0){toast("No room in the hold.");return}
  b.cargo.contra=(b.cargo.contra||0)+q;j.loaded=true;if(q<j.qty){j.pay=Math.round(j.pay*q/j.qty);j.qty=q}sfx("thud");toast(`${q} crates of aquavit swung down into your hold. Now get them ashore unseen.`,"good");
  if(S.t-j.start>-3600)setTimeout(()=>{W.npcShips=W.npcShips.filter(s=>s.type!=="schooner")},4000)}
function deliverContra(b){const j=S.job;if(!j||!b.cargo.contra)return;if(b.at!==j.dest){toast(`This isn't the place. Land them at ${P(j.dest).n}.`);return}
  const q=b.cargo.contra;delete b.cargo.contra;const pay=Math.round(j.pay*Math.min(1,q/j.qty));S.money+=pay;sfx("coins");j.done=true;S.ev.runs=(S.ev.runs||0)+1;if(j.from==="lodge")S.ev.lodgeRep=(S.ev.lodgeRep||0)+1;S.me.noto+=rnd()<.3?1:0;
  deed("run");note(`Delivered ${q} crates. ${pay} kr in your hand, and a nod in the dark.${S.ev.runs===3?" The lodge is starting to trust you.":""}`,"good");S.job=null}
function smuggleButtons(b){if(!b||b.owner!=="you")return "";let h="";const j=S.job;
  if(nightNow()||b.lightsOff)h+=btn(b.lightsOff?"🌑 Lights out":"💡 Lights on",()=>{b.lightsOff=!b.lightsOff;toast(b.lightsOff?"Lanterns doused. Harder to see, for you too.":"Running lights lit.")},b.lightsOff?"on":"");
  if(j&&!j.loaded&&schoonerNear(b)&&Math.abs(b.v)<1.2)h+=btn("📦 Take on the crates",()=>loadContra(b),"pri");
  if(b.cargo.contra){if(b.state==="moored"&&j&&b.at===j.dest)h+=btn("📦 Land the crates",()=>deliverContra(b),"pri");h+=btn("🌊 Dump the crates",()=>dumpContra(b))}
  if(j&&!j.done&&!j.failed)h+=btn("🗺 Tonight's run",()=>{UI.event={text:()=>jobText(),opts:[["Right",()=>{}]]};UI.modal("event")});
  return h}
function drawSearchlights(){const dark=1-daylight();if(!W.cutters)return;ctx.save();ctx.globalCompositeOperation="lighter";
  for(const c of W.cutters){const px=sx(c.x),py=sy(c.y);const R=460*CAM.z;if(px<-R-50||px>VW+R+50||py<-R-50||py>VH+R+50)continue;const a=-c.beam;
    const g=ctx.createRadialGradient(px,py,0,px,py,R);const al=(.18+.3*dark)*(c.state==="chase"?1.3:1);g.addColorStop(0,`rgba(255,250,215,${al})`);g.addColorStop(1,"rgba(255,250,215,0)");ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,R,a-8*D2R,a+8*D2R);ctx.closePath();ctx.fill();
    if(c.det>.05&&c.state!=="chase"){ctx.globalCompositeOperation="source-over";ctx.fillStyle="#ffd56a";ctx.font="bold 14px Georgia";ctx.textAlign="center";ctx.fillText("?",px,py-18);ctx.globalCompositeOperation="lighter"}}
  ctx.restore()}
function drawSeaEye(){const m=S.me;if(!m||!m.aboard||!(m.seaDet>.05))return;const w=120,x=VW/2-w/2,y=110;ctx.fillStyle="rgba(28,20,12,.8)";ctx.beginPath();ctx.roundRect(x-26,y-12,w+34,24,12);ctx.fill();ctx.font="15px Georgia";ctx.textAlign="left";ctx.fillStyle="#f3deaa";ctx.fillText("🔦",x-21,y+5);
  ctx.fillStyle="#3a2816";ctx.fillRect(x,y-5,w,10);ctx.fillStyle=m.seaDet>=1?"#ff6a5a":"#ffd56a";ctx.fillRect(x,y-5,w*Math.min(1,m.seaDet),10)}
