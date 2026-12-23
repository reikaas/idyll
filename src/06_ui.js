/* ================= UI ================= */
const SPEEDS=[0,1,3,8,20];
let toastT=null;
function toast(msg,kind){if(S&&S.spectate)return;const el=$("#toast");const d=document.createElement("div");d.className="t "+(kind||"");d.textContent=msg;el.prepend(d);while(el.children.length>3)el.lastChild.remove();setTimeout(()=>{d.classList.add("out");setTimeout(()=>d.remove(),600)},4200)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const chip=(g,q)=>`<span class="chip" style="--c:${GOODS[g].c}">${q} ${esc(GOODS[g].n.toLowerCase())}</span>`;
const cargoHtml=c=>{const e=Object.entries(c||{}).filter(([,q])=>q>0);return e.length?e.map(([g,q])=>chip(g,Math.floor(q))).join(" "):`<span class="dim">empty</span>`};
const ACT={};let actN=0;const btn=(label,f,cls,dis)=>{const k="a"+(actN++);ACT[k]=f;return `<button class="${cls||""}" data-a="${k}" ${dis?"disabled":""}>${label}</button>`};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const f=ACT[b.dataset.a];if(f){e.stopPropagation();f();UI.refresh(true)}});
const UI={
  open:null,
  top(){$("#clock").innerHTML=`<b>${clockStr(S.t)}</b><span>${SEA(S.t).ic} ${dateStr(S.t).replace(/^(\w{3})\w*/,"$1").replace(/, \d{4}$/,"")} · ${tempNow()}° · ${WXN()}</span>`;
    meCard();
    document.querySelectorAll("#speeds button").forEach(b=>b.classList.toggle("on",+b.dataset.s===S.speed))},
  refresh(force){if(!force&&performance.now()-(UI.lastR||0)<400)return;UI.lastR=performance.now();actN=0;for(const k in ACT)delete ACT[k];UI.top();UI.panel();if(UI.open)UI.modal(UI.open,true);UI.obj();abilBar()},
  obj(){const o=OBJ[S.obj],el=$("#obj");if(!el.onclick)el.onclick=()=>el.classList.toggle("open");$("#obj").innerHTML=o?`<span class="n">${S.obj+1}/${OBJ.length}</span> ${o.t}`:"";$("#obj").style.display=o&&!S.hideObj?"block":"none"},
  panel(){const el=$("#panel");let s=S.sel;if(!s&&S.me){const ab=S.me.aboard&&boatById(S.me.aboard);s=ab&&ab.owner==="you"?{k:"boat",id:ab.id}:{k:"me"}}if(!s){el.className="";el.innerHTML="";return}el.className="show"+(S.panelMin?" min":"");let h="";
    if(s.k==="me")h=mePanel();
    else if(s.k==="boat")h=boatPanel(boatById(s.id)||W.npcShips.find(b=>b.id===s.id));
    else if(s.k==="person")h=personPanel(W.people[s.id]);
    else if(s.k==="place")h=placePanel(P(s.id));
    else if(s.k==="bld")h=bldPanel(BLD[s.id]);
    else if(s.k==="veh")h=vehPanel(W.veh.find(v=>v.id===s.id));
    else if(s.k==="air")h=`<h3>✈ Mail airship <i>Fram II</i></h3><p>Brass gondola, hydrogen envelope, two steam-turbine screws. She brings the Christiania post at 9 and leaves for Stavanger at half past five.</p>`;
    el.innerHTML=`<div class="grab" data-a="${(()=>{const k="a"+(actN++);ACT[k]=()=>{S.panelMin=!S.panelMin};return k})()}"></div><button class="x" data-a="${(()=>{const k="a"+(actN++);ACT[k]=()=>{S.sel=null;S.follow=false;stopHelm()};return k})()}">✕</button>`+(h||"")},
  modal(kind,keep){UI.open=kind;const el=$("#modal");let h="";
    if(kind==="ledger")h=ledgerHtml();else if(kind.startsWith("trade:"))h=tradeHtml(kind.slice(6));else if(kind.startsWith("goto:"))h=gotoHtml(+kind.slice(5));else if(kind.startsWith("voyage:"))h=voyageHtml(+kind.slice(7));
    else if(kind.startsWith("haul:"))h=haulHtml(+kind.slice(5));else if(kind.startsWith("hire:"))h=hireHtml(kind.slice(5));else if(kind==="help")h=helpHtml();else if(kind==="intro")h=introHtml();else if(kind==="event")h=eventHtml();else if(kind==="enc")h=encHtml();else if(kind==="jobs")h=jobsHtml();else if(kind==="char")h=charHtml();else if(kind==="sheet")h=sheetHtml();else if(kind==="bookshop")h=bookshopHtml();else if(kind==="talk")h=talkHtml();else if(kind==="house")h=houseHtml();else if(kind==="town")h=townHtml();else if(kind.startsWith("assign:"))h=assignHtml(kind.slice(7));else if(kind==="journal")h=journalHtml();
    if(keep&&(kind==="char"))return;const sc=keep?el.querySelector(".body")?.scrollTop:0;el.innerHTML=`<div class="sheet"><button class="x" data-a="${(()=>{const k="a"+(actN++);ACT[k]=()=>UI.close();return k})()}">✕</button><div class="body">${h}</div></div>`;el.style.display="flex";if(sc)el.querySelector(".body").scrollTop=sc},
  close(){UI.open=null;UI.talk=null;$("#modal").style.display="none";abilBar()}
};
function stateText(b){if(b.state==="away")return b.log||"At sea";if(b.state==="moored")return b.log&&b.routine?b.log:`Moored at ${P(b.at)?.n||"the quay"}`;if(b.state==="move")return b.log&&b.routine?b.log:`Under way${b.dest&&b.dest.k==="quay"?` to ${P(b.dest.id).n}`:b.dest&&b.dest.k==="shoal"?` to ${W.shoals[b.dest.i].n}`:b.dest&&b.dest.k==="exit"?" to the open sea":""}`;if(b.state==="fish")return b.log;return b.log||"Lying still"}
function boatPanel(b){if(!b)return "";const T=BOATS[b.type],mine=b.owner==="you";
  let h=`<h3>${esc(b.name)} <small>${T.n}${b.ship?"":" · "+(mine?"yours":HOUSES[b.owner].n)}</small></h3>`;
  h+=`<p class="st">${esc(stateText(b))}${b.state!=="away"?` · ${(Math.abs(b.v)*1.94).toFixed(1)} kn`:""}${b.state==="away"?` · back ${b.leg==="out"?"in about "+Math.ceil((b.eta-S.t)/3600+PORTS[b.port].h)+" h":"in "+Math.max(1,Math.ceil((b.eta-S.t)/3600))+" h"}`:""}</p>`;
  if(b.owner==="npc"&&b.name==="Måken"&&!S.ev?.jensSold)h+=`<p class="dim">Old Jens's launch. ${S.ev?.jensOffer?"He'll sell her to you for 150 kr: walk over to Gjestehavna.":"She's not for sale… yet."}</p>`;
  if(b.ship)return h+`<p class="dim">${b.type==="liner"?"Takes on export cargo at Silokaia on Tuesdays and Fridays.":"Brings coal, timber, salt and tinplate to Tangen every morning."}</p>`;
  h+=`<p>Hold ${cargoN(b)}/${T.cap}: ${cargoHtml(b.cargo)}</p>`;
  if(!mine)return h;
  const crewL=W.people.filter(p=>p.boat===b.id&&p.emp==="you");h+=`<p>Hull ${100-Math.round(b.dmg)}%${b.guns?` · ${b.guns} deck gun${b.guns>1?"s":""}`:""}</p><p>Crew ${crewL.length}/${T.crew}${capAboard(b)?" + you as captain":""}${crewL.length<T.crew?` · <span class="warn">short-handed</span>`:""} · coal ${T.coal} kr/h under way</p>`;
  if(b.state==="away")return h;
  h+=`<div class="btns">`+smuggleButtons(b);if(capAboard(b))h+=btn("Go ashore",goAshore);else if(S.me&&!S.me.aboard&&!S.me.working&&b.state==="moored"&&hyp(b.x-S.me.x,b.y-S.me.y)<45)h+=btn("Board her",()=>boardBoat(b),"pri");
  if(b.state==="moored"&&b.at)h+=btn(`⚖ Trade at ${esc(P(b.at).n)}`,()=>UI.modal("trade:"+b.id),"pri");
  if(b.state!=="moored"&&Math.abs(b.v)<1.2){const q=Object.values(W.plc).find(p=>p.qx!==undefined&&hyp(p.qx-b.x,p.qy-b.y)<45&&(p.kind!=="plot"||S.biz[p.id].owner==="you"));if(q)h+=btn(`⚓ Moor at ${esc(q.n)}`,()=>{stopHelm();b.state="moored";b.at=q.id;b.berth=[b.x,b.y];b.v=0;b.path=null;atQuay(b,q.id)},"pri")}
  h+=btn("⚓ Go to…",()=>UI.modal("goto:"+b.id));
  const sh=shoalAt(b.x,b.y);if(T.nets&&sh&&b.state!=="fish")h+=btn(`🎣 Fish here`,()=>{b.state="fish";b.shoal=sh.i;b.hold=0;b.path=null;b.manual=false;b.routine=null;b.log=`Fishing at ${sh.n}`;stopHelm()},"pri");
  if(b.state==="fish")h+=btn("■ Stop fishing",()=>{b.state="idle";b.log="Lying still"});
  if(T.nets)h+=btn(b.routine==="fish"?"⟳ Daily fishing: ON":"⟳ Daily fishing",()=>{b.routine=b.routine==="fish"?null:"fish";if(b.routine){b.manual=false;stopHelm();toast(`The ${b.name} will go fishing every morning and sell at ${P(b.sellTo).n}`)}},b.routine==="fish"?"on":"");
  h+=btn(b.routine==="haul"?"⇄ Cargo route: ON":"⇄ Cargo route…",()=>UI.modal("haul:"+b.id),b.routine==="haul"?"on":"");
  if(T.sea>=1)h+=btn("⛴ Voyage…",()=>UI.modal("voyage:"+b.id));
  h+=btn(b.manual?"☸ Helm: ON":"☸ Take the helm",()=>{if(b.manual)stopHelm();else startHelm(b)},b.manual?"on":"");
  h+=btn(S.follow?"◎ Following":"◎ Follow",()=>{S.follow=!S.follow},S.follow?"on":"");
  h+=`</div>`;
  if(b.routine==="fish"){h+=`<p class="dim">Sells the catch at: `+["fiske",...W.plotList.filter(p=>S.biz[p.id].owner==="you"&&BIZ[p.biz].in.fish!==undefined||S.biz[p.id].owner==="you"&&p.biz==="warehouse").map(p=>p.id)].filter(id=>P(id).qx!==undefined).map(id=>btn(P(id).n,()=>{b.sellTo=id},b.sellTo===id?"on sm":"sm")).join(" ")+`</p>`}
  if(!b.routine&&!b.manual)h+=`<p class="dim">Tip: tap the water to send her there, or tap a quay label.</p>`;
  return h}
function personPanel(p){if(!p)return "";const emp=p.emp?HOUSES[p.emp].n:null;const home=BLD[p.home];const tr=(p.traits||[]).map(t=>TRAITS[t].n);
  const g=guessOcc(p);let h=`<div class="pp">${porImg(p,lookOf(p))}<div><h3>${esc(p.name)} <small>${esc(g.sure?g.t:g.t+"?")}</small></h3><p class="dim">${readPerson(p).slice(1).map(([a,b])=>`${a}: <i>${esc(b)}</i>`).join(" · ")}</p></div></div><p class="st">${esc(p.state==="walk"?"Walking: "+(p.goal?.what||""):p.state==="aboard"?"Aboard "+placeName(p.job.place):p.doing||"")}</p>`;
  const kn=p.known||p.emp==="you";if(kn)h+=`<p>${emp?`Works for ${esc(emp)}`:p.kind==="seeker"?"Looking for work":p.kind==="home"?"Keeps house":"Works in town"} · skill ${"★".repeat(p.skill)} · ${p.kind==="seeker"||p.emp==="you"?`wage ${p.wage} kr/day`:""}</p>`;
  if(kn)h+=`<p class="dim">Works ${p.job.place?`${fmtH(p.job.start)}–${fmtH(p.job.end)} at ${esc(placeName(p.job.place))}`:"no fixed hours"} · lives ${home.x>450&&home.y>150?"in Lund":home.y<-600?"on Odderøya":"in Kvadraturen"}</p>`;
  else h+=`<p class="dim">Talk to them to learn more.</p>`;
  if(kn&&tr.length)h+=`<p><i>${esc(p.fem?"She":"He")} is ${tr.join(" and ")}.</i></p>`;
  h+=`<div class="btns">`;if(S.me&&!S.me.aboard&&hyp(p.x-S.me.x,p.y-S.me.y)<4&&p.state!=="in"){h+=btn("Talk",()=>openTalk(p),"pri");h+=btn("🤏 Pick their pocket",()=>pickpocket(p));if(daylight()<.5)h+=btn("👊 Mug",()=>mug(p))}if(p.emp==="you")h+=btn("Dismiss",()=>{fire(p);toast(`${p.name} is looking for work again`)});else if(p.kind==="seeker"||p.kind==="home"&&!p.fem)h+=btn("Offer a job…",()=>UI.modal("hire:"+p.id),"pri");
  h+=btn("Follow",()=>{S.follow=!S.follow},S.follow?"on":"");return h+`</div>`}
const fmtH=h=>`${String(Math.floor(h)).padStart(2,"0")}:${String(Math.round((h%1)*60)).padStart(2,"0")}`;
function jobName(p){return {fisher:"fisherman",crew:"deckhand",dock:"docker",vendor:"market trader",clerk:"harbour clerk",server:"tavern hand",yard:"shipwright",shop:"shopkeeper",seeker:"out of work",home:p.fem?"housewife":"pensioner",worker:"worker"}[p.kind]||p.kind}
function vehPanel(v){if(!v)return "";const T=VEH[v.kind];let h=`<h3>${T.n}</h3>`;if(v.task)h+=`<p>${HOUSES[v.owner].n}'s cart ${v.task.leg==="out"?(v.task.type==="buy"?"going to buy at "+P(v.task.market).n:"taking goods to "+P(v.task.market).n):"returning to "+P(v.task.biz).n}</p><p>${cargoHtml(v.load)}</p>`;else h+=`<p class="dim">${v.kind==="tram"?"Kvadraturen ⇄ Lund, every half hour":"Going about its business"}</p>`;return h}
function priceRows(id){const m=S.mk[id];return `<table class="px"><tr><th></th><th>buy</th><th>sell</th><th>stock</th></tr>`+Object.keys(m.goods).map(g=>`<tr><td>${chip(g,"")}</td><td>${buyPrice(m,g).toFixed(1)}</td><td>${sellPrice(m,g).toFixed(1)}</td><td>${Math.round(m.goods[g].stock)}</td></tr>`).join("")+`</table>`}
function placePanel(p){const bz=S.biz[p.id];let h=`<h3>${p.icon||"⌂"} ${esc(p.n)} <small>${esc(p.sub||(p.biz?BIZ[p.biz].n:""))}</small></h3>`;
  if(S.me&&!S.me.aboard&&!S.me.working){const near=meNear(p.id);h+=`<div class="btns">${near?btn("You're here: what can I do?",()=>{S.sel={k:"me"}},"pri"):btn("🚶 Walk here",()=>{const n=NODES[p.node];meWalkTo(n.x,n.y);S.follow=true;S.sel={k:"me"}},"pri")}</div>`;const js=Object.values(JOBS).filter(j=>j.place===p.id);if(js.length)h+=`<p class="dim">Work here: ${js.map(j=>j.n.toLowerCase()).join(", ")}</p>`}
  const mine=S.boats.filter(b=>b.owner==="you"&&b.state==="moored"&&b.at===p.id);
  if(S.mk[p.id])h+=priceRows(p.id);if(p.id==="torvet")h+=`<div class="btns">${btn("🏘 The town's needs",()=>UI.modal("town"),"pri sm")}</div>`;
  if(mine.length)h+=`<div class="btns">`+mine.map(b=>btn(`⚖ Trade with the ${esc(b.name)}`,()=>UI.modal("trade:"+b.id),"pri")).join("")+`</div>`;
  if(p.kind==="harbour")h+=`<p>Your home berth. ${S.boats.filter(b=>b.owner==="you"&&b.home===p.id).length} of your boats are registered here.</p>`;
  if(p.id==="office")h+=officeHtml();
  if(p.kind==="tavern")h+=`<p>Hire hands here. Out-of-work folk drink here in the evenings and often pass by during the day.</p><div class="btns">${btn("👥 Hire crew or workers",()=>UI.modal("hire:list"),"pri")}</div>`;
  if(p.id==="yard")h+=yardHtml();
  if(p.id==="silo"){const cs=S.contracts.filter(c=>c.taken&&!c.done);h+=`<p>Deliver export contracts here by boat (moor and trade), or by cart from your businesses.</p>`+(cs.length?cs.map(c=>`<p>${chip(c.good,`${c.got}/${c.qty}`)} for ${esc(c.buyer)} · due ${dueStr(c)}</p>`).join(""):`<p class="dim">No contracts taken. Visit the harbour office.</p>`)}
  if(p.kind==="plot")h+=plotHtml(p);
  if(LORE[p.id])h+=`<p class="dim">${LORE[p.id]}</p>`+landmarkHtml(p);
  if(p.id==="mast")h+=`<p>The mail airship <i>Fram II</i> moors here from 9:00 to 17:30.</p>`;
  if(p.id==="fiske"&&!mine.length)h+=`<p class="dim">Bring fresh fish here by boat. Townsfolk buy it every morning, so prices recover overnight.</p>`;
  if(p.id==="torvet")h+=`<p class="dim">Smoked fish, klippfisk and tinned fish sell here. Your businesses send carts when "sell by cart" is on.</p>`;
  if(p.id==="tangen")h+=`<p class="dim">The import steamer restocks this quay every morning around 7.</p>`;
  return h}
function bldPanel(b){const res=W.people.filter(p=>p.home===b.i),work=W.people.filter(p=>p.shopB===b.i);let h=`<h3>⌂ ${res.length?"A house":"A building"} <small>${Math.round(b.area)} m²</small></h3>`;
  if(res.length)h+=`<p>Home of ${res.slice(0,6).map(p=>`<a data-a="${(()=>{const k="a"+(actN++);ACT[k]=()=>{S.sel={k:"person",id:p.id}};return k})()}">${esc(p.name)}</a>`).join(", ")}${res.length>6?` and ${res.length-6} more`:""}</p>`;
  if(work.length)h+=`<p>A shop kept by ${work.map(p=>esc(p.name)).join(", ")}</p>`;if(!res.length&&!work.length)h+=`<p class="dim">Nobody you know lives here.</p>`;return h}
function plotHtml(p){const bz=S.biz[p.id],B=BIZ[p.biz];let h=`<p class="dim">${esc(B.desc)}</p>`;
  if(!bz.owner){const can=S.title>=B.title;h+=`<p>For sale: <b>${kr(B.price)}</b> · needs the title <b>${TITLES[B.title].n}</b></p><div class="btns">${btn(`Buy for ${kr(B.price)}`,()=>buyPlot(p),"pri",!can||S.money<B.price)}</div>`;if(!can)h+=`<p class="warn">Earn the title at the harbour office first.</p>`;return h}
  if(bz.owner!=="you"){const ask=askPrice(p);h+=`<p>Owned by <b style="color:${HOUSES[bz.owner].col}">${HOUSES[bz.owner].n}</b>${bz.since?` since ${yearOf(bz.since)}`:""}.</p><p>${cargoHtml(bz.stock)}</p>`;
    if(S.fac&&S.fac[bz.owner])h+=`<div class="btns">${btn(ask?`🤝 Offer ${kr(ask)} for it`:"🤝 Not for sale",()=>buyFromHouse(p,ask),"",!ask||S.money<ask||S.title<B.title)}</div><p class="dim">${ask?(S.rivals[bz.owner].money<300?"They're short of money; they'd take a fair price.":"They'd want a premium to part with it."):"They won't sell to you at any price just now."}</p>`;return h}
  if(B.macro){h+=`<p>Staff ${bz.wn??0}/${B.slots} · wages ${kr((bz.wn??0)*B.wage)} a day${bz.ema!=null?` · about ${kr(bz.ema)} a day at today's prices`:""}</p><p>${cargoHtml(bz.stock)}</p>`;
    return h+`<div class="btns">${btn("➖ Lay off",()=>{bz.wn=Math.max(0,(bz.wn??0)-1);UI.refresh(true)},"",!bz.wn)}${btn("➕ Take on",()=>{bz.wn=Math.min(B.slots,(bz.wn??0)+1);UI.refresh(true)},"",(bz.wn??0)>=B.slots)}${btn(`💰 Sell to a house`,()=>{if(confirm(`Sell ${p.n}?`))sellBiz(p,"you","sale")})}</div><p class="dim">Runs itself: buys, makes and sells at the best price. You pay the wages.</p>`}
  const ws=W.people.filter(q=>q.job.place==="biz:"+p.id&&q.emp==="you");
  h+=`<p>Workers ${ws.length}/${B.slots} · ${workersPresent(p.id)} at work now${p.biz==="tavern"?` · ${bz.guests||0} guests`:""}</p>`;
  if(ws.length)h+=`<p class="dim">${ws.map(q=>esc(q.name)+` (${q.wage} kr)`).join(", ")}</p>`;
  if(B.rate)h+=`<p>Store ${stockN(bz)}/${B.store}: ${cargoHtml(bz.stock)}${bz.blocked?` <span class="warn">· waiting for ${Object.keys(B.in).filter(g=>(bz.stock[g]||0)<B.in[g]).map(g=>GOODS[g].n.toLowerCase()).join(", ")||"space"}</span>`:""}</p>`;
  else if(p.biz==="warehouse")h+=`<p>Store ${stockN(bz)}/${B.store}: ${cargoHtml(bz.stock)}</p>`;
  h+=`<div class="btns">`+btn("👥 Hire",()=>UI.modal("hire:biz:"+p.id),"",ws.length>=B.slots);
  if(B.rate){h+=btn(bz.auto.buy?"🛒 Buy by cart: ON":"🛒 Buy by cart",()=>{bz.auto.buy=!bz.auto.buy},bz.auto.buy?"on":"");h+=btn(bz.auto.sell?"🛻 Sell by cart: ON":"🛻 Sell by cart",()=>{bz.auto.sell=!bz.auto.sell},bz.auto.sell?"on":"")}
  const cs=S.contracts.filter(c=>c.taken&&!c.done&&(bz.stock[c.good]||0)>0);for(const c of cs)h+=btn(`🛻 Cart ${GOODS[c.good].n.toLowerCase()} to Silokaia`,()=>{const q=Math.min(24,bz.stock[c.good],c.qty-c.got);bz.stock[c.good]-=q;if(!sendCart(p.id,{type:"deliver",market:"silo",contract:c.id,load:{[c.good]:q}})){bz.stock[c.good]+=q;toast("The cart is busy")}});
  return h+`</div><p class="dim">Carts cost 3 kr a trip and run 06:00–19:00. Boats can also unload fish here.</p>`}
function askPrice(p){const bz=S.biz[p.id],B=BIZ[p.biz],o=bz.owner,f=S.fac&&S.fac[o];if(!f||f.kind==="gang"&&!B.gang)return 0;if(S.t-(bz.since||0)<DAY*2)return 0;
  const m=S.rivals[o].money,poor=m<300,bad=(bz.ema||0)<0,keen=facBiz(o).length<=1&&!poor;if(keen)return 0;return Math.round(B.price*(poor?.95:bad?1.1:1.6))}
function buyFromHouse(p,ask){const bz=S.biz[p.id],o=bz.owner;if(S.money<ask)return;S.money-=ask;S.stats.spent+=ask;S.rivals[o].money+=ask;bz.owner="you";bz.since=S.t;bz.wn=BIZ[p.biz].slots;bz.auto={buy:true,sell:true};W.ownDirty=true;
  chron(`${S.dyn?`The House of ${S.dyn.name}`:"A newcomer"} buys ${p.n} from ${HOUSES[o].n} for ${kr(ask)}.`);note(`${p.n} is yours.`,"good");UI.refresh(true)}
function buyPlot(p){const B=BIZ[p.biz];if(S.money<B.price)return;S.money-=B.price;S.stats.spent+=B.price;S.biz[p.id].owner="you";S.biz[p.id].auto={buy:true,sell:true};S.biz[p.id].since=S.t;if(B.macro)S.biz[p.id].wn=1;S.rep+=5;W.ownDirty=true;note(`You bought ${p.n}! Hire workers at The Brass Kettle to get it running.`,"good")}
const dueStr=c=>{const d=dayOf(c.due)-dayOf(S.t);return d<=0?"today 18:00":d===1?"tomorrow 18:00":`${WEEKDAY[(dayOf(c.due)+1)%7]} 18:00`};
function officeHtml(){let h=`<h4>Export contracts</h4>`;const cs=S.contracts.filter(c=>!c.done);
  h+=cs.length?cs.map(c=>`<div class="row"><div>${chip(c.good,c.qty)} for ${esc(c.buyer)}<br><span class="dim">${c.price} kr each = ${kr(c.qty*c.price)} · due ${dueStr(c)} at Silokaia${c.taken?` · ${c.got}/${c.qty} delivered`:""}</span></div>${c.taken?`<span class="tag">taken</span>`:btn("Accept",()=>{if(S.contracts.filter(x=>x.taken&&!x.done).length>=3){toast("You can hold three contracts at once");return}c.taken=true;toast("Contract accepted. Deliver to Silokaia.")},"pri sm")}</div>`).join(""):`<p class="dim">No contracts today. New ones come in every morning at 6.</p>`;
  const nx=TITLES[S.title+1];h+=`<h4>Licences and titles</h4><p>You are <b>${TITLES[S.title].n}</b>.</p>`;
  if(nx)h+=`<p>Next: <b>${nx.n}</b>, needs ${nx.rep} reputation (you have ${Math.floor(S.rep)}) and a fee of ${kr(nx.cost)}.</p><div class="btns">${btn(`Apply to be ${nx.n}`,buyTitle,"pri",S.rep<nx.rep||S.money<nx.cost)}</div><p class="dim">Titles unlock businesses and bigger boats. Reputation comes from selling, contracts, production and paying your people.</p>`;
  else h+=`<p>You sit on the Harbour Guild council. Kristiansand's harbour bends to your word.</p>`;return h}
function buyTitle(){const nx=TITLES[S.title+1];if(!nx||S.rep<nx.rep||S.money<nx.cost)return;S.money-=nx.cost;S.title++;note(`The guild names you ${nx.n}!`,"good");if(S.title===4)setTimeout(()=>UI.modal("intro"),50)}
function yardHtml(){const here=S.boats.filter(b=>b.owner==="you"&&b.state==="moored"&&b.at==="yard");let fit=`<h4>Fit-out and repairs</h4>`;
  fit+=here.length?here.map(b=>`<div class="row"><div><b>${esc(b.name)}</b> · hull ${100-Math.round(b.dmg)}% · ${b.guns||0} guns</div><div class="btns">${btn(`Repair (${kr(b.dmg*3)})`,()=>{const c=b.dmg*3;if(S.money<c)return;S.money-=c;b.dmg=0;toast("Hull repaired")},"sm",!b.dmg||S.money<b.dmg*3)}${btn("Deck gun (320 kr)",()=>{if(S.money<320)return;S.money-=320;b.guns=(b.guns||0)+1;toast(`A brass deck gun is bolted to the ${b.name}`,"good")},"sm",S.money<320||(b.guns||0)>=2||BOATS[b.type].sea<1)}</div></div>`).join(""):`<p class="dim">Moor one of your boats at the yard quay to repair her or fit deck guns (320 kr each, two at most).</p>`;
  return fit+`<h4>Boats for sale</h4>`+Object.entries(BOATS).filter(([,T])=>T.price).map(([k,T])=>`<div class="row"><div><b>${T.n}</b> · ${kr(T.price)}<br><span class="dim">hold ${T.cap} · ${T.nets?T.nets+" nets":"no nets"} · crew ${T.crew} · ${(T.v*1.94).toFixed(1)} kn · coal ${T.coal} kr/h${T.title?` · needs ${TITLES[T.title].n}`:""}</span></div>${btn("Buy",()=>buyBoat(k),"pri sm",S.title<T.title||S.money<T.price)}</div>`).join("")}
function buyBoat(k){const T=BOATS[k];if(S.money<T.price||S.title<T.title)return;S.money-=T.price;S.stats.spent+=T.price;const name=BOATNAMES.find(n=>!S.boats.some(b=>b.name===n))||"Nyfødt";
  const b=makeBoat(k,"you","yard",name);b.home="gjeste";b.deliver=true;S.boats.push(b);goQuay(b,"gjeste");S.rep+=3;note(`The ${name} slides down the slipway at Lund! She's steaming to Gjestehavna. Hire ${T.crew} crew at The Brass Kettle.`,"good");S.sel={k:"boat",id:b.id}}
function hireHtml(arg){
  const seekers=W.people.filter(p=>p.kind==="seeker"&&!p.emp).sort((a,b)=>b.skill-a.skill||a.wage-b.wage).slice(0,14);
  const myBoats=S.boats.filter(b=>b.owner==="you"),myBiz=W.plotList.filter(p=>S.biz[p.id].owner==="you");
  const roles=[...myBoats.map(b=>({k:"crew",boat:b.id,n:`crew · ${b.name}`,full:W.people.filter(p=>p.boat===b.id&&p.emp==="you").length>=BOATS[b.type].crew})),...myBiz.map(p=>({k:"worker",biz:p.id,n:`${BIZ[p.biz].n} · ${p.n}`,full:W.people.filter(q=>q.job.place==="biz:"+p.id).length>=BIZ[p.biz].slots}))];
  let only=null,person=null;if(arg.startsWith("biz:"))only=r=>r.biz===arg.slice(4);else if(arg!=="list"){person=W.people[+arg]}
  const list=person?[person]:seekers;const rl=roles.filter(r=>!only||only(r));
  let h=`<h2>Hire hands</h2><p class="dim">Wages are paid every evening at 18:00. Crew walk to the boat at dawn; workers start at half past six.</p>`;
  if(!rl.length)return h+`<p class="warn">You have no boats or businesses that need people.</p>`;
  for(const p of list)h+=`<div class="row"><div><b>${esc(p.name)}</b> ${"★".repeat(p.skill)}<br><span class="dim">asks ${p.wage} kr/day</span></div><div class="btns">${rl.map(r=>btn(r.n,()=>{hireTo(p,r.k==="crew"?{kind:"crew",boat:r.boat}:{kind:"worker",biz:r.biz});S.hiredAny=true;toast(`${p.name} is now ${r.k==="crew"?"crew on the "+boatById(r.boat).name:"working at "+P(r.biz).n}`);if(person)UI.close()},"sm",r.full)).join("")}</div></div>`;
  return h}
function gotoHtml(id){const b=boatById(id);if(!b)return "";const list=Object.values(W.plc).filter(p=>p.qx!==undefined&&(p.kind!=="plot"||S.biz[p.id].owner==="you"));
  return `<h2>Send the ${esc(b.name)} to…</h2>`+list.map(p=>`<div class="row"><div><b>${p.icon||"⌂"} ${esc(p.n)}</b><br><span class="dim">${esc(p.sub||BIZ[p.biz]?.n||"")} · ${Math.round(hyp(p.qx-b.x,p.qy-b.y))} m</span></div>${btn("Go",()=>{b.routine=null;stopHelm();goQuay(b,p.id);UI.close()},"pri sm")}</div>`).join("")+
    `<h4>Fishing grounds</h4>`+W.shoals.map(s=>`<div class="row"><div><b>${s.n}</b> ${"✦".repeat(Math.ceil(s.d*2.5))}<br><span class="dim">${Math.round(hyp(s.x-b.x,s.y-b.y))} m</span></div>${btn("Go",()=>{b.routine=null;stopHelm();goShoal(b,s);UI.close()},"sm",!BOATS[b.type].nets)}</div>`).join("")}
function voyageHtml(id){const b=boatById(id),T=BOATS[b.type];let h=`<h2>Voyage for the ${esc(b.name)}</h2><p class="dim">She steams out past the south edge of the map and trades in port: sells everything aboard, then buys a return cargo if you choose. Crossing times are one way.</p>`;
  for(const [k,pt] of Object.entries(PORTS)){const can=T.sea>=pt.sz;h+=`<div class="row"><div><b>${pt.n}</b> · ${pt.h} h each way<br><span class="dim">pays: ${Object.entries(pt.sell).map(([g,v])=>`${GOODS[g].n.toLowerCase()} ${v}`).join(", ")}<br>sells: ${Object.entries(pt.buy).map(([g,v])=>`${GOODS[g].n.toLowerCase()} ${v}`).join(", ")}</span></div><div class="btns">${can?[null,...Object.keys(pt.buy)].map(g=>btn(g?`back with ${GOODS[g].n.toLowerCase()}`:"go",()=>{b.routine=null;stopHelm();if(voyage(b,k,g))UI.close()},"sm")).join(""):`<span class="warn">too small</span>`}</div></div>`}
  return h}
function haulHtml(id){const b=boatById(id);const r=b.haul||{from:"tangen",to:"gjeste",good:"coal"};b.haulDraft=b.haulDraft||Object.assign({},r);const d=b.haulDraft;
  const quays=Object.values(W.plc).filter(p=>p.qx!==undefined&&(S.mk[p.id]||p.kind==="plot"&&S.biz[p.id].owner==="you"||p.id==="silo"));
  const sel=(key,opts)=>opts.map(([v,n])=>btn(n,()=>{d[key]=v},d[key]===v?"on sm":"sm")).join(" ");
  let h=`<h2>Cargo route for the ${esc(b.name)}</h2><p class="dim">She shuttles between two quays from 06:00 to 19:00: loads at the first (buying from a market, or taking from your business) and unloads at the second (selling, storing, or delivering contracts at Silokaia).</p>`;
  h+=`<h4>Load at</h4><p>${sel("from",quays.map(p=>[p.id,p.n]))}</p><h4>Goods</h4><p>${sel("good",Object.keys(GOODS).map(g=>[g,GOODS[g].n]))}</p><h4>Unload at</h4><p>${sel("to",quays.map(p=>[p.id,p.n]))}</p>`;
  h+=`<div class="btns">${btn("Start the route",()=>{b.haul=Object.assign({},d);b.routine="haul";stopHelm();goQuay(b,d.from);UI.close();toast(`The ${b.name} is on the ${P(d.from).n} → ${P(d.to).n} run`)},"pri",d.from===d.to)}${b.routine==="haul"?btn("Stop the route",()=>{b.routine=null;b.haul=null;UI.close()}):""}</div>`;return h}
function tradeHtml(id){const b=boatById(+id);if(!b||b.state!=="moored")return `<p>The boat has left the quay.</p>`;const pl=P(b.at),m=S.mk[b.at],bz=S.biz[b.at],T=BOATS[b.type];
  let h=`<h2>${esc(b.name)} at ${esc(pl.n)}</h2><p>Hold ${cargoN(b)}/${T.cap}: ${cargoHtml(b.cargo)} · purse ${kr(S.money)}</p>`;
  if(m){h+=`<table class="px tr"><tr><th></th><th>aboard</th><th>sell</th><th></th><th>buy</th><th></th></tr>`;
    for(const g of Object.keys(m.goods)){const q=b.cargo[g]||0;h+=`<tr><td>${chip(g,"")}</td><td>${q}</td><td>${sellPrice(m,g).toFixed(1)}</td><td>${btn("1",()=>tradeSell(b,g,1),"sm",!q)}${btn("all",()=>tradeSell(b,g,q),"sm",!q)}</td><td>${buyPrice(m,g).toFixed(1)}</td><td>${btn("1",()=>tradeBuy(b,g,1),"sm",cargoN(b)>=T.cap)}${btn("10",()=>tradeBuy(b,g,10),"sm",cargoN(b)>=T.cap)}${btn("fill",()=>tradeBuy(b,g,T.cap),"sm",cargoN(b)>=T.cap)}</td></tr>`}h+=`</table><p class="dim">Prices move as you trade: a glut makes fish cheap.</p>`}
  else if(bz&&bz.owner==="you"){h+=`<p>${esc(pl.n)} store ${stockN(bz)}/${storeCap(b.at)}: ${cargoHtml(bz.stock)}</p><div class="btns">${btn("Unload everything",()=>{unload(b,b.at)},"pri",!cargoN(b))}`+Object.keys(bz.stock).filter(g=>bz.stock[g]>0).map(g=>btn(`Load ${GOODS[g].n.toLowerCase()}`,()=>{loadAt(b,b.at,g)})).join("")+`</div>`}
  else if(b.at==="silo"){const cs=S.contracts.filter(c=>c.taken&&!c.done);h+=cs.length?cs.map(c=>`<div class="row"><div>${chip(c.good,`${c.got}/${c.qty}`)} for ${esc(c.buyer)}</div>${btn("Deliver",()=>unload(b,"silo"),"pri sm",!b.cargo[c.good])}</div>`).join(""):`<p class="dim">No contracts to deliver. Take one at the harbour office.</p>`}
  else h+=`<p class="dim">Nothing to trade here.</p>`;return h}
function tradeSell(b,g,q){const m=S.mk[b.at];let t=0;for(let i=0;i<q&&b.cargo[g]>0;i++){const pr=sellPrice(m,g);t+=pr;m.goods[g].stock++;b.cargo[g]--;if(g==="fish")S.stats.fishSold++}if(!b.cargo[g])delete b.cargo[g];earn("you",t,"sales");toast(`Sold for ${kr(t)}`)}
function tradeBuy(b,g,q){const m=S.mk[b.at],T=BOATS[b.type];let n=0,t=0;while(n<q&&cargoN(b)<T.cap&&m.goods[g].stock>1){const pr=buyPrice(m,g);if(S.money<pr)break;S.money-=pr;t+=pr;m.goods[g].stock--;b.cargo[g]=(b.cargo[g]||0)+1;n++}S.stats.spent+=t;if(n)toast(`Bought ${n} for ${kr(t)}`)}
function ledgerHtml(){const tab=S.ltab||"overview";const tabs=[["overview","Overview"],["fleet","Fleet"],["biz","Businesses"],["prices","Prices"],["rivals","Houses"],["log","Log"]];
  let h=`<h2>📒 The ledger of ${HOUSES.you.n}</h2><div class="tabs">${tabs.map(([k,n])=>btn(n,()=>{S.ltab=k},tab===k?"on sm":"sm")).join("")}</div>`;
  if(tab==="overview"){const nx=TITLES[S.title+1];const wages=W.people.filter(p=>p.emp==="you").reduce((a,p)=>a+p.wage,0);
    h+=`<p>Purse <b>${kr(S.money)}</b> · ${TITLES[S.title].n} · reputation ${Math.floor(S.rep)}${nx?` (next title at ${nx.rep}, fee ${kr(nx.cost)})`:""}</p><p>${S.boats.filter(b=>b.owner==="you").length} boats · ${W.plotList.filter(p=>S.biz[p.id].owner==="you").length} businesses · ${W.people.filter(p=>p.emp==="you").length} people on your payroll (${kr(wages)}/day)</p>`;
    h+=`<p>Earned in total ${kr(S.stats.earned)} · spent ${kr(S.stats.spent)} · fish sold ${S.stats.fishSold} crates · contracts ${S.stats.contracts}</p><p>Today so far: +${kr(S.stats.day.in)} / −${kr(S.stats.day.out)}</p>`;
    h+=`<h4>Goal</h4><p>Rise from a lone fisherman to <b>Alderman of the Harbour Guild</b>. Build a fleet, turn fish into smoked fish, klippfisk and tinned fish, and outdo the houses of Wergeland and Tidemand.</p>`;
    h+=`<div class="btns">${btn("💾 Save now",()=>{saveGame();toast("Saved")})}${btn("? Help & keys",()=>UI.modal("help"))}${btn("☰ Main menu",toMainMenu)}${btn("↺ New game",()=>{if(confirm("Start over? Your saved game will be replaced.")){storeDel(SAVEKEY);Promise.resolve(STORE.db?storeFlush():0).finally(()=>location.reload())}})}</div><p class="dim">${storeNote()}</p>`}
  if(tab==="fleet")h+=S.boats.filter(b=>b.owner==="you").map(b=>`<div class="row"><div><b>${esc(b.name)}</b> <span class="dim">${BOATS[b.type].n}</span><br>${esc(stateText(b))}<br>${cargoHtml(b.cargo)}</div>${btn("Show",()=>{S.sel={k:"boat",id:b.id};if(b.state!=="away"){CAM.x=b.x;CAM.y=b.y}UI.close()},"sm")}</div>`).join("");
  if(tab==="biz"){const mine=W.plotList.filter(p=>S.biz[p.id].owner==="you");h+=mine.length?mine.map(p=>{const bz=S.biz[p.id];return `<div class="row"><div><b>${esc(p.n)}</b> <span class="dim">${BIZ[p.biz].n}</span><br>${cargoHtml(bz.stock)}<br><span class="dim">${workersPresent(p.id)} at work · carts ${bz.auto.buy?"buy ✓":"buy ✗"} ${bz.auto.sell?"sell ✓":"sell ✗"}</span></div>${btn("Show",()=>{S.sel={k:"place",id:p.id};CAM.x=p.x;CAM.y=p.y;UI.close()},"sm")}</div>`}).join(""):`<p class="dim">You own no businesses yet. Plots for sale are marked on the map.</p>`;
    h+=`<h4>For sale</h4>`+W.plotList.filter(p=>!S.biz[p.id].owner).map(p=>`<div class="row"><div><b>${esc(p.n)}</b> · ${BIZ[p.biz].n} · ${kr(BIZ[p.biz].price)}<br><span class="dim">needs ${TITLES[BIZ[p.biz].title].n}</span></div>${btn("Show",()=>{S.sel={k:"place",id:p.id};CAM.x=p.x;CAM.y=p.y;UI.close()},"sm")}</div>`).join("")}
  if(tab==="prices"){for(const id of ["fiske","torvet","tangen"])h+=`<h4>${S.mk[id].n}</h4>`+priceRows(id);h+=`<h4>Abroad (what they pay)</h4><table class="px"><tr><th></th>${Object.values(PORTS).map(p=>`<th>${p.n}</th>`).join("")}</tr>${["fish","smoked","klipp","cans"].map(g=>`<tr><td>${chip(g,"")}</td>${Object.values(PORTS).map(p=>`<td>${p.sell[g]||"–"}</td>`).join("")}</tr>`).join("")}</table>`}
  if(tab==="rivals")h+=factionsHtml();
  if(tab==="log")h+=S.log.map(l=>`<p><span class="dim">${dateStr(l.t).split(" ").slice(0,3).join(" ")} ${clockStr(l.t)}</span> ${esc(l.msg)}</p>`).join("")||`<p class="dim">Nothing yet.</p>`;
  return h}
function helpHtml(){return `<h2>How to play</h2>
<p><b>Tap</b> a boat, person, cart or building to see it. <b>Drag</b> to pan, <b>pinch</b> or scroll to zoom. With your boat selected, <b>tap the water</b> to send her there, or a quay label to moor.</p>
<p><b>Fish</b> at the silver shimmer of a shoal, sell at Fiskebrygga, or better: turn fish into smoked fish, klippfisk or tinned fish in businesses you own, and sell those at Torvet, on export contracts or abroad.</p>
<p><b>At night</b> the town changes. Pick pockets in a crowd, mug a drunk in a dark alley, break into houses with picks or a crowbar, cheat at the card tables. Anyone who sees you raises your <b>heat</b>. Constables with lanterns will chase a known face: run, hide in a tavern, or slip into the Brass Compass lodge on Bragdøya if they'll have you. Sell stolen goods to the man in the bowler hat at Silokaia after nine.</p>
<p><b>Sneaking</b>: constables see in a cone of lantern light. Stay in the dark, sneak (C), come at people from behind and watch the 👁 meter. Doors glow brass when you sneak with picks; picking a lock is a timing game, and every miss makes noise.</p>
<p><b>Smuggling</b>: the Brass Compass and the bowler hat hand out night runs. Meet the Danish schooner, take on the crates and land them before dawn. Customs cutters sweep the fjord with searchlights: douse your lights (O), keep islands between you, and dump the crates if they catch you in the beam.</p>
<p><b>People</b> live their lives here: fishermen walk to the quays at dawn, dockers start at Tangen at six, and the taverns fill in the evening. Hire them at The Brass Kettle.</p>
<h4>Keys</h4><table class="px keys">${[["Space","pause"],["Tap / click","walk there (the route is drawn); double-tap to hurry; hover with a mouse to preview"],["WASD / arrows","move the map"],["1 – 6","the action bar: talk, run, sneak, steal, mug, journal (or helm, lights, ashore at sea)"],["− / +","slower / faster"],["M","minimap on / off"],["N","music on / off"],["J","journal"],["H","your house: members, orders, cousins"],["W A S D / arrows","pan the map, or steer when you have the helm"],["Q / E","zoom out / in"],["C","sneak (slow, quiet, hard to see)"],["O","lights out / on, when aboard"],["Space / Enter","tap in the lock and pickpocket games"],["H","take the helm of the selected boat"],["F","follow the selection"],["G","send the selected boat home"],["Tab","next of your boats"],["L","ledger"],["Esc","close / deselect"],["Ctrl+S","save"]].map(([k,d])=>`<tr><td>${k}</td><td>${d}</td></tr>`).join("")}</table>`}
function introHtml(){if(S.title>=4)return `<h2>Alderman of the Harbour Guild</h2><p>From one leaky launch to a seat on the council. Kristiansand's harbour runs on Ravn coal and Ravn fish. Keep playing as long as you like.</p>`;
  return `<h2>Idyll</h2><p class="lead">Kristiansand, October 1889, a steam age.</p><p>Gaslight in Kvadraturen, steam trams to Lund, an airship moored on Odderøya. The town lives off the sea: fishing smacks leave Fiskebrygga at dawn and coal comes in at Tangen.</p><p>Your grandfather left you one thing: the steam launch <b>Måken</b>, moored at Gjestehavna, and 600 kroner. The houses of <b style="color:${HOUSES.wer.col}">Wergeland</b> and <b style="color:${HOUSES.tid.col}">Tidemand</b> already own half the harbour.</p><p>Make House Ravn the greatest name on the waterfront.</p><div class="btns">${btn("Cast off",()=>{UI.close();S.sel={k:"boat",id:S.flag};const b=boatById(S.flag);CAM.x=b.x;CAM.y=b.y;CAM.z=2.2},"pri")}</div>`}
// tutorial steps
const OBJ=[
  {t:"Find work. Walk to Gjestehavna, Fiskebrygga or the Lund potato fields (tap a label, then <b>Walk here</b>) and ask for work.",ok:()=>S.me&&S.me.job},
  {t:"Work a shift: be there in your hours, press <b>Start shift</b> and speed up time. Sleep at the Sailors' Home.",ok:()=>S.me&&S.me.shifts>0},
  {t:"Save up for a boat. A færing costs 70 kr at Lund Mechanical Works, and things happen in this town if you keep your eyes open.",ok:()=>S.boats.some(b=>b.owner==="you")},
  {t:"Board your boat, steam (or row) to a fishing ground and press <b>Fish here</b>.",ok:()=>(S.caught||0)>0},
  {t:"Sell the catch at <b>Fiskebrygga</b>: moor there and trade.",ok:()=>S.stats.fishSold>0},
  {t:"Get a boat with an engine, then hire a deckhand at <b>The Brass Kettle</b> so she can fish while you're ashore.",ok:()=>Object.keys(S.hires).length>0},
  {t:"Become a <b>Skipper</b> at the harbour office.",ok:()=>S.title>=1},
  {t:"Head out to sea: a voyage abroad or a prowl along the Skagerrak lanes. Deck guns are sold at the shipyard.",ok:()=>(S.stats.voyages||0)>0},
  {t:"Buy a business on shore: a smokehouse, saltery, cannery, warehouse or tavern.",ok:()=>W.plotList.some(p=>S.biz[p.id].owner==="you")},
  {t:"Rise to Alderman of the Harbour Guild, or become the terror of the Skagerrak.",ok:()=>S.title>=4||S.me&&S.me.noto>=12},
];
function checkObjectives(){while(OBJ[S.obj]&&OBJ[S.obj].ok()){S.obj++;if(OBJ[S.obj])toast("✓ Next: "+OBJ[S.obj].t.replace(/<[^>]+>/g,""),"good");UI.obj()}}

/* ================= HELM ================= */
function startHelm(b){for(const o of S.boats)o.manual=false;b.manual=true;b.routine=null;b.path=null;b.state="move";b.thr=0;b.rud=0;b.at=null;S.follow=true;$("#helm").style.display="flex";toast("You have the helm: W/S or the lever for speed, A/D or the wheel to steer")}
function stopHelm(){for(const o of S.boats)if(o.manual){o.manual=false;o.state=Math.abs(o.v)>.2?"idle":"idle";o.thr=0}$("#helm").style.display="none"}

// ---------- LANDMARKS: a line of history for the town's sights, and a thing or two to do there ----------
const LORE={
  church:"Consecrated in 1885 after the great fire of 1880 took the old church. Neo-gothic, red-brown stone, 1,800 seats. The tower faces Torvet.",
  torvet:"The market square of Christian IV's grid. Farm carts in the morning, gossip all day.",
  radhus:"Built in 1864 on Øvre torv. The magistrate sits upstairs; the lock-up is in the back.",
  toll:"The custom house at the foot of Tollbodgata. Every barrel landed in Kristiansand is supposed to pass through here. Most do.",
  school:"Latinskolen, from 1736: the Cathedral School's old building facing the park. Evening classes for those who can pay.",
  park:"Laid out in 1859–60 by Oscar Wergeland, the poet's brother. Elms, gravel paths, and benches that see a lot of quiet business.",
  ravne:"Another of General Wergeland's projects: soldiers spent the 1870s blasting paths and planting trees in a ravine under the cliffs. Lovely by day. Very private by night.",
  bane:"Pine and bare rock above the town, with small black lakes. A good place to hide something, or someone.",
  gimle:"A merchant's manor from around 1800, with an English garden. The kind of house a dynasty aims for.",
  fort:"Christiansholm, built 1672 on its own skerry at the end of the promenade. The garrison drills on the ramparts and teaches anyone who pays."};
function landmarkHtml(p){const m=S.me;if(!m||m.aboard||!meNear(p.id))return "";let h=`<div class="btns">`;
  if(p.id==="church")h+=btn("🕯 Sit through a service (2 h)",()=>{advance(2*3600);m.energy=Math.min(100,m.energy+6);if(m.heat)m.heat=Math.max(0,m.heat-4);toast("Two hours of hymns. You feel a little lighter, and the constable by the door forgets your face.")});
  if(p.id==="toll")h+=btn("🤝 Leave a little something for the clerks (15 kr)",()=>{if(S.money<15){toast("You can't afford to be generous.","bad");return}S.money-=15;m.heat=Math.max(0,(m.heat||0)-12);S.ev.tollFriend=(S.ev.tollFriend||0)+1;toast("The clerk pockets it without looking up. Your name slips down the list.")});
  if(p.id==="radhus")h+=btn("📜 Read the notices",()=>{toast(pick(["The magistrate warns against unlicensed spirit sales.","A reward of 20 kr for news of the outboard thieves at Lund.","The harbour dues go up at New Year.","Wanted: a night watchman for the Tangen coal yard."]))});
  if(p.id==="ravne"||p.id==="bane")h+=btn("🚶 Walk the paths (1 h)",()=>{advance(3600);m.energy=Math.max(0,m.energy-4);addXP("con",.4);if(typeof say==="function")say(m,pick(["Quiet up here.","Nobody to see you.","The town looks small from here."]))});
  return h+"</div>"}
// let time pass in the world (hours of it), running the simulation as it goes
function advance(sec){const sp=S.speed;S.speed=1;simStep(sec/60);S.speed=sp;UI.refresh(true)}