/* ================= HUD in the Beyond the Veil manner: portraits, ability bar, conversations, minimap, journal ================= */
// ---------- painted-looking portraits, drawn once per person ----------
const PORTRAITS_=new Map();
function portrait(o,L){const key=o===S.me?"me":o.id;let c=PORTRAITS_.get(key);if(c)return c;c=document.createElement("canvas");c.width=c.height=96;const g=c.getContext("2d");const r=mulberry(((o.id||7)*7919+(o.fem?3:1))>>>0);
  const fem=!!o.fem,skin=L.skin||"#e9c9a6",hair=L.hair||"#5a3a1e",cloth=L.b||"#4f5f78";
  // backdrop: harbour blue for you, house colours for employees, warm wall otherwise
  const bg=g.createLinearGradient(0,0,0,96);const bc=o===S.me?["#5d7f94","#2e4656"]:o.emp&&HOUSES[o.emp]?[shade(HOUSES[o.emp].col,.25),shade(HOUSES[o.emp].col,-.35)]:["#c9b48e","#8d7655"];bg.addColorStop(0,bc[0]);bg.addColorStop(1,bc[1]);g.fillStyle=bg;g.fillRect(0,0,96,96);
  g.fillStyle="rgba(255,255,255,.08)";g.beginPath();g.arc(30,22,40,0,6.28);g.fill();
  const ink="#1a1210",line=w=>{g.lineWidth=w;g.strokeStyle=ink;g.stroke()};
  // shoulders and coat
  g.fillStyle=cloth;g.beginPath();g.moveTo(10,96);g.bezierCurveTo(12,74,26,68,48,67);g.bezierCurveTo(70,68,84,74,86,96);g.closePath();g.fill();line(1.6);
  g.fillStyle=shade(cloth[0]==="#"?cloth:"#4f5f78",-.25);g.beginPath();g.moveTo(40,70);g.lineTo(48,86);g.lineTo(56,70);g.closePath();g.fill();
  if(L.apron){g.fillStyle=L.apron;g.fillRect(36,82,24,14)}
  if(!fem&&r()<.5){g.fillStyle="#e9e0cc";g.beginPath();g.moveTo(42,68);g.lineTo(48,76);g.lineTo(54,68);g.closePath();g.fill()}
  // neck and head
  g.fillStyle=shade(skin,-.12);g.fillRect(42,54,12,15);
  const fw=fem?15:16+r()*2,fh=19;g.fillStyle=skin;g.beginPath();g.ellipse(48,42,fw,fh,0,0,6.28);g.fill();line(1.6);
  g.fillStyle=shade(skin,-.08);g.beginPath();g.ellipse(48+fw*.55,46,fw*.4,fh*.75,0,0,6.28);g.globalAlpha=.5;g.fill();g.globalAlpha=1;
  // ears
  g.fillStyle=skin;for(const s of [-1,1]){g.beginPath();g.ellipse(48+s*fw,44,3,5,0,0,6.28);g.fill();line(1)}
  // hair
  g.fillStyle=hair;g.beginPath();
  const hs=L.hs||(fem?(r()<.5?"bun":"long"):"short");
  if(hs==="bald"){g.fillStyle=shade(skin,-.06);g.ellipse(48,30,fw-1,9,0,Math.PI,0);g.fill();g.beginPath();g.fillStyle=hair;g.ellipse(48-fw+1,42,3,7,0,0,6.28);g.ellipse(48+fw-1,42,3,7,0,0,6.28);g.fill()}
  else if(hs==="long"||hs==="bun"){g.ellipse(48,34,fw+3,14,0,Math.PI,0);g.lineTo(48+fw+3,52);g.quadraticCurveTo(48+fw,40,48+fw-2,32);g.lineTo(48-fw+2,32);g.quadraticCurveTo(48-fw,40,48-fw-3,52);g.closePath();g.fill();line(1.2);if(hs==="bun"){g.beginPath();g.arc(48,20,7,0,6.28);g.fill();line(1)}}
  else if(hs==="curly"){for(let k=0;k<9;k++){const a=Math.PI+k*Math.PI/8;g.moveTo(48+Math.cos(a)*(fw+1)+5,30+Math.sin(a)*12);g.arc(48+Math.cos(a)*(fw+1),30+Math.sin(a)*12,5,0,6.28)}g.fill();line(1)}
  else{g.ellipse(48,32,fw+1,11,0,Math.PI,0);g.lineTo(48+fw,40);g.quadraticCurveTo(48+fw-3,30,48,30);g.quadraticCurveTo(48-fw+3,30,48-fw,40);g.closePath();g.fill();line(1.2)}
  // beard, sometimes
  const beard=L.beard!==undefined?L.beard:!fem&&r()<.4;if(beard){g.fillStyle=hair;g.beginPath();g.moveTo(48-fw+3,46);g.quadraticCurveTo(48,70,48+fw-3,46);g.quadraticCurveTo(48,56,48-fw+3,46);g.fill();line(1)}
  // face
  const ey=43;g.fillStyle="#fff";for(const s of [-1,1]){g.beginPath();g.ellipse(48+s*6.5,ey,3,2,0,0,6.28);g.fill()}
  g.fillStyle=["#2a3a5a","#4a3a22","#3a5a3a","#2a2218"][L.eye!==undefined?L.eye:Math.floor(r()*4)];for(const s of [-1,1]){g.beginPath();g.arc(48+s*6.5+.6,ey,1.5,0,6.28);g.fill()}
  g.strokeStyle=shade(hair,-.2);g.lineWidth=1.6;for(const s of [-1,1]){g.beginPath();g.moveTo(48+s*3.5,ey-5-r()*1.5);g.lineTo(48+s*10,ey-4.5);g.stroke()}
  g.strokeStyle=shade(skin,-.35);g.lineWidth=1.3;g.beginPath();g.moveTo(49,45);g.lineTo(51,51);g.lineTo(48.5,52);g.stroke();
  g.strokeStyle="#7a3a2a";g.lineWidth=1.4;g.beginPath();const sm=r()<.5?1.5:-.5;g.moveTo(43,56);g.quadraticCurveTo(48,56+sm,53,56);g.stroke();
  g.fillStyle="rgba(200,90,70,.18)";for(const s of [-1,1]){g.beginPath();g.arc(48+s*9,51,3.5,0,6.28);g.fill()}
  // hats
  const hc=L.hc||"#3a2a1a";g.fillStyle=hc;
  if(L.hat==="cap"){g.beginPath();g.ellipse(48,27,fw+2,8,0,Math.PI,0);g.fill();line(1.2);g.beginPath();g.ellipse(52,28,fw+6,3,-.05,0,6.28);g.fill();line(1.2)}
  else if(L.hat==="sou"){g.beginPath();g.ellipse(48,30,fw+9,6,0,0,6.28);g.fill();line(1.2);g.beginPath();g.ellipse(48,24,fw-1,10,0,Math.PI,0);g.fill();line(1.2)}
  else if(L.hat==="top"){g.fillRect(36,6,24,22);g.strokeStyle=ink;g.lineWidth=1.2;g.strokeRect(36,6,24,22);g.beginPath();g.ellipse(48,28,fw+6,3.5,0,0,6.28);g.fill();line(1.2)}
  else if(L.hat==="bonnet"){g.beginPath();g.ellipse(48,32,fw+5,17,0,Math.PI*1.05,-.05*Math.PI);g.lineTo(48+fw+2,48);g.lineTo(48+fw-1,34);g.lineTo(48-fw+1,34);g.lineTo(48-fw-2,48);g.closePath();g.fill();line(1.2)}
  else if(L.hat==="scarf"){g.beginPath();g.ellipse(48,32,fw+3,15,0,Math.PI,0);g.lineTo(48+fw+1,50);g.lineTo(48+fw-2,36);g.lineTo(48-fw+2,36);g.lineTo(48-fw-1,50);g.closePath();g.fill();line(1.2)}
  else if(L.hat==="helmet"||L.hat==="cop"){g.fillStyle="#1f2a44";g.beginPath();g.ellipse(48,26,fw+1,12,0,Math.PI,0);g.fill();line(1.2);g.fillStyle="#c9a24a";g.beginPath();g.arc(48,20,2.5,0,6.28);g.fill()}
  // vignette and frame
  const v=g.createRadialGradient(48,44,30,48,48,70);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.35)");g.fillStyle=v;g.fillRect(0,0,96,96);
  PORTRAITS_.set(key,c);c.url=c.toDataURL();return c}
const porImg=(o,L,cls)=>`<img class="por ${cls||""}" src="${portrait(o,L).url}" alt="">`;
function meLook(){const m=S.me;return m.look||m._look||(m._look=m.fem?{b:"#3f6f8f",skirt:"#2f4f6a",hat:"scarf",hc:"#c9a24a",skin:"#f0d3b4",hair:"#7a4a24"}:{b:"#7a3a22",hat:"cap",hc:"#3a2a1a",skin:"#e9c9a6",hair:"#5a3a1e"})}

// ---------- top-left: you ----------
function meCard(){const el=$("#mecard"),m=S.me;if(!m){el.style.display="none";return}el.style.display="";
  if(!el.dataset.on){el.dataset.on=1;el.onclick=()=>{S.sel={k:"me"};S.follow=true;if(CAM.z<10)CAM.z=16;CAM.man=0;UI.refresh(true)}}
  const ab=m.aboard&&boatById(m.aboard),heat=Math.round(m.heat||0);
  el.innerHTML=`${porImg(m,meLook())}<div class="mc"><b class="nm">${esc(m.name.split(" ")[0])}</b>${S.dyn?`<span class="hs" style="color:${S.dyn.col}">⚑ ${esc(S.dyn.name)}</span>`:""}<b class="mn ${S.money<0?"neg":""}">${S.money<100?S.money.toFixed(2).replace(/\.00$/,"")+" kr":kr(S.money)}</b>
    <div class="vb en" title="Energy"><span style="width:${clamp(m.energy,0,100)}%"></span></div><div class="vb st ${m.winded?"wd":""}" title="Breath (Running ${m.sk.run||0})"><span style="width:${clamp((m.stam??staminaMax())/staminaMax()*100,0,100)}%"></span></div>${heat>0?`<div class="vb ht" title="Heat"><span style="width:${clamp(heat,0,100)}%"></span></div>`:""}
    <span class="sub">${m.chased?"<b class=wr>chased!</b>":ab?"aboard "+esc(ab.name):m.working?"at work":m.sleeping?"asleep":m.sneak?"sneaking":m.job?JOBS[m.job].n.toLowerCase():"out of work"}</span></div>`}

// ---------- ability bar: 1–5, changes with where you are ----------
const IC={run:'<circle cx="14" cy="4.5" r="1.8"/><path d="M8 20l3-5 3 2 1 5M11 15l1.5-5 3.5 2 3 1M12.5 10L9 9.5 6.5 12M4 17h3"/>',talk:'<path d="M4 6.5h16v9.5H11l-4 3.5V16H4z"/><path d="M8 10h8M8 13h5"/>',sneak:'<path d="M7 20c1-3 2.5-4.5 5-5M12 15c1.5-2 4-2 5-4M9 7a2 2 0 1 0 0-.1"/><path d="M4 20h4M14 20h6"/>',hand:'<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5V5a1.5 1.5 0 0 1 3 0v6M14 10V6.5a1.5 1.5 0 0 1 3 0V14c0 3.5-2.5 6-6 6-2.7 0-4.2-1.4-5.5-3.6L4 13.2a1.4 1.4 0 0 1 2.3-1.5L8 14"/>',
  key:'<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H20M17 12v3M20 12v2.5"/>',fist:'<path d="M6 10.5h11a2 2 0 0 1 2 2V15a5 5 0 0 1-5 5H10a4 4 0 0 1-4-4z"/><path d="M6 10.5V7.5a1.5 1.5 0 0 1 3 0V10M9 10V6.5a1.5 1.5 0 0 1 3 0V10M12 10V7a1.5 1.5 0 0 1 3 0v3.5"/>',
  wheel:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',lamp:'<path d="M9 4h6M10 4v2M14 4v2M8 9l1-3h6l1 3zM8 9h8v6a4 4 0 0 1-8 0z"/><path d="M12 19v2"/>',lampoff:'<path d="M9 4h6M8 9l1-3h6l1 3zM8 9h8v6a4 4 0 0 1-8 0z"/><path d="M4 4l16 16"/>',
  ashore:'<path d="M3 17c2 0 2-1.5 4.5-1.5S9.5 17 12 17s2.5-1.5 4.5-1.5S18.5 17 21 17"/><path d="M12 13V4M12 4l4 3-4 2"/>',book:'<path d="M5 4.5h10.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h10.5M9 8.5h5M9 11.5h4"/>',door:'<path d="M6 21V4h10v17M4 21h14M13 12.5v.1"/>',bed:'<path d="M3 18V8M3 14h18v4M21 14v-3a2 2 0 0 0-2-2h-7v5M6.5 12a1.5 1.5 0 1 0 0-.1"/>',work:'<rect x="4" y="8" width="16" height="11" rx="1.5"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16"/>'};
const icon=k=>`<svg class="i" viewBox="0 0 24 24">${IC[k]||""}</svg>`;
function abilities(){const m=S.me;if(!m)return [];const A=[];const dark=daylight()<.5;
  if(m.aboard){const b=boatById(m.aboard);
    A.push({ic:"wheel",n:b&&b.manual?"Let go":"Take helm",ok:!!b&&b.owner==="you",fn:()=>{b.manual?stopHelm():(S.sel={k:"boat",id:b.id},startHelm(b));UI.refresh(true)}});
    A.push({ic:b&&b.lightsOff?"lampoff":"lamp",n:b&&b.lightsOff?"Lights on":"Lights out",ok:!!b,fn:()=>{b.lightsOff=!b.lightsOff;toast(b.lightsOff?"Lights out":"Lights on");UI.refresh(true)}});
    A.push({ic:"ashore",n:"Go ashore",ok:!!b&&(b.state==="moored"||Math.abs(b.v||0)<.3),fn:goAshore});
    A.push({ic:"talk",n:"Crew",ok:false,fn:()=>{}})}
  else{const p=nearestMark(4),door=typeof doorTarget==="function"?doorTarget():null;
    A.push({ic:"talk",n:p?"Talk":"Talk",ok:!!p&&!m.working&&!m.sleeping,fn:()=>p&&openTalk(p)});
    A.push({ic:"run",n:m.runMode?"Walk":"Run",on:m.runMode,ok:!m.working&&!m.sleeping,fn:()=>{m.runMode=!m.runMode;if(m.runMode)m.sneak=false;toast(m.runMode?"Running wherever you go (while your breath lasts)":"Walking");UI.refresh(true)}});
    A.push({ic:"sneak",n:m.sneak?"Stand up":"Sneak",on:m.sneak,ok:!m.working&&!m.sleeping,fn:()=>{m.sneak=!m.sneak;toast(m.sneak?"Sneaking":"Walking normally");UI.refresh(true)}});
    if(door&&dark)A.push({ic:"key",n:"Break in",ok:true,fn:()=>startBurglary(door)});
    else A.push({ic:"hand",n:"Pick pocket",ok:!!p&&!m.working,fn:()=>pickpocket(p)});
    A.push({ic:"fist",n:"Mug",ok:!!p&&dark&&!m.working,fn:()=>mug(p)})}
  A.push({ic:"book",n:"Journal",ok:true,fn:()=>UI.open==="journal"?UI.close():UI.modal("journal")});
  return A.slice(0,6)}
function abilBar(){const el=$("#abil");if(!S.me||!S.started||UI.open){el.style.display="none";return}const A=abilities();UI.abil=A;el.style.display="flex";
  const pn=$("#panel");el.style.bottom=(pn.classList.contains("show")&&innerWidth<700?pn.offsetHeight+12:12)+"px";
  el.innerHTML=A.map((a,i)=>`<button class="${a.ok?"":"off"} ${a.on?"lit":""}" data-ab="${i}" title="${esc(a.n)} (${i+1})">${icon(a.ic)}<em>${i+1}</em><small>${esc(a.n)}</small></button>`).join("")}
function useAbility(i){const a=(UI.abil||[])[i];if(!a)return;if(!a.ok){toast(a.n+": not here.");return}sfx&&sfx("click");a.fn();UI.refresh(true)}

// ---------- conversations: portrait, a line, numbered replies ----------
const OCC=["fisherman","deckhand","docker","market trader","harbour clerk","tavern hand","shipwright","shopkeeper","out of work","housewife","pensioner"];
// what you make of someone at a glance: charisma decides how often you read them right
function guessOcc(p){if(p.known||p.emp==="you")return {t:jobName(p),sure:true};const cha=S.me?S.me.at.cha:3,r=mulberry((p.id*131+cha*17)>>>0)();const right=r<.25+cha*.13;
  if(right)return {t:jobName(p),sure:cha>=4};const alt=OCC.filter(o=>o!==jobName(p)&&(p.fem?o!=="pensioner":o!=="housewife"));return {t:alt[Math.floor(r*997)%alt.length],sure:false}}
function readPerson(p){const cha=S.me?S.me.at.cha:3,R=[];const g=guessOcc(p);R.push(["Looks like",g.sure?g.t:`${g.t}?`]);
  const w=p.wage||1.5;R.push(["Purse",cha>=2||p.known||p.emp==="you"?(hasT(p,"rich")?"heavy":w>2.4?"decent":w>1.4?"thin":"near empty"):"can't tell"]);
  R.push(["Manner",cha>=3||p.known?(p.traits&&p.traits.length?(p.traits.map(t=>TRAITS[t].n).slice(0,2).join(", ")):"ordinary"):"hard to read"]);
  R.push(["Of you",p.likes>1?"friendly":p.likes<0?"wary":S.me&&S.me.heat>=35?"knows your face":"a stranger"]);return R}
function openTalk(p){UI.talk={p,line:greet(p),v:"main"};UI.modal("talk")}
function greet(p){const h=hourOf(S.t),tod=h<11?"Morning":h<18?"Afternoon":"Evening";if(S.me.heat>=35&&!p.known)return "They look you up and down and take half a step back. “I know you. What do you want?”";
  return pick([`“${tod}.”`,"“Javel?”",`“${tod}. You're not from Odderøya, are you?”`,"They nod, wary but polite.","“Å ædde mædde? What's the matter?”"])}
const NEWS=()=>[
  ()=>`“The Brass Compass lot meet out on Bragdøya. You didn't hear it from me.”`,
  ()=>`“Customs cutters run without lights some nights. Two of them, out of the harbour office quay.”`,
  ()=>`“Fiskebrygga pays best in the morning, before the boats from Flekkerøy come in.”`,
  ()=>`“Someone's been lifting outboards in Gravane again. Paltosk, the lot of them.”`,
  ()=>`“If you need tools of the trade, there's a man at Silokaia who doesn't ask questions.”`,
  ()=>`“Det ordnær sæ. It always does, one way or another.”`,
  ()=>S.me.job?`“Still at the ${JOBS[S.me.job].n.toLowerCase()} work? Steady money, that.”`:`“Looking for work? Try Gjestehavna, or the potato fields up in Lund.”`,
  ()=>`“Wergelandsparken after dark? Mind your purse. And your teeth.”`,
  ()=>`“The schooner Dorthea doesn't carry what her papers say.”`];
function talkHtml(){const T=UI.talk;if(!T)return "";const p=T.p,O=[],add=(t,fn,o)=>O.push(Object.assign({t,fn},o||{}));
  if(T.v==="main"){
    if(!p.known)add("What do you do for a living?",()=>{p.known=true;T.line=`“${jobName(p)==="out of work"?"Nothing, these days. Looking.":"I'm a "+jobName(p)+(p.emp?", for "+HOUSES[p.emp].n:"")+"."}”`;});
    add("Heard any news?",()=>{T.line=rnd()<.5?`“${gossipLine()}”`:pick(NEWS())();p.likes=(p.likes||0)+(rnd()<.4?1:0)},{tag:"?"});
    if(T.offer){add(`All right, I'll do it. (${T.offer.pay} kr)`,()=>{acceptErrand();T.line="“Good. Off you go, then.”"},{tag:"✓"});add("Not today.",()=>{T.offer=null;T.line="“Suit yourself.”"})}
    else if(p.kind!=="cop")add("Need a hand with anything?",()=>{T.line=offerErrand(p)},{tag:"!"});
    if(S.dyn&&p.kind!=="cop"&&!p.fam){const K=HOUSEKINDS[S.dyn.kind];add(`${K.join}? (2 kr)`,()=>{T.line=tryRecruit(p)},{tag:"⚑",sub:`about ${Math.round(joinChance(p)*100)}% they say yes`});
      if(!S.dyn.spouse&&p.fem!==S.me.fem&&p.kind!=="home"){add(p.court>=3&&(p.likes||0)>=3?"Will you marry me? (10 kr)":"(Court) Walk with me a while",()=>{T.line=p.court>=3&&(p.likes||0)>=3?propose(p):courtLine(p)},{tag:"♥",sub:p.court?`courted ${p.court} of 3 days`:null})}}
    if(p.fam&&famById(p.fam))add("How are you getting on?",()=>{const f=famById(p.fam);T.line=f.loyalty>70?"“Never better. Proud to be one of us.”":f.loyalty>35?"“Well enough. Could use a little more on the table.”":"“Honestly? I've been thinking about leaving.”"});
    if(p.kind==="seeker"||p.kind==="home"&&!p.fem)add("Want to work for me?",()=>{UI.talk=null;UI.modal("hire:"+p.id)},{tag:"kr"});
    if(p.emp==="you")add("How's the work?",()=>{T.line=pick(["“Hard, but it pays.”","“Fine, skipper.”","“Could use a raise, now you ask.”"])});
    if(S.me.at.cha>=4&&!p.likes)add("(Charm) Buy them a dram",()=>{if(S.money<.5){T.line="You pat your pockets. Nothing.";return}S.money-=.5;p.likes=(p.likes||0)+2;T.line="“Well! Skål.” They warm to you at once.";},{tag:"✦",sub:"0.5 kr"});
    add("Goodbye.",()=>{UI.talk=null;UI.close()},{k:"bye"})}
  T.opts=O;const L=p._look||lookOf(p),R=readPerson(p);
  let h=`<div class="dlg"><div class="who">${porImg(p,L,"big")}<div><b>${esc(p.name)}</b><span>${esc(guessOcc(p).t)}${p.known?"":" (by the look of it)"}</span></div></div><div class="dl">${T.line}</div><div class="opts">`;
  O.forEach((o,i)=>h+=`<button class="opt" data-a="${(()=>{const k="a"+(actN++);ACT[k]=()=>{o.fn();if(UI.talk)UI.modal("talk")};return k})()}"><em>${i+1}</em><span>${o.tag?`<u>${esc(o.tag)}</u> `:""}${esc(o.t)}${o.sub?`<small>${esc(o.sub)}</small>`:""}</span></button>`);
  return h+`</div><p class="dim rd">${R.map(([a,b])=>`${a}: <i>${esc(b)}</i>`).join(" · ")}</p></div>`}
// number keys pick a reply in any open dialog or event
function pickNumbered(i){const el=$("#modal");if(el.style.display!=="flex")return false;const bs=el.querySelectorAll(".opts .opt, .btns.col button");if(!bs[i])return false;bs[i].click();return true}

// ---------- minimap ----------
let MMBASE=null;const MMS=128;
function mmBase(){const c=document.createElement("canvas");c.width=c.height=MMS*2;const g=c.getContext("2d");const R=W.mmR||1400;W.mmR=R;
  g.fillStyle="#3e6f80";g.fillRect(0,0,c.width,c.height);return c}
function drawMinimap(){const cv=$("#mmap");if(!cv||cv.style.display==="none"||!S.me)return;const g=cv.getContext("2d"),N=cv.width,m=S.me,ab=m.aboard&&boatById(m.aboard),cx=ab?ab.x:m.x,cy=ab?ab.y:m.y;
  const R=ab?1600:450,k=N/(2*R);g.fillStyle="#3e6f80";g.fillRect(0,0,N,N);
  // sample the land raster coarsely
  const step=Math.max(1,Math.round(N/64));for(let j=0;j<N;j+=step)for(let i=0;i<N;i+=step){const x=cx+(i-N/2)/k,y=cy-(j-N/2)/k;if(!fogSeen(x,y)){g.fillStyle="#d9cdb0";g.fillRect(i,j,step,step)}else if(!isWater(x,y)){g.fillStyle=isForest&&isForest(x,y)?"#6f8a5c":inTown(x,y)?"#d9c9a6":"#b9b08a";g.fillRect(i,j,step,step)}}
  // roads near you
  if(!ab){g.strokeStyle="#f3ecdc";g.lineWidth=1;g.beginPath();for(const n of NODES){if(!n.car)continue;const dx=(n.x-cx)*k+N/2,dy=-(n.y-cy)*k+N/2;if(dx<-20||dx>N+20||dy<-20||dy>N+20)continue;for(const e of n.e){const o=NODES[e.to];if(o.i<n.i)continue;g.moveTo(dx,dy);g.lineTo((o.x-cx)*k+N/2,-(o.y-cy)*k+N/2)}}g.stroke()}
  // boats, constables, the goal
  for(const b of S.boats){const dx=(b.x-cx)*k+N/2,dy=-(b.y-cy)*k+N/2;if(dx<0||dx>N||dy<0||dy>N)continue;g.fillStyle=b.owner==="you"?"#ffd56a":"#f3ecdc";g.fillRect(dx-1.5,dy-1.5,3,3)}
  for(const b of W.cutters||[]){const dx=(b.x-cx)*k+N/2,dy=-(b.y-cy)*k+N/2;if(dx<0||dx>N||dy<0||dy>N)continue;g.fillStyle="#e2715c";g.beginPath();g.arc(dx,dy,3,0,6.28);g.fill()}
  for(const c of COPS){if(c.state==="in"||c.state==="home")continue;const dx=(c.x-cx)*k+N/2,dy=-(c.y-cy)*k+N/2;if(dx<0||dx>N||dy<0||dy>N)continue;g.fillStyle=c.state==="chase"?"#e2715c":"#25394a";g.beginPath();g.arc(dx,dy,2.2,0,6.28);g.fill()}
  const goal=UI.goal&&UI.goal();if(goal){let dx=(goal[0]-cx)*k,dy=-(goal[1]-cy)*k;const d=hyp(dx,dy),lim=N/2-7;if(d>lim){dx*=lim/d;dy*=lim/d}g.fillStyle="#9c3424";g.beginPath();g.arc(N/2+dx,N/2+dy,4,0,6.28);g.fill();g.strokeStyle="#f3ecdc";g.lineWidth=1.5;g.stroke()}
  g.save();g.translate(N/2,N/2);g.rotate(ab?-ab.h+Math.PI/2:-(m.hd||0));g.fillStyle="#ffd56a";g.strokeStyle="#1a1210";g.lineWidth=1;g.beginPath();g.moveTo(0,-6);g.lineTo(4,4);g.lineTo(0,2);g.lineTo(-4,4);g.closePath();g.fill();g.stroke();g.restore();
  g.fillStyle="#2b2219";g.font="bold 10px Georgia,serif";g.textAlign="center";g.fillText("N",N/2,10)}
// the active goal, as a point on the map, when there's an obvious one
UI.goal=()=>{const m=S.me;if(!m)return null;const sj=S.job;if(sj&&!sj.done&&!sj.failed){if(!sj.loaded)return sj.drop;const d=P(sj.dest);return [d.qx??d.x,d.qy??d.y]}if(m.job&&!m.working){const j=JOBS[m.job];const p=P(j.place);if(p)return [p.x,p.y]}
  if(S.errands&&S.errands.length)return errGoal(S.errands[0]);if(S.obj===0){const p=P("gjeste");return p?[p.x,p.y]:null}return null};

// ---------- journal ----------
function journalHtml(){const m=S.me;let h=`<h2>Journal</h2><h4>What you're after</h4>`;
  const o=OBJ[S.obj];h+=o?`<p class="jq"><b>★</b> ${o.t}</p>`:`<p class="dim">You've done all this town asked of you. Now it's yours.</p>`;
  h+=`<h4>Work</h4>`+(m.job?`<p>${esc(JOBS[m.job].n)} · ${fmtH(JOBS[m.job].start)}–${fmtH(JOBS[m.job].end)} at ${esc(placeName(JOBS[m.job].place))} · ${m.shifts} shifts so far</p>`:`<p class="dim">No job. Ask around the harbour or at the potato fields in Lund.</p>`);
  const sj=S.job;if(sj&&!sj.done&&!sj.failed)h+=`<h4>Night work</h4>`+jobText().replace(/<h2>.*?<\/h2>/,"");
  if(S.errands&&S.errands.length)h+=`<h4>Errands</h4>`+S.errands.map(e=>`<p class="jq"><b>!</b> ${esc(errText(e))} for ${esc(e.fromN)} · ${e.pay} kr · ${Math.max(0,Math.ceil((e.until-S.t)/3600))} h left</p>`).join("");
  if(m.study)h+=`<h4>Studying</h4><p>${esc(m.study.n)}</p>`;
  h+=`<h4>Standing</h4><p>${S.title?TITLES[S.title].n:"Nobody in particular"}${m.noto?` · notoriety ${m.noto}`:""}${m.heat>0?` · <span class="warn">heat ${Math.round(m.heat)}</span>`:""}</p>`;
  h+=`<h4>Recently</h4>`+(S.log.slice(0,8).map(l=>`<p><span class="dim">${clockStr(l.t)}</span> ${esc(l.msg)}</p>`).join("")||`<p class="dim">Nothing yet.</p>`);
  return h+`<div class="btns">${btn("Full ledger",()=>UI.modal("ledger"))}${btn("🏘 Town needs",()=>UI.modal("town"))}</div>`}

// ---------- chat bubbles: wrapped, with a tail, fading in and out ----------
function wrapLines(t,w){const words=t.split(" "),L=[];let cur="";for(const wd of words){const nx=cur?cur+" "+wd:wd;if(ctx.measureText(nx).width>w&&cur){L.push(cur);cur=wd}else cur=nx}if(cur)L.push(cur);return L.slice(0,3)}
function drawBubbles(){if(!W.bub||CAM.z<2.5)return;const now=performance.now();ctx.font="italic 12px 'Iowan Old Style',Palatino,Georgia,serif";ctx.textAlign="center";
  for(const b of W.bub){const p=b.p;if(p.state==="in"||p.state==="aboard")continue;const k=CAM.z*EXP,x=sx(p.x),age=now-b.t;const a=clamp(Math.min(age/160,(4200-age)/600),0,1);if(a<=0)continue;
    const ls=wrapLines(b.text,170),lh=14,w=Math.max(...ls.map(l=>ctx.measureText(l).width))+16,h=ls.length*lh+8,y=sy(p.y)-k*2.1-10-h-Math.min(1,age/160)*3;
    ctx.globalAlpha=a;ctx.fillStyle="rgba(31,42,51,.92)";ctx.beginPath();ctx.roundRect(x-w/2,y,w,h,7);ctx.moveTo(x-5,y+h);ctx.lineTo(x,y+h+6);ctx.lineTo(x+5,y+h);ctx.fill();
    ctx.strokeStyle="rgba(243,236,220,.25)";ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x-w/2,y,w,h,7);ctx.stroke();
    ctx.fillStyle=p.kind==="cop"?"#b9cde8":p.emp==="you"?"#ffd56a":"#f3ecdc";ls.forEach((l,i)=>ctx.fillText(l,x,y+lh*(i+1)-1));}ctx.globalAlpha=1}
