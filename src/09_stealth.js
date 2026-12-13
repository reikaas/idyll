/* ================= SNEAKING: vision cones, detection, doors and locks ================= */
const CONE={day:{r:34,a:62},night:{r:22,a:48}};
function exposure(m){if(m.inside||m.aboard||m.sleeping)return 0;const night=daylight()<.5;let e=night?(nearLamp(m.x,m.y)?1:.38):1;if(W.sky)e*=(1-W.sky.fog*.45)*(1-W.sky.rain*.2);
  for(const c of COPS)if(c.state!=="in"&&c.state!=="home"&&hyp(c.x-m.x,c.y-m.y)<10)e=1;
  if(m.sneak)e*=.5;if(m.moving&&!m.sneak&&(m.chased||KEYS.has("ShiftLeft")||KEYS.has("ShiftRight")))e*=1.3;if(m.hood)e*=.8;return e}
function inCone(c,x,y){const night=daylight()<.5,K=night?CONE.night:CONE.day,dx=x-c.x,dy=y-c.y,d=hyp(dx,dy);if(d>K.r*1.6)return 0;
  if(d<2.5)return 1;const da=Math.abs(normA((Math.atan2(dy,dx)-c.hd)*R2D));if(da>K.a)return 0;return d<K.r?1:d<K.r*1.6?.4:0}
// what makes a constable care about you
function suspicious(m,c){return m.heat>=20||!!m.crime||!!MINI.open||(m.sneak&&hyp(c.x-m.x,c.y-m.y)<10)}
function copsSee(gdt){const m=S.me;let maxDet=0;
  for(const c of COPS){if(c.state==="in"||c.state==="home"){c.det=0;continue}if(c.state==="chase"){maxDet=1;continue}
    const v=inCone(c,m.x,m.y)*exposure(m);c.det=c.det||0;
    if(v>0&&suspicious(m,c)){c.det=Math.min(1,c.det+v*gdt/(daylight()>.5?180:240)*(m.heat>=35||m.crime||MINI.open?1.6:.7));c.seen={x:m.x,y:m.y,t:S.t}}
    else c.det=Math.max(0,c.det-gdt/400);
    if(c.det>=1){c.det=0;if(m.crime||MINI.open||m.heat>=35){m.heat=Math.min(100,m.heat+20);if(MINI.open)miniClose(false,"A constable's lantern swings your way!");startChase(c,MINI.open||m.crime?"Hoi! Get away from that door!":"I know you! Stop!")}
      else{say(c,"You there! What are you creeping about for?");m.heat=Math.min(100,m.heat+8);c.det=.45;c.inv={x:m.x,y:m.y,t:S.t}}}
    else if(c.det>.35&&c.state==="patrol"&&c.seen){c.inv={x:c.seen.x,y:c.seen.y,t:S.t}}
    maxDet=Math.max(maxDet,c.det)}
  m.det=maxDet;if(maxDet>.15&&S.speed>1){S.speed=1}}
// patrols pause at corners and look around; suspicious ones walk over to have a look
function copLook(c,gdt){if(c.inv&&c.state==="patrol"){const dx=c.inv.x-c.x,dy=c.inv.y-c.y,d=hyp(dx,dy);c.path=null;if(d>2){const s=1.1*gdt*MK;c.x+=dx/d*Math.min(s,d);c.y+=dy/d*Math.min(s,d);c.hd=Math.atan2(dy,dx)}
    else{c.hd+=gdt*.02;if(S.t-c.inv.t>240){c.inv=null;c.det=Math.max(0,c.det-.3)}}return true}
  if(c.state==="patrol"&&!c.path){c.pause=(c.pause||0)+gdt;c.hd+=Math.sin(S.t/40+c.id)*gdt*.02;if(c.pause<90)return true;c.pause=0}return false}
// doors: the point of the house nearest its street
function bDoor(b){if(b.door)return b.door;const n=nearestNode(b.x,b.y);let best=null,bd=1e9;
  for(let i=0;i<4;i++){const [ax,ay]=b.p[i],[cx,cy]=b.p[(i+1)%4];for(let t=.2;t<=.8;t+=.1){const x=ax+(cx-ax)*t,y=ay+(cy-ay)*t,d=n?hyp(n.x-x,n.y-y):0;if(d<bd){bd=d;best=[x,y]}}}return b.door=best}
function doorTarget(){const m=S.me;let best=null,bd=4.5;for(const b of bldNear(m.x,m.y,40)){if(b.tag||b.area>900||Object.values(W.plc).some(p=>p.b===b))continue;const d=bDoor(b);const dd=hyp(d[0]-m.x,d[1]-m.y);if(dd<bd){bd=dd;best=b}}return best}
/* ---------- the timing mini-game: picking locks and lifting purses ---------- */
const MINI={open:false};
function miniOpen(o){Object.assign(MINI,{open:true,pins:o.pins,done:0,a:0,dir:1,spd:o.spd||1.6,zone:o.zone,z0:0,fails:0,kind:o.kind,onDone:o.onDone,onFail:o.onFail,title:o.title,hint:o.hint,t0:performance.now(),limit:o.limit||0,taps:0});
  miniZone();S.speed=1;$("#mini").style.display="flex";$("#miniT").textContent=o.title;$("#miniH").textContent=o.hint;sfx("click")}
function miniZone(){MINI.z0=.15+Math.random()*.7-MINI.zone/2;MINI.z0=clamp(MINI.z0,.02,.98-MINI.zone)}
function miniClose(ok,msg){if(!MINI.open)return;MINI.open=false;$("#mini").style.display="none";if(msg)toast(msg,ok?"good":"bad")}
function miniTap(){if(!MINI.open)return;if(MINI.kind==="force"){MINI.taps++;sfx("thud");S.me.noise=(S.me.noise||0)+.35;if(MINI.taps>=MINI.pins){const f=MINI.onDone;miniClose(true);f()}return}
  const p=MINI.a;if(p>=MINI.z0&&p<=MINI.z0+MINI.zone){MINI.done++;sfx("click");if(MINI.done>=MINI.pins){const f=MINI.onDone;miniClose(true);f();return}MINI.spd*=1.12;miniZone()}
  else{MINI.fails++;sfx("scrape");S.me.noise=(S.me.noise||0)+.6;if(MINI.onFail&&MINI.onFail(MINI.fails)===false){miniClose(false)}}}
function miniStep(dt){if(!MINI.open)return;if(MINI.kind!=="force"){MINI.a+=MINI.dir*MINI.spd*dt*.55;if(MINI.a>1){MINI.a=1;MINI.dir=-1}if(MINI.a<0){MINI.a=0;MINI.dir=1}}
  if(MINI.limit&&performance.now()-MINI.t0>MINI.limit){const f=MINI.onFail;miniClose(false,MINI.kind==="force"?"The shutter won't give.":"Too slow.");if(f)f(99)}
  if(S.me.chased)miniClose(false);const c=$("#miniC"),g=c.getContext("2d"),W_=c.width,H_=c.height;g.clearRect(0,0,W_,H_);const cx=W_/2,cy=H_*.58,R=W_*.36;
  if(MINI.kind==="force"){g.fillStyle="#2a1d12";g.fillRect(20,cy-14,W_-40,28);g.fillStyle="#c9a24a";g.fillRect(20,cy-14,(W_-40)*MINI.taps/MINI.pins,28);g.strokeStyle="#f3deaa";g.strokeRect(20,cy-14,W_-40,28);
    g.fillStyle="#f3deaa";g.font="14px Georgia";g.textAlign="center";g.fillText(`${MINI.taps} / ${MINI.pins}`,cx,cy+44);return}
  const A0=Math.PI*1.1,A1=Math.PI*1.9,ang=t=>A0+(A1-A0)*t;
  g.lineWidth=16;g.strokeStyle="#3a2816";g.beginPath();g.arc(cx,cy,R,A0,A1);g.stroke();
  g.strokeStyle="#9cc06a";g.beginPath();g.arc(cx,cy,R,ang(MINI.z0),ang(MINI.z0+MINI.zone));g.stroke();
  g.lineWidth=2;g.strokeStyle="#f3deaa";g.beginPath();g.arc(cx,cy,R+10,A0,A1);g.stroke();
  // the lock body and the pick
  g.fillStyle="#b8862f";g.beginPath();g.arc(cx,cy,R*.55,0,6.28);g.fill();g.fillStyle="#1a1210";g.beginPath();g.arc(cx,cy-6,7,0,6.28);g.fill();g.fillRect(cx-3,cy-4,6,18);
  const a=ang(MINI.a);g.strokeStyle="#e8e2d6";g.lineWidth=3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(R+14),cy+Math.sin(a)*(R+14));g.stroke();
  for(let i=0;i<MINI.pins;i++){g.fillStyle=i<MINI.done?"#9cc06a":"#5a4128";g.beginPath();g.arc(cx-(MINI.pins-1)*11+i*22,cy+R*.75,7,0,6.28);g.fill()}}
/* ---------- the crimes, played rather than rolled ---------- */
function startBurglary(b){const m=S.me;b=b||doorTarget();if(!b){toast("Stand at a door first (the brass dots, when you sneak).");return}if(S.t-(S.robbed[b.i]||-1e9)<3*DAY){toast("They've barred this door since last time.");return}
  const tools=(m.inv.picks||0)>0?"picks":m.inv.crowbar?"crowbar":null;if(!tools){toast("You need lockpicks or a crowbar. The man in the bowler hat at Silokaia sells both, after nine.");return}
  const rich=W.people.some(p=>p.home===b.i&&hasT(p,"rich"))||b.area>260,shop=W.people.some(p=>p.shopB===b.i);m.noise=0;m.target=b.i;
  if(tools==="picks")miniOpen({kind:"lock",title:rich?"A good brass lock":shop?"A shop lock":"A cheap door lock",hint:"Tap when the pick is in the green. Misses make noise and can snap a pick.",
    pins:rich?5:shop?4:3,zone:clamp(.13+lvl("lock")*.025+lvl("agi")*.006,.1,.34),spd:rich?1.5:1.2,
    onDone:()=>{addXP("lock",1.5);startSearch(b,"picks")},onFail:f=>{addXP("lock",.25);if(Math.random()<.14){m.inv.picks--;sfx("snap");toast("Snap! The pick breaks.","bad");if(m.inv.picks<=0){delete m.inv.picks;return false}}wakeCheck(b,.5);return true}});
  else miniOpen({kind:"force",title:"Crowbar on the shutter",hint:"Tap fast! Every heave makes noise.",pins:9+(rich?4:0),zone:0,limit:4500+lvl("str")*300,onDone:()=>{addXP("str",.4);if(Math.random()<.25){delete m.inv.crowbar;toast("The crowbar bends. It's done for.")}startSearch(b,"crowbar")},onFail:()=>wakeCheck(b,1.5)})}
function residents(b){return W.people.filter(p=>p.home===b.i&&p.state==="in"&&p.atN===p.homeN).length+W.people.filter(p=>p.shopB===b.i&&p.state==="in").length}
function wakeCheck(b,mult){const m=S.me,n=residents(b);if(!n)return;if(Math.random()<n*.06*mult*(m.noise||0)/(1+lvl("stealth")*.2)){miniClose(false,"A lamp is lit inside. \"Who's there?!\"");m.crime=null;m.inside=false;m.heat=Math.min(100,m.heat+25);sfx("shout");crimeSeen(20,"run from a door")}}
function startSearch(b,tools){const m=S.me;m.crime={k:"burgle",b:b.i,t0:S.t,dur:260+Math.random()*200,tools};m.inside=true;m.path=null;sfx("creak");toast("You slip inside and search in the dark…")}
function crimeStep(gdt){const m=S.me,c=m.crime;if(!c||c.k!=="burgle")return;const b=BLD[c.b];
  if(Math.random()<residents(b)*.0005*(1+(m.noise||0))*gdt*(daylight()>.5?2:1)/(1+lvl("stealth")*.2)){m.crime=null;m.inside=false;m.heat=Math.min(100,m.heat+30);sfx("shout");toast("Floorboards creak upstairs. \"THIEF!\" You bolt.","bad");crimeSeen(25,"flee a house");return}
  if(S.t-c.t0<c.dur)return;m.crime=null;m.inside=false;S.robbed[b.i]=S.t;deed("burgle");addXP("stealth",.9);addXP("int",.2);
  const rich=W.people.some(p=>p.home===b.i&&hasT(p,"rich"))||b.area>260,shop=W.people.some(p=>p.shopB===b.i),mult=rich?3:1;
  const cash=+(Math.random()*6*mult+(shop?5:0)).toFixed(2);S.money+=cash;sfx("coins");const got=[];const n=1+Math.floor(Math.random()*(rich?3:2));
  for(let i=0;i<n;i++){const k=pick(rich?["silver","watch","candles","brooch","silver","ledger"]:["trinket","candles","tobacco","silver"]);addLoot(k);got.push(LOOT[k].n)}
  toast(`In and out: ${cash} kr, ${got.join(", ")}.`,"good");if(Math.random()<.25)crimeSeen(10,"climb out of a window")}
// a purse is easiest lifted from behind
function behind(p){const m=S.me,a=Math.atan2(m.y-p.y,m.x-p.x);return Math.abs(normA((a-(p.hd||0))*R2D))>105}
function pickpocket(p){const m=S.me;p=p||nearestMark(3);if(!p){toast("Get right up behind someone.");return}if(S.t-(p.picked||0)<DAY){toast("You've already lightened that one.");return}
  const bh=behind(p),easy=(hasT(p,"drunk")?.08:0)+(bh?.1:0)+(m.sneak?.04:0);
  miniOpen({kind:"lift",title:bh?"Fingers in the coat pocket…":"Face to face is risky…",hint:"Tap in the green, quick, before they walk off.",pins:hasT(p,"rich")?2:1,zone:clamp(.1+lvl("agi")*.015+lvl("stealth")*.02+easy-(hasT(p,"nosy")?.05:0),.06,.4),spd:2.2,limit:2600,
    onDone:()=>{if(hyp(p.x-m.x,p.y-m.y)>4){toast("They walked off before you could.");return}p.picked=S.t;deed("pick");addXP("agi",.4);addXP("stealth",.7);
      const cash=+(Math.random()*2.4*(hasT(p,"rich")?4:1)*(hasT(p,"miser")?1.8:1)+.2).toFixed(2);S.money+=cash;sfx("coins");let item="";if(Math.random()<.3){const k=pick(["watch","tobacco","trinket","brooch"]);addLoot(k);item=` and a ${LOOT[k].n}`}
      toast(`Lifted: ${cash} kr${item}.`,"good");if(!bh&&Math.random()<.3)crimeSeen(8,"lift a purse")},
    onFail:()=>{p.picked=S.t;say(p,hasT(p,"hothead")?"Oi! Thief! I'll break your fingers!":"Thief! THIEF!");sfx("shout");m.heat=Math.min(100,m.heat+15);crimeSeen(15,"try to pick a pocket");return false}})}
function drawCopsV(){if(CAM.z<.9)return;const k=CAM.z*EXP,dark=1-daylight(),m=S.me,show=dark>.3||m&&(m.sneak||m.heat>=20||m.crime);
  for(const c of COPS){if(c.state==="in")continue;const x=sx(c.x),y=sy(c.y);if(x<-200||x>VW+200||y<-200||y>VH+200)continue;
    if(CAM.z<2.6){ctx.fillStyle="#1f2a44";ctx.beginPath();ctx.arc(x,y,Math.max(2.4,CAM.z*.8),0,6.28);ctx.fill();ctx.strokeStyle=c.state==="chase"?"#ff6a5a":"#e8d9a0";ctx.lineWidth=1;ctx.stroke()}
    else figure(x,y,c.hd,c._look,S.t*(c.state==="chase"?3:1.6)+c.id,!!c.path||c.state==="chase"||!!c.inv,k,false);
    const mark=c.state==="chase"?"!":c.det>.3||c.inv?"?":null;if(mark){ctx.font="bold 16px Georgia";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#1a1210";const ty=y-Math.max(14,k*2.3)-6;ctx.strokeText(mark,x,ty);ctx.fillStyle=mark==="!"?"#ff6a5a":"#ffd56a";ctx.fillText(mark,x,ty)}}
  // doors you could try, when sneaking with tools
  if(m&&m.sneak&&(m.inv.picks||m.inv.crowbar)&&CAM.z>2){for(const b of bldNear(m.x,m.y,60)){if(b.tag||b.area>900)continue;const d=bDoor(b),px=sx(d[0]),py=sy(d[1]);const robbed=S.t-(S.robbed[b.i]||-1e9)<3*DAY;
    ctx.fillStyle=robbed?"rgba(120,110,100,.6)":W.people.some(p=>p.home===b.i&&hasT(p,"rich"))||b.area>260?"#ffd56a":"#c9a24a";ctx.beginPath();ctx.arc(px,py,Math.max(2.5,CAM.z*.45),0,6.28);ctx.fill();ctx.strokeStyle="#1a1210";ctx.lineWidth=1;ctx.stroke()}}}
function drawEye(){const m=S.me;if(!m||!(m.det>.05))return;const w=120,x=VW/2-w/2,y=110;ctx.fillStyle="rgba(28,20,12,.8)";ctx.beginPath();ctx.roundRect(x-26,y-12,w+34,24,12);ctx.fill();ctx.font="15px Georgia";ctx.textAlign="left";ctx.fillStyle="#f3deaa";ctx.fillText("👁",x-20,y+5);
  ctx.fillStyle="#3a2816";ctx.fillRect(x,y-5,w,10);ctx.fillStyle=m.det>.7?"#ff6a5a":"#ffd56a";ctx.fillRect(x,y-5,w*m.det,10)}

function drawCones(){if(CAM.z<.9||!S.me)return;const dark=1-daylight(),m=S.me,show=dark>.3||m.sneak||m.heat>=20||m.crime;if(!show)return;ctx.save();ctx.globalCompositeOperation=dark>.3?"lighter":"source-over";
  for(const c of COPS){if(c.state==="in")continue;const x=sx(c.x),y=sy(c.y);if(x<-200||x>VW+200||y<-200||y>VH+200)continue;
    if(show&&c.state!=="home"){const K=dark>.5?CONE.night:CONE.day,R=K.r*CAM.z,a=-c.hd;const g=ctx.createRadialGradient(x,y,0,x,y,R);const al=dark>.5?.22:.12;
      g.addColorStop(0,`rgba(255,214,120,${al})`);g.addColorStop(1,"rgba(255,214,120,0)");ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,R,a-K.a*D2R,a+K.a*D2R);ctx.closePath();ctx.fill();
      if(c.det>.05||c.state==="chase"){ctx.strokeStyle=c.state==="chase"?"rgba(255,90,70,.8)":`rgba(255,200,80,${.3+c.det*.6})`;ctx.lineWidth=1.5;ctx.stroke()}}
  }ctx.restore()}
