/* ================= THE HOUSES OF KRISTIANSAND: who owns the town, and how they fare =================
   A town economy that runs on its own, owned link by link:
   - raw goods: farms (potatoes, grain), woodlots (timber), fishing stations (fish), shipping houses (coal, salt, tin, grain from abroad);
   - processing: bakeries, breweries, smokehouses, salteries, canneries;
   - selling: taverns, general stores; and the gangs' card rooms and pawnbrokers.
   Every business has an owner. Owners hire and lay off by the margin, buy inputs, sell where the price is best,
   build where the town is short, sell off what loses money, and go bust. Families age, marry, have children,
   die out, split into branches; newcomers arrive. Two gangs run protection on their turf and fight each other.
   The player's own businesses keep their physical carts and crews; everything else runs here. */

const FAC_COLS=["#2f6b4a","#7a3b6e","#a8582a","#3c5f8f","#8a7a2a","#6a3a2a","#2a6a7a","#9a4a5a","#5a6a2a","#4a4a8a","#8a5a3a","#3a7a5a","#7a2a3a","#5a4a7a","#2a5a3a","#9a7a4a","#4a6a8a","#6a5a5a","#7a6a2a","#3a3a5a","#8a3a6a","#2a7a6a"];
// raw producers, processors, sellers: the macro side of each business type (amounts per day with a full staff)
const MAC={
  farm:{out:{potatoes:[0,6,28,0],grain:[0,8,22,0]}},
  woodlot:{out:{timber:[16,16,15,11]}},
  fishery:{out:{fish:[19,22,18,10]},in:{coal:.8}},
  importer:{},
  bakery:{cyc:12},brewery:{cyc:9},smokehouse:{cyc:6},saltery:{cyc:5},cannery:{cyc:6},
  tavern:{},shop:{},den:{},pawn:{},warehouse:{}};
Object.assign(BIZ,{
  farm:{n:"Farm",price:1500,title:0,slots:4,wage:3,store:500,in:{},out:{potatoes:1,grain:1},rate:0,macro:1,desc:"Potatoes and grain. Planted in spring, lifted in summer and autumn; the cellars must last the winter."},
  woodlot:{n:"Woodlot",price:1100,title:0,slots:3,wage:3,store:300,in:{},out:{timber:1},rate:0,macro:1,desc:"Fells pine and birch for firewood and building. Sells at Torvet and Tangen."},
  fishery:{n:"Fishing station",price:1800,title:0,slots:4,wage:4,store:200,in:{},out:{fish:1},rate:0,macro:1,desc:"A boat shed, a few boats and their crews. Lands fish at Fiskebrygga; burns a little coal."},
  importer:{n:"Shipping house",price:5200,title:2,slots:5,wage:5,store:400,in:{},out:{},rate:0,macro:1,desc:"Runs a steamer to Hamburg and Newcastle: coal, salt, tinplate and grain, landed at Tangen."},
  shop:{n:"General store",price:1200,title:0,slots:2,wage:3,store:0,in:{},out:{},rate:0,macro:1,desc:"Sells to townsfolk passing the door. A busy street means a busy till."},
  den:{n:"Card room",price:900,title:0,slots:2,wage:3,store:0,in:{},out:{},rate:0,macro:1,gang:1,desc:"Cards and dice in a back room. The house always wins."},
  pawn:{n:"Pawnbroker",price:800,title:0,slots:1,wage:3,store:0,in:{},out:{},rate:0,macro:1,gang:1,desc:"Lends against watches and wedding rings, and asks no questions about where they came from."}});
const BNOUN={farm:"farm",woodlot:"woodlot",fishery:"fishing station",importer:"shipping house",shop:"store",den:"card room",pawn:"pawnbroker",tavern:"tavern",bakery:"bakery",brewery:"brewery",smokehouse:"smokehouse",saltery:"saltery",cannery:"cannery",warehouse:"warehouse"};
// where each kind of business can stand
const ZONES={
  kvad:{x:-60,y:40,r:300,n:"Kvadraturen",t:["shop","bakery","tavern","pawn","den","brewery"]},
  pose:{x:-60,y:390,r:150,n:"Posebyen",t:["bakery","shop","tavern"]},
  grav:{x:-200,y:-470,r:190,n:"Gravane",t:["smokehouse","warehouse","fishery","pawn","den"]},
  fisk:{x:-10,y:-480,r:130,n:"Fiskebrygga",t:["fishery"]},
  node:{x:180,y:-640,r:150,n:"Nodeviga",t:["smokehouse","fishery"]},
  odd:{x:250,y:-820,r:170,n:"Odderøya",t:["saltery","fishery"]},
  kanal:{x:40,y:-900,r:160,n:"Kanalbyen",t:["saltery","cannery"]},
  silo:{x:-240,y:-760,r:160,n:"Silokaia",t:["cannery","importer"]},
  tang:{x:780,y:-170,r:230,n:"Tangen",t:["importer","warehouse","den","tavern","fishery","brewery","bakery"]},
  lund:{x:1000,y:650,r:380,n:"Lund",t:["farm","brewery","tavern","shop","farm"]},
  grim:{x:-1150,y:250,r:320,n:"Grim",t:["farm","woodlot"]},
  bane:{x:-760,y:1000,r:320,n:"Baneheia",t:["woodlot"]},
  gimle:{x:420,y:1350,r:330,n:"Gimle",t:["farm","woodlot"]}};
const WATERSIDE={fishery:1,importer:1,smokehouse:1,saltery:1,cannery:1,warehouse:1};
// the houses at the start: two that dominate, a few large, many small; and two gangs
const FAC_START=[
  ["wer","Wergeland","dom",{fishery:2,saltery:1,importer:1,shop:1,farm:1}],
  ["tid","Tidemand","dom",{importer:1,smokehouse:1,cannery:1,warehouse:1,fishery:1,shop:1}],
  ["fid","Fidjeland","large",{woodlot:2,brewery:1,farm:1}],
  ["sal","Salvesen","large",{bakery:2,farm:2,shop:1}],
  ["abr","Abrahamsen","mid",{fishery:2,smokehouse:1}],
  ["tor","Torjussen","mid",{tavern:1,shop:1}],
  ["moe","Moen","mid",{farm:2}],
  ["hol","Holte","mid",{smokehouse:1,fishery:1}],
  ["odd","Odderstøl","small",{fishery:1}],["str","Strand","small",{shop:1}],["ber","Berge","small",{bakery:1}],["sod","Sødal","small",{farm:1}],
  ["fje","Fjeld","small",{woodlot:1}],["hel","Hellesund","small",{tavern:1}],["sve","Svendsen","small",{shop:1}],["tho","Thorsen","small",{fishery:1}],
  ["cmp","the Brass Compass","gang",{den:1,pawn:1}],
  ["tng","the Tangen Boys","gang",{den:1,pawn:1}]];
const TURF={cmp:{x:-220,y:-420,r:430,n:"the west harbour"},tng:{x:780,y:120,r:520,n:"Tangen and Lund"}};
const FAC_MONEY={dom:[9000,13000],large:[3800,5600],mid:[1700,2800],small:[600,1200],gang:[1200,1800]};
// existing plots: who owns them at the start
const PLOT_OWN={p_smoke2:"tid",p_salt2:"wer",p_can1:"tid",p_ware2:"tid",p_tav1:"tng",p_brew1:"fid",p_bake1:"sal"};
for(const p of PLACES)if(PLOT_OWN[p.id])p.owner=PLOT_OWN[p.id];

/* ---------- business sites: picked from the town's real buildings, the same every game ---------- */
let LOTS=[];// spare sites where new businesses can be built later
(function genSites(){const R=mulberry(777),used=new Set(),near=(x,y,d)=>PLACES.some(p=>hyp(p.x-x,p.y-y)<d);
  const pickIn=(z,type)=>{const Z=ZONES[z],c=bldNear(Z.x,Z.y,Z.r).filter(b=>!b.gone&&!b.tag&&!used.has(b.i)&&b.area>=(type==="farm"?60:70)&&b.area<=2400&&!near(b.x,b.y,38)&&(!WATERSIDE[type]||clearance(b.x,b.y)<60));
    if(!c.length)return null;const b=c[Math.floor(R()*c.length)];used.add(b.i);return b};
  const zoneFor=t=>{const zs=Object.keys(ZONES).filter(k=>ZONES[k].t.includes(t));return zs[Math.floor(R()*zs.length)]};
  const mk=(type,owner,sn)=>{for(let k=0;k<6;k++){const z=zoneFor(type);const b=pickIn(z,type);if(!b)continue;
    const p={id:"q_"+PLACES.length,n:`${sn||ZONES[z].n} ${BNOUN[type]}`,x:b.x,y:b.y,kind:"plot",biz:type,owner,zone:z};
    if(WATERSIDE[type]){const q=nearestWater(b.x,b.y,8);if(q&&hyp(q[0]-b.x,q[1]-b.y)<90){p.qx=q[0];p.qy=q[1]}}
    PLACES.push(p);return p}return null};
  for(const [id,sn,size,hold] of FAC_START)for(const [t,n] of Object.entries(hold))for(let i=0;i<n;i++){
    // the gangs' places get names of their own
    const p=mk(t,id,id==="cmp"||id==="tng"?null:sn);if(p&&id==="cmp")p.n=t==="den"?"Vestre Strandgate card room":"Gravane pawnbroker";if(p&&id==="tng")p.n=t==="den"?"Back room at Tangen":"Elvegata pawnshop"}
  // a few businesses for sale from the start
  for(const t of ["farm","shop","fishery","woodlot","bakery","tavern"])mk(t,null);
  // spare lots: empty sites for the town to grow into
  for(const z of Object.keys(ZONES))for(let i=0;i<6;i++){const t=ZONES[z].t[i%ZONES[z].t.length],b=pickIn(z,t);if(b)LOTS.push({x:b.x,y:b.y,z,b:b.i})}})();

/* ---------- state ---------- */
const famName=f=>f.kind==="gang"?f.n.replace(/^the /,"The "):`House ${f.sn}`;
function facCol(i){return FAC_COLS[i%FAC_COLS.length]}
function newPerson(fem,age,last){return {n:`${pick(FIRST.slice(fem?20:0,fem?40:20))} ${last}`,fem,age,id:Math.floor(rnd()*1e9)}}
function worldInit(){if(S.fac)return;S.fac={};S.wsim={day:dayOf(S.t),yr:yearOf(S.t),chron:[],hist:{t:[],w:{}},pop:14000,pop0:14000,next:1,lots:LOTS.map(l=>Object.assign({},l)),built:[],q:0,prot:{},refuse:{}};
  FAC_START.forEach(([id,sn,size,hold],i)=>{const [a,b]=FAC_MONEY[size];const f={id,sn,n:size==="gang"?sn:`House ${sn}`,kind:size==="gang"?"gang":"family",size,col:facCol(i),
      founded:S.t,trait:{amb:.3+rnd()*.7,thrift:rnd(),agg:rnd()},members:[],allies:[],soldiers:size==="gang"?6+rint(0,4):0,peak:0};
    S.rivals[id]={money:Math.round(a+rnd()*(b-a))};
    if(f.kind==="family"){const hf=rnd()<.12,head=newPerson(hf,32+rint(0,30),sn);head.head=1;f.members.push(head);
      if(rnd()<.85){const sp=newPerson(!hf,head.age-rint(-3,8),sn);sp.spouse=1;f.members.push(sp)}
      const kids=size==="dom"?rint(2,5):size==="small"?rint(0,2):rint(1,4);for(let k=0;k<kids;k++)f.members.push(newPerson(rnd()<.5,Math.max(0,head.age-22-rint(0,16)),sn))}
    else{const boss=newPerson(false,28+rint(0,20),pick(LASTN));boss.head=1;f.members.push(boss)}
    S.fac[id]=f});
  for(const id in S.fac)regFac(S.fac[id]);
  for(const p of W.plotList){const bz=S.biz[p.id];if(bz&&bz.owner&&BIZ[p.biz].macro)bz.wn=BIZ[p.biz].slots}
  if(S.biz.p_tav1)S.biz.p_tav1.wn=2}
function regFac(f){HOUSES[f.id]={n:famName(f),col:f.col}}
const facAlive=f=>!f.fallen;
const facBiz=id=>W.plotList.filter(p=>S.biz[p.id]&&S.biz[p.id].owner===id);
function facWorth(id){const r=S.rivals[id]||{money:0};let w=r.money;for(const p of facBiz(id))w+=BIZ[p.biz].price*.8;return w}
function chron(msg,kind){const W_=S.wsim;W_.chron.unshift({t:S.t,msg,kind:kind||""});if(W_.chron.length>160)W_.chron.length=160;
  if(!S.spectate&&S.started&&(kind==="big"||kind==="bad"))note(msg,kind==="bad"?"bad":undefined);else if(!S.spectate&&S.log){S.log.unshift({t:S.t,msg});if(S.log.length>60)S.log.length=60}}

/* ---------- markets: the export agents at the harbour office ---------- */
function worldMarkets(){const m=S.mk;
  if(!m.export)m.export={n:"Export agents",goods:{smoked:{stock:40,target:40,cons:16},klipp:{stock:40,target:40,cons:18},cans:{stock:50,target:50,cons:22}}};
  for(const g of ["grain","potatoes"])if(!m.tangen.goods[g])m.tangen.goods[g]={stock:120,target:120,imp:g==="grain"?40:0};
  const tv=m.torvet.goods;if(!tv.timber)tv.timber={stock:40,target:40};if(!tv.coal)tv.coal={stock:30,target:30};
  // Torvet serves the whole town: its stalls hold a few days of what people need
  if(!m.torvet.scaled){m.torvet.scaled=1;for(const g of Object.values(tv)){g.target*=DEMAND;g.stock*=DEMAND}}}
// best market to sell a good in, and where to buy it
const SELLS={fish:["fiske","torvet","voie","flekk"],smoked:["torvet","export"],klipp:["torvet","export"],cans:["torvet","export"],bread:["torvet"],beer:["torvet"],potatoes:["torvet","tangen"],grain:["tangen"],timber:["torvet","tangen"],coal:["tangen","torvet"],salt:["tangen"],tin:["tangen"]};
const BUYS={fish:"fiske",grain:"tangen",timber:"tangen",coal:"tangen",salt:"tangen",tin:"tangen",beer:"torvet",potatoes:"torvet",bread:"torvet"};
function bestSell(g){let best=null,bp=0;for(const id of SELLS[g]||[]){const m=S.mk[id];if(!m||!m.goods[g])continue;const p=sellPrice(m,g);if(p>bp){bp=p;best=id}}return best?[best,bp]:[null,0]}
function sellTo(owner,g,q,floor){const [id]=bestSell(g);if(!id)return 0;const m=S.mk[id],s=m.goods[g];let got=0,n=0;
  // sell in lots, so the price falls as the market fills
  while(n<q){const lot=Math.min(q-n,Math.max(1,s.target*.08));const p=sellPrice(m,g);if(p<floor)break;s.stock+=lot;got+=p*lot;n+=lot}
  if(got)earnW(owner,got);return n}
function buyFrom(owner,g,q){const m=S.mk[BUYS[g]||"tangen"],s=m&&m.goods[g];if(!s)return 0;let n=0,cost=0;
  while(n<q&&s.stock>2){const lot=Math.min(q-n,Math.max(1,s.target*.08),s.stock-2);const p=buyPrice(m,g);if(owner!=="you"&&S.rivals[owner].money<p*lot)break;s.stock-=lot;cost+=p*lot;n+=lot;if(owner==="you"&&S.money<cost)break}
  spendW(owner,cost);return n}
function earnW(o,v){if(o==="you"){S.money+=v;S.stats.earned+=v}else if(S.rivals[o])S.rivals[o].money+=v;const W_=S.wsim;W_.inc=W_.inc||{};W_.inc[o]=(W_.inc[o]||0)+v}
function spendW(o,v){if(o==="you"){S.money-=v;S.stats.spent+=v}else if(S.rivals[o])S.rivals[o].money-=v}
const SEAI=()=>seasonIdx(S.t),seaV=v=>Array.isArray(v)?v[SEAI()]:v;

/* ---------- what a business would earn in a day at today's prices ---------- */
function dayMargin(type){const B=BIZ[type],M=MAC[type];if(!M)return 0;let v=0;
  if(M.cyc){let rv=0,ct=0;for(const [g,q] of Object.entries(B.out))rv+=q*bestSell(g)[1];for(const [g,q] of Object.entries(B.in)){const m=S.mk[BUYS[g]||"tangen"];ct+=q*(m&&m.goods[g]?buyPrice(m,g):GOODS[g].b*1.5)}v=M.cyc*(rv-ct)}
  else if(M.out){for(const [g,q] of Object.entries(M.out))v+=q.reduce((a,b)=>a+b,0)/4*bestSell(g)[1];if(M.in)for(const [g,q] of Object.entries(M.in))v-=q*buyPrice(S.mk.tangen,g)}
  else if(type==="importer")v=impMargin()*55;
  else if(type==="tavern")v=tavShare()*6;else if(type==="shop")v=shopShare(null)*1;else if(type==="den")v=S.wsim.pop/1000*2.2*(.6+townMood());else if(type==="pawn")v=S.wsim.pop/1000*1.4*(1.5-townMood());else if(type==="warehouse")v=7;
  return v-B.wage*B.slots-B.price*.0015}
// a shipload abroad pays the gap between Hamburg and Tangen
const ABROAD={coal:1.7,salt:2.2,tin:3.4,grain:1.6};
function impMargin(){let best=0;for(const [g,c] of Object.entries(ABROAD)){const m=S.mk.tangen,s=m.goods[g];if(!s)continue;best=Math.max(best,sellPrice(m,g)-c-.25)}return best}
function tavShare(){const n=W.plotList.filter(p=>p.biz==="tavern"&&S.biz[p.id].owner&&!S.biz[p.id].dmg).length||1;return dayRate(NEEDS.drink.day)*.6*S.wsim.pop/S.wsim.pop0/n}
// streets: how much foot traffic passes a door. Busy near Torvet and the main streets, quiet at the edges
function footfall(p){if(p.ff!=null)return p.ff;const n=NODES[p.node];let ff=.2;if(n){ff+=Math.min(1.2,(n.e?n.e.length:2)*.15);ff+=Math.max(0,1-hyp(n.x+60,n.y-20)/500)*1.6}return p.ff=ff}
function shopShare(p){const shops=W.plotList.filter(q=>q.biz==="shop"&&S.biz[q.id].owner&&!S.biz[q.id].dmg);const tot=shops.reduce((a,q)=>a+footfall(q),0)||1;
  const pool=(S.wsim.spendDay||900)*.09;return p?pool*footfall(p)/tot:pool/Math.max(1,shops.length)}

/* ---------- the hour-by-hour running of every business not yours (and the macro types you own) ---------- */
function worldStep(gdtH){if(!S.fac)worldInit();worldMarkets();const W_=S.wsim,si=SEAI();
  for(const p of W.plotList){const bz=S.biz[p.id];if(!bz||!bz.owner)continue;const B=BIZ[p.biz],M=MAC[p.biz];
    if(bz.owner==="you"&&!B.macro)continue;if(bz.dmg>0){bz.dmg-=gdtH/24;continue}
    const staff=(bz.wn??B.slots)/B.slots;if(!staff)continue;
    if(M.cyc){let c=M.cyc*staff*gdtH/24;for(const [g,q] of Object.entries(B.in))c=Math.min(c,(bz.stock[g]||0)/q);
      if(c>0){for(const [g,q] of Object.entries(B.in))bz.stock[g]-=q*c;for(const [g,q] of Object.entries(B.out))bz.stock[g]=(bz.stock[g]||0)+q*c}}
    else if(M.out){const Y=W_.Y||{crop:1,pot:1,fish:1};for(const [g,q] of Object.entries(M.out))bz.stock[g]=Math.min(B.store,(bz.stock[g]||0)+seaV(q)*staff*gdtH/24*(S.wx&&S.wx.w==="gale"&&p.biz==="fishery"?.2:1)*(g==="fish"?Y.fish:g==="potatoes"?Y.pot*Y.crop:g==="grain"?Y.crop:1));
      if(M.in)for(const [g,q] of Object.entries(M.in))bz.stock[g]=Math.max(0,(bz.stock[g]||0)-q*staff*gdtH/24)}
    else if(p.biz==="tavern"&&bz.owner!=="you"){const want=tavShare()*gdtH/24*staff,beer=Math.min(bz.stock.beer||0,want);bz.stock.beer=(bz.stock.beer||0)-beer;earnW(bz.owner,beer*8.5)}
    else if(p.biz==="shop"){earnW(bz.owner,shopShare(p)*gdtH/24*(.5+.5*staff))}
    else if(p.biz==="den"){earnW(bz.owner,W_.pop/1000*2.2*(.6+townMood())*gdtH/24*staff)}
    else if(p.biz==="pawn"){earnW(bz.owner,W_.pop/1000*1.4*(1.5-townMood())*gdtH/24*staff)}
    else if(p.biz==="warehouse"&&bz.owner!=="you"){earnW(bz.owner,7*gdtH/24)}}
  // four times a day: trade, hire and fire
  W_.q+=gdtH;if(W_.q>=6){const dq=W_.q;W_.q=0;worldTrade(dq/24)}
  const d=dayOf(S.t);if(d!==W_.day){W_.day=d;worldDaily()}
  const y=yearOf(S.t);if(y!==W_.yr){W_.yr=y;worldYearly()}}
function worldTrade(fd){for(const p of W.plotList){const bz=S.biz[p.id];if(!bz||!bz.owner||bz.dmg>0)continue;const B=BIZ[p.biz],M=MAC[p.biz],o=bz.owner;
    if(o==="you"&&!B.macro)continue;
    // sell what's made; hold if the price has collapsed and there's room
    for(const g of Object.keys(B.out)){const st=bz.stock[g]||0;if(st<1)continue;const full=st>B.store*.8,floor=GOODS[g].b*(full?.25:p.biz==="farm"&&SEAI()>=2?.7:.55);
      const keep=p.biz==="farm"&&g==="potatoes"&&SEAI()===2?st*.4:0;const n=sellTo(o,g,st-keep,floor);bz.stock[g]=st-n}
    // inputs for the next half day
    const staff=(bz.wn??B.slots)/B.slots;
    if(M.cyc&&staff>0)for(const [g,q] of Object.entries(B.in)){const want=q*M.cyc*staff*.6-(bz.stock[g]||0);if(want>0)bz.stock[g]=(bz.stock[g]||0)+buyFrom(o,g,want)}
    if(M.in&&staff>0)for(const [g,q] of Object.entries(M.in)){const want=q*1.5-(bz.stock[g]||0);if(want>0)bz.stock[g]=(bz.stock[g]||0)+buyFrom(o,g,want)}
    if(p.biz==="tavern"&&o!=="you"&&staff>0){const want=tavShare()*.7-(bz.stock.beer||0);if(want>0)bz.stock.beer=(bz.stock.beer||0)+buyFrom(o,"beer",want)}
    // wages and upkeep
    const cost=((bz.wn??B.slots)*B.wage+B.price*.0015)*fd;spendW(o,cost);bz.cost=(bz.cost||0)+cost}
  // shipping houses: a steamer comes in every couple of days with whatever pays best
  for(const p of W.plotList){if(p.biz!=="importer")continue;const bz=S.biz[p.id];if(!bz.owner||bz.dmg>0||!bz.wn)continue;bz.voy=(bz.voy||0)+fd;
    if(bz.voy>=2&&!(S.wx&&S.wx.w==="gale")){bz.voy=0;const m=S.mk.tangen;let room=150*bz.wn/5;
      const opts=Object.entries(ABROAD).filter(([g])=>m.goods[g]).map(([g,c])=>[g,sellPrice(m,g)-c]).filter(x=>x[1]>.2).sort((a,b)=>b[1]-a[1]);
      for(const [g] of opts){if(room<=0)break;const q=Math.min(room,Math.max(0,m.goods[g].target*1.3-m.goods[g].stock));if(q<8)continue;spendW(bz.owner,q*ABROAD[g]);sellTo(bz.owner,g,q,0);room-=q}}}}
// once a day: the town grows or shrinks, owners adjust staff, and the houses make their moves
function worldDaily(){const W_=S.wsim,T=S.town;
  W_.spendDay=T?(T.spend-(W_.lastSpend||0)):900;W_.lastSpend=T?T.spend:0;
  const mood=townMood();W_.pop=Math.max(4000,W_.pop*(1+(mood>.9?.0012:mood>.75?.0005:mood<.55?-.005:-.0015)));
  // staff by margin
  for(const p of W.plotList){const bz=S.biz[p.id];if(!bz||!bz.owner||bz.owner==="you")continue;const B=BIZ[p.biz];const m=dayMargin(p.biz),money=S.rivals[bz.owner]?S.rivals[bz.owner].money:0;
    bz.ema=(bz.ema??m)*.8+m*.2;bz.wn=m<=-B.wage*B.slots*.3?0:m<0?Math.ceil(B.slots/2):B.slots;if(money<0)bz.wn=Math.min(bz.wn,Math.ceil(B.slots/2))}
  for(const f of Object.values(S.fac))if(facAlive(f))(f.kind==="gang"?gangDay:famDay)(f);
  // newcomers buy up what's left lying empty
  const free=W.plotList.filter(p=>S.biz[p.id]&&!S.biz[p.id].owner);if(free.length>=4&&rnd()<.08)newcomer();
  if(dayOf(S.t)%SEASON_DAYS===0)histSample();W.growDirty=true}
function histSample(){const H=S.wsim.hist;H.t.push(S.t);for(const id in S.fac){(H.w[id]=H.w[id]||[]).length=H.t.length-1;H.w[id].push(facAlive(S.fac[id])?Math.round(facWorth(id)):null)}
  if(H.t.length>240){H.t=H.t.filter((_,i)=>i%2===0);for(const id in H.w)H.w[id]=H.w[id].filter((_,i)=>i%2===0)}}

/* ---------- the families ---------- */
function famDay(f){const id=f.id,r=S.rivals[id],mine=facBiz(id),worth=facWorth(id);f.peak=Math.max(f.peak||0,worth);
  // a house lives as well as it can afford: servants, silver, a summer place at Lund
  r.money-=f.members.length*3+Math.max(0,r.money-6000)*.01+Math.pow(Math.max(0,mine.length-6),1.5)*1.2;// and a big house needs managers, clerks and lawyers
  // ruin
  if(r.money<-Math.max(600,worth*.25)){f.debt=(f.debt||0)+1;if(f.debt>=3){fall(f,`The House of ${f.sn} is bankrupt. Its creditors sell off ${mine.length?mine.map(p=>p.n).join(", "):"what little is left"}.`);return}}else f.debt=0;
  // short of money: sell the worst business to whoever bids
  if(r.money<0&&mine.length){const worst=mine.slice().sort((a,b)=>(S.biz[a.id].ema||0)-(S.biz[b.id].ema||0))[0];sellBiz(worst,id,"debts");return}
  // expansion: a house with money to spare goes looking
  const reserve=900+mine.length*350;if(r.money<reserve||rnd()>.18+f.trait.amb*.3)return;
  const opts=[];
  for(const p of W.plotList){const bz=S.biz[p.id];if(!bz||BIZ[p.biz].gang)continue;const m=dayMargin(p.biz),B=BIZ[p.biz];
    if(!bz.owner&&r.money>B.price*1.05+reserve*.4)opts.push({k:"buy",p,cost:B.price,roi:m*YEAR_DAYS*4/B.price});
    else if(bz.owner&&bz.owner!==id&&bz.owner!=="you"&&S.fac[bz.owner]&&S.fac[bz.owner].kind==="family"){const so=S.rivals[bz.owner].money,weak=so<300||(bz.ema||0)<0;
      if(weak&&S.t-(bz.since||0)>YEAR_DAYS*2*DAY&&r.money>B.price*1.2+reserve*.4&&!f.allies.includes(bz.owner))opts.push({k:"take",p,cost:B.price*(so<0?.75:1.05),roi:m*YEAR_DAYS*4/B.price*(f.trait.agg+.3)})}}
  for(const t of ["farm","woodlot","fishery","bakery","brewery","smokehouse","saltery","cannery","shop","tavern","importer"]){const B=BIZ[t];if(r.money<B.price*1.35+reserve*.3)continue;if(t==="importer"&&f.size!=="dom"&&worth<9000)continue;
    if(!S.wsim.lots.some(l=>ZONES[l.z].t.includes(t)))continue;opts.push({k:"build",t,cost:B.price*1.3,roi:dayMargin(t)*YEAR_DAYS*4/(B.price*1.3)})}
  const best=opts.filter(o=>o.roi>.22).sort((a,b)=>b.roi-a.roi)[0];if(!best)return;
  if(best.k==="buy"){r.money-=best.cost;setOwner(best.p,id);chron(`House ${f.sn} buys ${best.p.n}.`)}
  else if(best.k==="take"){const old=S.biz[best.p.id].owner;r.money-=best.cost;S.rivals[old].money+=best.cost;setOwner(best.p,id);chron(`House ${f.sn} buys ${best.p.n} from ${famName(S.fac[old])}${S.rivals[old].money<best.cost?", who needed the money":""}.`)}
  else{const p=buildBiz(best.t,id);if(p){r.money-=best.cost;chron(`House ${f.sn} builds a new ${BNOUN[best.t]}: ${p.n}.`)}}}
function setOwner(p,id){const bz=S.biz[p.id];bz.owner=id;bz.wn=BIZ[p.biz].slots;bz.ema=null;bz.since=S.t;W.ownDirty=true}
function sellBiz(p,from,why){const B=BIZ[p.biz];// the richest family that can use it bids; otherwise it goes on the market
  const bidders=dayMargin(p.biz)<=0?[]:Object.values(S.fac).filter(f=>facAlive(f)&&f.id!==from&&f.kind===(B.gang?"gang":"family")&&S.rivals[f.id].money>B.price*.9+600).sort((a,b)=>S.rivals[b.id].money-S.rivals[a.id].money);
  const b=bidders[0],price=B.price*(why==="debts"?.7:.85);
  const who=from==="you"?(S.dyn?`The House of ${S.dyn.name}`:"You"):from&&S.fac[from]?famName(S.fac[from]):"The auctioneer";
  if(b){S.rivals[b.id].money-=price;if(from==='you'){S.money+=price;note(`House ${b.sn} buys ${p.n} for ${kr(price)}.`,'good')}else if(from&&S.rivals[from])S.rivals[from].money+=price;setOwner(p,b.id);if(from||rnd()<.5)chron(`${who} sells ${p.n} to House ${b.sn}${why==="debts"?" to pay its debts":""}.`)}
  else{if(from==='you'){S.money+=B.price*.4;note(`Nobody bids; the auctioneer gets ${kr(B.price*.4)} for ${p.n}.`)}else if(from&&S.rivals[from])S.rivals[from].money+=B.price*.4;const bz=S.biz[p.id];bz.owner=null;bz.wn=0;W.ownDirty=true;chron(`${p.n} is up for sale${from&&S.fac[from]?`; ${famName(S.fac[from])} can't keep it`:""}.`)}}
function fall(f,msg){f.fallen=S.t;chron(msg,"big");for(const p of facBiz(f.id))sellBiz(p,null,"auction");S.rivals[f.id].money=0}
function buildBiz(t,owner){const L=S.wsim.lots,i=L.findIndex(l=>ZONES[l.z].t.includes(t));if(i<0)return null;const l=L.splice(i,1)[0];
  const f=S.fac[owner];const def={id:"n_"+(S.wsim.next++),n:`${f?f.sn.split(" of ")[0]:owner==="you"&&S.dyn?S.dyn.name:ZONES[l.z].n} ${BNOUN[t]}`,x:l.x,y:l.y,kind:"plot",biz:t,zone:l.z};
  if(WATERSIDE[t]){const q=nearestWater(l.x,l.y,8);if(q&&hyp(q[0]-l.x,q[1]-l.y)<90){def.qx=q[0];def.qy=q[1]}}
  S.wsim.built.push(def);const p=addPlot(def);S.biz[p.id]={owner,stock:{},prog:0,auto:{buy:true,sell:true},workers:[],cart:null,wn:BIZ[t].slots,since:S.t};W.ownDirty=true;return p}
function moreLots(n){const used=new Set(W.plotList.map(p=>p.b&&p.b.i));for(const l of S.wsim.lots)used.add(l.b);const zs=Object.keys(ZONES);
  for(let k=0;k<n*4&&n>0;k++){const z=pick(zs),Z=ZONES[z],c=bldNear(Z.x,Z.y,Z.r).filter(b=>!b.gone&&!b.tag&&!used.has(b.i)&&b.area>=70&&b.area<=2400);if(!c.length)continue;const b=pick(c);used.add(b.i);S.wsim.lots.push({x:b.x,y:b.y,z,b:b.i});n--}}
function addPlot(def){const p=Object.assign({},def);const c=bldNear(p.x,p.y,40).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y));if(c[0]){p.b=c[0];p.x=c[0].x;p.y=c[0].y}
  const n=nearestNode(p.x,p.y);p.node=n?n.i:0;if(p.qx!==undefined){const qn=nearestNode(p.qx,p.qy);p.qnode=qn?qn.i:p.node}
  W.plc[p.id]=p;W.plotList.push(p);return p}
const MORE_NAMES=["Aanensen","Bentsen","Christophersen","Dahl","Egeland","Finne","Gabrielsen","Haugland","Isaksen","Jacobsen","Knudsen","Lohne","Mørch","Nygaard","Omdal","Pettersen","Reinertsen","Skeie","Tønnesen","Ugland","Vatne","Wiborg","Aasland","Berntsen","Clausen","Eilertsen","Frøysland","Gjervold","Homme","Jensen","Kittelsen","Mosby","Nævestad","Olsen-Vik","Puntervold","Rasmussen","Sørensen","Tveit","Ullestad","Våge"];
function newcomer(){const used=new Set(Object.values(S.fac).filter(facAlive).map(f=>f.sn));const names=LASTN.concat(MORE_NAMES).filter(n=>!used.has(n));if(!names.length)return;
  const sn=pick(names),id="f"+(S.wsim.next++),from=pick(["Bergen","Arendal","Stavanger","Mandal","Christiania","Flekkefjord","Copenhagen","Aberdeen"]);
  const f={id,sn,n:`House ${sn}`,kind:"family",size:"small",col:facCol(Object.keys(S.fac).length+3),founded:S.t,trait:{amb:.5+rnd()*.5,thrift:rnd(),agg:rnd()},members:[],allies:[],peak:0};
  const head=newPerson(rnd()<.15,30+rint(0,15),sn);head.head=1;f.members.push(head);if(rnd()<.7)f.members.push(Object.assign(newPerson(!head.fem,head.age-rint(0,6),sn),{spouse:1}));
  S.fac[id]=f;S.rivals[id]={money:1500+rint(0,3500)};regFac(f);chron(`${head.n} arrives from ${from} with money to invest. The House of ${sn} opens its books in Kristiansand.`,"big")}

/* ---------- births, marriages, deaths: once a year ---------- */
function rollYear(){const Y={crop:.85+rnd()*.3,pot:1,fish:.85+rnd()*.3,winter:1,ev:[]};const r=rnd();
  if(r<.1){Y.crop=.4+rnd()*.15;Y.pot=.7;Y.ev.push("drought")}else if(r<.17){Y.pot=.3;Y.ev.push("blight")}else if(r<.27){Y.crop=1.3;Y.pot=1.25;Y.ev.push("bumper")}
  const f=rnd();if(f<.1){Y.fish=.45;Y.ev.push("noherring")}else if(f<.2){Y.fish=1.45;Y.ev.push("herring")}
  const w=rnd();if(w<.12){Y.winter=1.45;Y.ev.push("hardwinter")}else if(w<.22){Y.winter=.75;Y.ev.push("mildwinter")}
  S.wsim.Y=Y;const T={drought:"A dry spring: no rain from May to July. The grain withers in the fields around Lund and Grim; bread will be dear this year.",blight:"Potato blight. The leaves blacken in a week and the tubers rot in the ground.",bumper:"A golden summer. The farms bring in the best harvest anyone can remember.",noherring:"The herring stay away. The boats come back half empty all year.",herring:"The herring are back: the fjord is silver with them and the smokehouses work through the night.",hardwinter:"A hard winter is coming: the old men say the ice will close the Otra. Firewood and coal will be dear.",mildwinter:"A mild winter is promised; the coal merchants curse."};
  for(const e of Y.ev)chron(T[e],e==="bumper"||e==="herring"||e==="mildwinter"?"":"big")}
function worldYearly(){const y=S.wsim.yr;rollYear();for(const f of Object.values(S.fac)){if(!facAlive(f))continue;
    for(const m of f.members)m.age++;
    // deaths
    for(const m of f.members.slice()){const p=m.age<1?.06:m.age<15?.008:m.age<40?.006:clamp((m.age-40)*.0085,.006,.6)+(f.kind==="gang"?.03:0);
      if(rnd()<p){f.members.splice(f.members.indexOf(m),1);if(m.head)succeed(f,m);else if(m.age<15&&f.kind==="family"&&rnd()<.3)chron(`A child of the House of ${f.sn} dies of the fever. ${m.n} was ${m.age}.`)}}
    if(!facAlive(f))continue;
    if(f.kind==="gang"){gangYear(f);continue}
    // births
    for(const w of f.members.filter(m=>m.fem&&(m.spouse||m.inlaw||m.head&&f.members.some(x=>x.spouse))&&m.age>=18&&m.age<=42))if(rnd()<.34)f.members.push(newPerson(rnd()<.5,0,f.sn));
    // marriages: grown children marry into other houses
    for(const m of f.members.filter(m=>!m.head&&!m.spouse&&!m.wed&&m.age>=19&&m.age<=34)){if(rnd()>.28)continue;
      const other=pick(Object.values(S.fac).filter(o=>o!==f&&facAlive(o)&&o.kind==="family"));if(!other)continue;m.wed=other.id;
      if(m.fem){f.members.splice(f.members.indexOf(m),1);const dow=Math.min(S.rivals[f.id].money*.08,600);if(dow>0){S.rivals[f.id].money-=dow;S.rivals[other.id].money+=dow}other.members.push(Object.assign({},m,{wed:f.id,inlaw:1}))}
      else{const w=newPerson(true,Math.max(18,m.age-rint(0,5)),f.sn);w.inlaw=1;w.wed=other.id;f.members.push(w)}
      if(!f.allies.includes(other.id))f.allies.push(other.id);if(!other.allies.includes(f.id))other.allies.push(f.id);
      if(rnd()<.12||(f.size==="dom"&&other.size==="dom"))chron(`${m.n} marries into the House of ${other.sn}. The two houses are now allied.`)}
    // a younger son with ambition starts a branch of his own
    const sons=f.members.filter(m=>!m.head&&!m.fem&&!m.inlaw&&m.age>=24),mine=facBiz(f.id);
    if(sons.length>=2&&mine.length>=6&&S.rivals[f.id].money>7000&&rnd()<.12){const s=sons[sons.length-1];branch(f,s)}
    if(!f.members.length)extinct(f)}
  {const nf=Object.values(S.fac).filter(f=>facAlive(f)&&f.kind==="family").length;let k=nf<12?2:nf<18?1:rnd()<.3?1:0;while(k--)newcomer()}
  moreLots(2+Math.floor(S.wsim.pop/12000));
  // a new gang when the town is poor and the gangs are few
  const gangs=Object.values(S.fac).filter(f=>f.kind==="gang"&&facAlive(f));if(gangs.length<2&&rnd()<(townMood()<.8?.6:.3))newGang();
  // a year in review
  const rank=Object.values(S.fac).filter(f=>facAlive(f)&&f.kind==="family").sort((a,b)=>facWorth(b.id)-facWorth(a.id));if(rank[0])chron(`${y}: the richest house is ${famName(rank[0])} (${kr(facWorth(rank[0].id))}). ${Math.round(S.wsim.pop).toLocaleString("en-US")} people live in the town.`,"year")}
function succeed(f,dead){const kids=f.members.filter(m=>!m.inlaw&&!m.spouse&&m.age>=16).sort((a,b)=>(a.fem-b.fem)||(b.age-a.age));const sp=f.members.find(m=>m.spouse);
  const heir=kids[0]||sp||f.members.filter(m=>m.age>=16)[0];
  if(f.kind==="gang"){if(f.soldiers>2&&rnd()<.85){const nb=newPerson(false,24+rint(0,15),pick(LASTN));nb.head=1;f.members.push(nb);chron(`${dead.n}, boss of ${f.n}, is dead at ${dead.age}. ${nb.n} takes over.`,"big")}else{chron(`${dead.n}, boss of ${f.n}, is dead. Without him the gang falls apart.`,"big");disband(f)}return}
  if(heir&&f.kind==="family"&&facBiz(f.id).length>=12){const sib=f.members.filter(m=>m!==heir&&!m.inlaw&&!m.fem&&m.age>=20);if(sib.length&&rnd()<.4){const s=pick(sib);chron(`The will of ${dead.n} is read. ${s.n} wants his share.`,"big");branch(f,s,.33)}}
  if(heir){heir.head=1;heir.spouse=0;chron(`${dead.n}, head of the House of ${f.sn}, dies at ${dead.age}. ${heir.n}${heir.age<21?`, only ${heir.age},`:""} takes over the house.`,"big");if(heir.age<21)f.trait.amb*=.8}
  else if(f.members.length){const m=f.members[0];m.head=1;chron(`${dead.n} dies at ${dead.age}. ${m.n} is left to hold the House of ${f.sn} together.`,"big")}}
function extinct(f){const ally=f.allies.map(id=>S.fac[id]).filter(a=>a&&facAlive(a)&&a.kind==="family").sort((a,b)=>facWorth(b.id)-facWorth(a.id))[0];
  if(ally){const mine=facBiz(f.id).sort(()=>rnd()-.5),keep=mine.slice(0,Math.ceil(mine.length/2));for(const p of keep)setOwner(p,ally.id);S.rivals[ally.id].money+=Math.max(0,S.rivals[f.id].money)*.5;f.fallen=S.t;
    for(const p of mine.slice(keep.length))sellBiz(p,null,"auction");
    chron(`The House of ${f.sn} has died out. ${keep.length?`${keep.length} of its businesses pass`:"Its money passes"} by marriage to the House of ${ally.sn}${mine.length>keep.length?"; cousins and creditors fight over the rest":""}.`,"big")}
  else fall(f,`The House of ${f.sn} has died out. Its businesses go under the hammer.`)}
function branch(f,s,share){const sn=f.sn.split(" of ")[0],taken=new Set(Object.values(S.fac).map(o=>o.sn)),wheres=["Lund","Grim","Posebyen","Tangen","Kvadraturen","Gimle","Oddernes","Hånes"].filter(w=>!taken.has(`${sn} of ${w}`));if(!wheres.length)return;const id="f"+(S.wsim.next++),where=pick(wheres);
  const nf={id,sn:`${sn} of ${where}`,n:`House ${sn} of ${where}`,kind:"family",size:"mid",col:shadeHex(f.col,.25),founded:S.t,trait:{amb:.6+rnd()*.4,thrift:rnd(),agg:f.trait.agg},members:[],allies:[f.id],peak:0};
  f.members.splice(f.members.indexOf(s),1);s.head=1;nf.members.push(s);f.allies.push(id);
  const all=facBiz(f.id).filter(p=>!BIZ[p.biz].gang),give=share?all.sort(()=>rnd()-.5).slice(0,Math.floor(all.length*share)):all.sort((a,b)=>(S.biz[a.id].ema||0)-(S.biz[b.id].ema||0)).slice(0,2);for(const p of give)setOwner(p,id);
  const m=Math.round(S.rivals[f.id].money*.15);S.rivals[f.id].money-=m;S.fac[id]=nf;S.rivals[id]={money:m};regFac(nf);
  chron(give.length>3?`${s.n} takes ${give.length} of the family businesses and founds the House of ${nf.sn}.`:`${s.n} breaks with his family and founds the House of ${nf.sn}, taking ${give.map(p=>p.n).join(" and ")}.`,"big")}
function shadeHex(hex,k){const n=parseInt(hex.slice(1),16);const f=v=>clamp(Math.round(v+(255-v)*k),0,255).toString(16).padStart(2,"0");return "#"+f(n>>16)+f(n>>8&255)+f(n&255)}

/* ---------- the gangs: protection on their turf, cards and pawn, and war ---------- */
const inTurf=(g,p)=>{const T=S.wsim.turf&&S.wsim.turf[g]||TURF[g];return T&&hyp(p.x-T.x,p.y-T.y)<T.r};
function gangDay(g){const r=S.rivals[g.id];
  // protection money from every business on the turf that isn't theirs
  let take=0;for(const p of W.plotList){const bz=S.biz[p.id];if(!bz||!bz.owner||bz.owner===g.id||!inTurf(g.id,p))continue;const fee=1.5+BIZ[p.biz].price/1600;
    if(bz.owner==="you"){if(S.wsim.refuse[g.id]){if(rnd()<.07)strike(g,p,true)}else{S.money-=fee;take+=fee}continue}
    const o=S.fac[bz.owner];if(!o||o.kind!=="family")continue;
    if(o.trait.agg>.75&&facWorth(o.id)>6000&&rnd()<.5){if(rnd()<.04)strike(g,p)}else{S.rivals[o.id].money-=fee;take+=fee}}
  r.money+=take;g.take=take;
  // the boss lives well, the police are paid, and the rest goes into legitimate business
  r.money-=Math.max(0,r.money-3000)*.015;
  if(r.money>4000&&rnd()<.05){const free=W.plotList.filter(p=>S.biz[p.id]&&!S.biz[p.id].owner&&["tavern","shop","warehouse"].includes(p.biz));if(free.length){const p=pick(free);r.money-=BIZ[p.biz].price;setOwner(p,g.id);chron(`${cap(g.n)} buy ${p.n} through a front man.`)}}
  // soldiers cost money; money buys soldiers
  r.money-=g.soldiers*1.2;if(r.money>400+g.soldiers*120&&g.soldiers<26&&rnd()<.3)g.soldiers++;if(r.money<0&&g.soldiers>0&&rnd()<.3)g.soldiers--;
  // the gangs buy card rooms and pawnshops where they can
  if(r.money>1500&&rnd()<.06){const free=W.plotList.filter(p=>S.biz[p.id]&&!S.biz[p.id].owner&&BIZ[p.biz].gang);if(free[0]){r.money-=BIZ[free[0].biz].price;setOwner(free[0],g.id);chron(`${cap(g.n)} take over ${free[0].n}.`)}
    else if(rnd()<.3){const t=rnd()<.5?"den":"pawn",T=TURF[g.id]||S.wsim.turf&&S.wsim.turf[g.id];const l=S.wsim.lots.findIndex(l=>T&&hyp(l.x-T.x,l.y-T.y)<T.r);
      if(l>=0){const L=S.wsim.lots.splice(l,1)[0];S.wsim.lots.unshift(Object.assign(L,{z:Object.keys(ZONES).find(k=>ZONES[k].t.includes(t))}));const p=buildBiz(t,g.id);if(p){p.n=`${ZONES[L.z]?ZONES[L.z].n:"Back-street"} ${BNOUN[t]}`;r.money-=BIZ[t].price;chron(`${cap(g.n)} open a ${BNOUN[t]}.`)}}}}
  // war
  const foe=Object.values(S.fac).find(o=>o!==g&&o.kind==="gang"&&facAlive(o));
  if(foe&&g.soldiers>=8&&foe.soldiers>=5&&rnd()<.05*(1+g.trait.agg)){const a=g.soldiers*(.7+rnd()*.6),b=foe.soldiers*(.7+rnd()*.6);const win=a>b?g:foe,lose=win===g?foe:g;
    const dl=Math.min(lose.soldiers,1+rint(1,3)),dw=rint(0,2);lose.soldiers-=dl;win.soldiers=Math.max(0,win.soldiers-dw);
    chron(`Knives out on ${pick(["Vestre Strandgate","the Tangen quay","Elvegata","Dronningens gate","the Fiskebrygga steps"])}: ${cap(win.n)} beat ${lose.n}. ${dl} of ${lose.n.replace(/^the /,"")} don't get up.`,"big");
    const boss=lose.members.find(m=>m.head);if(boss&&rnd()<.18){lose.members.splice(lose.members.indexOf(boss),1);chron(`${boss.n}, who ran ${lose.n}, is found in the harbour.`,"big");succeed(lose,boss)}
    if(facAlive(lose)){const theirs=facBiz(lose.id).filter(p=>BIZ[p.biz].gang);if(theirs.length&&rnd()<.35){const p=pick(theirs);setOwner(p,win.id);chron(`${cap(win.n)} take ${p.n} from ${lose.n}.`)}}}
  // the police come down hard now and then
  if(g.soldiers>14&&rnd()<.03){const n=rint(2,5);g.soldiers-=n;r.money*=.8;chron(`The police raid ${g.n}: ${n} men in irons, the takings seized.`,"big")}
  if(g.soldiers<=0&&r.money<0)disband(g)}
function strike(g,p,you){const bz=S.biz[p.id];bz.dmg=1+rnd()*2;for(const k in bz.stock)bz.stock[k]*=.4;
  const msg=`${pick(["Fire at","Windows smashed at","Stock tipped into the harbour at"])} ${p.n}. Everyone knows it was ${g.n}, who were refused their money.`;chron(msg,you?"bad":"")}
function gangYear(g){if(!g.members.find(m=>m.head)){const nb=newPerson(false,25+rint(0,12),pick(LASTN));nb.head=1;g.members.push(nb)}}
function disband(g){g.fallen=S.t;for(const p of facBiz(g.id))sellBiz(p,null,"auction");chron(`${cap(g.n)} are finished. Their card rooms go dark.`,"big")}
function newGang(){const names=[["the Otra Rats","Otra",{x:400,y:300,r:450}],["the Posebyen Lads","Posebyen",{x:-60,y:380,r:420}],["the Lund Boys","Lund",{x:1000,y:650,r:500}],["the Grim Brothers","Grim",{x:-1100,y:250,r:500}]];
  const free=names.filter(n=>!Object.values(S.fac).some(f=>f.n===n[0]&&facAlive(f)));if(!free.length)return;const [n,sn,T]=pick(free),id="g"+(S.wsim.next++);
  S.wsim.turf=S.wsim.turf||{};S.wsim.turf[id]=T;const g={id,sn,n,kind:"gang",size:"gang",col:facCol(Object.keys(S.fac).length+5),founded:S.t,trait:{amb:.7,thrift:.3,agg:.5+rnd()*.5},members:[],allies:[],soldiers:5,peak:0};
  const boss=newPerson(false,22+rint(0,12),pick(LASTN));boss.head=1;g.members.push(boss);S.fac[id]=g;S.rivals[id]={money:600};regFac(g);chron(`A new gang, ${n}, starts collecting on ${sn}'s streets under ${boss.n}.`,"big")}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------- saved games: rebuild what the save doesn't carry ---------- */
function worldRestore(){if(!S.fac)return;for(const f of Object.values(S.fac))regFac(f);for(const def of (S.wsim.built||[]))if(!W.plc[def.id])addPlot(def);
  for(const p of W.plotList)if(!S.biz[p.id])S.biz[p.id]={owner:null,stock:{},prog:0,auto:{buy:false,sell:false},workers:[],cart:null};W.ownDirty=true}

/* ---------- the houses, for the ledger and the spectator ---------- */
function facRows(limit){const all=Object.values(S.fac).sort((a,b)=>(!!a.fallen-!!b.fallen)||facWorth(b.id)-facWorth(a.id));return limit?all.slice(0,limit):all}
function facLine(f){const head=f.members.find(m=>m.head),mine=facBiz(f.id),w=facWorth(f.id);const H=S.wsim.hist.w[f.id]||[],prev=H.length>4?H[H.length-5]:null,tr=prev==null?"":w>prev*1.05?' <span class="up">▲</span>':w<prev*.95?' <span class="dn">▼</span>':"";
  return `<div class="fr${f.fallen?" fallen":""}" data-fac="${f.id}"><i style="background:${f.col}"></i><div><b>${esc(famName(f))}</b>${tr}<br><small>${f.fallen?`gone since ${yearOf(f.fallen)}`:`${head?esc(head.n)+", "+head.age:"no head"} · ${f.kind==="gang"?`${f.soldiers} men · `:`${f.members.length} in the family · `}${mine.length} business${mine.length===1?"":"es"}`}</small></div><span>${f.fallen?"":kr(w)}</span></div>`}
function factionsHtml(){let h=`<p class="dim">Every business in town has an owner. Houses buy, build, sell up, marry, quarrel and die out; the gangs take their cut on their own streets.</p>`;
  h+=facRows().map(f=>{let x=facLine(f);if(f.kind==="gang"&&facAlive(f)&&W.plotList.some(p=>S.biz[p.id]&&S.biz[p.id].owner==="you"&&inTurf(f.id,p))){const ref=S.wsim.refuse[f.id];
    x+=`<div class="btns">${btn(ref?"💰 Pay their protection again":"✋ Refuse to pay them",()=>{S.wsim.refuse[f.id]=!ref;toast(ref?`You pay ${f.n} again.`:`You turn ${f.n}'s collector away. Expect trouble.`);UI.refresh(true)})}</div>`}return x}).join("");
  h+=`<h4>Chronicle</h4>`+S.wsim.chron.slice(0,30).map(c=>`<p class="cl ${c.kind}"><span class="dim">${seasonDateStr(c.t).split(" · ")[1]}</span> ${esc(c.msg)}</p>`).join("");return h}

/* ---------- like in The Guild, you start with something small of your own ---------- */
const STARTER={farm:["farm","Your uncle's little farm at Grim is yours now: one field of potatoes, one of oats, and a hired hand."],clerk:["shop","Your father's old employer sold you a corner shop on easy terms. One counter, one assistant."],
  rat:["pawn","A fence you once ran errands for has retired and left you his back-street pawnshop. Ask no questions."],fisher:["fishery","Your family's boat shed and a share in two boats, with one crewman who stayed on."],
  sailor:["shop","You spent your pay-off on a ship's chandlery by the harbour: rope, tar and lamp oil."]};
function starterBiz(bg){const s=STARTER[bg];if(!s||!S.wsim)return;let p=buildBiz(s[0],"you");
  if(!p){p=W.plotList.find(q=>q.biz===s[0]&&!S.biz[q.id].owner);if(p){const bz=S.biz[p.id];bz.owner="you";bz.since=S.t}}
  if(!p)return;const bz=S.biz[p.id];bz.wn=1;bz.stock={};W.ownDirty=true;S.ev.starter=p.id;LATER.push(()=>note(`${s[1]} (${p.n})`,"good"))}
