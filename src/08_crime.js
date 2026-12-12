/* ================= NIGHT, THE LAW AND CRIME ================= */
// characters: traits shape how people react, what they carry and what they say
const TRAITS={nosy:{n:"nosy",wit:1.6},deaf:{n:"hard of hearing",wit:.35},drunk:{n:"fond of drink",wit:.6,loot:.8},rich:{n:"well off",loot:3},miser:{n:"a miser",loot:1.8},pious:{n:"pious"},gossip:{n:"a gossip"},
  hothead:{n:"hot-headed",fight:1.5},superstitious:{n:"superstitious"},honest:{n:"honest to a fault",wit:1.3},romantic:{n:"a romantic"},tired:{n:"always tired",wit:.8}};
function giveTraits(p){const r=mulberry(p.id*977+13);const keys=Object.keys(TRAITS);const n=r()<.4?2:1;p.traits=[];for(let i=0;i<n;i++){const k=keys[Math.floor(r()*keys.length)];if(!p.traits.includes(k))p.traits.push(k)}
  if(p.kind==="clerk"||p.kind==="shop"&&r()<.3)p.traits.push("rich");p.mood=Math.floor(r()*3)}
const hasT=(p,t)=>p.traits&&p.traits.includes(t);
const LINES={
  fisher:["Herring's running off Dvergsøya.","Gale coming, mark my words.","Forty years on the water, and still wet.","Tidemand pays like a miser."],
  crew:["Another day, another wet boot.","Captain's in a mood."],dock:["Coal dust in my bread again.","The import steamer's late.","Mind your back, lad!"],
  vendor:["Fresh cod! Fresh cod!","Smoked mackerel, two øre!","Best prices on the quay!"],clerk:["Manifests, manifests…","The Consul wants his report."],
  shop:["Fine weather for business.","Thread, buttons, lamp oil!"],seeker:["Anyone hiring?","Spare an øre?","I hear they need hands at Tangen."],
  home:["Have you heard about the Konsul's daughter?","The trams are so loud these days.","Nothing good happens after dark."],
  worker:["My back, my poor back."],yard:["Rivets and steam, rivets and steam."],server:["Last orders!"],
  drunk:["Hic… one more for the road.","♪ Å, kjøre vatten og kjøre ved…","Where did I leave my house?"],
  gossip:["They say the Brass Compass meets on full-moon nights.","The Konsul keeps his silver in the sideboard, you know."],
  pious:["Bless you, child."],superstitious:["Never whistle on a boat."],cop:["Evening. Move along.","Keep your hands where I can see them.","Quiet night. Let's keep it that way."],
};
// constables walk lantern rounds; more of them at night
const COPS=[];
function setupCops(){COPS.length=0;const st=P("police");if(!st)return;for(let i=0;i<9;i++)COPS.push({id:9000+i,kind:"cop",fem:false,x:NODES[st.node].x,y:NODES[st.node].y,atN:st.node,path:null,state:"in",hd:0,shift:i<4?"day":"night",lane:i%2?1:-1,_look:{b:"#1f2a44",hat:"helmet",hc:"#18203a",skin:SKIN[i%4],hair:"#3a2618"}})}
const copOnDuty=c=>{const h=hourOf(S.t);return c.shift==="day"?h>=7&&h<19:h>=19||h<7};
function copsStep(gdt){const m=S.me;if(!m)return;const st=P("police");
  for(const c of COPS){
    if(!copOnDuty(c)&&c.state!=="chase"){if(c.state!=="in"&&c.state!=="home"){c.state="home";c.path=streetPath(nearestNode(c.x,c.y,false,TOWNC).i,st.node,false);c.pi=0}}
    else if(c.state==="in"){c.state="patrol";c.path=null}
    if(c.state==="patrol"&&copLook(c,gdt))continue;
    if(c.state==="patrol"&&!c.path){const a=nearestNode(c.x,c.y,false,TOWNC);const to=TOWNNODES[Math.floor(rnd()*TOWNNODES.length)];if(hyp(NODES[to].x-NODES[st.node].x,NODES[to].y-NODES[st.node].y)<900){c.path=streetPath(a.i,to,false);c.pi=0}}
    if(c.state==="chase"){chaseStep(c,gdt);continue}
    if(c.path){let d=1.25*gdt*MK;while(d>0&&c.path){const n=NODES[c.path[c.pi+1]];if(!n){c.path=null;if(c.state==="home")c.state="in";break}const dx=n.x-c.x,dy=n.y-c.y,L=hyp(dx,dy);if(L>.01)c.hd=Math.atan2(dy,dx);if(L<=d){c.x=n.x;c.y=n.y;d-=L;c.pi++}else{c.x+=dx/L*d;c.y+=dy/L*d;d=0}}}
  }
  copsSee(gdt)}
const copVision=()=>daylight()>.5?34:16;
function canSee(c,m){if(m.inside||m.aboard||m.sleeping||m.working)return false;const d=hyp(c.x-m.x,c.y-m.y);let r=copVision();if(nearLamp(m.x,m.y))r*=1.5;if(m.hood)r*=.75;return d<r}
function nearLamp(x,y){for(const [lx,ly] of LAMPS)if(Math.abs(lx-x)<12&&Math.abs(ly-y)<12)return true;return false}
function startChase(c,msg){if(c.state==="chase")return;sfx("whistle");c.state="chase";c.lost=0;c.repath=0;S.me.chased=true;S.speed=Math.min(S.speed,1);if(msg)say(c,msg);toast("🚨 A constable is after you! Run, or hide indoors.","bad")}
function chaseStep(c,gdt){const m=S.me;const d=hyp(c.x-m.x,c.y-m.y);
  if(m.aboard&&boatById(m.aboard)&&Math.abs(boatById(m.aboard).v)>.5||m.inside&&m.safe){endChase(c,"You slipped away.");return}
  if(d<2.6&&!m.inside&&!m.aboard){arrest(c);return}
  if(d>(daylight()>.5?75:45)){c.lost+=gdt;if(c.lost>240){endChase(c,"The constable lost your trail.");return}}else c.lost=0;
  let s=2.35*gdt*MK;
  if(d<20){if(d<.05)return;c.x+=(m.x-c.x)/d*Math.min(s,d);c.y+=(m.y-c.y)/d*Math.min(s,d);c.hd=Math.atan2(m.y-c.y,m.x-c.x);return}
  if(!c.path||(c.repath-=gdt)<=0){c.repath=60;const a=nearestNode(c.x,c.y,false,TOWNC),b=nearestNode(m.x,m.y,false,TOWNC);c.path=a&&b?streetPath(a.i,b.i,false):null;c.pi=0}
  while(s>0&&c.path){const n=NODES[c.path[c.pi+1]];if(!n){c.path=null;break}const dx=n.x-c.x,dy=n.y-c.y,L=hyp(dx,dy);if(L>.01)c.hd=Math.atan2(dy,dx);if(L<=s){c.x=n.x;c.y=n.y;s-=L;c.pi++}else{c.x+=dx/L*s;c.y+=dy/L*s;s=0}}}
function endChase(c,msg){c.state="patrol";c.path=null;if(!COPS.some(o=>o.state==="chase")){S.me.chased=false;if(msg)toast(msg,"good")}}
function arrest(c){const m=S.me;for(const o of COPS)if(o.state==="chase"){o.state="patrol";o.path=null}m.chased=false;
  const fine=Math.min(Math.max(0,S.money),Math.round(5+m.heat*1.5)),hrs=Math.round(6+m.heat/6);S.money-=fine;const lost=Object.values(m.inv||{}).reduce((a,v)=>a+v,0);m.inv={};
  m.noto+=1;m.heat=0;m.crime=null;m.path=null;m.working=false;S.t+=hrs*3600;const n=NODES[P("police").node];m.x=n.x;m.y=n.y;m.energy=Math.max(10,m.energy-20);S.stats.arrests=(S.stats.arrests||0)+1;
  UI.event={text:()=>`<h2>Arrested</h2><p>A heavy hand on your shoulder. "That'll do."</p><p>${hrs} hours in the cells at the Politikammer. Fined <b>${fine} kr</b>.${lost?` They took the ${lost} stolen things you carried.`:""}</p><p class="dim">Notoriety ${m.noto}. The constables will know your face for a while.</p>`,opts:[["Walk out into the daylight",()=>{}]]};UI.modal("event")}
// who saw it?
function witnesses(x,y){const night=daylight()<.5,r=night?13:24;let n=0,cops=[];
  const look=(p)=>{const d=hyp(p.x-x,p.y-y);if(d>r)return;let w=1;for(const t of p.traits||[])w*=TRAITS[t].wit||1;if(night&&!nearLamp(x,y))w*=.6;if(rnd()<w*.8)n++};
  for(const p of W.people)if(p.state!=="in"&&p.state!=="aboard")look(p);for(const a of W.amb||[])if(!a.veh)look(a);
  for(const c of COPS)if(c.state!=="in"&&c.state!=="home"&&hyp(c.x-x,c.y-y)<r*1.8)cops.push(c);return {n,cops}}
function crimeSeen(sev,what){const m=S.me,w=witnesses(m.x,m.y);if(w.cops.length){m.heat=Math.min(100,m.heat+sev*1.5);startChase(w.cops[0],"Stop! Thief!");return true}
  if(w.n){m.heat=Math.min(100,m.heat+sev*Math.min(2,w.n));toast(`${w.n>1?w.n+" people":"Someone"} saw you ${what}! Heat rising.`,"bad");if(m.heat>=50){const c=COPS.filter(c=>c.state==="patrol").sort((a,b)=>hyp(a.x-m.x,a.y-m.y)-hyp(b.x-m.x,b.y-m.y))[0];if(c&&hyp(c.x-m.x,c.y-m.y)<300)startChase(c,"Over here! That's the one!")}return true}return false}
// the crimes
const LOOT={watch:{n:"pocket watch",v:7},silver:{n:"silver spoons",v:4},trinket:{n:"trinkets",v:1.5},tobacco:{n:"tin of tobacco",v:2},brooch:{n:"brooch",v:9},candles:{n:"brass candlesticks",v:5},ledger:{n:"merchant's ledger",v:12}};
function addLoot(k,n){const m=S.me;m.inv[k]=(m.inv[k]||0)+(n||1)}
function nearestMark(r){const m=S.me;let best=null,bd=r||4;for(const p of W.people.concat((W.amb||[]).filter(a=>!a.veh))){if(p.state==="in"||p.state==="aboard")continue;const d=hyp(p.x-m.x,p.y-m.y);if(d<bd){bd=d;best=p}}return best}
function mug(p){const m=S.me;p=p||nearestMark(4);if(!p){toast("Nobody close enough.");return}if(daylight()>.5){toast("In broad daylight? Wait for dark.");return}
  const w=witnesses(m.x,m.y);const ch=clamp(.3+lvl("str")*.04+lvl("fight")*.07-(hasT(p,"hothead")?.15:0),.05,.9);addXP("fight",.8);addXP("str",.2);p.picked=S.t;
  if(rnd()<ch){const cash=+(1+rnd()*6*(hasT(p,"rich")?3:1)).toFixed(2);S.money+=cash;if(rnd()<.35)addLoot(pick(["watch","brooch","tobacco"]));say(p,"Take it! Just take it!");toast(`They hand over ${cash} kr.`,"good");m.heat=Math.min(100,m.heat+20);crimeSeen(25,"mug someone")}
  else{m.energy=Math.max(0,m.energy-15);say(p,"Help! Help! Constable!");toast("They fight back and scream for help.","bad");m.heat=Math.min(100,m.heat+30);const c=COPS.filter(c=>c.state==="patrol").sort((a,b)=>hyp(a.x-m.x,a.y-m.y)-hyp(b.x-m.x,b.y-m.y))[0];if(c&&hyp(c.x-m.x,c.y-m.y)<400)startChase(c,"Stop right there!")}}
function cheatCards(stake){const m=S.me;if(S.money<stake){toast("You can't cover the stake.","bad");return}const h=hourOf(S.t);if(h<17&&h>2){toast("The card tables fill up in the evening.");return}
  const p=clamp(.5+lvl("agi")*.03+lvl("math")*.03+lvl("cha")*.02,.4,.9),caught=clamp(.22-lvl("agi")*.02-lvl("stealth")*.02,.03,.3);addXP("agi",.2);addXP("math",.15);
  if(rnd()<caught){S.money-=stake;m.heat=Math.min(100,m.heat+20);m.energy=Math.max(0,m.energy-20);toast("An ace falls from your sleeve. The table erupts; you're thrown into the street.","bad");return}
  const win=rnd()<p;S.money+=win?stake*1.5:-stake;toast(win?`A marked deck pays: +${stake*1.5} kr.`:`Even a marked deck can lose. −${stake} kr.`,win?"good":"bad")}
// the fence and his wares
const FENCE_GOODS={picks:{n:"set of 3 lockpicks",p:6,desc:"Quiet. Each miss can snap one. Trains Lockpicking."},crowbar:{n:"crowbar",p:3,desc:"Fast and loud. Might snap."},hood:{n:"dark coat & cap",p:5,desc:"Harder to recognise at night."}};
function fenceOpen(){const h=hourOf(S.t);return h>=21||h<4}
function fencePrice(k){return LOOT[k].v*(S.ev.lodgeMember?.8:.55)}
function sellLoot(){const m=S.me;let t=0,n=0;for(const [k,q] of Object.entries(m.inv)){if(!LOOT[k])continue;t+=fencePrice(k)*q;n+=q;delete m.inv[k]}if(!n){toast("You've nothing he wants.");return}S.money+=t;addXP("trade",.3);toast(`${n} items, no questions: ${t.toFixed(2)} kr.`,"good")}
function buyTool(k){const g=FENCE_GOODS[k];if(S.money<g.p){toast("Not enough money.","bad");return}S.money-=g.p;S.me.inv[k]=k==="picks"?(S.me.inv.picks||0)+3:1;if(k==="hood")S.me.hood=true;toast(`You buy the ${g.n}.`,"good")}
function heatStep(gdtH){const m=S.me;if(!m||m.heat<=0)return;const safe=m.inside&&(meNear("lodgeb")||meNear("lodge")||meNear("kettle"));m.safe=safe;m.heat=Math.max(0,m.heat-(safe?18:m.chased?0:6)*gdtH)}
// speech bubbles
function say(p,text){if(!W.bub)W.bub=[];W.bub=W.bub.filter(b=>b.p!==p);W.bub.push({p,text,t:performance.now()})}
function bubblesStep(){if(!W.bub)W.bub=[];const now=performance.now();W.bub=W.bub.filter(b=>now-b.t<4200);if(CAM.z<3||W.bub.length>=3||now-(W.lastBub||0)<1600)return;W.lastBub=now;
  const vis=W.people.filter(p=>p.state!=="in"&&p.state!=="aboard"&&sx(p.x)>20&&sx(p.x)<VW-20&&sy(p.y)>120&&sy(p.y)<VH-200).concat((W.amb||[]).filter(a=>!a.veh&&sx(a.x)>20&&sx(a.x)<VW-20&&sy(a.y)>120&&sy(a.y)<VH-200),COPS.filter(c=>c.state!=="in"&&c.state!=="home"&&sx(c.x)>20&&sx(c.x)<VW-20&&sy(c.y)>120&&sy(c.y)<VH-200));
  if(!vis.length)return;const p=pick(vis);if(!p.traits&&p.id<5000)return;const h=hourOf(S.t),drunk=(h>=22||h<2)&&(hasT(p,"drunk")||rnd()<.3)&&p.kind!=="cop";
  const pool=drunk?LINES.drunk:(p.traits&&p.traits.find(t=>LINES[t]&&rnd()<.5)?LINES[p.traits.find(t=>LINES[t])]:LINES[p.kind]||LINES.home);say(p,pick(pool))}
function drawBubbles(){if(!W.bub||CAM.z<2.5)return;const now=performance.now();ctx.font="italic 12px Georgia,serif";ctx.textAlign="center";
  for(const b of W.bub){const p=b.p;if(p.state==="in"||p.state==="aboard")continue;const k=CAM.z*EXP,x=sx(p.x),y=sy(p.y)-k*2.1-10;const a=clamp((4200-(now-b.t))/600,0,1);const w=Math.min(220,ctx.measureText(b.text).width+16);
    ctx.globalAlpha=a;ctx.fillStyle="rgba(250,244,228,.95)";ctx.strokeStyle="#1a1210";ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x-w/2,y-20,w,20,9);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x,y+6);ctx.lineTo(x+4,y);ctx.fill();
    ctx.fillStyle="#2a1d12";ctx.fillText(b.text.length>34?b.text.slice(0,33)+"…":b.text,x,y-6);ctx.globalAlpha=1}}
function drawCops(){if(CAM.z<.9)return;const k=CAM.z*EXP,dark=1-daylight();for(const c of COPS){if(c.state==="in")continue;const x=sx(c.x),y=sy(c.y);if(x<-30||x>VW+30||y<-30||y>VH+30)continue;
  if(CAM.z<2.6){ctx.fillStyle="#1f2a44";ctx.beginPath();ctx.arc(x,y,Math.max(2.2,CAM.z*.8),0,6.28);ctx.fill();ctx.strokeStyle=c.state==="chase"?"#ff6a5a":"#e8d9a0";ctx.lineWidth=1;ctx.stroke();continue}
  if(dark>.3){const g=ctx.createRadialGradient(x,y,0,x,y,copVision()*CAM.z);g.addColorStop(0,`rgba(255,210,120,${.16*dark})`);g.addColorStop(1,"rgba(255,210,120,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,copVision()*CAM.z,0,6.28);ctx.fill()}
  figure(x,y,c.hd,c._look,S.t*(c.state==="chase"?3:1.6)+c.id,!!c.path||c.state==="chase",k,c.state==="chase");
  ctx.fillStyle=`rgba(255,220,130,${.6+.4*dark})`;ctx.beginPath();ctx.arc(x+k*.3,y-k*.9,Math.max(1.5,k*.09),0,6.28);ctx.fill()}}
// panels: what you can do here, in the dark
function crimeButtons(){const m=S.me;if(m.aboard||m.working||m.sleeping||m.crime)return "";let h="";const night=daylight()<.5;const mk=nearestMark(4);
  const mk2=nearestMark(3);if(mk2)h+=btn(behind(mk2)?"🤏 Lift their purse (from behind)":"🤏 Pick a pocket",()=>pickpocket(mk2));if(mk&&night)h+=btn("👊 Mug them",()=>mug(mk));
  h+=btn(m.sneak?"🐈 Sneaking":"🐈 Sneak",()=>{m.sneak=!m.sneak},m.sneak?"on":"");
  const b=doorTarget();if(b&&(m.inv.picks||m.inv.crowbar))h+=btn(`🗝 Pick the lock${W.people.some(p=>p.home===b.i)?" (a house)":""}`,()=>startBurglary(b),"pri");
  if(meNear("kettle")&&(hourOf(S.t)>=17||hourOf(S.t)<2))h+=btn("🃏 Cheat at cards (5 kr)",()=>cheatCards(5));
  if(meNear("fence")){if(fenceOpen()){h+=btn("🎩 Fence your loot",sellLoot,"pri");for(const [k,g] of Object.entries(FENCE_GOODS))if(!m.inv[k]||k==="picks")h+=btn(`Buy ${g.n} (${g.p} kr)`,()=>buyTool(k))}else h+=`</div><p class="dim">The man in the bowler hat only comes out after nine at night.</p><div class="btns">`}
  if(meNear("lodgeb")&&S.ev.lodgeMember)h+=btn("🗺 Ask about a night run",()=>offerRun("lodge"));
  if(meNear("fence")&&fenceOpen())h+=btn("🗺 \"Got any work?\"",()=>offerRun("fence"));
  if(meNear("lodgeb"))h+=btn(S.ev.lodgeMember?"⚜ Enter the lodge (safe house)":"⚜ Knock on the lodge door",lodgeDoor,"pri");
  return h}
function lodgeDoor(){const m=S.me;if(!S.ev.lodgeMember){if(m.noto<2&&(S.stats.arrests||0)<1&&!S.ev.smuggleDone){UI.event={text:()=>`<h2>The Lodge of the Brass Compass</h2><p>A slot opens in the oak door. Grey eyes look you over.</p><p>"This is a private society for gentlemen of science and navigation. Good evening."</p><p class="dim">They don't know your name yet. Make one for yourself in the dark.</p>`,opts:[["Leave",()=>{}]]};UI.modal("event");return}
    UI.event={text:()=>`<h2>The Lodge of the Brass Compass</h2><p>The door opens onto brass instruments, charts of the Skagerrak and men who stop talking when you enter.</p><p>A grey-bearded man in a captain's coat taps a compass rose set into the floor. "We've heard of you. We look after our own: a place to hide, fair prices for what you bring, and work for those with a boat and steady nerves."</p>`,
      opts:[["Swear the oath on the compass",()=>{S.ev.lodgeMember=true;m.noto+=1;note("You are an initiate of the Brass Compass. The lodge is your safe house, and they pay better for your loot.","good")}],["Not tonight",()=>{}]]};UI.modal("event");return}
  m.inside=true;m.path=null;toast("You slip inside the lodge. Here nobody will look for you.")}
