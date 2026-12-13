/* ================= LIFTED FROM BEYOND THE VALE: music, cutscenes, errands, deeds and gossip, fog of the unknown, your own voice ================= */

// ---------- MUSIC: a small synthesised band, slow folk by day, bells at night, open fifths at sea ----------
const MUS={on:true,step:0,next:0,track:"day",loop:0,tension:0};try{MUS.on=localStorage.getItem("idyll-music")!=="0"}catch(e){}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function mNote(inst,m,t,dur,vel){const C=AU.ctx,f=mtof(m),g=C.createGain(),G=g.gain;g.connect(AU.music);const O=(type,fr)=>{const o=C.createOscillator();o.type=type;o.frequency.value=fr;o.start(t);o.stop(t+dur+1);return o};
  if(inst==="pad"){const fl=C.createBiquadFilter();fl.type="lowpass";fl.frequency.value=600;fl.connect(g);O("sawtooth",f).connect(fl);O("sawtooth",f*1.006).connect(fl);G.setValueAtTime(.0001,t);G.linearRampToValueAtTime(vel*.04,t+dur*.4);G.linearRampToValueAtTime(vel*.03,t+dur*.85);G.linearRampToValueAtTime(.0001,t+dur+.8)}
  else if(inst==="pluck"){const fl=C.createBiquadFilter();fl.type="lowpass";fl.frequency.setValueAtTime(f*5,t);fl.frequency.exponentialRampToValueAtTime(f*1.2,t+.3);fl.connect(g);O("triangle",f).connect(fl);O("sawtooth",f*1.002).connect(fl);G.setValueAtTime(.0001,t);G.linearRampToValueAtTime(vel*.07,t+.006);G.exponentialRampToValueAtTime(.0001,t+dur)}
  else if(inst==="bell"){O("sine",f).connect(g);const g2=C.createGain();g2.gain.value=.3;g2.connect(g);O("sine",f*2.76).connect(g2);G.setValueAtTime(.0001,t);G.linearRampToValueAtTime(vel*.08,t+.008);G.exponentialRampToValueAtTime(.0001,t+dur)}
  else if(inst==="fiddle"){const o=O("sawtooth",f),l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.5;lg.gain.value=f*.007;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur+1);const fl=C.createBiquadFilter();fl.type="lowpass";fl.frequency.value=f*3;o.connect(fl);fl.connect(g);
    G.setValueAtTime(.0001,t);G.linearRampToValueAtTime(vel*.045,t+.09);G.linearRampToValueAtTime(vel*.035,t+dur*.7);G.linearRampToValueAtTime(.0001,t+dur+.15)}
  else if(inst==="flute"){const o=O("sine",f),l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.2;lg.gain.value=f*.006;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur+1);o.connect(g);const g2=C.createGain();g2.gain.value=.12;g2.connect(g);O("triangle",f*2).connect(g2);
    G.setValueAtTime(.0001,t);G.linearRampToValueAtTime(vel*.08,t+.07);G.linearRampToValueAtTime(vel*.06,t+dur*.7);G.linearRampToValueAtTime(.0001,t+dur+.2)}
  else if(inst==="bass"){O("triangle",f).connect(g);G.setValueAtTime(.0001,t);G.linearRampToValueAtTime(vel*.14,t+.012);G.exponentialRampToValueAtTime(.0001,t+dur)}
  else if(inst==="drum"){const o=C.createOscillator();o.frequency.setValueAtTime(f*2.2,t);o.frequency.exponentialRampToValueAtTime(f*.75,t+.16);o.connect(g);o.start(t);o.stop(t+.4);G.setValueAtTime(vel*.4,t);G.exponentialRampToValueAtTime(.0001,t+.3)}}
// four bars each; melodies in sixteenths (0 = rest). The day tune is a slow springar-ish lilt in D dorian.
const TRK={
  day:{bpm:84,pad:.45,arp:true,mel:"fiddle",chords:[[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,60]],
    mel:[74,0,0,72,74,0,77,0,76,0,74,0,72,0,0,0, 72,0,0,71,72,0,76,0,74,0,72,0,67,0,0,0, 70,0,0,69,70,0,74,0,72,0,70,0,69,0,65,0, 69,0,0,0,72,0,71,0,69,0,0,0,0,0,0,0]},
  night:{bpm:62,pad:1,mel:"bell",chords:[[50,57,62,65],[46,53,58,62],[43,50,55,58],[45,52,57,61]],
    mel:[74,0,0,0,72,0,69,0,0,0,65,0,0,0,0,0, 70,0,0,0,69,0,65,0,62,0,0,0,0,0,0,0, 67,0,0,0,0,0,70,0,69,0,0,0,62,0,0,0, 73,0,0,0,69,0,0,0,64,0,0,0,0,0,0,0]},
  sea:{bpm:70,pad:.8,mel:"flute",chords:[[45,52,57,64],[43,50,55,62],[41,48,53,60],[43,50,55,59]],
    mel:[76,0,0,0,0,0,74,0,72,0,0,0,0,0,0,0, 74,0,0,0,0,0,71,0,67,0,0,0,0,0,0,0, 72,0,0,0,74,0,76,0,79,0,0,0,76,0,0,0, 74,0,0,0,0,0,0,0,71,0,0,0,0,0,0,0]},
  tavern:{bpm:112,pad:.3,arp:true,mel:"fiddle",chords:[[50,57,62,66],[55,59,62,67],[57,61,64,69],[50,57,62,66]],
    mel:[74,0,76,0,78,0,74,0,79,0,78,0,76,0,74,0, 71,0,74,0,79,0,0,0,78,0,76,0,74,0,0,0, 73,0,76,0,81,0,0,0,79,0,78,0,76,0,73,0, 74,0,0,0,69,0,0,0,74,0,0,0,0,0,0,0]}};
function musicInit(){if(AU.music||!AU.ctx)return;AU.music=AU.ctx.createGain();AU.music.gain.value=MUS.on?.55:0;AU.music.connect(AU.master)}
function toggleMusic(){MUS.on=!MUS.on;try{localStorage.setItem("idyll-music",MUS.on?"1":"0")}catch(e){}if(AU.music)AU.music.gain.setTargetAtTime(MUS.on?.55:0,AU.ctx.currentTime,.3);toast(MUS.on?"Music on":"Music off")}
function musicTick(){const C=AU.ctx;if(!C||C.state!=="running"||!S.started)return;musicInit();if(!MUS.on||AU.muted){MUS.next=0;return}const now=C.currentTime,m=S.me;
  const ab=m&&m.aboard&&boatById(m.aboard),inTav=m&&m.inside&&nearPlaces(30).some(p=>p.kind==="tavern"||p.id==="kettle");
  const want=inTav?"tavern":daylight()<.35?"night":ab&&!inTown(ab.x,ab.y)?"sea":"day";
  const tense=(m&&(m.chased||(W.cutters||[]).some(c=>c.state==="chase")))?1:m&&m.sneak&&daylight()<.5?.35:0;MUS.tension+=(tense-MUS.tension)*.03;
  if(MUS.next<now-.3)MUS.next=now+.06;
  while(MUS.next<now+.22){if((MUS.step&15)===0&&want!==MUS.track){MUS.track=want;MUS.step=0}
    const tr=TRK[MUS.track],sd=60/tr.bpm/4,s=MUS.step%64,st=s&15,t=MUS.next,ch=tr.chords[s>>4],c=Math.min(1,MUS.tension);if(s===0)MUS.loop++;
    if(st===0){for(const n of ch)mNote("pad",n,t,sd*16,tr.pad);mNote("bass",ch[0]-12,t,sd*13,.45)}
    if(tr.arp&&st%2===0)mNote("pluck",ch[[0,1,2,3,2,1,2,1][st/2]]+12,t,.5,.55*(1-c*.5));
    const n=tr.mel[s];if(n&&(MUS.loop%2===1||MUS.track==="tavern"||MUS.track==="day"&&MUS.loop%3!==0))mNote(tr.mel,n,t,tr.mel==="bell"?sd*9:sd*3.3,.8*(1-c*.6));
    if(c>.08){if(st===0||st===6||st===8||st===11||st===14)mNote("drum",st===0||st===8?38:43,t,.3,c);if(st%2===0)mNote("bass",ch[0]-12+(st%8===6?7:0),t,sd*1.8,c*.7)}
    MUS.next+=sd;MUS.step++}}

// ---------- CUTSCENES: letterbox bars, camera moves, titles and lines; Escape skips ----------
const CUT={on:false,q:[],i:0,t:0,onEnd:null,say:null,cam:null,armed:0};
function cutPlay(steps,o){o=o||{};Object.assign(CUT,{tick:null,on:true,q:steps.slice(),i:0,t:0,onEnd:o.onEnd||null,skip:o.skip||null,say:null,cam:null,armed:0});S.follow=false;S.sel=null;UI.close&&UI.close();
  document.body.classList.add("cut");const el=$("#cut");el.style.display="block";el.querySelector(".fade").style.opacity=o.black?1:0;el.querySelector(".tt").style.opacity=0;el.querySelector(".sb").style.display="none"}
function cutEnd(skipped){if(!CUT.on)return;CUT.on=false;CUT.tick=null;if(skipped&&CUT.skip)CUT.skip();document.body.classList.remove("cut");const el=$("#cut");el.querySelector(".fade").style.opacity=0;el.querySelector(".sb").style.display="none";setTimeout(()=>{if(!CUT.on)el.style.display="none"},400);const f=CUT.onEnd;CUT.onEnd=null;if(f)f();UI.refresh(true)}
function cutStep(dt){if(!CUT.on)return;if(CUT.tick)CUT.tick(dt);const s=CUT.q[CUT.i];if(!s){cutEnd(false);return}s._t=(s._t||0)+dt;const el=$("#cut");let done=true;
  if(s.wait!=null)done=s._t>=s.wait;
  else if(s.until)done=!!s.until();
  else if(s.fade!=null){const f=el.querySelector(".fade");if(s._t<=dt){f.style.transition=`opacity ${s.t||1}s`;f.style.opacity=s.fade}done=s._t>=(s.t||1)}
  else if(s.title){const tt=el.querySelector(".tt");if(s._t<=dt){tt.innerHTML=`<b>${s.title[0]}</b><span>${s.title[1]||""}</span>`;tt.style.opacity=1;setTimeout(()=>tt.style.opacity=0,(s.t||3)*1000)}done=true}
  else if(s.cam){if(s._t<=dt)s._0={x:CAM.x,y:CAM.y,z:CAM.z};const k=clamp(s._t/(s.t||2),0,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;CAM.x=lerp(s._0.x,s.cam.x,e);CAM.y=lerp(s._0.y,s.cam.y,e);CAM.z=Math.exp(lerp(Math.log(s._0.z),Math.log(s.cam.z||s._0.z),e));CAM.man=performance.now();done=k>=1}
  else if(s.say){if(s._t<=dt)cutShowSay(s);done=!!s._ok||s.auto!=null&&s._t>=s.auto}
  else if(s.do){s.do();done=true}
  else if(s.sfx){typeof sfx==="function"&&sfx(s.sfx);done=true}
  if(done){CUT.i++;el.querySelector(".sb").style.display="none"}}
function cutShowSay(s){const sb=$("#cut .sb");const who=s.say==="narr"?null:s.say;sb.style.display="block";
  sb.innerHTML=`${who?`<div class="who">${who.por?`<img class="por" src="${who.por}">`:""}<div><b>${esc(who.name)}</b><span>${esc(who.title||"")}</span></div></div>`:""}<div class="dl ${who?"":"narr"}">${s.text}</div>`+
    (s.choices?`<div class="opts">${s.choices.map((c,i)=>`<button class="opt" data-c="${i}"><em>${i+1}</em><span>${esc(c[0])}</span></button>`).join("")}</div>`:(s.auto!=null?`<div class="auto" style="animation-duration:${s.auto}s"></div>`:`<div class="more">tap to continue ▸</div>`));
  sb.onclick=e=>{const b=e.target.closest("button[data-c]");if(s.choices){if(!b)return;cutChoose(s,+b.dataset.c)}else s._ok=true}}
function cutChoose(s,i){const c=s.choices[i];if(!c)return;s._ok=true;if(c[1])CUT.q.splice(CUT.i+1,0,...c[1])}
function cutKey(k){if(!CUT.on)return false;const s=CUT.q[CUT.i];if(k==="escape"){if(CUT.armed&&performance.now()-CUT.armed<1500)cutEnd(true);else{CUT.armed=performance.now();toast("Press Escape again to skip")}return true}
  if(s&&s.say){if(s.choices){const n=+k;if(n>=1&&n<=s.choices.length)cutChoose(s,n-1)}else if(k===" "||k==="enter")s._ok=true}return true}
const NARR=t=>({say:"narr",text:t});
// a line that plays on by itself, timed to reading speed (a tap still moves it on)
const NARRT=t=>({say:"narr",text:t,auto:Math.max(4.5,t.replace(/<[^>]+>/g,"").length/15+1.5)});
// the opening: you come in from the Skagerrak on the coastal steamer and step ashore at Gjestehavna. The camera rides with the ship.
const STEAMER_BERTH=[352,-237,-37];   // alongside the harbour office's south quay, where customs can look you over
function introScene(){const m=S.me,q=P("office"),T=BOATS.coaster;
  const berth=[STEAMER_BERTH[0],STEAMER_BERTH[1]],st=nearestWater(berth[0]+420,berth[1]-1500,T.beam+10)||[berth[0],berth[1]-1500];
  // in past the fortress, up Østerhavna, then a slow last run in alongside the quay
  const qa0=STEAMER_BERTH[2]*D2R,ap=[berth[0]+Math.cos(qa0)*110,berth[1]+Math.sin(qa0)*110];
  let path=seaPath(st[0],st[1],ap[0],ap[1],T.beam*.6+2);if(!path||!path.length)path=[ap];path=[[st[0],st[1]]].concat(path,[berth]);
  const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+hyp(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const TOT=cum[cum.length-1]||1;
  const at=d=>{d=clamp(d,0,TOT);let i=1;while(i<path.length-1&&cum[i]<d)i++;const k=(d-cum[i-1])/((cum[i]-cum[i-1])||1);return [lerp(path[i-1][0],path[i][0],k),lerp(path[i-1][1],path[i][1],k)]};
  const ship={id:-(++W.sid||(W.sid=1)),type:"coaster",owner:"ship",name:"DS Christianssand",home:"office",x:st[0],y:st[1],h:Math.PI/2,v:4,thr:0,rud:0,cargo:{},state:"cut",wake:[],crew:0,until:(hourOf(S.t)+3)%24,ship:true,cut:true};
  W.npcShips.push(ship);const DUR=38;let t=0,done=false;
  let land=null;for(let r=4;r<60&&!land;r+=2)for(let a=0;a<6.283;a+=.2){const x=berth[0]+Math.cos(a)*r,y=berth[1]+Math.sin(a)*r;if(walkable(x,y)){land=[x,y];break}}land=land||[q.x,q.y];
  // the bow ends up along the quay, pointing the way the ship came in
  const L2=path[path.length-2]||st,inA=Math.atan2(berth[1]-L2[1],berth[0]-L2[0]),qa=STEAMER_BERTH[2]*D2R,adiff=a=>Math.abs(Math.atan2(Math.sin(a-inA),Math.cos(a-inA))),endH=adiff(qa)<adiff(qa+Math.PI)?qa:qa+Math.PI;
  const place=()=>{const d=1-Math.pow(1-clamp(t/DUR,0,1),2.2),[x,y]=at(d*TOT),[ax,ay]=at(d*TOT+30);
    if(hyp(ax-x,ay-y)>.5||d>.8){const k2=clamp((d-.8)/.2,0,1),w0=Math.atan2(ay-y,ax-x),want=k2>0?w0+Math.atan2(Math.sin(endH-w0),Math.cos(endH-w0))*k2:w0;let dh=want-ship.h;while(dh>Math.PI)dh-=6.283;while(dh<-Math.PI)dh+=6.283;ship.h+=dh*Math.min(1,.04+(t<.1||t>=DUR?1:0))}
    const mv=hyp(x-ship.x,y-ship.y);ship.x=x;ship.y=y;ship.v=mv*60;if(mv>.05&&(ship.wk=(ship.wk||0)+mv)>T.len*.25){ship.wk=0;ship.wake.push([x-Math.cos(ship.h)*T.len*.5,y-Math.sin(ship.h)*T.len*.5,S.t]);if(ship.wake.length>22)ship.wake.shift()}
    // you stand at the rail, forward of the funnel
    m.x=ship.x+Math.cos(ship.h)*T.len*.22+Math.cos(ship.h+1.57)*T.beam*.3;m.y=ship.y+Math.sin(ship.h)*T.len*.22+Math.sin(ship.h+1.57)*T.beam*.3;m.hd=ship.h;m.path=null;MV.vx=MV.vy=0;
    done=t>=DUR};
  const ride=dt=>{if(done)return;t+=dt;place();const k=clamp(t/DUR,0,1);CAM.x=ship.x+Math.cos(ship.h)*20*(1-k);CAM.y=ship.y+Math.sin(ship.h)*20*(1-k);CAM.z=Math.exp(lerp(Math.log(.6),Math.log(4),k*k*k));CAM.man=performance.now()};
  const ashore=()=>{t=DUR;place();Object.assign(ship,{cut:false,state:"moored",berth:[ship.x,ship.y],v:0,arrived:true,wake:[]});m.x=land[0];m.y=land[1];m.hd=-Math.PI/2;CUT.tick=null};
  const fin=()=>{ashore();S.follow=true;S.sel={k:"me"};CAM.x=m.x;CAM.y=m.y;CAM.z=12;CAM.man=0};
  t=0;place();
  cutPlay([{do:()=>{CUT.tick=ride;ride(0)}},{fade:0,t:2.5},{title:["Idyll","Kristiansand · October 1889"],t:4},{wait:3},
    NARRT("Three days down the coast from Christiania on the coastal steamer, third class, between the herring barrels and a crate of hens. Then the Skagerrak, grey and heaving. Then the skerries close round you, and the water goes calm."),
    NARRT("Sørlandet. White houses, red roofs, gulls over the harbour. A town that lives off the sea, and off whatever the sea brings in."),
    NARRT("The fortress on its point. The new cathedral's spire over the rooftops of Kvadraturen. Quays thick with masts: fish, coal, timber, Danish brandy. Some of it even pays duty."),
    {until:()=>done},{sfx:"steam"},{wait:1},
    {do:()=>{ashore();CUT.cam=null}},{cam:{x:land[0],y:land[1],z:12},t:2.5},
    NARRT(`And here you are: ${esc(m.name.split(" ")[0])}, off the gangway with a few kroner in your pocket, a bed waiting at the Sailors' Home, and no work. <i>Det ordnær sæ</i>, as they say here. It'll sort itself out.`)],
    {black:true,onEnd:fin,skip:()=>{}})}

// ---------- DEEDS AND GOSSIP: the town talks about what's been happening, including what you did ----------
function deed(k){S.deeds=S.deeds||{};S.deeds[k]=(S.deeds[k]||0)+1;S.deeds["t_"+k]=S.t}
function deedLines(){const d=S.deeds||{},o=[],recent=k=>d["t_"+k]&&S.t-d["t_"+k]<3*DAY;
  if(recent("burgle"))o.push(d.burgle>2?"Another house turned over in Kvadraturen last night. That's three now.":"Somebody broke into a house up by Kirkegata. Took the silver, left the bible.");
  if(recent("pick"))o.push("Keep a hand on your purse in the crowd. There's a light-fingered one about.");
  if(recent("mug"))o.push("A man was knocked down in an alley after dark. Didn't see who.");
  if(recent("run"))o.push(d.run>2?"The Dorthea's cargo keeps getting ashore and customs can't work out how.":"Fine Danish brandy at the Kettle again. Nobody asks where from.");
  if(recent("caught"))o.push("The cutters caught a boat full of crates off the islands. Some poor fool's in trouble.");
  if(recent("arrest"))o.push("They took someone to the Politikammeret yesterday. Young, they say. New in town.");
  if((S.stats.fishSold||0)>200)o.push("That new boat at Fiskebrygga brings in more than the old hands. Tidy work.");
  if(S.me&&S.me.noto>=4)o.push("There's a new name in the back rooms. People say it quietly.");
  return o}
const GOSSIP=["Tang og tare, the lot of it. Everything washes ashore sooner or later.","The Flekkerøy boats are in early. Herring, or trouble.","Old Olsen swears someone's been at his lobster pots. Paltosk!","A good outboard's worth more than a cow these days. Lock yours, or lose it.",
  "Det ordnær sæ.","Wergelandsparken after dark? Mind your purse. And your teeth.","The Brass Compass meets on Bragdøya. You didn't hear it from me.","Customs cutters run without lights some nights.","The clerks at Tollboden have short memories, if you pay them to.","They say a body turned up in a tarn on Baneheia. Or a sheep. Depends who you ask.","The magistrate at Rådhuset has a nephew in the brandy trade. Funny, that.","Up in Posebyen the old women see everything from behind the lace curtains.","Ravnedalen after dark is for lovers and for people who don't want to be seen. Mostly the second."];
function gossipLine(){const d=deedLines();return d.length&&rnd()<.6?pick(d):pick(GOSSIP)}

// ---------- ERRANDS: small jobs from the people you talk to, for a few øre and a friend ----------
function errandPlaces(){return Object.values(W.plc).filter(p=>p.kind!=="plot"&&p.n&&inTown(p.x,p.y))}
function offerErrand(p){if(!S.errands)S.errands=[];if(S.errands.length>=3)return "“You've got your hands full already, by the look of it.”";if(p.errDay===dayOf(S.t))return "“Nothing more today, thanks.”";p.errDay=dayOf(S.t);
  const pl=errandPlaces().filter(q=>hyp(q.x-p.x,q.y-p.y)>150);if(!pl.length)return "“No, nothing.”";const to=pick(pl),home=BLD[p.home],d=hyp(to.x-p.x,to.y-p.y);
  const kinds=[["deliver",`Take this parcel down to ${to.n} for me? There's a man waiting.`],["fetch",`Could you fetch my things from ${to.n} and bring them to my door?`],["message",`Tell them at ${to.n} I'll be late with the payment. Say it nicely.`]];
  const [kind,ask]=pick(kinds),pay=+(.4+d/1500+(kind==="fetch"?.5:0)).toFixed(2);
  UI.talk.offer={kind,to:to.id,pay,from:p.id,fromN:p.name,home:home?[home.x,home.y]:[p.x,p.y]};return `“${ask} ${pay} kr in it for you.”`}
function acceptErrand(){const o=UI.talk&&UI.talk.offer;if(!o)return;S.errands.push(Object.assign({stage:0,until:S.t+2*DAY},o));UI.talk.offer=null;note(`Errand for ${o.fromN}: ${errText(S.errands[S.errands.length-1])}`)}
function errText(e){const to=P(e.to).n;return e.kind==="fetch"?(e.stage?`bring the things back to ${e.fromN}'s door`:`fetch ${e.fromN}'s things from ${to}`):e.kind==="message"?`take a message to ${to}`:`deliver a parcel to ${to}`}
function errGoal(e){if(e.kind==="fetch"&&e.stage)return e.home;const p=P(e.to);return [p.x,p.y]}
function errandsStep(){const m=S.me;if(!m||!S.errands||!S.errands.length||m.aboard)return;
  for(const e of S.errands.slice()){if(S.t>e.until){S.errands.splice(S.errands.indexOf(e),1);note(`Too late: ${e.fromN}'s errand. They won't ask again soon.`,"bad");const p=W.people[e.from];if(p)p.likes=(p.likes||0)-1;continue}
    const [gx,gy]=errGoal(e);if(hyp(gx-m.x,gy-m.y)>28)continue;
    if(e.kind==="fetch"&&!e.stage){e.stage=1;toast(`You collect the bundle. Now to ${e.fromN}'s door.`);continue}
    S.errands.splice(S.errands.indexOf(e),1);S.money+=e.pay;S.stats.earned=(S.stats.earned||0)+e.pay;addXP("cha",.25);const p=W.people[e.from];if(p)p.likes=(p.likes||0)+1;sfx&&sfx("coins");
    note(`Errand done for ${e.fromN}. ${e.pay} kr.`,"good")}}

// ---------- THE UNKNOWN: the archipelago fills in as you see it ----------
const FOGC=80,FW_=Math.ceil((X1-X0)/FOGC),FH_=Math.ceil((Y1-Y0)/FOGC);let FOG=null,FOGCV=null,FOGDIRTY=true;
function fogInit(){FOG=new Uint8Array(FW_*FH_);if(S.seen){const b=atob(S.seen);for(let i=0;i<b.length&&i<FOG.length;i++)FOG[i]=b.charCodeAt(i)}else{fogReveal(0,0,1400);fogReveal(400,-600,900)}FOGDIRTY=true}
function fogReveal(x,y,r){if(!FOG)return;const i0=Math.floor((x-r-X0)/FOGC),i1=Math.floor((x+r-X0)/FOGC),j0=Math.floor((Y1-(y+r))/FOGC),j1=Math.floor((Y1-(y-r))/FOGC);
  for(let j=Math.max(0,j0);j<=Math.min(FH_-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(FW_-1,i1);i++){if(FOG[j*FW_+i])continue;const cx=X0+(i+.5)*FOGC,cy=Y1-(j+.5)*FOGC;if(hyp(cx-x,cy-y)<r){FOG[j*FW_+i]=1;FOGDIRTY=true}}}
const fogSeen=(x,y)=>{if(!FOG)return true;const i=Math.floor((x-X0)/FOGC),j=Math.floor((Y1-y)/FOGC);return i<0||j<0||i>=FW_||j>=FH_?false:!!FOG[j*FW_+i]};
function fogStep(){if(!S.me)return;if(!FOG)fogInit();const m=S.me,b=m.aboard&&boatById(m.aboard);if(b)fogReveal(b.x,b.y,650);else fogReveal(m.x,m.y,220);for(const o of S.boats)if(o.owner==="you"&&o.state!=="away")fogReveal(o.x,o.y,350)}
function fogSave(){if(!FOG)return;let s="";for(let i=0;i<FOG.length;i++)s+=String.fromCharCode(FOG[i]);S.seen=btoa(s)}
function drawFog(){if(!FOG||!S.me)return;if(FOGDIRTY||!FOGCV){FOGCV=FOGCV||document.createElement("canvas");FOGCV.width=FW_;FOGCV.height=FH_;const g=FOGCV.getContext("2d"),im=g.createImageData(FW_,FH_);
    for(let k=0;k<FOG.length;k++){const o=k*4;im.data[o]=233;im.data[o+1]=223;im.data[o+2]=200;im.data[o+3]=FOG[k]?0:255}g.putImageData(im,0,0);FOGDIRTY=false;
    // soften once, at four times the size, so drawing it each frame is a plain image copy
    const B=FOGCV.big||(FOGCV.big=document.createElement("canvas"));B.width=FW_*4;B.height=FH_*4;const bg=B.getContext("2d");bg.filter="blur(5px)";bg.imageSmoothingEnabled=true;bg.drawImage(FOGCV,0,0,B.width,B.height)}
  const a=clamp((2.2-CAM.z)/1.4,0,1)*.88;if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.imageSmoothingEnabled=true;
  ctx.drawImage(FOGCV.big,sx(X0),sy(Y1),FW_*FOGC*CAM.z,FH_*FOGC*CAM.z);ctx.restore()}

// ---------- YOUR OWN VOICE: a thought now and then, the first time things happen ----------
const VOICE={t:0,seen:{}};
const THOUGHTS={
  night:["Lamps are lit. The town changes after dark.","Night. Folk walk faster now.","The constables carry lanterns. Easy to see them coming."],
  rain:["Rain. Of course it's rain.","Wet to the bone. Typical Sørlandet."],fog:["Can't see past my own nose. Good night for it, maybe."],
  cutter:["A customs cutter. Best look innocent."],church:["Domkirken. Bigger than anything back home."],park:["Wergelandsparken. Half the town's here, and half of them are up to something."],
  heat:["They know my face now. Careful."],rich:["More money than I've had in my life. Don't spend it all at once."],broke:["Down to my last øre. Need work, and quick."],
  sea:["Open water. Feels like freedom, and a long way down."],idle:["Javel. What now?","Det ordnær sæ.","Tang og tare. Everything washes up eventually."]};
function think(k,once){const now=performance.now();if(now-VOICE.t<25000)return;if(once&&VOICE.seen[k])return;const L=THOUGHTS[k];if(!L)return;VOICE.seen[k]=1;VOICE.t=now;const m=S.me;if(!m||m.inside||m.sleeping)return;
  if(m.aboard){toast("💭 "+pick(L));return}say(m,pick(L))}
function voiceStep(){const m=S.me;if(!m||!S.started||CUT.on)return;const h=hourOf(S.t);
  if(daylight()<.4&&VOICE.nightDay!==dayOf(S.t)){VOICE.nightDay=dayOf(S.t);think("night")}
  if(W.sky&&W.sky.fog>.5)think("fog",true);if(W.sky&&W.sky.rain>.4&&!W.sky.snow)think("rain",true);
  if(m.aboard&&(W.cutters||[]).some(c=>hyp(c.x-m.x,c.y-m.y)<400))think("cutter",true);
  if(!m.aboard){const dk=P("church"),pk=P("park");if(dk&&hyp(dk.x-m.x,dk.y-m.y)<60)think("church",true);if(pk&&hyp(pk.x-m.x,pk.y-m.y)<50)think("park",true)}
  if(m.heat>=35)think("heat",true);if(S.money>60)think("rich",true);if(S.money<.5&&!m.job)think("broke",true);
  const b=m.aboard&&boatById(m.aboard);if(b&&!inTown(b.x,b.y))think("sea",true);
  if(!m.path&&!m.working&&!m.aboard&&rnd()<.0006)think("idle")}
