/* ================= MONEY & REPUTATION ================= */
function pay(owner,v,why){if(owner==="you"){if(S.money<v&&why!=="wages")return false;S.money-=v;S.stats.spent+=v;S.stats.day.out+=v;return true}
  if(S.rivals[owner]){if(S.rivals[owner].money<v&&why!=="wages")return false;S.rivals[owner].money-=v;return true}return true}
function earn(owner,v,why){if(owner==="you"){S.money+=v;S.stats.earned+=v;S.stats.day.in+=v;S.rep+=v/160}else if(S.rivals[owner])S.rivals[owner].money+=v}
function note(msg,kind){S.log.unshift({t:S.t,msg});if(S.log.length>60)S.log.length=60;toast(msg,kind)}

/* ================= BOATS ================= */
BOATS.freighter={n:"Import steamer",len:75,beam:12,v:4.6,acc:.1,turn:6,cap:0,nets:0,crew:0,coal:0,price:0,col:"#2a2a2e"};
BOATS.liner={n:"Hamburg liner",len:95,beam:14,v:5,acc:.08,turn:5,cap:0,nets:0,crew:0,coal:0,price:0,col:"#1d2430"};
const cargoN=b=>Object.values(b.cargo).reduce((a,v)=>a+v,0);
const crewNeed=b=>BOATS[b.type].crew;
const capAboard=b=>!!(S.me&&S.me.aboard===b.id);
function crewF(b){const n=crewNeed(b);if(!n)return 1;const c=b.crew+(capAboard(b)?1:0);return clamp(c/n,b.owner==="you"&&!capAboard(b)?0:.35,1)}
function goTo(b,dest,x,y,cl){const T=BOATS[b.type];if(b.owner==="you"&&!capAboard(b)&&!b.crew&&!b.deliver&&!W.people.some(p=>p.boat===b.id&&p.emp==="you")){toast(`Nobody is aboard the ${b.name}. Board her yourself or hire crew.`,"bad");return false}const path=seaPath(b.x,b.y,x,y,cl||Math.max(5,T.beam*.8+2));if(!path){b.retry=S.t+1800;if(b.owner==="you")toast(`The ${b.name} can't find a way there`);return false}
  if(b.state==="moored"&&b.at===b.home)boardWaiting(b);if(b.state==="moored"&&capAboard(b))sfx("steam");
  b.path=path;b.dest=dest;b.goal=[x,y,cl];b.state="move";b.at=null;b.manual=false;b.bumps=0;return true}
function goQuay(b,id){const p=P(id);if(!p.qx&&p.qx!==0)return false;
  // pick a free spot along the quay
  const T=BOATS[b.type],others=S.boats.filter(o=>o!==b&&o.state!=="away"&&(o.state==="moored"||o.dest&&o.dest.k==="quay")).map(o=>o.state==="moored"?o:{x:o.goal?o.goal[0]:o.x,y:o.goal?o.goal[1]:o.y,type:o.type}).concat(W.moor||[]);
  const sp=berthSpot(p.qx,p.qy,T.len,T.beam,others,b);if(!sp)return goTo(b,{k:"quay",id},p.qx,p.qy);b.berthH=sp.h;return goTo(b,{k:"quay",id},sp.x,sp.y)}
function bestShoal(b){let best=null,bs=-1e9;for(const s of W.shoals){const taken=S.boats.filter(o=>o!==b&&o.state==="fish"&&o.shoal===s.i).length;const sc=s.d*100-taken*25-hyp(s.x-b.x,s.y-b.y)*.04+(b.id*7+s.i*13)%9;if(sc>bs){bs=sc;best=s}}return best}
function goShoal(b,s){const a=(b.id*1.7)%6.28;const q=nearestWater(s.x+Math.cos(a)*s.r*.5,s.y+Math.sin(a)*s.r*.5,BOATS[b.type].beam+3);if(goTo(b,{k:"shoal",i:s.i},q[0],q[1])){b.shoal=s.i;return true}return false}
function voyage(b,portId,back){const T=BOATS[b.type],pt=PORTS[portId];if(T.sea<pt.sz){toast(`The ${b.name} is too small for the crossing to ${pt.n}`);return false}
  const x=exitX(b);if(x!==null&&goTo(b,{k:"exit",port:portId,back:back||null},x,EXIT_Y,12)){b.log=`Bound for ${pt.n}`;b.prowl=!!pt.prowl;return true}return false}
const EXIT_Y=-8900;let EXITS=null;function exitX(b){if(!EXITS){EXITS=[];let run=null;for(let x=X0+60;x<X1-60;x+=10){const ok=clearance(x,EXIT_Y)>=60;if(ok&&run===null)run=x;if((!ok||x>=X1-70)&&run!==null){if(x-run>60)EXITS.push((run+x)/2);run=null}}}
  const c=EXITS.slice().sort((a,c)=>Math.abs(a-b.x)-Math.abs(c-b.x));for(const x of c){if(seaPath(b.x,b.y,x,EXIT_Y,12))return x}for(const x of c){if(seaPath(b.x,b.y,x,EXIT_Y,Math.max(5,BOATS[b.type].beam*.8+2)))return x}return null}
function shoalAt(x,y){return W.shoals.find(s=>hyp(s.x-x,s.y-y)<s.r+20)}

function boatStep(b,gdt){const T=BOATS[b.type],dm=gdt*MK,wx=S.wx.w==="gale"?.85:1;
  if(b.state==="away"){if(S.t>=b.eta)returnFromVoyage(b);return}
  if(b.state==="moored"){b.v=0;b.thr=0;const dx=b.berth[0]-b.x,dy=b.berth[1]-b.y;b.x+=dx*.1;b.y+=dy*.1;if(b.mh!==undefined){const dh=normA((b.mh-b.h)*R2D);b.h+=dh*D2R*.05}return}
  let tgt=0,rud=0;
  if(b.manual){tgt=b.thr*T.v*wx;rud=b.rud}
  else if(b.state==="move"&&b.path&&b.path.length){const wp=b.path[0],dx=wp[0]-b.x,dy=wp[1]-b.y,d=hyp(dx,dy),last=b.path.length===1;
    if(d<(last?Math.max(4,T.len*.35):Math.max(12,T.len))){b.path.shift();if(!b.path.length){arriveBoat(b);return}}
    const want=Math.atan2(dy,dx),dh=normA((want-b.h)*R2D);rud=clamp(dh/25,-1,1);
    tgt=T.v*wx*(last?clamp(d/(T.len*3),.12,1):1)*(Math.abs(dh)>70?.35:1)*(.55+.45*crewF(b))}
  else if(b.state==="fish"){const s=W.shoals[b.shoal];if(s&&hyp(s.x-b.x,s.y-b.y)>s.r*.6){const dh=normA((Math.atan2(s.y-b.y,s.x-b.x)-b.h)*R2D);rud=clamp(dh/25,-1,1);tgt=.9}else{tgt=.15;rud=Math.sin(S.t/300+b.id)*.6}}
  b.v+=clamp(tgt-b.v,-T.acc*2*dm,T.acc*dm);
  b.h+=rud*T.turn*D2R*dm*(.25+.75*clamp(Math.abs(b.v)/T.v,0,1));b.rud=rud;
  const nx=b.x+Math.cos(b.h)*b.v*dm,ny=b.y+Math.sin(b.h)*b.v*dm;
  if(clearance(nx,ny)<T.beam*.5+.5){b.v*=-.25;
    if(!b.manual&&b.state==="move"&&b.goal){b.bumps=(b.bumps||0)+1;if(b.bumps%3===0){const [gx,gy,gc]=b.goal;if(b.bumps>=9){const q=nearestWater(b.x,b.y,T.beam+4);b.x=q[0];b.y=q[1]}const p=seaPath(b.x,b.y,gx,gy,(gc||Math.max(5,T.beam*.8+2))+(b.bumps>=6?3:0));if(p)b.path=p}}if(b.manual&&Math.abs(b.v)>.5&&b.owner==="you"&&S.t-(b.bump||0)>60){b.bump=S.t;toast(`Bump! The ${b.name} touched the shore`);b.dmg+=1}}
  else{b.x=nx;b.y=ny}
  if(b.state==="fish")fishStep(b,gdt);
  // wake
  if(Math.abs(b.v)>.6&&(b.wk=(b.wk||0)+dm)>1.2){b.wk=0;b.wake.push([b.x-Math.cos(b.h)*T.len*.5,b.y-Math.sin(b.h)*T.len*.5,S.t]);if(b.wake.length>22)b.wake.shift()}
  if(b.owner==="you"&&Math.abs(b.v)>.3)pay("you",T.coal*gdt/3600,"coal")}
function separate(){const L=S.boats.concat(W.npcShips);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],c=L[j];if(a.state==="away"||c.state==="away")continue;
  const r=(BOATS[a.type].beam+BOATS[c.type].beam)*.5+1.5,dx=c.x-a.x,dy=c.y-a.y,d=hyp(dx,dy);if(d<r&&d>.01){const push=(r-d)*.5,ux=dx/d,uy=dy/d;
    const am=a.state==="moored"&&!a.manual?0:1,cm=c.state==="moored"&&!c.manual?0:1;if(!am&&!cm)continue;const s=am+cm;
    const ok=(o,x,y)=>clearance(x,y)>BOATS[o.type].beam*.5;
    if(am&&ok(a,a.x-ux*push*2*am/s,a.y-uy*push*2*am/s)){a.x-=ux*push*2*am/s;a.y-=uy*push*2*am/s}if(cm&&ok(c,c.x+ux*push*2*cm/s,c.y+uy*push*2*cm/s)){c.x+=ux*push*2*cm/s;c.y+=uy*push*2*cm/s}}}}
function fishStep(b,gdt){const s=W.shoals[b.shoal];const T=BOATS[b.type];if(!s||!T.nets)return;if(hyp(s.x-b.x,s.y-b.y)>s.r+30){b.log="No fish here";return}
  const wx=S.wx.w==="gale"?.55:S.wx.w==="fresh"?.85:1;const q=T.nets*2.3*s.d*crewF(b)*wx*gdt/3600;
  b.hold+=q;s.d=Math.max(.05,s.d-q*.006);
  while(b.hold>=1&&cargoN(b)<T.cap){b.hold-=1;b.cargo.fish=(b.cargo.fish||0)+1;if(b.owner==="you")S.caught=(S.caught||0)+1}
  b.log=cargoN(b)>=T.cap?"Holds full":`Fishing at ${s.n} · ${b.cargo.fish||0}/${T.cap}`}
function arriveBoat(b){const d=b.dest;b.path=null;
  b.deliver=false;
  if(d&&d.k==="quay"){b.state="moored";b.at=d.id;b.berth=b.goal?[b.goal[0],b.goal[1]]:[b.x,b.y];b.v=0;if(b.berthH!==undefined)b.mh=b.berthH;atQuay(b,d.id)}
  else if(d&&d.k==="shoal"){b.state="fish";b.hold=0;b.log=`Fishing at ${W.shoals[d.i].n}`}
  else if(d&&d.k==="exit"){b.state="away";const pt=PORTS[d.port];b.eta=S.t+pt.h*3600;b.port=d.port;b.back=d.back;b.leg="out";b.crewOut=b.crew;b.log=`At sea, bound for ${pt.n}`}
  else if(d&&d.k==="leave"){b.gone=true}
  else{b.state="idle";b.log="Lying still";b.v=0}
  b.dest=null}
function returnFromVoyage(b){const pt=PORTS[b.port];
  if(b.leg==="out"){// trade in port
    let got=0;for(const [g,q] of Object.entries(b.cargo)){const pr=pt.sell[g];if(!pr||!q)continue;for(let i=0;i<q;i++)got+=pr*(1-i*.004)*(.92+rnd()*.16);delete b.cargo[g]}
    if(got)earn(b.owner,got,"export");let spent=0;
    if(b.back&&pt.buy[b.back]){const room=BOATS[b.type].cap-cargoN(b);let n=0;while(n<room){const pr=pt.buy[b.back];if(!pay(b.owner,pr,"import"))break;spent+=pr;n++}if(n)b.cargo[b.back]=n}
    if(b.owner==="you"&&!pt.prowl)note(`The ${b.name} reached ${pt.n}: sold for ${kr(got)}${spent?`, bought ${b.cargo[b.back]} ${GOODS[b.back].u} of ${GOODS[b.back].n.toLowerCase()} for ${kr(spent)}`:""}. Heading home.`,"good");
    if(got)S.rep+=2;if(pt.prowl)b.prowl=false;b.leg="back";b.eta=S.t+pt.h*3600;b.log=`Returning from ${pt.n}`;return}
  if(b.owner==="you")S.stats.voyages=(S.stats.voyages||0)+1;
  b.state="move";if(!EXITS)exitX(b);b.x=EXITS&&EXITS.length?EXITS.reduce((a,c)=>Math.abs(c-b.x)<Math.abs(a-b.x)?c:a):b.x;b.y=EXIT_Y;b.h=Math.PI/2;b.v=BOATS[b.type].v*.6;
  if(!goQuay(b,b.home)){b.state="idle"}else b.log="Steaming home"}
// what happens on arrival at a quay
function atQuay(b,id){const pl=P(id),bz=S.biz[id],T=BOATS[b.type];
  if(id===b.home&&b.routine==="fish"&&b.trip===dayOf(S.t)){disembark(b);b.log="Home, done for the day"}
  if(b.routine==="fish"&&id===b.sellTo&&b.cargo.fish){unload(b,id,true)}
  if(b.routine==="haul")haulAt(b,id);
  if(b.owner==="you"&&!b.routine){b.log=`Moored at ${pl.n}`;if(S.sel&&S.sel.k==="boat"&&S.sel.id===b.id)UI.refresh()}}
// sell or store a boat's cargo here
function unload(b,id,auto){const m=S.mk[id],bz=S.biz[id],pl=P(id);let total=0,n=0;
  // rivals' boats are counted by their fishing stations; their catch here is only for show
  if(b.owner!=="you"&&m){b.cargo={};return}
  if(m){for(const g of Object.keys(b.cargo)){if(!m.goods[g])continue;const q=b.cargo[g];for(let i=0;i<q;i++){const pr=sellPrice(m,g);total+=pr;m.goods[g].stock++}n+=q;delete b.cargo[g];if(g==="fish"&&b.owner==="you")S.stats.fishSold+=q}
    if(total)earn(b.owner,total,"sales")}
  else if(bz&&bz.owner===b.owner){const cap=storeCap(id);for(const g of Object.keys(b.cargo)){const room=cap-stockN(bz);const q=Math.min(room,b.cargo[g]);if(q<=0)break;bz.stock[g]=(bz.stock[g]||0)+q;b.cargo[g]-=q;n+=q;if(!b.cargo[g])delete b.cargo[g]}}
  else if(id==="silo"&&b.owner==="you"){for(const c of S.contracts)if(c.taken&&!c.done&&b.cargo[c.good]){const q=Math.min(b.cargo[c.good],c.qty-c.got);c.got+=q;b.cargo[c.good]-=q;n+=q;if(!b.cargo[c.good])delete b.cargo[c.good];checkContract(c)}}
  if(b.owner==="you"&&n&&!auto)toast(m?`Sold ${n} for ${kr(total)} at ${pl.n}`:`Unloaded ${n} at ${pl.n}`);
  if(b.owner==="you"&&n&&auto)b.log=m?`Sold ${n} for ${kr(total)}`:`Delivered ${n} to ${pl.n}`;
  return {n,total}}
const stockN=bz=>Object.values(bz.stock).reduce((a,v)=>a+v,0);
const storeCap=id=>{const bz=S.biz[id];return bz?BIZ[P(id).biz].store:0};
function loadAt(b,id,g,want){const m=S.mk[id],bz=S.biz[id],T=BOATS[b.type];let room=Math.min(want??1e9,T.cap-cargoN(b)),n=0,cost=0;
  if(m&&m.goods[g]){while(n<room&&m.goods[g].stock>1){const pr=buyPrice(m,g);if(!pay(b.owner,pr,"buy"))break;cost+=pr;m.goods[g].stock--;n++}}
  else if(bz&&bz.owner===b.owner){n=Math.min(room,bz.stock[g]||0);bz.stock[g]-=n}
  if(n)b.cargo[g]=(b.cargo[g]||0)+n;return {n,cost}}
function haulAt(b,id){const r=b.haul;if(!r)return;
  if(id===r.from){const {n}=loadAt(b,id,r.good);b.log=`Loaded ${n} ${GOODS[r.good].n.toLowerCase()} at ${P(id).n}`;if(n)setTimeout0(()=>goQuay(b,r.to));else b.log=`Nothing to load at ${P(id).n}; waiting`}
  else if(id===r.to){unload(b,id,true);setTimeout0(()=>goQuay(b,r.from))}}
const LATER=[];const setTimeout0=f=>LATER.push(f);
// daily routines for fishing boats
function routineStep(b){if(b.state==="move"||b.state==="away"||b.manual||b.retry>S.t)return;const h=hourOf(S.t),day=dayOf(S.t),T=BOATS[b.type];
  if(b.routine==="fish"){
    const dep=4.9+(b.id%5)*.2;
    if(b.state==="moored"&&b.at===b.home&&b.trip!==day&&h>=dep&&h<11&&!isSunday(S.t)){
      const ready=crewNeed(b)===0||b.crew>=crewNeed(b)||h>=dep+1.2;if(!ready)return;
      if(b.owner==="you"&&!capAboard(b)&&b.crew===0&&!W.people.some(p=>p.boat===b.id&&p.emp==="you")){b.log="No crew: hire some at The Brass Kettle";return}
      if(S.wx.w==="gale"&&T.sea<2){b.log="Gale: staying in harbour";b.trip=day;return}
      const s=bestShoal(b);if(s&&goShoal(b,s)){b.trip=day;b.log=`Heading out to ${s.n}`}return}
    if(b.state==="fish"&&(cargoN(b)>=T.cap||h>=14.2)){let to=b.sellTo||"fiske";const bz=S.biz[to];if(bz&&(bz.owner!==b.owner||stockN(bz)>=storeCap(to)-5))to="fiske";b.goingSell=to;goQuay(b,to);b.log=`Bringing the catch to ${P(to).n}`;return}
    if(b.state==="moored"&&b.at!==b.home&&!b.cargo.fish){goQuay(b,b.home);return}
    if(b.state==="moored"&&b.at!==b.home&&b.cargo.fish){unload(b,b.at,true);return}
    if(b.state==="idle"){goQuay(b,b.home)}}
  if(b.routine==="haul"){if(b.state==="moored"&&h>=6&&h<19&&b.haul){const r=b.haul;if(b.at!==r.from&&b.at!==r.to)goQuay(b,cargoN(b)?r.to:r.from);else if(b.at===r.from&&!cargoN(b)&&S.t-(b.lastTry||0)>1800){b.lastTry=S.t;haulAt(b,r.from)}}
    if(b.state==="idle")goQuay(b,b.home)}}

/* ================= SHIPS & AIRSHIP THAT VISIT ================= */
function spawnShip(type,quay,until){const T=BOATS[type],q=P(quay);const b={id:-(++W.sid||(W.sid=1)),type,owner:"ship",name:type==="liner"?"SS Elbe":pick(["SS Agder","SS Oksø","SS Flekkerø","SS Bragdø"]),home:quay,x:(exitX({x:q.qx,y:q.qy,type:type})??q.qx),y:EXIT_Y,h:Math.PI/2,v:3,thr:0,rud:0,cargo:{},state:"move",wake:[],crew:0,until,ship:true};
  const berth=nearestWater(q.qx,q.qy,T.beam*.5+3);const path=seaPath(b.x,b.y,berth[0],berth[1],T.beam*.6+2);if(!path)return;b.path=path;b.dest={k:"quay",id:quay};W.npcShips.push(b)}
function shipsStep(gdt){for(const b of W.npcShips){if(b.cut)continue;
  if(b.state==="moored"&&!b.arrived){b.arrived=true;if(b.home==="tangen"){const m=S.mk.tangen;for(const g in m.goods)m.goods[g].stock+=m.goods[g].imp*.25;sfx("steam");if(S.t-START_T>600)toast(`${b.name} has docked at Tangen with coal, timber, salt and tinplate`)}}
  if(b.state==="moored"&&hourOf(S.t)>=b.until&&!b.leaving){b.leaving=true;const ex=exitX(b)??b.x;const p=seaPath(b.x,b.y,ex,EXIT_Y,BOATS[b.type].beam*.6+2);if(p){b.path=p;b.state="move";b.dest={k:"leave"}}}
  boatStep(b,gdt)}W.npcShips=W.npcShips.filter(b=>!b.gone)}
function airStep(gdt){const h=hourOf(S.t),mast=P("mast");const A=W.air||(W.air={x:X1+400,y:-200,h:Math.PI,state:"out",z:0});
  const target=h>=9&&h<17.5?[mast.x,mast.y]:h>=17.5&&h<21?[X0-500,-600]:null;
  if(!target){A.state="out";A.x=X1+400;A.y=-200;return}
  const dx=target[0]-A.x,dy=target[1]-A.y,d=hyp(dx,dy);
  if(d<6){A.state="moored";A.h+=normA((S.wx.dir+180)*1-A.h*R2D)*D2R*.01;return}
  A.state="fly";A.h=Math.atan2(dy,dx);const s=Math.min(d,11*gdt*MK);A.x+=dx/d*s;A.y+=dy/d*s}

/* ================= BUSINESS, MARKETS, CONTRACTS, RIVALS ================= */
function workersPresent(id){const pl=P(id);let n=0;for(const p of W.people)if(p.job.place==="biz:"+id&&p.state==="in"&&p.atN===pl.node)n++;return n}
function bizStep(gdtH){for(const pl of W.plotList){const bz=S.biz[pl.id];if(!bz||bz.owner!=="you")continue;const B=BIZ[pl.biz];if(B.macro)continue;
  if(pl.biz==="tavern"){const h=hourOf(S.t);if(h>=17||h<1){let guests=0;for(const p of W.people)if(p.atN===pl.node&&p.state==="in"&&p.goal&&p.goal.what.includes(pl.n))guests++;const st=workersPresent(pl.id);bz.guests=guests;const beer=bz.stock.beer||0,pour=Math.min(beer,guests*.06*gdtH);bz.stock.beer=beer-pour;bz.dry=beer<.5;earn(bz.owner,guests*.9*Math.min(1,.4+st*.3)*gdtH*(bz.dry?.25:1),"tavern")}continue}
  if(!B.rate)continue;const w=workersPresent(pl.id);bz.w=w;bz.prog+=w*B.rate*gdtH;
  let made=0;while(bz.prog>=1){const ok=Object.entries(B.in).every(([g,q])=>(bz.stock[g]||0)>=q)&&stockN(bz)+Object.values(B.out).reduce((a,v)=>a+v,0)<=B.store;if(!ok){bz.prog=Math.min(bz.prog,1);bz.blocked=true;break}
    bz.blocked=false;for(const [g,q] of Object.entries(B.in))bz.stock[g]-=q;for(const [g,q] of Object.entries(B.out))bz.stock[g]=(bz.stock[g]||0)+q;bz.prog-=1;made++}
  if(made&&bz.owner==="you")S.rep+=made*.05}}
function cartsCheck(){const h=hourOf(S.t);if(h<6||h>19)return;
  for(const pl of W.plotList){const bz=S.biz[pl.id];if(!bz||bz.owner!=="you"||bz.cart)continue;const B=BIZ[pl.biz];if(B.macro)continue;
    if(bz.auto.sell){const outs=Object.keys(B.out).filter(g=>(bz.stock[g]||0)>=10);if(outs.length){const load={};let n=0;for(const g of outs){const q=Math.min(bz.stock[g],24-n);if(q<=0)break;load[g]=q;bz.stock[g]-=q;n+=q}if(sendCart(pl.id,{type:"sell",market:"torvet",load}))continue;for(const g in load)bz.stock[g]+=load[g]}}
    if(bz.auto.buy){const need={};let n=0;for(const [g,q] of Object.entries(B.in)){const have=bz.stock[g]||0,tg=q*10;if(have<tg*.5){need[g]=Math.min(tg-have,24-n);n+=need[g]}}
      if(n){const by={};for(const [g,q] of Object.entries(need)){const src=SRC[g]||"tangen";(by[src]=by[src]||{})[g]=q}const keys=Object.keys(by);const pick_=keys[Math.floor(S.t/3600)%keys.length];sendCart(pl.id,{type:"buy",market:pick_,want:by[pick_]})}}}}
function marketsStep(gdtH){const h=hourOf(S.t);const act=h>=6&&h<22?gdtH/16:0;
  for(const [mid,m] of Object.entries(S.mk))for(const [gid,g] of Object.entries(m.goods)){if(g.cons){const el=clamp(Math.pow(GOODS[gid].b*(m.mult||1)/unitPrice(m,gid),.8),.3,1.6);g.stock=Math.max(0,g.stock-g.cons*act*el*(.8+.4*Math.random()))}
    // traders bring in a little from elsewhere when stock runs low
    // tramp steamers bring a little to Tangen; the rest comes in on the shipping houses' own steamers
    if(g.imp&&g.stock<g.target*.35)g.stock+=g.imp/24*gdtH*.18*[1,1.1,.9,.5][seasonIdx(S.t)]*(S.wx.w==="gale"?0:1)}
  for(const s of W.shoals){s.d=Math.min(s.max,s.d+.045*gdtH);s.x=s.ax+Math.sin(S.t/20000+s.ph)*40;s.y=s.ay+Math.cos(S.t/26000+s.ph)*30;if(!isWater(s.x,s.y)||clearance(s.x,s.y)<15){s.x=s.ax;s.y=s.ay}}}
function newDayContracts(){const d=dayOf(S.t);S.contracts=S.contracts.filter(c=>c.taken&&!c.done);
  const n=1+Math.floor(rnd()*2.4);for(let i=0;i<n;i++){const g=pick(["smoked","klipp","cans","fish","smoked","klipp"]);const qty=g==="fish"?20+rint(0,4)*10:10+rint(0,5)*6;
    const buyer=pick(["the Hamburg liner SS Elbe","a Bergen merchant house","the Royal Navy depot at Marvika","a Danish grocer in Skagen","the Christiania hotel trade"]);
    S.contracts.push({id:S.cid++,good:g,qty,got:0,price:+(GOODS[g].b*(1.35+rnd()*.4)).toFixed(1),due:(d+2+rint(0,3))*DAY+18*3600,buyer,taken:false,done:false})}}
function checkContract(c){if(c.done||c.got<c.qty)return;c.done=true;const v=c.qty*c.price;earn("you",v,"contract");S.rep+=4+c.qty/6;S.stats.contracts++;note(`Contract done: ${c.qty} ${GOODS[c.good].n.toLowerCase()} for ${c.buyer}. Paid ${kr(v)}.`,"good")}
function dailyWages(){let tot=0;for(const p of W.people)if(p.emp==="you"){tot+=p.wage}if(tot){pay("you",tot,"wages");note(`Paid ${kr(tot)} in wages`)}if(S.money<0){S.rep=Math.max(0,S.rep-3);note("You couldn't cover the wages! Your name suffers in the harbour.","bad")}}
function rivalsDaily(){for(const [o,r] of Object.entries(S.rivals)){
  const free=W.plotList.filter(p=>!S.biz[p.id].owner&&BIZ[p.biz].title<=2);
  if(r.money>2500&&rnd()<.35&&free.length){const p=pick(free);if(r.money>BIZ[p.biz].price+800){r.money-=BIZ[p.biz].price;const bz=S.biz[p.id];bz.owner=o;bz.auto={buy:true,sell:true};
      for(const q of W.people.filter(q=>q.kind==="seeker"&&!q.emp).slice(0,Math.min(3,BIZ[p.biz].slots))){hireTo(q,{kind:"worker",biz:p.id},o)}note(`${HOUSES[o].n} bought ${p.n}`)}}
  else if(r.money>3500&&rnd()<.3&&S.boats.filter(b=>b.owner===o).length<5){r.money-=BOATS.smack.price;const b=makeBoat("smack",o,"fiske",pick(BOATNAMES));b.routine="fish";S.boats.push(b);
    for(const q of W.people.filter(q=>q.kind==="seeker"&&!q.emp).slice(0,3))hireTo(q,{kind:"crew",boat:b.id},o);note(`${HOUSES[o].n} launched a new smack, the ${b.name}`)}
  for(const p of W.plotList)if(S.biz[p.id].owner===o)r.money-=8}}
function hireTo(p,role,owner){owner=owner||"you";p.emp=owner;p.kind=role.kind==="crew"?"crew":"worker";
  if(role.kind==="crew"){p.boat=role.boat;p.job={kind:"crew",place:"boat:"+role.boat,start:4.8,end:16}}else{p.boat=null;p.job={kind:"worker",place:"biz:"+role.biz,start:6.5,end:17.5}}
  if(owner==="you")S.hires[p.id]=role;else{const bz=role.biz&&S.biz[role.biz];if(bz)bz.workers.push(p.id)}
  if(p.state==="aboard"){const b=boatById(p.boat);if(b)b.crew=Math.max(0,b.crew-1);p.state="in"}p.next=0}
function fire(p){delete S.hires[p.id];if(p.state==="aboard"){const b=boatById(p.boat);if(b)b.crew=Math.max(0,b.crew-1)}p.emp=null;p.kind="seeker";p.boat=null;p.job={kind:"seeker",place:null,start:0,end:0};p.state="in";p.next=0}
function rollWeather(){const w=seasonWeather();S.wx={w,wind:w==="fair"?3+rnd()*4:w==="fresh"?8+rnd()*5:15+rnd()*7,dir:180+rnd()*120};S.wx.sky=skyFor(w)
  if(w==="gale")note("A gale is blowing in from the Skagerrak. Small boats stay home today.","bad")}

/* ================= THE CLOCK ================= */
let lastHour=-1;
function simStep(dtReal){const gdtTot=dtReal*60*S.speed;let left=gdtTot;
  while(left>0){const gdt=Math.min(left,40);left-=gdt;const before=S.t;S.t+=gdt;
    const h0=Math.floor(before/3600),h1=Math.floor(S.t/3600);if(h1!==h0)hourly(h1);
    if(S.me){meStep(gdt,dtReal*gdt/gdtTot);workStep(gdt/3600);sleepStep(gdt/3600);studyStep(gdt/3600);copsStep(gdt);crimeStep(gdt);heatStep(gdt/3600)}
    cuttersStep(gdt);jobStep();
    peopleStep(gdt);vehStep(gdt);ambStep(gdt);
    for(const b of S.boats){boatStep(b,gdt);if(b.owner!=="you"||b.routine)routineStep(b)}separate();shipsStep(gdt);airStep(gdt);
    bizStep(gdt/3600);marketsStep(gdt/3600);econStep(gdt/3600);
    while(LATER.length)LATER.shift()()}
  checkObjectives();if(S.me)eventsStep()}
function hourly(hAbs){const h=hAbs%24,d=Math.floor(hAbs/24);
  if(h===6){newDayContracts();rollWeather();spawnShip("freighter","tangen",15);if(d%7===1||d%7===4)spawnShip("liner","silo",17)}
  if(h>=8&&h<=21)sfx("bell");
  if(h===18)dailyWages();

  if(h===0){for(const c of S.contracts)if(c.taken&&!c.done&&S.t>c.due){c.done=true;c.failed=true;S.rep=Math.max(0,S.rep-6);note(`Contract failed: ${c.buyer} gave up waiting for ${GOODS[c.good].n.toLowerCase()}.`,"bad")}
    S.contracts=S.contracts.filter(c=>!c.done||c.t0>S.t-DAY);const dd=S.stats.day;if(dd.in||dd.out)note(`Day ended: earned ${kr(dd.in)}, spent ${kr(dd.out)}`);S.stats.day={in:0,out:0}}
  if(S.me)meHourly();cartsCheck();saveGame(true)}
