/* ================= YOU: a young nobody looking for work ================= */
const ATTR={agi:"Agility",str:"Strength",int:"Intelligence",con:"Constitution",cha:"Charisma"};
const SKILL={read:"Reading",write:"Writing",math:"Mathematics",fight:"Fighting",guns:"Firearms",sea:"Seamanship",trade:"Trade",stealth:"Stealth",lock:"Lockpicking"};
const STATS=Object.assign({},ATTR,SKILL);const isAttr=k=>k in ATTR;
// jobs train attributes slowly and skills by practice; req/xp keys can be either
const JOBS={
  scrub:{n:"Deck scrubber",place:"gjeste",start:6,end:14,pay:.35,req:{},xp:{agi:.08,con:.06,sea:.25},desc:"Scrub decks, coil ropes and polish brass for the yacht owners at Gjestehavna."},
  potato:{n:"Potato picker",place:"farm",start:6,end:15,pay:.3,req:{},xp:{str:.1,con:.1},desc:"Back-breaking work in the Lund fields. Anyone can do it."},
  gut:{n:"Fish gutter",place:"fiske",start:5,end:12,pay:.4,req:{},xp:{agi:.08,trade:.2},desc:"Gut and salt the morning catch at Fiskebrygga. Smelly, but you hear every price."},
  tavern:{n:"Tavern hand",place:"kettle",start:16,end:23,pay:.35,tips:true,req:{cha:4},xp:{cha:.1,fight:.08,math:.05},desc:"Pour beer at The Brass Kettle, and throw out the drunks. Tips if they like you."},
  coal:{n:"Coal heaver",place:"tangen",start:6,end:16,pay:.6,req:{str:4,con:4},xp:{str:.12,con:.1},desc:"Shovel coal off the import steamer at Tangen."},
  market:{n:"Market stall hand",place:"torvet",start:7.5,end:16,pay:.5,req:{math:1,cha:3},xp:{trade:.4,math:.15,cha:.05},desc:"Cry the wares at Torvet and learn to haggle and reckon."},
  yard:{n:"Shipyard apprentice",place:"yard",start:6.5,end:16.5,pay:.55,req:{str:3,int:3,math:1},xp:{str:.06,int:.05,math:.1,sea:.1},desc:"Rivets, steam boxes and oakum at Lund Mechanical Works."},
  deck:{n:"Deckhand on a smack",place:"fiske",start:5,end:15,pay:.65,share:true,req:{sea:1,agi:3},xp:{sea:.45,agi:.06,con:.06},boat:true,desc:"Go out with the fishing fleet at dawn. Pay plus a share of the catch."},
  watch:{n:"Warehouse guard",place:"silo",start:8,end:18,pay:.7,req:{fight:2,con:3},xp:{fight:.15,guns:.08},desc:"Keep thieves off the export quay. A cudgel and, later, a revolver."},
  stoker:{n:"Engine stoker",place:"tangen",start:6,end:15,pay:.9,req:{str:5,con:5},xp:{str:.08,con:.12,sea:.1},desc:"Feed the boilers of the harbour tugs. Hot, black, well paid."},
  clerk:{n:"Harbour clerk",place:"office",start:8,end:16,pay:1,req:{read:3,write:3,math:2},xp:{write:.15,math:.15,trade:.2,int:.04},desc:"Ledgers, manifests and licences. You learn who owns what."},
  mate:{n:"Mate on a smack",place:"fiske",start:5,end:15,pay:1.3,share:true,req:{sea:4,read:2,cha:4},xp:{sea:.35,cha:.06,fight:.05},boat:true,desc:"Second in command of a fishing smack."},
};
// what you can learn, and where
const BOOKS={
  primer:{n:"A Primer of Letters",sk:"read",cap:3,price:4,desc:"Learn to read properly."},
  copy:{n:"Copybook & Pen",sk:"write",cap:3,price:3,desc:"Penmanship, letters and receipts.",need:{read:1}},
  arith:{n:"The Merchant's Arithmetic",sk:"math",cap:4,price:9,desc:"Sums, interest and ledgers.",need:{read:2}},
  seaman:{n:"Seamanship for the Steam Age",sk:"sea",cap:4,price:14,desc:"Knots, rules of the road, boilers and charts.",need:{read:2}},
  trade:{n:"On Trade and Freight",sk:"trade",cap:4,price:12,desc:"Prices, bills of lading and the Hamburg exchange.",need:{read:3,math:1}},
  guns:{n:"A Treatise on Firearms",sk:"guns",cap:3,price:15,desc:"Rifles, revolvers and the care of a deck gun.",need:{read:2}},
  box:{n:"Boxing & the Manly Art",sk:"fight",cap:3,price:6,desc:"Guard, jab and footwork.",need:{read:1}},
};
// evening classes: place → [skill, name, start, end, fee per hour, cap]
const CLASSES={school:[["read","Reading",18,21,.3,6],["write","Writing",18,21,.3,6],["math","Mathematics",18,21,.4,7]],fort:[["guns","Firearms",9,17,.8,6],["fight","Fighting",9,17,.5,6]]};
const xpNeed=(k,l)=>isAttr(k)?8+l*4:3+l*3;
function lvl(k){return isAttr(k)?S.me.at[k]:S.me.sk[k]}
function addXP(k,v){const m=S.me,o=isAttr(k)?m.at:m.sk;if(o[k]>=10)return;if(!isAttr(k))v*=.7+lvl("int")*.1;m.xp[k]=(m.xp[k]||0)+v;while(m.xp[k]>=xpNeed(k,o[k])){m.xp[k]-=xpNeed(k,o[k]);o[k]++;note(`${STATS[k]} rose to ${o[k]}!`,"good")}}
function meetsReq(j){return Object.entries(j.req||j.need||{}).every(([k,v])=>lvl(k)>=v)}
// studying: an evening class, or reading one of your books
function startStudy(kind,arg){const m=S.me;if(m.working||m.study)return;if(m.energy<10){toast("Too tired to learn anything.","bad");return}
  if(kind==="class"){const [sk,n,a,b,fee,cap]=arg;const h=hourOf(S.t);if(h<a-.25||h>=b){toast(`${n} lessons run ${fmtH(a)}–${fmtH(b)}.`);return}if(isSunday(S.t)){toast("No lessons on Sundays.");return}if(lvl(sk)>=cap){toast(`The teachers have nothing more to teach you in ${n.toLowerCase()}. Practise.`);return}
    m.study={sk,n,until:b,fee,cap,t0:S.t,rate:1}}
  else{const B=BOOKS[arg];if(lvl(B.sk)>=B.cap){toast(`You've learned all this book can teach. Practise, or find a teacher.`);return}m.study={sk:B.sk,n:B.n,until:null,fee:0,cap:B.cap,t0:S.t,rate:.6,book:arg}}
  m.inside=true;m.path=null;toast(`You settle down to study ${m.study.n}. Speed up time if you like.`)}
function stopStudy(){const m=S.me;if(!m.study)return;toast(`You close your books after ${((S.t-m.study.t0)/3600).toFixed(1)} hours.`);m.study=null;m.inside=false}
function studyStep(gdtH){const m=S.me,st=m.study;if(!st)return;if(st.fee){if(S.money<st.fee*gdtH){toast("You can't pay for more lessons.","bad");stopStudy();return}S.money-=st.fee*gdtH}
  addXP(st.sk,st.rate*gdtH*1.1);m.energy=Math.max(0,m.energy-3*gdtH);if(isAttr("int"))addXP("int",.03*gdtH);
  if((st.until&&hourOf(S.t)>=st.until)||lvl(st.sk)>=st.cap||m.energy<5)stopStudy()}
function buyBook(id){const B=BOOKS[id];if(S.money<B.price){toast("Not enough money.","bad");return}if(S.me.books[id])return;S.money-=B.price;S.me.books[id]=true;toast(`You bought "${B.n}". Read it anywhere you can sit down.`,"good")}
function newMe(name,fem){const at={agi:3,str:3,int:3,con:3,cha:3};for(let i=0;i<4;i++){const k=pick(Object.keys(at)),k2=pick(Object.keys(at));if(at[k]<5&&at[k2]>2){at[k]++;at[k2]--}}
  const sk={read:1,write:1,math:0,fight:0,guns:0,sea:0,trade:0,stealth:0,lock:0};sk[pick(["math","fight","sea","trade"])]=1;
  const lodge=P("lodge"),n=NODES[lodge.node];return {name,fem,x:n.x,y:n.y,atN:lodge.node,path:null,pi:0,at,sk,xp:{},books:{},inv:{},heat:0,energy:85,job:null,working:false,aboard:null,
    shifts:0,cards:0,noto:0,jail:0,hd:0,lodgePaid:-1,deckBoat:null,inside:false}}
// walking: along the streets when tapped, or freely with the keys
function meWalkTo(x,y){const m=S.me;if(m.working||m.aboard)return;const a=nearestNode(m.x,m.y),b=nearestNode(x,y);if(!a||!b)return;
  if(COMP[a.i]!==COMP[b.i]){toast("No road leads there from here. You'll need a boat.");return}const path=streetPath(a.i,b.i,false);if(!path){toast("You can't find a way there.");return}m.path=path.map(i=>[NODES[i].x,NODES[i].y]);if(hyp(m.x-a.x,m.y-a.y)<3)m.path.shift();
  if(!bldAt(x,y)&&!isWater(x,y)&&hyp(x-b.x,y-b.y)<60)m.path.push([x,y]);m.inside=false;W.fx.push({x,y,r:2,c:"#ffd56a",t:S.t,a:.9})}
function meStep(gdt,dtReal){const m=S.me;if(m.working||m.aboard)return;
  const k=KEYS,dx=(k.has("KeyD")||k.has("ArrowRight")?1:0)-(k.has("KeyA")||k.has("ArrowLeft")?1:0),dy=(k.has("KeyW")||k.has("ArrowUp")?1:0)-(k.has("KeyS")||k.has("ArrowDown")?1:0);
  const run=k.has("ShiftLeft")||k.has("ShiftRight");m.moving=!!(dx||dy)||!!(m.path&&m.path.length);
  if((dx||dy)&&!S.boats.some(b=>b.manual)){m.path=null;m.inside=false;const L=hyp(dx,dy),s=(m.sneak?.8:run||m.chased?2.6:1.5)*Math.max(dtReal*60,gdt)*MK*(S.speed?1:1);
    const nx=m.x+dx/L*s,ny=m.y+dy/L*s;const inB=!!bldAt(m.x,m.y);const ok=(x,y)=>(onBridge(x,y)||!isWater(x,y))&&(inB||!bldAt(x,y));
    if(ok(nx,ny)){m.x=nx;m.y=ny}else if(ok(nx,m.y))m.x=nx;else if(ok(m.x,ny))m.y=ny;m.hd=Math.atan2(dy,dx);m.energy=Math.max(0,m.energy-.0015*s);return}
  if(m.path&&m.path.length){let d=(m.chased?2.25+lvl("agi")*.05:m.sneak?.85:1.6)*gdt*MK;m.walked=(m.walked||0)+d;while(d>0&&m.path.length){const [tx,ty]=m.path[0],ddx=tx-m.x,ddy=ty-m.y,L=hyp(ddx,ddy);if(L<=d){m.x=tx;m.y=ty;d-=L;m.path.shift()}else{m.x+=ddx/L*d;m.y+=ddy/L*d;d=0}m.hd=Math.atan2(ddy,ddx)}
    if(!m.path.length){m.path=null;const n=nearestNode(m.x,m.y);m.atN=n&&hyp(n.x-m.x,n.y-m.y)<6?n.i:null;UI.refresh(true)}}}
// places close enough to deal with
function nearPlaces(r){const m=S.me;return Object.values(W.plc).filter(p=>{const d1=hyp(p.x-m.x,p.y-m.y),n=NODES[p.node],d2=n?hyp(n.x-m.x,n.y-m.y):1e9,d3=p.qx!==undefined?hyp(p.qx-m.x,p.qy-m.y):1e9;return Math.min(d1,d2,d3)<(r||32)})}
const meNear=id=>nearPlaces(40).some(p=>p.id===id);
// work
function applyJob(id){const j=JOBS[id];if(!meetsReq(j)){toast(`They need ${Object.entries(j.req).filter(([k,v])=>lvl(k)<v).map(([k,v])=>`${STATS[k]} ${v}`).join(" and ")}.`,"bad");return}
  if(S.me.noto>=4&&id==="clerk"){toast("The harbour master knows your name, and not in a good way.","bad");return}
  S.me.job=id;S.me.missed=0;note(`You're hired as a ${j.n.toLowerCase()}! Shifts ${fmtH(j.start)}–${fmtH(j.end)}${isSundayNote(j)}.`,"good")}
const isSundayNote=j=>" (not Sundays)";
function canStartShift(){const m=S.me,j=JOBS[m.job];if(!j)return "You have no job.";const h=hourOf(S.t);if(isSunday(S.t))return "It's Sunday: no work today.";
  if(h<j.start-.5||h>=j.end-.5)return `Your shift is ${fmtH(j.start)}–${fmtH(j.end)}.`;if(!meNear(j.place))return `Go to ${P(j.place).n} first.`;if(m.energy<12)return "You're too tired to work. Get some sleep.";
  if(j.boat){const b=deckBoat();if(!b)return "The smacks have all left. Be on the quay before they sail.";}return null}
function deckBoat(){return S.boats.filter(b=>b.owner!=="you"&&b.routine==="fish"&&b.state==="moored"&&b.at===b.home&&b.trip!==dayOf(S.t)&&BOATS[b.type].nets>=3).sort((a,c)=>hyp(a.x-S.me.x,a.y-S.me.y)-hyp(c.x-S.me.x,c.y-S.me.y))[0]}
function startShift(){if(S.me.chased){toast("Lose the constable first!","bad");return}const why=canStartShift();if(why){toast(why,"bad");return}const m=S.me,j=JOBS[m.job];
  if(j.boat){const b=deckBoat();m.aboard=b.id;m.deckBoat=b.id;m.deckCatch=cargoN(b);b.crew++;m.working=true;m.shiftT=S.t;m.inside=true;S.sel={k:"boat",id:b.id};S.follow=true;toast(`You climb aboard the ${b.name}. She sails as soon as the crew is in.`);return}
  m.working=true;m.shiftT=S.t;m.inside=true;m.path=null;toast(`You start work as a ${j.n.toLowerCase()}. Speed up time if you like.`)}
function stopShift(auto){const m=S.me;if(!m.working)return;const j=JOBS[m.job];m.working=false;m.inside=false;
  if(j&&j.boat){const b=boatById(m.deckBoat);m.aboard=null;if(b){b.crew=Math.max(0,b.crew-1);const q=P(b.home);m.x=q.qx;m.y=q.qy;const n=nearestNode(q.qx,q.qy);m.x=n.x;m.y=n.y}}
  const hrs=(S.t-m.shiftT)/3600;m.shifts++;S.shiftLog=(S.shiftLog||0)+1;
  toast(auto?`Shift over: ${hrs.toFixed(1)} hours worked.`:`You knock off early after ${hrs.toFixed(1)} hours.`)}
function workStep(gdtH){const m=S.me;if(!m.working)return;const j=JOBS[m.job];if(!j){m.working=false;return}
  const h=hourOf(S.t);let pay=j.pay*gdtH;if(j.tips)pay+=gdtH*.05*lvl("cha")*Math.random()*2;S.money+=pay;S.stats.wages=(S.stats.wages||0)+pay;S.stats.day.in+=pay;
  for(const [k,v] of Object.entries(j.xp))addXP(k,v*gdtH);m.energy=Math.max(0,m.energy-(8.5-lvl("con")*.6)*gdtH);S.rep+=.02*gdtH;
  if(j.boat){const b=boatById(m.deckBoat);if(b){m.x=b.x;m.y=b.y;const c=cargoN(b);if(c>m.deckCatch){const share=(c-m.deckCatch)*.18;S.money+=share;m.deckCatch=c}
      if(b.state==="moored"&&b.at===b.home&&b.trip===dayOf(S.t)&&S.t-m.shiftT>3600){stopShift(true);return}}return}
  if(h>=j.end||m.energy<=3){if(m.energy<=3)toast("You're exhausted.","bad");stopShift(true)}}
function sleep(){const m=S.me;if(m.chased){toast("Not with a constable on your heels!","bad");return}if(!meNear("lodge")){toast("Go to the Sailors' Home to sleep.","bad");return}const h=hourOf(S.t);
  if(h>7&&h<19&&m.energy>55){toast("You're not tired enough to sleep in broad daylight.");return}
  if(m.lodgePaid!==dayOf(S.t+6*3600)){if(S.money<.4){toast("A bed costs 0.4 kr. You'll have to sleep on the bench outside.","bad");m.rough=true}else{S.money-=.4;m.lodgePaid=dayOf(S.t+6*3600);m.rough=false}}
  m.sleeping=true;m.inside=true;m.path=null;S.preSleepSpeed=S.speed;S.speed=20;toast("Zzz… (tap anywhere to wake up)")}
function sleepStep(gdtH){const m=S.me;if(!m.sleeping)return;m.energy=Math.min(100,m.energy+(m.rough?7:13)*gdtH);const h=hourOf(S.t);
  if(m.energy>=99&&(h>=5&&h<9)||m.energy>=100&&h>=9&&h<20){wake()}}
function wake(){const m=S.me;if(!m.sleeping)return;m.sleeping=false;m.inside=false;S.speed=S.preSleepSpeed||1;toast(`You wake at ${clockStr(S.t)}, ${Math.round(S.me.energy)}% rested.`)}
function eatMeal(){if(S.money<.5){toast("A meal is half a krone.","bad");return}S.money-=.5;S.me.energy=Math.min(100,S.me.energy+18);toast("Fish soup and bread. +18 energy")}
function playCards(stake){const m=S.me;if(S.money<stake){toast("You can't cover the stake.","bad");return}const h=hourOf(S.t);if(h<17&&h>2){toast("The card tables fill up in the evening.");return}
  m.cards++;const p=.36+lvl("cha")*.02+lvl("math")*.025;const win=rnd()<p;S.money+=win?stake:-stake;addXP("math",.12);addXP("cha",.03);m.energy=Math.max(0,m.energy-1.5);
  toast(win?`You win ${stake} kr! The fishermen grumble.`:`You lose ${stake} kr.`,win?"good":"bad");if(m.cards===4&&!S.ev.sharp)S.ev.sharpDue=true}

/* ---------- story events: the way into money ---------- */
const EVENTS=[
  {id:"purse",when:()=>dayOf(S.t)>=0&&hourOf(S.t)>9&&hourOf(S.t)<19&&S.me.path&&S.me.walked>400&&rnd()<.002,
   text:()=>`<h2>A purse in the gutter</h2><p>Half hidden under a cart wheel: a worn leather purse. Inside, 38 kroner and a calling card: <i>Konsul A. Stray, Dronningens gate 2</i>.</p>`,
   opts:[["Hand it in at the harbour office",()=>{S.ev.purseHonest=true;S.money+=10;S.rep+=4;addXP("cha",2);note("The consul's clerk gives you 10 kr for your honesty. People will remember.","good")}],
         ["Keep it",()=>{S.money+=38;S.me.noto+=1;note("38 kroner richer. Nobody saw. Probably.")}]]},
  {id:"jens1",when:()=>dayOf(S.t)>=1&&S.me.shifts>=2&&hourOf(S.t)>=5&&hourOf(S.t)<11&&(meNear("gjeste")||meNear("fiske")),
   text:()=>`<h2>Old Jens</h2><p>An old fisherman with milky eyes is wrestling a crate of coal onto a little steam launch, the <b>Måken</b>. His knees give out.</p><p>"Don't just stand there, ${S.me.fem?"girl":"boy"}. Give us a hand?"</p>`,
   opts:[["Help him",()=>{const ok=lvl("str")>=4||rnd()<.5;S.ev.jensFriend=true;S.ev.jensDay=dayOf(S.t);addXP("str",1);addXP("sea",1.5);note(ok?"You haul the coal aboard. Jens shows you how to bank a boiler fire. \"Come back and see me.\"":"You drop the crate, but Jens laughs. \"You'll learn. Come back and see me.\"","good")}],
         ["Walk on",()=>{S.ev.jensSnub=true}]]},
  {id:"jens2",when:()=>S.ev.jensFriend&&dayOf(S.t)>=S.ev.jensDay+2&&(meNear("gjeste")||meNear("fiske")),
   text:()=>`<h2>Måken needs young hands</h2><p>Jens squints at you over his pipe. "Doctor says my eyes are done. Måken's a good little launch: eight crates in her hold, steams to Bendiksbukta in a quarter hour."</p><p>"Give me <b>150 kroner</b> and she's yours. I'd rather she went to you than to Tidemand."</p>`,
   opts:[["Shake on it (Måken is for sale to you at Gjestehavna)",()=>{S.ev.jensOffer=true;note("Old Jens will sell you Måken for 150 kr. Tap her at Gjestehavna when you have the money.","good")}]]},
  {id:"letter",when:()=>dayOf(S.t)>=5&&meNear("office"),
   text:()=>`<h2>A letter for you</h2><p>The clerk waves an envelope: <i>From the estate of Mrs. Olava ${S.me.name.split(" ")[1]}, Mandal.</i></p><p>A great-aunt you barely remember has left you <b>90 kroner</b> "for a sensible start in life".</p>`,
   opts:[["Pocket it, gratefully",()=>{S.money+=90;note("90 kr from a great-aunt in Mandal.","good")}]]},
  {id:"mailbag",when:()=>dayOf(S.t)>=2&&W.air&&W.air.state==="moored"&&(meNear("mast")||meNear("gjeste")||meNear("office"))&&rnd()<.01,
   text:()=>`<h2>The airship's mail bag</h2><p>Shouting from Odderøya: a mail bag has slipped from the <i>Fram II</i>'s gondola and splashed into the water below the mast. The postmaster offers <b>40 kroner</b> to whoever fishes it out.</p>`,
   opts:[["Dive in after it",()=>{const ok=lvl("con")>=4||lvl("agi")>=5||rnd()<.45;S.me.energy=Math.max(0,S.me.energy-20);if(ok){S.money+=40;S.rep+=3;addXP("agi",1);note("You come up with the bag, freezing and proud. 40 kr.","good")}else note("The current is too strong. A fisherman's boat hook gets there first.","bad")}],
         ["Leave it to others",()=>{}]]},
  {id:"storm",when:()=>S.wx.w==="gale"&&hourOf(S.t)>=18&&hourOf(S.t)<23&&(meNear("gjeste")||meNear("fiske")),
   text:()=>`<h2>A lighter torn loose</h2><p>The gale has snapped a mooring line. Tidemand's coal lighter is grinding against the quay and swinging out into the basin.</p>`,
   opts:[["Jump aboard and make her fast",()=>{const ok=lvl("sea")+lvl("str")+lvl("agi")>=9||rnd()<.4;S.me.energy=Math.max(0,S.me.energy-25);if(ok){S.money+=80;S.rep+=6;addXP("sea",1.5);addXP("str",1.5);note("You get a line on her. Old Tidemand himself hands you 80 kroner.","good")}else{S.money+=8;note("You can't hold her, but the dockers saw you try. Someone buys you a drink and slips you 8 kr.")}}],
         ["Stay out of it",()=>{}]]},
  {id:"smuggle",when:()=>(hourOf(S.t)>=22||hourOf(S.t)<2)&&meNear("silo")&&!S.ev.smuggleDone,
   text:()=>`<h2>Night work at Silokaia</h2><p>A man in a bowler hat steps out of the shadows. "Strong back? Some crates of Danish aquavit need to find their way into the silo before the customs men wake. <b>60 kroner</b>, cash."</p>`,
   opts:[["Carry the crates",()=>{S.ev.smuggleDone=true;const ok=rnd()<.68+lvl("cha")*.03;S.me.energy=Math.max(0,S.me.energy-20);if(ok){S.money+=60;S.me.noto+=1;note("Sixty kroner in your hand and a nod from the bowler hat. \"There'll be more.\"","good")}else{const fine=Math.round(S.money*.5);S.money-=fine;S.me.noto+=2;S.t+=DAY*.6;note(`The customs men were waiting. A night in the cells and a fine of ${fine} kr.`,"bad")}}],
         ["Say no",()=>{S.ev.smuggleDone=true}]]},
  {id:"sharp",when:()=>S.ev.sharpDue&&meNear("kettle"),
   text:()=>`<h2>The card sharp</h2><p>A man with a brass monocle slides into the seat across from you. "You play well. One hand, <b>25 kroner</b> a side?"</p>`,
   opts:[["Play him",()=>{if(S.money<25){note("You can't cover it. He chuckles and leaves.");return}const p=.3+lvl("cha")*.03+lvl("math")*.04;if(rnd()<p){S.money+=25;note("You read his bluff. 25 kroner!","good")}else{S.money-=25;note("He was cheating, you're sure of it. 25 kroner gone.","bad")}}],["Decline",()=>{}]]},
];
function eventsStep(){if(UI.open||S.me.sleeping||S.me.working)return;for(const e of EVENTS){if(S.ev[e.id])continue;let ok=false;try{ok=e.when()}catch(err){}if(ok){S.ev[e.id]=true;S.speed=Math.min(S.speed,1);UI.event=e;UI.modal("event");return}}}

/* ---------- encounters at sea ---------- */
const ENC={
  pirates:{w:3,text:b=>`<h2>Pirates!</h2><p>A black-funnelled steamer with no flag cuts across your bow. Men with rifles line her rail. "Heave to, and nobody gets hurt!"</p>`,
    opts:b=>[["Run for it",()=>{const p=clamp(.35+(BOATS[b.type].v-4.3)*.2+seaLvl(b)*.04-b.dmg/300,.08,.9);if(rnd()<p)encNote(b,"You pile on coal and outrun them. The boiler groans but holds.","good");else{b.dmg+=15;loseCargo(b,.4);encNote(b,"They catch you. They take two fifths of your cargo and shoot holes in your funnel.","bad")}}],
      ["Fight",()=>{const p=fightChance(b,1.3);if(rnd()<p){const loot=rint(40,140);earn(b.owner,loot,"loot");S.rep+=8;b.dmg+=rint(5,15);encNote(b,`You drive them off and grab their strongbox: ${loot} kr! The harbour will hear of this.`,"good")}else{b.dmg+=rint(25,45);loseCargo(b,.7);encNote(b,"They board you. You lose most of the cargo and the boat is badly shot up.","bad")}}],
      ["Pay them off",()=>{const t=Math.round(Math.min(Math.max(20,S.money*.15),200));pay(b.owner,t,"toll");encNote(b,`You hand over ${t} kr. They laugh and steam off.`)}]]},
  merchant:{w:4,text:b=>`<h2>A merchantman</h2><p>A low, heavy coaster wallows past, deep with cargo. ${b.guns?"Your gunner looks at you meaningfully.":"Her crew wave."}</p>`,
    opts:b=>[["Hail her and trade",()=>{const g=pick(["coal","tin","salt","timber"]);const room=BOATS[b.type].cap-cargoN(b);let n=0;while(n<Math.min(room,20)){if(!pay(b.owner,GOODS[g].b*.85,"buy"))break;n++}if(n)b.cargo[g]=(b.cargo[g]||0)+n;encNote(b,n?`You buy ${n} ${GOODS[g].n.toLowerCase()} cheap, straight off her deck.`:"You have nothing to trade with.")}],
      ["Raid her",()=>{if(!b.guns){encNote(b,"With no gun, your threats make them laugh. They throw a herring at you.","bad");return}const p=fightChance(b,.9);if(rnd()<p){const g=pick(["cans","klipp","coal","tin","smoked"]);const room=BOATS[b.type].cap-cargoN(b);const n=Math.min(room,rint(10,40));if(n>0)b.cargo[g]=(b.cargo[g]||0)+n;const cash=rint(20,90);earn(b.owner,cash,"plunder");S.me.noto+=2;S.rep=Math.max(0,S.rep-4);encNote(b,`She strikes her flag. You take ${n} ${GOODS[g].n.toLowerCase()} and ${cash} kr from her safe. Word will spread.`,"good")}else{b.dmg+=rint(20,35);S.me.noto+=1;encNote(b,"Her crew fight back hard. You break off, holed and empty-handed.","bad")}}],
      ["Let her pass",()=>encNote(b,"You watch her go.")]]},
  wreck:{w:2,text:b=>`<h2>Flotsam</h2><p>Crates and barrels bob in the swell: something went down here last night.</p>`,
    opts:b=>[["Haul them in",()=>{const g=pick(["cans","klipp","timber","salt","smoked"]);const n=Math.min(BOATS[b.type].cap-cargoN(b),rint(4,18));if(n>0)b.cargo[g]=(b.cargo[g]||0)+n;encNote(b,n>0?`You salvage ${n} ${GOODS[g].n.toLowerCase()}.`:"No room in the hold.","good")}],["Leave them",()=>{}]]},
  navy:{w:0,text:b=>`<h2>The navy cutter</h2><p>The grey steam cutter <i>Æger</i> runs up signal flags: <b>Stop. We are boarding.</b> Your reputation has caught up with you.</p>`,
    opts:b=>[["Submit",()=>{const f=Math.round(Math.max(50,S.money*.3));pay(b.owner,f,"fine");S.me.noto=Math.max(0,S.me.noto-2);for(const g of ["cans","klipp","smoked"])delete b.cargo[g];encNote(b,`Fined ${f} kr and the suspect cargo confiscated.`,"bad")}],
      ["Run",()=>{if(rnd()<.3+(BOATS[b.type].v-5)*.15){S.me.noto+=1;encNote(b,"You slip away into the haze. They'll be looking for you.")}else{b.dmg+=40;const f=Math.round(Math.max(80,S.money*.45));pay(b.owner,f,"fine");encNote(b,`A shot through the wheelhouse ends it. Fined ${f} kr.`,"bad")}}]]},
};
const seaLvl=b=>S.me.aboard===b.id?lvl("sea")+lvl("agi")*.5:3;
function fightChance(b,enemy){const crew=b.crew+(S.me.aboard===b.id?1:0);return clamp(.15+(b.guns||0)*.18+crew*.05+(S.me.aboard===b.id?lvl("fight")*.03+lvl("guns")*.045+lvl("agi")*.01:0)-b.dmg/250-enemy*.1,.05,.92)}
function loseCargo(b,f){for(const g in b.cargo){b.cargo[g]=Math.floor(b.cargo[g]*(1-f));if(!b.cargo[g])delete b.cargo[g]}}
function encNote(b,msg,kind){note(`${b.name}: ${msg}`,kind);if(b.dmg>=100)sinkBoat(b)}
function sinkBoat(b){S.boats=S.boats.filter(o=>o!==b);if(S.me.aboard===b.id){S.me.aboard=null;S.me.working=false;const n=NODES[P("gjeste").qnode];S.me.x=n.x;S.me.y=n.y;S.me.energy=10}
  for(const p of W.people)if(p.boat===b.id&&p.emp==="you")fire(p);note(`The ${b.name} has sunk! ${S.me.aboard===null?"A fishing boat pulls you out of the water and lands you at Gjestehavna.":""}`,"bad")}
// called each game hour for your boats on open water
function encounterRoll(b){if(b.owner!=="you"||b.encT>S.t)return;const open=b.state==="away"||b.y<-6500;if(!open)return;
  const prowl=b.prowl?2.2:1;if(rnd()>.06*prowl)return;b.encT=S.t+3*3600;
  let pool=[["pirates",ENC.pirates.w*(1+S.money/3000)],["merchant",ENC.merchant.w*prowl],["wreck",ENC.wreck.w]];if(S.me.noto>=3)pool.push(["navy",S.me.noto*.8]);
  const tot=pool.reduce((a,[,w])=>a+w,0);let r=rnd()*tot,k="wreck";for(const [id,w] of pool){r-=w;if(r<=0){k=id;break}}
  if(S.me.aboard===b.id){S.speed=Math.min(S.speed,1);UI.enc={k,b:b.id};UI.modal("enc")}
  else{// without you aboard the crew decide: they run from trouble, pay if caught, and salvage what they find
    const o=ENC[k].opts(b);(k==="pirates"?o[0][1]:k==="navy"?o[0][1]:k==="merchant"?o[2][1]:o[0][1])()}}
function eventHtml(){const e=UI.event;if(!e)return "";return e.text()+`<div class="btns col">`+e.opts.map(([n,f])=>btn(n,()=>{UI.event=null;UI.close();f();UI.refresh(true)},"pri")).join("")+`</div>`}
function encHtml(){const E=UI.enc;if(!E)return "";const b=boatById(E.b);if(!b)return "";const e=ENC[E.k];return e.text(b)+`<p class="dim">The ${esc(b.name)} · crew ${b.crew+1} · ${b.guns||0} gun${b.guns===1?"":"s"} · hull ${100-b.dmg}%</p><div class="btns col">`+e.opts(b).map(([n,f])=>btn(n,()=>{UI.enc=null;UI.close();f();UI.refresh(true)},"pri")).join("")+`</div>`}
// the hourly part of your life
function meHourly(){const m=S.me;if(Math.floor(hourOf(S.t))===19&&!S.ev.nightTip){S.ev.nightTip=true;note("Night falls and the lamplighters are out. Constables walk lantern rounds now. In the dark you can pick pockets, mug, break into houses (with tools from the fence at Silokaia) and cheat at cards. Being seen raises your heat.")}
  if(m.job&&!m.working&&!isSunday(S.t)){const j=JOBS[m.job];const h=hourOf(S.t);if(Math.floor(h)===Math.floor(j.end)&&S.workedDay!==dayOf(S.t)){m.missed=(m.missed||0)+1;if(m.missed>=3){note(`You've missed three shifts in a row. You're no longer a ${j.n.toLowerCase()}.`,"bad");m.job=null}}}
  if(m.working)S.workedDay=dayOf(S.t),m.missed=0;
  if(!m.sleeping&&!m.working)m.energy=Math.max(0,m.energy-1.2);
  if(m.energy<8&&!m.sleeping&&!m.working&&S.t-(m.tiredT||0)>4*3600){m.tiredT=S.t;toast("You're dead on your feet. Sleep at the Sailors' Home, or eat at the tavern.","bad")}
  for(const b of S.boats)encounterRoll(b);
  // the navy patrols when your name is bad
  if(m.noto>=5&&!m.aboard&&!m.working&&(meNear("office")||meNear("torvet"))&&rnd()<.25){const f=Math.round(Math.max(30,S.money*.4));S.money-=f;m.noto=Math.max(0,m.noto-3);note(`Constables collar you at ${nearPlaces(40)[0]?.n||"the square"}. A fine of ${f} kr and a stern warning.`,"bad")}}
function boardBoat(b){const m=S.me;if(m.aboard)return;if(hyp(b.x-m.x,b.y-m.y)>70){toast(`Walk to the ${b.name} first.`);return}m.aboard=b.id;m.inside=true;m.path=null;S.sel={k:"boat",id:b.id};S.follow=true;toast(`You're aboard the ${b.name}. You're her captain.`)}
function goAshore(){const m=S.me,b=boatById(m.aboard);if(!b)return;if(b.state!=="moored"&&Math.abs(b.v)>.6){toast("Moor or stop her first.");return}
  stopHelm();m.aboard=null;const n=nearestNode(b.x,b.y);if(n&&hyp(n.x-b.x,n.y-b.y)<80){m.x=n.x;m.y=n.y}else{toast("There's no quay here to step onto.");m.aboard=b.id;return}m.inside=false;S.sel={k:"me"};toast("You step ashore.")}
function mePanel(){const m=S.me,j=JOBS[m.job];const here=nearPlaces(40);let h=`<h3>${esc(m.name)} <small>${m.aboard?"aboard the "+esc(boatById(m.aboard)?.name||""):m.working?"at work":m.sleeping?"asleep":j?j.n.toLowerCase():"out of work"}</small></h3>`;
  h+=`<div class="bar2"><span style="width:${m.energy}%"></span></div><p class="dim">Energy ${Math.round(m.energy)}%${m.noto?` · <span class="warn">notoriety ${m.noto}</span>`:""} ${btn("📜 Character sheet",()=>UI.modal("sheet"),"sm")}</p>`;
  if(m.sleeping)return h+`<div class="btns">${btn("Wake up",wake,"pri")}</div>`;
  if(m.study)return h+`<p>Studying <b>${esc(m.study.n)}</b>: ${STATS[m.study.sk]} ${lvl(m.study.sk)}</p><div class="btns">${btn("Stop",stopStudy)}${btn("Speed up ⏩",()=>{S.speed=20},"pri")}</div>`;
  if(m.working)return h+`<p>${esc(j.desc)}</p><p class="dim">${fmtH(j.start)}–${fmtH(j.end)} · ${(j.pay*8).toFixed(1)} kr a full shift${j.share?" + catch share":""}</p><div class="btns">${btn("Stop work",()=>stopShift(false))}${btn("Speed up ⏩",()=>{S.speed=20},"pri")}</div>`;
  if(m.heat>0)h+=`<p class="warn">🚨 Heat ${Math.round(m.heat)}${m.chased?" · a constable is chasing you!":m.heat>=35?" · constables will know your face":""}</p>`;
  const inv=Object.entries(m.inv||{}).filter(([k,q])=>q>0);if(inv.length)h+=`<p class="dim">Carrying: ${inv.map(([k,q])=>LOOT[k]?`${q} ${LOOT[k].n}`:FENCE_GOODS[k].n).join(", ")}</p>`;
  if(m.crime)return h+`<p>Searching the house in the dark… ${Math.round(Math.min(100,(S.t-m.crime.t0)/m.crime.dur*100))}%</p><div class="btns">${btn("Abort",()=>{m.crime=null;m.inside=false})}</div>`;
  h+=`<div class="btns">`+crimeButtons();
  if(m.aboard){const b=boatById(m.aboard);h+=btn("Go ashore",goAshore)}
  if(j){const why=canStartShift();h+=btn(`Start shift: ${j.n}`,startShift,"pri",!!why);if(why)h+=`</div><p class="dim">${esc(why)}</p><div class="btns">`}
  for(const p of here){
    if(Object.values(JOBS).some(jj=>jj.place===p.id))h+=btn(`💼 Ask for work at ${esc(p.n)}`,()=>{UI.jobAt=p.id;UI.modal("jobs")});
    if(p.id==="lodge")h+=btn("Sleep (0.4 kr)",sleep,"pri");
    if(CLASSES[p.id])for(const c of CLASSES[p.id])h+=btn(`Lesson: ${c[1]} (${c[4]} kr/h)`,()=>startStudy("class",c));
    if(p.id==="books")h+=btn("Browse the books",()=>UI.modal("bookshop"),"pri");
    if(p.kind==="tavern"){h+=btn("Eat (0.5 kr)",eatMeal);h+=btn("Cards: 1 kr",()=>playCards(1));h+=btn("Cards: 5 kr",()=>playCards(5))}
    if(p.id==="yard")h+=btn("Boats & guns",()=>{S.sel={k:"place",id:"yard"}});
    if(p.id==="office")h+=btn("Notice board",()=>{S.sel={k:"place",id:"office"}});
    if(p.id==="gjeste"&&S.ev.jensOffer&&!S.ev.jensSold)h+=btn("Buy Måken from Jens (150 kr)",buyMaken,"pri",S.money<150);
  }
  if(!m.aboard){const own=Object.keys(m.books).filter(k=>lvl(BOOKS[k].sk)<BOOKS[k].cap);for(const k of own)h+=btn(`📖 Read: ${BOOKS[k].n}`,()=>{if(!meetsReq({need:BOOKS[k].need}))return toast(`You need ${Object.entries(BOOKS[k].need).map(([s,v])=>STATS[s]+" "+v).join(", ")} to follow this book.`,"bad");startStudy("book",k)},"sm")}
  const myBoat=S.boats.find(b=>b.owner==="you"&&b.state==="moored"&&hyp(b.x-m.x,b.y-m.y)<70);if(myBoat&&!m.aboard)h+=btn(`Board the ${esc(myBoat.name)}`,()=>boardBoat(myBoat),"pri");
  h+=`</div>`;if(!here.length&&!m.aboard)h+=`<p class="dim">Tap a street to walk there, or use WASD. Workplaces: Gjestehavna, Fiskebrygga, the Lund potato fields, Tangen, Torvet, the shipyard, the tavern.</p>`;
  return h}
function jobsHtml(){const p=P(UI.jobAt);const jobs=Object.entries(JOBS).filter(([,j])=>j.place===p.id);
  return `<h2>Work at ${esc(p.n)}</h2>`+jobs.map(([id,j])=>{const ok=meetsReq(j);return `<div class="row"><div><b>${j.n}</b> · ${(j.pay*(j.end-j.start)).toFixed(1)} kr/shift${j.share?" + share":""}${j.tips?" + tips":""}<br><span class="dim">${esc(j.desc)}<br>${fmtH(j.start)}–${fmtH(j.end)} · needs ${Object.keys(j.req).length?Object.entries(j.req).map(([k,v])=>`<span class="${lvl(k)>=v?"":"warn"}">${STATS[k]} ${v}</span>`).join(", "):"nothing"} · trains ${Object.keys(j.xp).map(k=>STATS[k]).join(", ")}</span></div>${S.me.job===id?`<span class="tag">your job</span>`:btn(ok?"Apply":"🔒",()=>{applyJob(id);if(S.me.job===id)UI.close()},ok?"pri sm":"sm",!ok)}</div>`}).join("")}
function buyMaken(){if(S.money<150)return;const b=S.boats.find(o=>o.name==="Måken"&&o.owner==="npc");if(!b)return;S.money-=150;S.ev.jensSold=true;b.owner="you";b.routine=null;b.home="gjeste";S.flag=b.id;S.rep+=3;
  for(const p of W.people)if(p.boat===b.id&&p.emp==="npc"){p.boat=null;p.emp=null;p.kind="seeker";p.job={kind:"seeker",place:null,start:0,end:0}}
  note("Måken is yours! Board her at Gjestehavna. The sea is open to you now.","good");S.sel={k:"boat",id:b.id}}
function charHtml(){const nm=S.me?S.me.name:"";return `<h2>Idyll</h2><p class="lead">Kristiansand, October 1889, a steam age. The nights are drawing in.</p>
<p>Gaslight in Kvadraturen, steam trams to Lund, an airship moored on Odderøya. The town lives off the sea, and you're new in it: young, out of work, with a bed at the Sailors' Home and a few kroner in your pocket.</p>
<p>Who are you?</p><p><input id="nmIn" value="${esc(nm)}" placeholder="Your name" maxlength="28"></p>
<div class="btns">${btn("A young man",()=>startLife(false),"pri")}${btn("A young woman",()=>startLife(true),"pri")}</div>`}
function startLife(fem){const v=($("#nmIn")?.value||"").trim();const name=v||`${pick(FIRST.slice(fem?20:0,fem?40:20))} ${pick(LASTN)}`;S.me=newMe(name.includes(" ")?name:name+" "+pick(LASTN),fem);S.ev={};
  UI.close();S.sel={k:"me"};CAM.x=S.me.x;CAM.y=S.me.y;CAM.z=16;S.follow=true;S.started=true;S.speed=1;S.seen=null;FOG=null;saveGame(true);UI.refresh(true);introScene()}

function sheetHtml(){const m=S.me;const row=(k)=>{const l=lvl(k),need=xpNeed(k,l),x=m.xp[k]||0;return `<tr><td>${STATS[k]}</td><td><b>${l}</b></td><td><div class="bar2" style="width:90px"><span style="width:${Math.min(100,x/need*100)}%"></span></div></td></tr>`};
  return `<h2>${esc(m.name)}</h2><p class="dim">${m.fem?"A young woman":"A young man"} · ${m.job?JOBS[m.job].n:"out of work"} · ${m.shifts} shifts worked${m.noto?` · notoriety ${m.noto}`:""}</p>
  <h4>Attributes</h4><p class="dim">What you're born with. They grow slowly with hard work.</p><table class="px">${Object.keys(ATTR).map(row).join("")}</table>
  <h4>Skills</h4><p class="dim">Learned at the Cathedral School (reading, writing, mathematics), at the fortress (fighting, firearms), from books, and by practice at work and at sea.</p><table class="px">${Object.keys(SKILL).map(row).join("")}</table>
  ${Object.keys(m.books).length?`<h4>Your books</h4><p>${Object.keys(m.books).map(k=>esc(BOOKS[k].n)).join(", ")}</p>`:""}`}
function bookshopHtml(){return `<h2>📚 Bøker & Kart</h2><p class="dim">Each book teaches its skill up to a point. Past that, you need a teacher or practice. Read them anywhere ashore.</p>`+Object.entries(BOOKS).map(([k,B])=>`<div class="row"><div><b>${esc(B.n)}</b> · ${B.price} kr<br><span class="dim">${esc(B.desc)} ${STATS[B.sk]} up to ${B.cap}${B.need?` · needs ${Object.entries(B.need).map(([s,v])=>STATS[s]+" "+v).join(", ")}`:""}</span></div>${S.me.books[k]?`<span class="tag">owned</span>`:btn("Buy",()=>buyBook(k),"pri sm",S.money<B.price)}</div>`).join("")}
