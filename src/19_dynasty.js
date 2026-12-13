/* ================= YOUR HOUSE: a dynasty, gang, company or militia, as in The Guild =================
   You found a house with a name, a colour and a kind. People join it (talk them round, court and marry, send for
   cousins), children are born and grow up, and every grown member can be given something to do: a job that pays into
   the house purse, staffing your businesses, working the crowds for the gang, or walking at your shoulder. */
const HOUSEKINDS={
  family:{n:"Family",w:"family",join:"Join the family",member:"kin",d:"A dynasty: marry, raise children, send for cousins. Kin are loyal and cheap to keep.",upkeep:.1,loyal:1.5,kids:.6},
  gang:{n:"Gang",w:"gang",join:"Join the gang",member:"gang member",d:"Your boys work the crowds and the night. More money, more trouble.",upkeep:.25,crime:true,kids:.35},
  company:{n:"Trading house",w:"company",join:"Join the company",member:"partner",d:"A merchant house: members' wages come home with a bonus, and trade comes easier.",upkeep:.2,wage:1.2,kids:.45},
  militia:{n:"Militia",w:"company",join:"Join the militia",member:"militia guard",d:"A citizens' guard: good with fists, friends with the constables. Heat cools quicker.",upkeep:.2,guard:true,kids:.45}};
const HCOLS=["#9c3424","#25394a","#4b6b3a","#c9a24a","#5a3a6a","#2a2622"];
const FYEAR=YEAR_DAYS*DAY;// a family year is a calendar year: eight days, four seasons
function houseOf(){return S.dyn||null}
function foundHouse(name,kind,col){S.dyn={name:name.trim()||S.me.name.split(" ").slice(-1)[0],kind:HOUSEKINDS[kind]?kind:"family",col:col||HCOLS[0],founded:S.t,day:dayOf(S.t),m:[],nid:1};
  note(`The house of ${S.dyn.name} is founded.`,"good")}
const famById=id=>(S.dyn&&S.dyn.m.find(f=>f.id===id))||null;
const famPerson=f=>f&&f.pid!=null?W.people[f.pid]:null;
const famAge=f=>Math.floor(f.age0+(S.t-f.since)/FYEAR);
function famAdd(o){const D=S.dyn;const f=Object.assign({id:D.nid++,loyalty:60,assign:"idle",since:S.t},o);D.m.push(f);const p=famPerson(f);if(p){p.fam=f.id;p.emp=p.emp||null}return f}
function famLeave(f,why){const D=S.dyn;D.m=D.m.filter(x=>x!==f);const p=famPerson(f);if(p){p.fam=null;if(f.oldJob)p.job=f.oldJob;if(p.state==="follow")p.state="loiter";p.next=0}note(`${f.name} ${why||"leaves the house"}.`,"bad")}
// can this person be talked into joining?
function joinChance(p){const D=S.dyn,K=HOUSEKINDS[D.kind];let c=.15+lvl("cha")*.07+(p.likes||0)*.1;if(K.crime&&["dock","fisher","seeker","crew"].includes(p.kind))c+=.15;if(K.guard&&p.kind==="dock")c+=.1;if(S.title)c+=S.title*.04;return clamp(c,.05,.9)}
function tryRecruit(p){const D=S.dyn;if(D.m.filter(f=>famAge(f)>=16).length>=4+(S.title||0)*2)return "“You've more people than you can feed already.”";if(S.money<2)return "You'd need a couple of kroner for the handshake. You haven't got them.";
  S.money-=2;if(rnd()<joinChance(p)){famAdd({pid:p.id,name:p.name,fem:p.fem,rel:"member",age0:18+Math.floor(rnd()*20)});addXP("cha",.4);sfx&&sfx("coins");note(`${p.name} joins the house of ${D.name}.`,"good");return `“All right. I'm with you.” You shake on it.`}
  p.likes=(p.likes||0)-1;return pick(["“Not for two kroner, I'm not.” They keep the money anyway.","“Ha! No.”","“Ask me again when you're somebody.”"])}
// courting: a few good days, a small gift, and then the question
function courtLine(p){p.court=(p.court||0);if(p.courtDay===dayOf(S.t))return "“You again? Tomorrow, maybe.” But they smile.";p.courtDay=dayOf(S.t);const ok=rnd()<.35+lvl("cha")*.08+(p.likes||0)*.06;
  if(ok){p.court++;p.likes=(p.likes||0)+1;addXP("cha",.3);return pick(["They laugh at your joke, a real laugh.","“You're not like the others down at the quay.”","A walk along Strandpromenaden, and they take your arm.","They let you carry their basket all the way to Markens."])}
  return pick(["“I'm busy.” They don't look busy.","They glance at your boots and change the subject.","“My father wouldn't like you.”"])}
function propose(p){const D=S.dyn;if(S.money<10)return "A wedding at Domkirken costs ten kroner. You haven't got it.";if((p.court||0)<3||(p.likes||0)<3)return "“It's too soon. Ask me again when I know you better.”";
  S.money-=10;const f=famAdd({pid:p.id,name:p.name,fem:p.fem,rel:"spouse",age0:19+Math.floor(rnd()*8),loyalty:85});D.spouse=f.id;deed("wedding");note(`You marry ${p.name} at Domkirken. The bells ring for the house of ${D.name}.`,"good");return "“Yes. Yes, you fool.” The bells of Domkirken ring on Saturday."}
function sendForCousin(){const D=S.dyn;if(S.money<3){toast("A ticket from the country costs 3 kr.","bad");return}if(D.cousinDue){toast("A cousin is already on the way.");return}S.money-=3;D.cousinDue=S.t+2*DAY;note("You send a letter and a ticket home. A cousin should come in two days.")}
function cousinArrives(){const D=S.dyn;D.cousinDue=null;const fem=rnd()<.5,last=S.me.name.split(" ").slice(-1)[0],homes=homeBuildings(),b=pick(homes),hn=nearestNode(b.x,b.y,false,TOWNC);
  const p={id:W.people.length,name:`${pick(FIRST.slice(fem?20:0,fem?40:20))} ${last}`,fem,kind:"seeker",home:b.i,homeN:hn.i,x:hn.x,y:hn.y,state:"in",where:"home",job:{kind:"seeker",place:null,start:8,end:17},atN:hn.i,skill:1+Math.floor(rnd()*2),wage:3,path:null,pi:0,off:Math.floor(rnd()*40)-20,emp:null,next:0,lane:1,spd:1,eve:null,likes:3};
  W.people.push(p);const f=famAdd({pid:p.id,name:p.name,fem,rel:"cousin",age0:16+Math.floor(rnd()*6),loyalty:75});note(`Your cousin ${p.name} steps off the coastal steamer at Tollbodbrygga.`,"good");S.sel={k:"person",id:p.id}}

// ---------- assignments ----------
function assignOptions(f){const p=famPerson(f),K=HOUSEKINDS[S.dyn.kind],O=[["idle","Stay at home","Costs only their keep."]];if(!p||famAge(f)<16)return O;
  O.push(["guard","Walk with me",`Follows you about. Can step in when a constable grabs you${K.guard?" (militia: often)":""}.`]);
  for(const [k,J] of Object.entries(JOBS)){if(J.boat||J.need)continue;O.push(["job:"+k,`Work as ${J.n.toLowerCase()}`,`${fmtH(J.start)}–${fmtH(J.end)} at ${placeName(J.place)} · about ${(J.pay*(J.end-J.start)*(K.wage||1)).toFixed(1)} kr a day to the purse`])}
  for(const q of (W.plotList||[]).filter(q=>S.biz[q.id].owner==="you"))O.push(["biz:"+q.id,`Run ${BIZ[q.biz].n.toLowerCase()} at ${q.n}`,"Works your business for nothing but their keep."]);
  if(K.crime)O.push(["crime:park","Work the crowds in Wergelandsparken","Pickpocketing, evenings. 0–3 kr a night, and sometimes a night in the cells."],["crime:pots","Raid lobster pots at night","Out in a borrowed færing. A kroner or two, if the owners don't catch them."]);
  return O}
function setAssign(f,a){const p=famPerson(f);if(!p)return;if(!f.oldJob)f.oldJob=p.job;f.assign=a;p.state=p.state==="follow"?"loiter":p.state;p.next=0;
  if(a==="idle")p.job={kind:"home",place:null,start:8,end:17};
  else if(a==="guard"){p.state="follow";p.x=S.me.x+1;p.y=S.me.y+1}
  else if(a.startsWith("job:")){const J=JOBS[a.slice(4)];p.job={kind:"fam",place:J.place,start:J.start,end:J.end}}
  else if(a.startsWith("biz:"))p.job={kind:"worker",place:a,start:7,end:18};
  else if(a==="crime:park")p.job={kind:"fam",place:"park",start:18,end:23};
  else if(a==="crime:pots")p.job={kind:"fam",place:"fiske",start:22,end:28};
  UI.refresh(true)}
// followers walk a pace behind you, ignoring their timetable
function famStep(gdt){const D=S.dyn;if(!D||!S.me)return;const m=S.me;
  for(const f of D.m){if(f.assign!=="guard")continue;const p=famPerson(f);if(!p)continue;if(m.aboard||m.inside||m.sleeping){p.state="in";continue}if(p.state!=="follow"){p.state="follow";p.x=m.x+1;p.y=m.y}
    const i=D.m.filter(g=>g.assign==="guard").indexOf(f),a=(m.hd||0)+Math.PI+(i-.5)*.8,tx=m.x+Math.cos(a)*1.8,ty=m.y+Math.sin(a)*1.8,dx=tx-p.x,dy=ty-p.y,L=hyp(dx,dy);
    if(L>40){p.x=tx;p.y=ty;continue}if(L>.3){const s=Math.min(L,(L>6?20:12)*gdt*MK*7.5/60*1.0);const nx=p.x+dx/L*s,ny=p.y+dy/L*s;if(walkable(nx,ny)){p.x=nx;p.y=ny}else{p.x+=dx/L*s*.5;p.y+=dy/L*s*.5}p.hd=Math.atan2(dy,dx)}}
  // every morning: wages in, upkeep out, crimes done, loyalty, a year passing, children
  const day=dayOf(S.t);if(D.day!==day&&hourOf(S.t)>=6){D.day=day;famDaily()}
  if(D.cousinDue&&S.t>=D.cousinDue)cousinArrives()}
function famDaily(){const D=S.dyn,K=HOUSEKINDS[D.kind];let inc=0,up=0,lines=[];
  for(const f of D.m.slice()){const p=famPerson(f),age=famAge(f);
    if(f.jailUntil&&S.t<f.jailUntil)continue;f.jailUntil=null;
    up+=K.upkeep*(age<16?.5:1);
    if(f.assign.startsWith("job:")){const J=JOBS[f.assign.slice(4)];const w=J.pay*(J.end-J.start)*(K.wage||1)*(isSunday(S.t-DAY)?0:1);inc+=w}
    else if(f.assign.startsWith("crime:")){const r=rnd(),agi=(p&&p.skill)||1;if(r<.12){f.jailUntil=S.t+3*DAY;S.me.heat=Math.min(100,(S.me.heat||0)+6);lines.push(`${f.name} was caught and sits three days in the Politikammeret.`);f.loyalty-=8}
      else if(r<.62+agi*.03){const g=+(f.assign==="crime:pots"?.8+rnd()*1.6:.5+rnd()*2.5).toFixed(2);inc+=g;deed(f.assign==="crime:pots"?"pots":"pick")}}
    if(f.assign==="guard"&&K.guard)S.me.heat=Math.max(0,(S.me.heat||0)-3);
    f.loyalty=clamp(f.loyalty+(K.loyal||1)*(f.rel==="spouse"||f.rel==="child"?1:.5),0,100)}
  // children, once a family year, if there's a spouse
  if(D.spouse&&famById(D.spouse)&&S.t-(D.lastKid||D.founded)>FYEAR*.9&&rnd()<K.kids*.35){D.lastKid=S.t;const fem=rnd()<.5,last=S.me.name.split(" ").slice(-1)[0];
    famAdd({pid:null,name:`${pick(FIRST.slice(fem?20:0,fem?40:20))} ${last}`,fem,rel:"child",age0:0,loyalty:90});lines.push(`A ${fem?"daughter":"son"} is born to the house of ${D.name}!`)}
  // children who come of age step out into the town
  for(const f of D.m)if(f.rel==="child"&&f.pid==null&&famAge(f)>=16){const homes=homeBuildings(),b=pick(homes),hn=nearestNode(b.x,b.y,false,TOWNC);
    const p={id:W.people.length,name:f.name,fem:f.fem,kind:"seeker",home:b.i,homeN:hn.i,x:hn.x,y:hn.y,state:"in",where:"home",job:{kind:"seeker",place:null,start:8,end:17},atN:hn.i,skill:2,wage:3,path:null,pi:0,off:0,emp:null,next:0,lane:1,spd:1,eve:null,likes:5,fam:f.id};W.people.push(p);f.pid=p.id;lines.push(`${f.name} is grown, and ready to work for the house.`)}
  const net=+(inc-up).toFixed(2);S.money+=net;if(net<0&&S.money<0){for(const f of D.m)f.loyalty-=6;lines.push("There wasn't enough for everyone's keep. Grumbling at the table.")}
  for(const f of D.m.slice())if(f.loyalty<15&&f.rel!=="child"&&f.rel!=="spouse")famLeave(f,"has had enough and leaves the house");
  if(D.m.length)note(`House of ${D.name}: ${net>=0?"+":""}${net.toFixed(2)} kr (${inc.toFixed(2)} in, ${up.toFixed(2)} keep)${lines.length?" · "+lines.join(" "):""}`,net>=0?"good":"bad")}
// a bodyguard can get between you and the constable
function famRescue(){const D=S.dyn;if(!D)return false;const K=HOUSEKINDS[D.kind];const g=D.m.find(f=>f.assign==="guard"&&famPerson(f)&&hyp(famPerson(f).x-S.me.x,famPerson(f).y-S.me.y)<6);if(!g||rnd()>(K.guard?.6:.35))return false;
  g.jailUntil=S.t+DAY;g.loyalty-=5;setAssign(g,"idle");say&&say(S.me,"Run!");note(`${g.name} throws himself at the constable. You get away; ${g.name} spends a night in the cells.`,"good");return true}

// ---------- the House sheet ----------
function crest(D,s){s=s||34;return `<svg width="${s}" height="${s}" viewBox="0 0 34 34"><path d="M5 4h24v12c0 8-6 12-12 15C11 28 5 24 5 16z" fill="${D.col}" stroke="#1a1210" stroke-width="1.6"/><text x="17" y="21" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#f3ecdc">${esc(D.name[0]||"?")}</text></svg>`}
function houseHtml(){const D=S.dyn;
  if(!D){let h=`<h2>Found a house</h2><p class="dim">In Kristiansand you are nobody until you belong to something. Give your house a name and decide what it is.</p>
    <p><input id="hName" value="${esc(S.me.name.split(" ").slice(-1)[0])}" maxlength="24"></p><div class="opts">`;
    Object.entries(HOUSEKINDS).forEach(([k,K],i)=>h+=`<button class="opt" data-a="${(()=>{const a="a"+(actN++);ACT[a]=()=>{foundHouse($("#hName").value,k,HCOLS[i%HCOLS.length]);UI.modal("house")};return a})()}"><em>${i+1}</em><span>${K.n}<small>${K.d}</small></span></button>`);return h+`</div>`}
  const K=HOUSEKINDS[D.kind],adults=D.m.filter(f=>famAge(f)>=16);let h=`<div class="hh">${crest(D,44)}<div><h2>House of ${esc(D.name)}</h2><span class="dim">${K.n} · founded ${dateStr(D.founded)} · ${D.m.length+1} souls</span></div></div>`;
  h+=`<div class="fam"><div class="fm me">${porImg(S.me,meLook())}<div><b>${esc(S.me.name)}</b><span>Head of the house</span></div></div>`;
  for(const f of D.m){const p=famPerson(f),age=famAge(f),o=assignOptions(f).find(x=>x[0]===f.assign);
    h+=`<div class="fm">${p?porImg(p,lookOf(p)):`<div class="por kid">${f.fem?"♀":"♂"}</div>`}<div><b>${esc(f.name)}</b><span>${{spouse:f.fem?"wife":"husband",child:f.fem?"daughter":"son",cousin:"cousin",member:K.member}[f.rel]||f.rel} · ${age} yrs${f.jailUntil&&S.t<f.jailUntil?" · <i class=warn>in the cells</i>":""}</span>
      <div class="vb lo" title="Loyalty"><span style="width:${f.loyalty}%"></span></div><span class="as">${age<16?"growing up":o?o[1]:"idle"}</span></div>${age>=16&&p?btn("Orders",()=>UI.modal("assign:"+f.id),"sm"):""}</div>`}
  h+=`</div>`;if(!D.m.length)h+=`<p class="dim">Nobody yet. Talk to people about joining${K.kids?", court someone":""}, or send for a cousin.</p>`;
  h+=`<div class="btns">${btn("Send for a cousin (3 kr)",sendForCousin)}${btn("Rename",()=>{const n=prompt("New name for the house:",D.name);if(n&&n.trim()){D.name=n.trim();UI.modal("house")}})}</div>`;
  h+=`<p class="dim">Keep costs ${(K.upkeep).toFixed(2)} kr a day for each grown member. Children are born to married heads of house; a year passes every eight days (two for each season), and at sixteen they step out to work for you. Loyalty rises with time and falls when there isn't enough money; the disloyal leave.</p>`;return h}
function assignHtml(id){const f=famById(+id);if(!f)return "";let h=`<h2>Orders for ${esc(f.name)}</h2><div class="opts">`;assignOptions(f).forEach(([a,n,d],i)=>h+=`<button class="opt ${f.assign===a?"cur":""}" data-a="${(()=>{const k="a"+(actN++);ACT[k]=()=>{setAssign(f,a);UI.modal("house")};return k})()}"><em>${i+1}</em><span>${esc(n)}${f.assign===a?" ✓":""}<small>${esc(d)}</small></span></button>`);
  return h+`</div><div class="btns">${btn("Back",()=>UI.modal("house"))}${f.rel!=="spouse"&&f.rel!=="child"?btn("Send away",()=>{famLeave(f,"is sent away");UI.modal("house")}):""}</div>`}
