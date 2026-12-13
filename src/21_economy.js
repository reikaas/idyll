/* ================= A TOWN THAT EATS, KEEPS WARM AND DRINKS =================
   Core necessities only. Townsfolk need FOOD (bread, potatoes, fish), WARMTH (firewood, coal; far more in winter)
   and DRINK (beer, mostly poured in taverns). They buy at Torvet. Nothing appears there by magic any more:
   - raw goods: potatoes from the Lund farms (planted in spring, lifted in autumn), grain, coal and timber off the
     steamers at Tangen, fish landed at Fiskebrygga;
   - processing: the bakery turns grain into bread, the brewery grain into beer, smokehouses fish into smoked fish;
   - distribution: carters haul goods to Torvet when the price there makes the trip worth it.
   When something runs short, prices climb, people go without, and the town notices. That's where you come in. */
Object.assign(GOODS,{potatoes:{n:"Potatoes",u:"sacks",b:1.3,c:"#b89a5a"},grain:{n:"Grain",u:"sacks",b:2.2,c:"#d8b56a"},bread:{n:"Bread",u:"baskets",b:3.6,c:"#c08a4a"},beer:{n:"Beer",u:"kegs",b:4.6,c:"#8a5a24"}});
Object.assign(BIZ,{
  bakery:{n:"Bakery",price:1100,title:0,slots:2,wage:3,store:90,in:{grain:1,timber:.25},out:{bread:2},rate:1.2,desc:"Bakes for the town. 1 grain + a little firewood → 2 baskets of bread"},
  brewery:{n:"Brewery",price:2400,title:1,slots:3,wage:4,store:120,in:{grain:1.5,timber:.25},out:{beer:2},rate:.9,desc:"Brews for the taverns. 1½ grain + firewood → 2 kegs of beer"}});
BIZ.tavern.in={beer:1};BIZ.tavern.desc="Earns from thirsty townsfolk every evening, as long as there's beer in the cellar; more staff, more guests";
PLACES.push({id:"p_bake1",n:"Kirkegata bakery",x:95,y:105,kind:"plot",biz:"bakery"},{id:"p_brew1",n:"Otra brewery",x:560,y:380,kind:"plot",biz:"brewery"});
// where each good is bought when a business needs it
const SRC={fish:"fiske",grain:"tangen",timber:"tangen",coal:"tangen",salt:"tangen",tin:"tangen",beer:"torvet",potatoes:"farm",bread:"torvet"};
const NEEDS={
  food:{n:"Food",ic:"🍞",goods:{bread:1,potatoes:1,fish:1.1,smoked:2.2,klipp:2,cans:2},day:[92,86,96,104]},
  warmth:{n:"Warmth",ic:"🔥",goods:{timber:1,coal:1.8},day:[30,8,42,115]},
  drink:{n:"Drink",ic:"🍺",goods:{beer:1},day:[24,36,26,22]}};
// the town's own producers and carters (not owned by anyone you can buy out, yet)
const TOWNPROD=[
  {id:"tbake",n:"Markens bakery",place:"torvet",in:{grain:1,timber:.25},out:{bread:2},day:34,to:"torvet"},
  {id:"tbrew",n:"Christianssands Bryggeri",place:"torvet",in:{grain:1.5},out:{beer:2},day:12,to:"torvet"},
  {id:"tfarm",n:"Lund farms",place:"farm",in:{},out:{potatoes:1},day:[22,14,170,0],to:"farm"}];
function econInit(){S.mk.farm=S.mk.farm||{n:"Lund farms",goods:{potatoes:{stock:160,target:160}}};
  const tv=S.mk.torvet.goods;for(const [g,st] of [["potatoes",60],["bread",50],["beer",30],["timber",40],["coal",30]])if(!tv[g])tv[g]={stock:st,target:st};
  for(const g of Object.values(tv))g.cons=0;
  const tg=S.mk.tangen.goods;if(!tg.grain)tg.grain={stock:200,target:200,imp:90};
  S.town=S.town||{need:{food:.8,warmth:.8,drink:.8},prod:{},spend:0,flag:{}};for(const p of TOWNPROD)S.town.prod[p.id]=S.town.prod[p.id]||{stock:{grain:20,timber:6},out:{}};
  for(const p of W.plotList)if(!S.biz[p.id])S.biz[p.id]={owner:p.owner||null,stock:{},prog:0,auto:{buy:false,sell:false},workers:[],cart:null}}
const seasonI=()=>seasonIdx(S.t),dayRate=v=>Array.isArray(v)?v[seasonI()]:v;
// the town goes shopping: each need is met from the cheapest goods that serve it
function townBuys(gdtH){const m=S.mk.torvet,T=S.town,h=hourOf(S.t);
  for(const [k,N] of Object.entries(NEEDS)){const want=dayRate(N.day)/24*gdtH*(k==="drink"?(h>=16?2.4:.3):h>=6&&h<21?1.4:.25);if(want<=0)continue;let got=0;
    const order=Object.entries(N.goods).filter(([g])=>m.goods[g]).sort((a,b)=>unitPrice(m,a[0])/a[1]-unitPrice(m,b[0])/b[1]);
    for(const [g,val] of order){const s=m.goods[g];const take=Math.min(s.stock-.5,(want-got)/val);if(take<=0)continue;s.stock-=take;got+=take*val;T.spend+=take*unitPrice(m,g);if(got>=want-1e-6)break}
    const frac=want>0?got/want:1;T.need[k]+=(frac-T.need[k])*Math.min(1,gdtH/12)}
  // warn when the town starts to go short
  for(const k in NEEDS){const v=T.need[k],f=T.flag[k]||0;if(v<.55&&!f){T.flag[k]=1;note(`${NEEDS[k].ic} ${{food:"Bread is short in town. Prices at Torvet are climbing.",warmth:"Firewood is scarce and the town is cold. Coal and timber fetch a good price.",drink:"The taverns are running dry. Beer is worth its weight in silver."}[k]}`,"bad")}else if(v>.8&&f)T.flag[k]=0}}
// the town's producers: work through their inputs, send carts to market with the rest
function townProduce(gdtH){for(const P_ of TOWNPROD){const st=S.town.prod[P_.id];let rate=dayRate(P_.day)/24*gdtH;if(rate<=0)continue;
    const mk=S.mk[P_.to==="farm"?"farm":"torvet"],glut=Object.keys(P_.out).some(g=>mk.goods[g]&&mk.goods[g].stock+(st.out[g]||0)>mk.goods[g].target*1.6);if(glut)rate*=.15;
    let n=rate;for(const [g,q] of Object.entries(P_.in))n=Math.min(n,(st.stock[g]||0)/q);if(n<=0){st.idle=true;continue}st.idle=false;
    for(const [g,q] of Object.entries(P_.in))st.stock[g]-=q*n;for(const [g,q] of Object.entries(P_.out))st.out[g]=(st.out[g]||0)+q*n;
    if(P_.to==="farm")for(const g in st.out){const s=S.mk.farm.goods[g];s.stock=Math.min(800,s.stock+st.out[g]);st.out[g]=0}}}
// carters: every couple of hours, haul where the price gap pays for the trip
function townHaul(){const tv=S.mk.torvet;let carts=W.veh.filter(v=>v.task&&v.task.haul).length;
  const jobs=[];for(const [g,src] of [["potatoes","farm"],["timber","tangen"],["coal","tangen"],["fish","fiske"]]){const a=S.mk[src].goods[g],b=tv.goods[g];if(!a||!b)continue;const gap=unitPrice(tv,g)-unitPrice(S.mk[src],g);if(b.stock<b.target*.75&&a.stock>12&&gap>.25)jobs.push({g,src,gap})}
  for(const P_ of TOWNPROD){if(P_.to!=="torvet")continue;const st=S.town.prod[P_.id];for(const [g,q] of Object.entries(st.out))if(q>=6)jobs.push({g,prod:P_.id,gap:9});
    for(const [g,q] of Object.entries(P_.in)){if((st.stock[g]||0)<q*12&&S.mk.tangen.goods[g]&&S.mk.tangen.goods[g].stock>10)jobs.push({g,to:P_.id,src:"tangen",gap:8})}}
  jobs.sort((a,b)=>b.gap-a.gap);for(const j of jobs){if(carts>=6)break;if(spawnHaul(j))carts++}}
function spawnHaul(j){const tv=P("torvet"),from=j.src?P(j.src):P(TOWNPROD.find(p=>p.id===j.prod).place),A=nearestNode(from.qx??from.x,from.qy??from.y,true),B=nearestNode(tv.x,tv.y,true);if(!A||!B)return false;
  const path=streetPath(A.i,B.i,true);if(!path)return false;let q=0;
  if(j.prod){const st=S.town.prod[j.prod];q=Math.min(24,Math.floor(st.out[j.g]));st.out[j.g]-=q}else{const s=S.mk[j.src].goods[j.g];q=Math.min(20,Math.floor(s.stock-6));s.stock-=q}if(q<=0)return false;
  W.veh.push({id:2000+Math.floor(rnd()*1e6),kind:"cart",x:A.x,y:A.y,at:A.i,path,pi:0,v:0,h:0,wait:0,task:{haul:true,g:j.g,q,to:j.to||null},load:{[j.g]:q}});return true}
function finishHaul(v){const t=v.task;if(t.to){const st=S.town.prod[t.to];st.stock[t.g]=(st.stock[t.g]||0)+t.q}else{const s=S.mk.torvet.goods[t.g];s.stock+=t.q}v.gone=true}
function econStep(gdtH){if(!S.town)econInit();townBuys(gdtH);townProduce(gdtH);if(S.t-(S.town.lastHaul||0)>2*3600){S.town.lastHaul=S.t;townHaul()}}
// the mood of the town, for gossip, taverns and the town sheet
function townMood(){const n=S.town?S.town.need:{food:1,warmth:1,drink:1};return (n.food*2+n.warmth*(seasonI()===3?2:1)+n.drink)/(seasonI()===3?5:4)}
function townHtml(){econInit();const T=S.town,m=S.mk.torvet,bar=v=>`<div class="vb nd"><span style="width:${Math.round(v*100)}%;background:${v>.75?"#4b6b3a":v>.5?"#c9a24a":"#9c3424"}"></span></div>`;
  let h=`<h2>The town's needs</h2><p class="dim">${SEA(S.t).ic} ${SEA(S.t).n}. What Kristiansand gets of what it needs, the last half day or so. Short supply means high prices at Torvet: a chance for anyone with goods to sell.</p>`;
  for(const [k,N] of Object.entries(NEEDS))h+=`<div class="ndr"><b>${N.ic} ${N.n}</b>${bar(T.need[k])}<span>${Math.round(T.need[k]*100)}%</span><small>${Object.keys(N.goods).filter(g=>m.goods[g]).map(g=>GOODS[g].n.toLowerCase()).join(", ")} · ${dayRate(N.day)} a day</small></div>`;
  h+=`<h4>Torvet</h4>${priceRows("torvet")}<h4>Where it comes from</h4>`;
  for(const P_ of TOWNPROD){const st=S.town.prod[P_.id],r=dayRate(P_.day);h+=`<p><b>${P_.n}</b> · ${Object.entries(P_.in).map(([g,q])=>`${q} ${GOODS[g].n.toLowerCase()}`).join(" + ")||"the fields"} → ${Object.entries(P_.out).map(([g,q])=>`${q} ${GOODS[g].n.toLowerCase()}`).join(", ")} · ${r?`${r} a day`:"<i>nothing this season</i>"}${st.idle&&r?' · <span class="warn">idle: no inputs</span>':""}</p>`}
  h+=`<p><b>Lund farms</b> store: ${Math.round(S.mk.farm.goods.potatoes.stock)} sacks of potatoes. Planted in spring, lifted in autumn; what's in the cellars has to last the winter.</p>`;
  h+=`<p><b>Tangen</b>: grain, coal and timber off the steamers. <b>Fiskebrygga</b>: whatever the boats land.</p><p class="dim">${W.veh.filter(v=>v.task&&v.task.haul).length} carters on the road right now.</p>`;return h}
