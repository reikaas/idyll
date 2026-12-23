/* ================= MAIN MENU, SAVE SLOTS AND CHARACTER CREATION ================= */
const TACT=new Map();let tactN=0;const tact=f=>{const k="t"+(tactN++);TACT.set(k,f);return k};
document.addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;const f=TACT.get(b.dataset.t);if(f){e.stopPropagation();f()}});
const SLOTS=["idyll2-slot1","idyll2-slot2","idyll2-slot3"],TITLE={on:false,t:0};
function saveMeta(){const m=S.me;return m?{name:m.name,fem:m.fem,look:m.look||null,bg:m.bg||null,t:S.t,money:S.money,job:m.job?JOBS[m.job].n:null,boats:S.boats.filter(b=>b.owner==="you").length,real:Date.now()}:null}
function slotInfo(k){const raw=storeGet(k);if(!raw)return null;try{const d=JSON.parse(raw);if(d.meta)return d.meta;const m=d.S&&d.S.me;return m?{name:m.name,fem:m.fem,look:m.look||null,t:d.S.t,money:d.S.money,job:m.job&&JOBS[m.job]?JOBS[m.job].n:null,real:STORE.mt[k]||0}:null}catch(e){return null}}
const ago=ms=>{const s=(Date.now()-ms)/1000;return !ms?"":s<90?"just now":s<5400?Math.round(s/60)+" min ago":s<129600?Math.round(s/3600)+" h ago":Math.round(s/86400)+" days ago"};
function slotPor(k,i,meta){const o={id:"slot"+i+(meta.real||0),fem:meta.fem};return porImg(o,meta.look||(meta.fem?{b:"#3f6f8f",hat:"scarf",hc:"#c9a24a",skin:"#f0d3b4",hair:"#7a4a24"}:{b:"#7a3a22",hat:"cap",hc:"#3a2a1a",skin:"#e9c9a6",hair:"#5a3a1e"}))}

// ---------- the title screen: the harbour drifting by behind ----------
function titleOpen(view){TITLE.on=true;S.started=false;S.speed=1;S.sel=null;S.follow=false;document.body.classList.add("title");const el=$("#title");el.style.display="flex";CAM.z=Math.max(CAM.z,.5);titleRender(view||"main")}
function titleClose(){TITLE.on=false;document.body.classList.remove("title");$("#title").style.display="none"}
function titleDrift(dt){TITLE.t+=dt;const t=TITLE.t*.025;CAM.x=150+Math.sin(t)*700;CAM.y=-650+Math.cos(t*.8)*450;CAM.z=.42+Math.sin(t*1.3)*.08;CAM.man=performance.now()}
function titleRender(view){TACT.clear();const el=$("#title .tm"),infos=SLOTS.map(slotInfo),last=infos.map((m,i)=>[m,i]).filter(x=>x[0]).sort((a,b)=>(b[0].real||0)-(a[0].real||0))[0];let h="";
  const B=(t,fn,cls,sub)=>`<button class="tb ${cls||""}" data-t="${tact(fn)}">${t}${sub?`<small>${sub}</small>`:""}</button>`;
  if(view==="main"){
    if(last)h+=B("Continue",()=>{titleStart(SLOTS[last[1]])},"pri",`${esc(last[0].name)} · ${dateStr(last[0].t)} · ${ago(last[0].real)}`);
    h+=B("New game",()=>{const free=infos.findIndex(x=>!x);if(free>=0)ccOpen(SLOTS[free]);else titleRender("newslot")},last?"":"pri");
    if(last)h+=B("Load game",()=>titleRender("load"));
    h+=B("Watch the town",()=>specOpen(),"","No character: watch the houses rise and fall, years at a time");
    h+=B("Settings",()=>titleRender("settings"))+B("How to play",()=>{UI.modal("help")});
    h+=`<p class="sn">${storeNote()}</p>`}
  else if(view==="load"||view==="newslot"){h+=`<h3>${view==="load"?"Load a game":"Every slot is taken. Overwrite which?"}</h3>`;
    SLOTS.forEach((k,i)=>{const m=infos[i];h+=`<div class="slot">${m?slotPor(k,i,m):`<div class="por empty"></div>`}<div class="si">${m?`<b>${esc(m.name)}</b><span>${dateStr(m.t)}, ${clockStr(m.t)} · ${kr(m.money)}${m.job?" · "+esc(m.job):""}</span><span class="dim">${ago(m.real)}</span>`:`<b class="dim">Empty slot</b>`}</div>
      <div class="sa">${view==="load"?(m?B("Load",()=>titleStart(k),"pri sm"):B("New",()=>ccOpen(k),"sm")):B(m?"Overwrite":"New",()=>{if(!m||confirm(`Overwrite ${m.name}'s game?`))ccOpen(k)},"sm")}${view==="load"&&m?B("✕",()=>{if(confirm(`Delete ${m.name}'s game for good?`)){storeDel(k);titleRender("load")}},"sm del"):""}</div></div>`});
    h+=B("Back",()=>titleRender("main"),"back")}
  else if(view==="settings"){h+=`<h3>Settings</h3>`+B(`Music: ${MUS.on?"on":"off"}`,()=>{audioInit();toggleMusic();titleRender("settings")})+B(`Sound: ${AU.muted?"off":"on"}`,()=>{audioInit();toggleMute();titleRender("settings")})+
    B(`Minimap: ${document.body.classList.contains("nomap")?"off":"on"}`,()=>{document.body.classList.toggle("nomap");try{localStorage.setItem("idyll-nomap",document.body.classList.contains("nomap")?"1":"")}catch(e){}titleRender("settings")})+B("Back",()=>titleRender("main"),"back")}
  el.innerHTML=h}
function titleStart(k){audioInit();titleClose();if(!loadSlot(k)){toast("That game couldn't be read.");titleOpen("load");return}S.sel={k:"me"};S.follow=true;CAM.z=16;CAM.man=0;UI.refresh(true)}
function toMainMenu(){saveGame(true);Promise.resolve(STORE.db?storeFlush():0).finally(()=>location.reload())}

// ---------- character creation ----------
const BACKGROUNDS=[
  {id:"fisher",n:"Fisher's child, Flekkerøy",d:"You grew up in a sjekte, hauling nets before school. Strong hands, salt in your hair, not much book learning.",at:{str:1,con:1},sk:{sea:2,fight:1},money:3},
  {id:"clerk",n:"Clerk's child, Kvadraturen",d:"Your father kept the books for a timber merchant until the drink took him. You can read, write and reckon, and you know how the gentry talk.",at:{int:2},sk:{read:2,write:2,math:2,trade:1},money:8},
  {id:"farm",n:"Farmhand, Oddernes",d:"Potatoes, cows and a long walk into town on Saturdays. Nothing frightens you that can be fixed with a shovel.",at:{str:1,con:2},sk:{read:1},money:4},
  {id:"rat",n:"Gutter rat, Posebyen",d:"You learned early which windows are left open and which pockets are full. Quick feet, quicker fingers, and no letters to speak of.",at:{agi:2},sk:{stealth:2,lock:1,fight:1},money:2},
  {id:"sailor",n:"Paid off from a Danish barque",d:"Two years before the mast: Hamburg, Leith, Riga. You came ashore in Kristiansand with your wages and a sea chest.",at:{con:1,str:1},sk:{sea:2,fight:1,guns:1,read:1},money:10}];
const SKINS=["#f3d9bf","#e9c9a6","#d8ad84","#b9875e","#8a5a3a"],HAIRS=["#2a1d14","#5a3a1e","#7a4a24","#b0703a","#d8b56a","#9a958c"],COATS=["#7a3a22","#3f5f78","#4f6a3a","#2f3a4a","#6a5a3a","#7a6a8a","#9c3424"];
const HATS=[["none","Bare head"],["cap","Cap"],["sou","Sou'wester"],["scarf","Scarf"],["bonnet","Bonnet"],["top","Top hat"]],STYLES={m:[["short","Short"],["curly","Curly"],["long","Long"],["bald","Bald"]],f:[["long","Long"],["bun","Bun"],["curly","Curly"],["short","Cropped"]]};
const CCR={};
function ccOpen(slot){Object.assign(CCR,{slot,fem:false,name:"",bg:0,hk:"family",hc:HCOLS[0],hn:null,pts:{agi:0,str:0,int:0,con:0,cha:0},look:{skin:SKINS[1],hair:HAIRS[1],hs:"short",beard:false,hat:"cap",hc:"#3a2a1a",b:COATS[0],eye:0}});ccRandomName();$("#title .tm").innerHTML="";$("#title").classList.add("cc");ccRender()}
function ccRandomName(){CCR.name=`${pick(FIRST.slice(CCR.fem?20:0,CCR.fem?40:20))} ${pick(LASTN)}`}
const CC_FREE=3,ATN={agi:"Agility",str:"Strength",int:"Intelligence",con:"Constitution",cha:"Charisma"};
function ccAttrs(){const bg=BACKGROUNDS[CCR.bg],a={};for(const k in ATN)a[k]=2+(bg.at[k]||0)+CCR.pts[k];return a}
function ccRender(){TACT.clear();const el=$("#title .tm"),bg=BACKGROUNDS[CCR.bg],L=CCR.look,a=ccAttrs(),left=CC_FREE-Object.values(CCR.pts).reduce((x,y)=>x+y,0);
  const A=fn=>tact(()=>{fn();ccRender()});
  PORTRAITS_.delete("cc");const por=portrait({id:"cc",fem:CCR.fem},L);PORTRAITS_.delete("cc");
  const sw=(list,cur,set)=>`<div class="sw">${list.map(c=>`<button style="background:${c}" class="${c===cur?"on":""}" data-t="${A(()=>set(c))}"></button>`).join("")}</div>`;
  const ch=(list,cur,set)=>`<div class="chs">${list.map(([v,n])=>`<button class="${v===cur?"on":""}" data-t="${A(()=>set(v))}">${n}</button>`).join("")}</div>`;
  let h=`<div class="ccw"><h3>Who are you?</h3><div class="cct"><img class="por big2" src="${por.toDataURL()}"><div class="ccn">
    <div class="chs">${[[false,"A young man"],[true,"A young woman"]].map(([f,n])=>`<button class="${CCR.fem===f?"on":""}" data-t="${A(()=>{if(CCR.fem!==f){CCR.fem=f;L.hs=f?"long":"short";L.hat=f?"scarf":"cap";L.hc=f?"#c9a24a":"#3a2a1a";if(f)L.beard=false;ccRandomName()}})}">${n}</button>`).join("")}</div>
    <div class="nm"><input id="ccName" value="${esc(CCR.name)}" maxlength="28"><button title="Another name" data-t="${A(ccRandomName)}">🎲</button></div></div></div>
  <h4>Looks</h4><div class="lk"><span>Skin</span>${sw(SKINS,L.skin,c=>L.skin=c)}<span>Hair</span>${sw(HAIRS,L.hair,c=>L.hair=c)}<span>Style</span>${ch(STYLES[CCR.fem?"f":"m"],L.hs,v=>L.hs=v)}
    ${CCR.fem?"":`<span>Beard</span>${ch([[false,"Clean-shaven"],[true,"Beard"]],L.beard,v=>L.beard=v)}`}<span>Hat</span>${ch(HATS,L.hat,v=>L.hat=v)}<span>Coat</span>${sw(COATS,L.b,c=>L.b=c)}<span>Eyes</span>${ch([[0,"Blue"],[1,"Brown"],[2,"Green"],[3,"Dark"]],L.eye,v=>L.eye=v)}</div>
  <h4>Where you're from</h4><div class="bgs">${BACKGROUNDS.map((b,i)=>`<button class="bgc ${i===CCR.bg?"on":""}" data-t="${A(()=>{CCR.bg=i})}"><b>${b.n}</b><span>${b.d}</span><small>${[...Object.entries(b.at).map(([k,v])=>`+${v} ${ATN[k]}`),...Object.entries(b.sk).map(([k,v])=>`${SKILL[k]||k} ${v}`),b.money+" kr"].join(" · ")}</small></button>`).join("")}</div>
  <h4>Your house</h4><p class="dim">As in The Guild, you don't play alone for long: you found a house and grow it.</p>
  <div class="nm"><input id="ccHouse" value="${esc(CCR.hn??CCR.name.split(" ").slice(-1)[0])}" maxlength="24" placeholder="House name"></div>
  <div class="chs" style="margin-top:6px">${Object.entries(HOUSEKINDS).map(([k,K])=>`<button class="${CCR.hk===k?"on":""}" data-t="${A(()=>CCR.hk=k)}">${K.n}</button>`).join("")}</div><p class="dim">${HOUSEKINDS[CCR.hk].d}</p>
  <div class="lk"><span>Colours</span>${sw(HCOLS,CCR.hc,c=>CCR.hc=c)}</div>
  <h4>Make of yourself <span class="pts">${left} point${left===1?"":"s"} left</span></h4><div class="ats">${Object.keys(ATN).map(k=>`<div class="at"><span>${ATN[k]}</span><button data-t="${A(()=>{if(CCR.pts[k]>0)CCR.pts[k]--})}" ${CCR.pts[k]>0?"":"disabled"}>−</button><b>${a[k]}</b><button data-t="${A(()=>{if(left>0&&a[k]<6)CCR.pts[k]++})}" ${left>0&&a[k]<6?"":"disabled"}>+</button></div>`).join("")}</div>
  <p class="dim">Agility: running, climbing, light fingers. Strength: hard work and fights. Intelligence: books and locks. Constitution: long shifts and cold water. Charisma: reading people, talking your way in and out.</p>
  <div class="ccb">${`<button class="tb back" data-t="${tact(()=>{$("#title").classList.remove("cc");titleRender("main")})}">Back</button>`}<button class="tb pri" data-t="${tact(ccBegin)}">Begin${left>0?` <small>(${left} point${left>1?"s":""} unspent)</small>`:""}</button></div></div>`;
  el.innerHTML=h;const inp=$("#ccName");inp.oninput=()=>CCR.name=inp.value;inp.onkeydown=e=>e.stopPropagation();const hi=$("#ccHouse");hi.oninput=()=>CCR.hn=hi.value;hi.onkeydown=e=>e.stopPropagation()}
function ccBegin(){const name=(CCR.name||"").trim()||`${pick(FIRST.slice(CCR.fem?20:0,CCR.fem?40:20))} ${pick(LASTN)}`,bg=BACKGROUNDS[CCR.bg];audioInit();
  SAVEKEY=CCR.slot;S.me=newMe(name.includes(" ")?name:name+" "+pick(LASTN),CCR.fem);S.ev={};const m=S.me;
  m.at=ccAttrs();for(const k in m.sk)m.sk[k]=0;Object.assign(m.sk,bg.sk);m.look=Object.assign({},CCR.look);m.bg=bg.id;S.money=bg.money;S.dyn=null;foundHouse(CCR.hn??m.name.split(" ").slice(-1)[0],CCR.hk,CCR.hc);starterBiz(bg.id);PORTRAITS_.delete("me");
  $("#title").classList.remove("cc");titleClose();S.sel={k:"me"};CAM.x=m.x;CAM.y=m.y;CAM.z=16;S.follow=true;S.started=true;S.speed=1;S.seen=null;FOG=null;saveGame(true);UI.refresh(true);introScene()}
