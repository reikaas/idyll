/* ================= SKIRMISH: a Beyond the Veil-style fight on the streets of Kristiansand =================
   You, a Jarmann rifle and three goons against the Gravane Gang at Fiskebrygga, at dusk.
   Desktop: WASD move, mouse aims, click fires, hold right button to steady your aim, R reload, Space roll, Q bandage, F hold/follow.
   Phone: left stick moves (double-tap rolls); drag the right stick to aim and let go to fire, or tap it to fire at the nearest foe. */
const SK={on:false,u:[],fx:[],smoke:[],bodies:[],t:0,wave:0,over:null,mx:0,my:0,lmb:false,rmb:false,aim:null,stats:{shots:0,hits:0,kills:0}};
const WPN={
  rifle:{n:"Jarmann M1884 rifle",dmg:75,rng:60,cyc:.8,mag:8,rel:2.6,sp:[7,.5],pel:1,snd:"rifle",len:1.05},
  revolver:{n:"revolver",dmg:17,rng:28,cyc:.75,mag:6,rel:2.2,sp:[7,4],pel:1,snd:"pistol",len:.4},
  pistol:{n:"pistol",dmg:9,rng:27,cyc:1.15,mag:5,rel:2.6,sp:[9,6],pel:1,snd:"pistol",len:.4},
  shotgun:{n:"shotgun",dmg:7,rng:15,cyc:1.3,mag:2,rel:2.6,sp:[13,11],pel:6,snd:"shotgun",len:.85},
  cudgel:{n:"cudgel",dmg:17,rng:1.5,cyc:.85,melee:true,len:.6},knife:{n:"knife",dmg:12,rng:1.3,cyc:.7,melee:true,len:.3}};
const GANG={b:"#2a2622",hat:"cap",hc:"#7a1e18",skin:"#e2bf9c",hair:"#3a2a1a",apron:null};
function skLook(team,i){const r=mulberry(i*977+(team==="us"?3:11));if(team==="us")return {b:pick(["#5a4632","#3f4f5f","#4f5a3a"]),hat:pick(["cap","none","sou"]),hc:"#3a2a1a",skin:pick(SKINS),hair:pick(HAIRS),band:"#c9a24a"};
  return Object.assign({},GANG,{b:pick(["#2a2622","#33302a","#3a2a24"]),skin:pick(SKINS.slice(0,4)),hair:pick(HAIRS),hat:r()<.6?"cap":"none",band:"#9c3424"})}
let SKID=1;
function skUnit(team,kind,x,y,o){const w=WPN[o.wpn];return Object.assign({id:SKID++,team,kind,x,y,hd:0,aim:0,vx:0,vy:0,hp:o.hp,max:o.hp,cool:rnd()*.5,ammo:w.mag||0,rel:0,state:team==="us"?"follow":"idle",tgt:null,path:null,pathT:0,walked:0,
  look:skLook(team,SKID),down:false,dead:false,bleed:0,flash:0,seen:0,strafe:rnd()<.5?1:-1,strafeT:0},o)}

// ---------- start and finish ----------
const SCEN={
  market:{n:"Market day on Torvet",d:"Rifle and three goons against the Gravane Gang among the stalls. Two waves, then Svarte-Ola.",place:"torvet",hour:18.75,wpn:"rifle",dress:"market",
    goons:[["Kåre","revolver",80],["Torsk","shotgun",85],["Lillebror","cudgel",130]],
    waves:[{r:[32,70],idle:true,list:[["thug","knife",70],["thug","cudgel",70],["thug","knife",70],["shooter","pistol",60],["shooter","pistol",60,"flank"],["brute","shotgun",190,null,"Store-Knut"]]},
           {r:[60,110],list:[["thug","knife",70],["thug","cudgel",70],["shooter","pistol",60,"flank"],["shooter","revolver",60,"flank"],["boss","revolver",280,null,"Svarte-Ola"]],say:["Svarte-Ola comes with the rest of his boys!","Who's shooting up MY market?!"]}],
    intro:"Gravane boys, all over the market. Say the word.",goal:"Drive the Gravane Gang off Torvet",win:["Torvet is yours","The Gravane Gang scatters into the dark. Svarte-Ola won't forget this."],lose:["You go down among the cabbages","You wake up in the gutter, purse gone, ribs singing."]},
  night:{n:"Night on Fiskebrygga",d:"Dark, one goon, six of them on watch at the fish quay. Their eyes are bad at night: get close before you start it.",place:"fiske",hour:22.6,wpn:"rifle",dress:"quay",sight:.55,
    goons:[["Kåre","revolver",80]],waves:[{r:[25,60],idle:true,list:[["thug","knife",70],["thug","cudgel",70],["shooter","pistol",60],["shooter","pistol",60,"flank"],["shooter","revolver",60],["brute","shotgun",190,null,"Store-Knut"]]}],
    intro:"Quiet now. They can't see much past their own lanterns.",goal:"Clear the fish quay",win:["The quay is quiet","Only the gulls saw it."],lose:["Into the harbour","They roll you off the quay edge. The water is very cold."]},
  hold:{n:"Hold the line at Gjestehavna",d:"You and three goons behind a barricade of crates. Three waves come at you from different streets. Don't let the line break.",place:"gjeste",hour:15,wpn:"rifle",dress:"barricade",hold:true,
    goons:[["Kåre","revolver",80],["Torsk","shotgun",85],["Lillebror","cudgel",130]],
    waves:[{r:[45,80],side:0,list:[["thug","knife",70],["thug","cudgel",70],["shooter","pistol",60],["shooter","pistol",60]]},{r:[45,80],side:1,list:[["thug","knife",70],["shooter","pistol",60,"flank"],["shooter","revolver",60],["brute","shotgun",190,null,"Store-Knut"]]},
           {r:[50,90],side:2,list:[["thug","knife",70],["thug","knife",70],["shooter","pistol",60,"flank"],["shooter","revolver",60],["boss","revolver",280,null,"Svarte-Ola"]],say:["Last of them, and Svarte-Ola with them!","Break their line, boys!"]}],
    intro:"Here they come. Keep your heads behind the crates.",goal:"Hold the barricade through three waves",win:["The line held","Gjestehavna is still yours."],lose:["The line breaks","They come over the crates and that's the end of it."]},
  duel:{n:"Three against one",d:"No goons, a revolver, and Svarte-Ola with two of his men in the cathedral square. Roll, use cover, make every shot count.",place:"church",hour:12.5,wpn:"revolver",dress:"square",goons:[],
    waves:[{r:[22,40],list:[["shooter","pistol",60],["shooter","pistol",60,"flank"],["boss","revolver",280,null,"Svarte-Ola"]]}],
    intro:null,goal:"Svarte-Ola and his two men",win:["Still standing","Svarte-Ola lies on the cathedral steps."],lose:["Down on the cathedral steps","Svarte-Ola tips his top hat and walks away."]},
  turns:{n:"Turn-based: standoff on Torvet",d:"An experiment: time stops until you act. Pick where to move and whom to shoot, see your chance to hit, then play out the turn.",place:"torvet",hour:17,wpn:"rifle",dress:"market",turn:true,
    goons:[["Kåre","revolver",80],["Torsk","shotgun",85]],waves:[{r:[28,55],list:[["thug","knife",70],["shooter","pistol",60],["shooter","pistol",60,"flank"],["shooter","revolver",60],["brute","shotgun",190,null,"Store-Knut"]]}],
    intro:"Easy now. One thing at a time.",goal:"Win the standoff",win:["Standoff won","Every move counted."],lose:["Outplayed","They read you like a newspaper."]}};
function skStart(id){id=SCEN[id]?id:"market";if(SK.started){location.hash="skirmish="+id;location.reload();return}SK.started=true;const C=SCEN[id];audioInit();titleClose();
  Object.assign(SK,{on:true,id,C,u:[],fx:[],smoke:[],bodies:[],t:0,wave:0,over:null,hold:!!C.hold,stats:{shots:0,hits:0,kills:0,t0:performance.now()},turn:C.turn?{on:true,phase:"plan",t:0,len:1.5,n:1}:{on:false}});
  document.body.classList.add("sk");S.started=false;S.t=Math.floor(S.t/DAY)*DAY+C.hour*3600;S.wx.w="fair";S.wx.wind=5;S.wx.sky={cloud:.45,rain:0,fog:C.hour>21?.3:.1,snow:0,shower:0};W.sky=Object.assign({},S.wx.sky);
  const f=P(C.place),n=NODES[f.node];SK.home=n;const me=skUnit("us","me",n.x,n.y,{name:"You",wpn:C.wpn,hp:100,band:3});me.look=Object.assign({},meLookFor());SK.me=me;SK.u.push(me);
  C.goons.forEach(([nm,w,hp],i)=>{const a=i*2.1;SK.u.push(skUnit("us","goon",n.x+Math.cos(a)*2,n.y+Math.sin(a)*2,{name:nm,wpn:w,hp}))});
  for(const u of SK.u)if(u.kind==="goon")u.holdAt=[u.x,u.y];
  skDress();skWave(1);CAM.x=n.x;CAM.y=n.y;CAM.z=innerWidth<700?24:26;S.follow=false;skHud(true);
  setTimeout(()=>{if(C.intro)skBark(SK.u[1]||me,C.intro);toast(C.goal);if(SK.turn.on)toast("Turn mode: tap where to go, tap a foe to shoot, then Go ▸")},600)}
// lay out a fighting ground: cover round your start, cover in front of every gang spot, and clutter in between
function skDress(){const h=SK.home,r=mulberry(4242),pk=a=>a[Math.floor(r()*a.length)];SK.spots=skSpots(h.x,h.y,SK.C.waves[0].r[0],SK.C.waves[0].r[1],8);SK.spots2=skSpots(h.x,h.y,60,110,6);
  const ring=(x,y,n,r0,r1,types)=>{let k=0;for(let i=0;i<n*6&&k<n;i++){const a=r()*6.283,d=r0+r()*(r1-r0),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(!walkable(px,py))continue;if(addProp(pk(types),px,py,r()*Math.PI))k++}};
  ring(h.x,h.y,5,3,7,["crates","barrel","cart","crate","wagon"]);const D=SK.C.dress;
  if(D==="barricade"){// a ring of crates and carts round you, gaps to shoot through
    for(let a=0;a<6.283;a+=.42){const px=h.x+Math.cos(a)*7.5,py=h.y+Math.sin(a)*7.5;if(walkable(px,py))addProp(pk(["crates","crates","cart","wagon","barrel"]),px,py,a+Math.PI/2)}}
  if(D==="quay")for(let i=0;i<45;i++){const a=r()*6.283,d=5+r()*55,px=h.x+Math.cos(a)*d,py=h.y+Math.sin(a)*d;if(walkable(px,py)&&propNear(px,py,3).length===0)addProp(pk(["fishbox","fishbox","nets","barrel","crates","crate","cart"]),px,py,r()*Math.PI)}
  if(D==="market"||D==="square")
  // market day on Torvet and in the park: rows of stalls, carts and crates
  for(let i=0;i<40;i++){const a=r()*6.283,d=6+r()*55,px=h.x+Math.cos(a)*d,py=h.y+Math.sin(a)*d;if(walkable(px,py)&&propNear(px,py,4).length===0)addProp(pk(["stall","stall","stall","cart","crates","barrel"]),px,py,Math.round(r()*4)*Math.PI/4)}
  for(const s of SK.spots.concat(SK.spots2)){const dx=h.x-s.x,dy=h.y-s.y,L=hyp(dx,dy)||1;for(let j=0;j<2;j++){const px=s.x+dx/L*(2.2+j*2)+(-dy/L)*(r()-.5)*5,py=s.y+dy/L*(2.2+j*2)+(dx/L)*(r()-.5)*5;if(walkable(px,py))addProp(pk(["crates","barrel","crate","cart","fishbox"]),px,py,Math.atan2(dy,dx)+Math.PI/2)}}
  for(let i=0;i<70;i++){const a=r()*6.283,d=8+r()*70,px=h.x+Math.cos(a)*d,py=h.y+Math.sin(a)*d;if(walkable(px,py)&&propNear(px,py,3.5).length===0)addProp(pk(["crates","barrel","barrel","crate","cart","wagon","steamcar","fishbox","bin"]),px,py,r()*Math.PI)}}
function meLookFor(){return S.me&&S.me.look||{b:"#7a3a22",hat:"cap",hc:"#3a2a1a",skin:"#e9c9a6",hair:"#5a3a1e"}}
function skSpots(cx,cy,r0,r1,n){const c=COMP[nearestNode(cx,cy).i],cand=NODES.filter(o=>WALKOK[o.i]&&COMP[o.i]===c&&hyp(o.x-cx,o.y-cy)>r0&&hyp(o.x-cx,o.y-cy)<r1&&walkable(o.x,o.y));
  const out=[];for(const o of cand.sort(()=>rnd()-.5)){if(out.every(p=>hyp(p.x-o.x,p.y-o.y)>9))out.push(o);if(out.length>=n)break}return out}
function skWave(w){SK.wave=w;const C=SK.C,W_=C.waves[w-1];if(!W_)return;const h=SK.home,me=SK.me;
  let sp=w===1&&SK.spots&&SK.spots.length>=W_.list.length?SK.spots:skSpots(me.x,me.y,W_.r[0],W_.r[1],W_.list.length+2);
  for(let g=1;sp.length<W_.list.length&&g<5;g++)sp=skSpots(me.x,me.y,W_.r[0]*Math.pow(.75,g),W_.r[1]*(1+g*.4),W_.list.length+2);
  if(W_.side!==undefined&&sp.length){const ang=W_.side*2.1;sp=sp.slice().sort((a,b)=>Math.abs(turn(0,Math.atan2(a.y-h.y,a.x-h.x)-ang,1))-Math.abs(turn(0,Math.atan2(b.y-h.y,b.x-h.x)-ang,1)))}
  W_.list.forEach(([k,wp,hp,role,name],i)=>{const s=sp[i%Math.max(1,sp.length)];if(!s)return;const u=skUnit("them",k,s.x+rnd()*2,s.y+rnd()*2,{name:name||pick(["Gravane lad","Gravane tough","Gravane man"]),wpn:wp,hp,hd:rnd()*6.28,role:role||null,state:W_.idle?"idle":"hunt"});
    if(!W_.idle)u.tgt=me;if(k==="boss")u.look=Object.assign({},GANG,{hat:"top",hc:"#1a1410",b:"#1f1b18",band:"#9c3424"});SK.u.push(u)});
  if(W_.say){toast(W_.say[0],"bad");skBark(SK.u.find(u=>u.kind==="boss")||SK.u[SK.u.length-1],W_.say[1])}else if(w>1)toast(`Wave ${w}!`,"bad")}
function skEnd(win){if(SK.over)return;SK.over=win?"win":"lose";const s=SK.stats,secs=Math.round((performance.now()-s.t0)/1000),goons=SK.u.filter(u=>u.kind==="goon"&&!u.dead&&!u.down).length;
  setTimeout(()=>{const el=$("#skov");el.style.display="flex";el.innerHTML=`<div class="ccw"><h3>${(win?SK.C.win:SK.C.lose)[0]}</h3>
    <p class="lead">${(win?SK.C.win:SK.C.lose)[1]}</p>
    <p>${s.kills} down · ${s.shots} shots, ${s.hits} hits (${s.shots?Math.round(s.hits/s.shots*100):0}%) · ${SK.C.goons.length?`${goons} of ${SK.C.goons.length} goons standing · `:""}${SK.turn.on?`${SK.turn.n} turns · `:""} · ${Math.floor(secs/60)}:${String(secs%60).padStart(2,"0")}</p>
    <div class="ccb"><button class="tb back" onclick="location.hash='skirmishes';location.reload()">Other fights</button><button class="tb pri" onclick="location.hash='skirmish=${SK.id}';location.reload()">Fight again</button></div></div>`},win?900:1400)}

// ---------- the simulation ----------
const skAlive=u=>!u.dead&&!u.down;
function skLOS(ax,ay,bx,by){const L=hyp(bx-ax,by-ay),n=Math.ceil(L/.7);for(let i=1;i<n;i++){const t=i/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t;if(bldAt(x,y))return false;const p=propAt(x,y);if(p&&p.hi&&hyp(x-ax,y-ay)>1.2&&hyp(x-bx,y-by)>1.2)return false}return true}
function skMove(u,dx,dy,spd,dt){const l=hyp(dx,dy);const tx=l>.01?dx/l*spd:0,ty=l>.01?dy/l*spd:0,a=1-Math.exp(-12*dt);u.vx+=(tx-u.vx)*a;u.vy+=(ty-u.vy)*a;
  const mx=u.vx*dt,my=u.vy*dt;if(hyp(mx,my)<1e-4)return;const ok=(x,y)=>walkable(x,y,false);let moved=false;
  if(ok(u.x+mx,u.y+my)){u.x+=mx;u.y+=my;moved=true}else for(const t of [.4,-.4,.8,-.8,1.2,-1.2]){const c=Math.cos(t),s=Math.sin(t),ex=(mx*c-my*s)*.85,ey=(mx*s+my*c)*.85;if(ok(u.x+ex,u.y+ey)){u.x+=ex;u.y+=ey;moved=true;break}}
  if(!moved){u.vx*=.3;u.vy*=.3;u.stuck=(u.stuck||0)+dt}else u.stuck=0;u.walked+=hyp(u.vx,u.vy)*dt;if(!u.aiming)u.hd=turn(u.hd,Math.atan2(u.vy,u.vx),dt*10)}
const turn=(a,b,k)=>{let d=b-a;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;return a+d*Math.min(1,k)};
function skGo(u,gx,gy,spd,dt){// direct when in sight, else along the streets
  if(hyp(gx-u.x,gy-u.y)<.6){skMove(u,0,0,0,dt);return}
  if(walkLOS(u.x,u.y,gx,gy)&&!(u.stuck>.6)){u.path=null;skMove(u,gx-u.x,gy-u.y,spd,dt);return}
  u.pathT-=dt;if(!u.path||u.pathT<=0||u.stuck>.6){u.stuck=0;u.pathT=2;const a=nearestNode(u.x,u.y),b=nearestNode(gx,gy);const p=a&&b&&COMP[a.i]===COMP[b.i]?streetPath(a.i,b.i,false):null;u.path=p?smoothPath(u.x,u.y,p.map(i=>[NODES[i].x,NODES[i].y]).concat([[gx,gy]])):null}
  if(u.path&&u.path.length){const [tx,ty]=u.path[0];if(hyp(tx-u.x,ty-u.y)<1.4){u.path.shift();}skMove(u,tx-u.x,ty-u.y,spd,dt)}else skMove(u,gx-u.x,gy-u.y,spd,dt)}
function skSep(){const A=SK.u.filter(skAlive);for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);if(d<.75&&d>.001){const p=(.75-d)/2,nx=dx/d,ny=dy/d;if(walkable(a.x-nx*p,a.y-ny*p))a.x-=nx*p,a.y-=ny*p;if(walkable(b.x+nx*p,b.y+ny*p))b.x+=nx*p,b.y+=ny*p}}}
// one trigger pull: each pellet runs until it meets a wall or a body
function skFire(u,ang,spread){const w=WPN[u.wpn];u.cool=w.cyc;if(!w.melee){u.ammo--;}u.flash=.07;SK.stats.shots+=u===SK.me?1:0;
  const mx=u.x+Math.cos(ang)*w.len,my=u.y+Math.sin(ang)*w.len;skSound(w.snd||"swing",u);
  if(w.melee){const t=SK.u.filter(o=>o.team!==u.team&&skAlive(o)&&hyp(o.x-u.x,o.y-u.y)<w.rng+.4).sort((a,b)=>hyp(a.x-u.x,a.y-u.y)-hyp(b.x-u.x,b.y-u.y))[0];
    SK.fx.push({k:"swing",x:u.x,y:u.y,a:ang,t:0});if(t)skHit(t,w.dmg,ang,u,3);return}
  SK.smoke.push({x:mx,y:my,r:w.snd==="rifle"?1.4:.9,t:0,vx:Math.cos(ang)*1.2,vy:Math.sin(ang)*1.2});SK.fx.push({k:"flash",x:mx,y:my,a:ang,t:0});
  for(let p=0;p<w.pel;p++){const a=ang+(rnd()+rnd()-1)*spread*D2R;const dx=Math.cos(a),dy=Math.sin(a);let best=null,bd=w.rng;
    for(const o of SK.u){if(o.team===u.team||!skAlive(o))continue;const rx=o.x-mx,ry=o.y-my,t=rx*dx+ry*dy;if(t<0||t>bd)continue;const perp=Math.abs(rx*dy-ry*dx);if(perp<.42){bd=t;best=o}}
    let wall=bd;for(let s=.5;s<bd;s+=.4){const x=mx+dx*s,y=my+dy*s;if(bldAt(x,y)){wall=s;best=null;break}const pr=propAt(x,y);if(pr&&!pr.soft&&s>1.2){if(pr.hi){wall=s;best=null;break}if(best&&hyp(best.x-x,best.y-y)<2.3&&rnd()<((best.crouch||best===SK.me&&SK.inCover)?.85:.45)){wall=s;best=null;break}}}
    for(const o of SK.u){if(o.team===u.team||!skAlive(o)||o===best)continue;const rx=o.x-mx,ry=o.y-my,t=rx*dx+ry*dy;if(t<0||t>wall)continue;if(Math.abs(rx*dy-ry*dx)<2.2){o.supp=Math.min(2,(o.supp||0)+.5);if(o.team==="them"&&o.state==="idle"){o.state="hunt";o.tgt=u}}}
    const ex=mx+dx*wall,ey=my+dy*wall;SK.fx.push({k:"tracer",x:mx,y:my,x2:ex,y2:ey,t:0,c:u.team==="us"?"255,226,150":"255,170,130"});
    if(best){const fall=wall>w.rng*.6?.7:1;skHit(best,w.dmg*fall,a,u,w.pel>1?1.5:2.5)}else SK.fx.push({k:"spark",x:ex,y:ey,t:0})}
  for(const o of SK.u)if(o.team==="them"&&o.state==="idle"&&hyp(o.x-u.x,o.y-u.y)<50){o.state="hunt";o.tgt=u}}
function skHit(o,d,ang,by,kb){o.hp-=d;o.supp=Math.min(2,(o.supp||0)+.8);o.vx+=Math.cos(ang)*kb;o.vy+=Math.sin(ang)*kb;o.hurt=.18;SK.fx.push({k:"blood",x:o.x,y:o.y,t:0,a:ang});SK.fx.push({k:"num",x:o.x,y:o.y,t:0,txt:Math.round(d)});
  if(by===SK.me)SK.stats.hits++;if(o.team==="them"){o.state="hunt";if(!o.tgt||rnd()<.5)o.tgt=by}
  if(o.hp<=0){if(o.team==="them"){o.dead=true;SK.bodies.push(o);if(by===SK.me)SK.stats.kills++;else SK.stats.kills++;skSound("thud",o);if(rnd()<.5)skBark(SK.u.find(u=>u.kind==="goon"&&skAlive(u)),pick(["One less!","Down he goes.","Next!","That's for Torvet!"]));}
    else if(o===SK.me){o.down=true;skEnd(false)}else{o.down=true;o.bleed=30;skBark(o,pick(["I'm hit! Help!","Argh, my leg!","Don't leave me here!"]))}}}
function skSound(k,u){if(!AU.ctx||AU.muted)return;const me=SK.me,d=hyp(u.x-me.x,u.y-me.y),v=clamp(1-d/90,.08,1);
  if(k==="rifle"){burst(900,"lowpass",.35,.55*v,.7);burst(3200,"bandpass",.07,.35*v,.8);tone(120,40,.25,.35*v,"sine")}
  else if(k==="pistol"){burst(1500,"lowpass",.18,.35*v,.8);burst(4000,"bandpass",.05,.22*v)}
  else if(k==="shotgun"){burst(700,"lowpass",.42,.55*v,.6);tone(90,35,.3,.3*v)}
  else if(k==="swing")burst(2200,"bandpass",.12,.12*v,2);else if(k==="thud")sfx("thud");else if(k==="reload")sfx("click")}
function skBark(u,t){if(!u)return;W.bub=W.bub||[];W.bub=W.bub.filter(b=>b.p!==u);W.bub.push({p:u,text:t,t:performance.now()})}
function skTarget(u,range){let best=null,bs=1e9;for(const o of SK.u){if(o.team===u.team||!skAlive(o))continue;const d=hyp(o.x-u.x,o.y-u.y);if(d>range)continue;if(!skLOS(u.x,u.y,o.x,o.y))continue;const s=d*(o===SK.me?.8:1);if(s<bs){bs=s;best=o}}return best}
function skStep(dt){if(!SK.on)return;const me=SK.me,TB=SK.turn;
  if(TB.on&&!SK.over){if(TB.phase==="plan"){skHud();const lx=me.x,ly=me.y;CAM.x+=(lx-CAM.x)*Math.min(1,dt*4);CAM.y+=(ly-CAM.y)*Math.min(1,dt*4);CAM.z=clamp(CAM.z,9,34);return}
    TB.t+=dt;if(TB.t>=TB.len){TB.phase="plan";TB.t=0;TB.n++;TB.move=null;TB.fired=false;if(TB.shoot&&!skAlive(TB.shoot))TB.shoot=null;SK.rmb=false;KEYS.clear()}}
  SK.t+=dt;
  // you
  if(skAlive(me)){const I=TB.on?skPlanInput():moveInput();let spd=me.band>0&&me.healT>0?2.5:(I.run?8.5:5.6)*(SK.steady>0?.55:1);if(me.roll){const r=me.roll;r.t+=dt;skMove(me,Math.cos(r.a),Math.sin(r.a),13*(1-r.t/.38*.5),dt);if(r.t>.38)me.roll=null}
    else skMove(me,I.mx,I.my,spd*Math.max(I.ml,I.ml>.05?.5:0),dt);
    // aim: mouse, right stick, pad
    let aimA=null;const g=SK.padAim;if(SK.aimStick)aimA=SK.aimStick.a;else if(g)aimA=g;else if(!MV.touch)aimA=Math.atan2(wy(SK.my)-me.y,wx(SK.mx)-me.x);
    if(I.ml>.2)SK.walkA=Math.atan2(I.my,I.mx);if(aimA===null)aimA=SK.lastAim!=null&&performance.now()-(SK.lastAimT||0)<1500?SK.lastAim:(SK.walkA!=null?SK.walkA:me.hd);if(SK.aimStick||g){SK.lastAim=aimA;SK.lastAimT=performance.now()}
    SK.coverT=(SK.coverT||0)-dt;if(SK.coverT<=0){SK.coverT=.15;const p=propNear(me.x,me.y,1.3).filter(p=>!p.soft&&inProp(p,me.x,me.y,1.1))[0];SK.cover=p||null}SK.inCover=!!SK.cover&&hyp(me.vx,me.vy)<1.2&&!me.roll;
    if(TB.on){aimA=TB.shoot&&skAlive(TB.shoot)?Math.atan2(TB.shoot.y-me.y,TB.shoot.x-me.x):TB.move?Math.atan2(TB.move[1]-me.y,TB.move[0]-me.x):me.hd;SK.rmb=!!TB.steady;
      if(TB.shoot&&skAlive(TB.shoot)&&!TB.fired&&me.cool<=0&&me.rel<=0&&Math.abs(turn(0,aimA-me.hd,1))<.04&&(!TB.steady||TB.t>.95)){SK.fire=true;TB.fired=true}}
    me.aim=aimA;me.aiming=true;me.hd=turn(me.hd,aimA,dt*16);
    const holding=SK.rmb||(SK.aimStick&&SK.aimStick.far);SK.steady=holding?Math.min(1,(SK.steady||0)+dt/.6):Math.max(0,(SK.steady||0)-dt*2);
    me.cool-=dt;if(me.rel>0){me.rel-=dt;if(me.rel<=0){me.ammo=WPN[SK.me.wpn].mag;skSound("reload",me)}}
    if(me.healT>0){me.healT-=dt;me.hp=Math.min(me.max,me.hp+35/1.5*dt)}
    if(SK.fire){SK.fire=false;if(me.rel<=0&&me.cool<=0&&!me.roll&&!(me.healT>0)){if(me.ammo>0){const mv=hyp(me.vx,me.vy)/5.6,sp=lerp(WPN[SK.me.wpn].sp[1],WPN[SK.me.wpn].sp[0],clamp(.25+mv*.75-SK.steady,0,1));skFire(me,me.hd,sp);SK.steady=0;if(me.ammo<=0)skReload()}else skReload()}}}
  // goons and the gang
  for(const u of SK.u){if(u===me||u.dead)continue;u.cool-=dt;u.flash=Math.max(0,u.flash-dt);u.hurt=Math.max(0,(u.hurt||0)-dt);const w=WPN[u.wpn];
    if(u.down){u.bleed-=dt;if(u.bleed<=0){u.dead=true;SK.bodies.push(u);skBark(SK.u.find(o=>o.kind==="goon"&&skAlive(o)),`${u.name}'s gone…`)}
      if(skAlive(me)&&hyp(me.x-u.x,me.y-u.y)<1.8){u.rev=(u.rev||0)+dt;if(u.rev>2){u.down=false;u.hp=u.max*.4;u.rev=0;skBark(u,"Thanks, boss. Back in it.")}}else u.rev=0;continue}
    if(u.rel>0){u.rel-=dt;if(u.rel<=0)u.ammo=w.mag}
    if(u.team==="us")skGoon(u,w,dt);else skGang(u,w,dt)}
  skSep();
  // the fight's state
  const them=SK.u.filter(u=>u.team==="them"&&!u.dead);if(!SK.over){const more=SK.wave<SK.C.waves.length;if(more&&them.length<=1)skWave(SK.wave+1);else if(!more&&!them.length)skEnd(true)}
  for(const f of SK.fx)f.t+=dt;SK.fx=SK.fx.filter(f=>f.t<(f.k==="num"?.8:f.k==="blood"?.5:f.k==="tracer"?.12:.25));
  for(const s of SK.smoke){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=.97;s.vy*=.97;s.r+=dt*1.2}SK.smoke=SK.smoke.filter(s=>s.t<3.5);
  // the camera leads your aim a little
  CAM.z=clamp(CAM.z,9,34);
  if(skAlive(me)){const lx=Math.cos(me.hd)*4,ly=Math.sin(me.hd)*4;CAM.x+=(me.x+lx-CAM.x)*Math.min(1,dt*5);CAM.y+=(me.y+ly-CAM.y)*Math.min(1,dt*5)}
  skHud()}
const TB_MOVE=5.6*1.5;
function skPlanInput(){const me=SK.me,TB=SK.turn;if(!TB.move||TB.steady)return {mx:0,my:0,ml:0,run:false};const dx=TB.move[0]-me.x,dy=TB.move[1]-me.y,L=hyp(dx,dy);if(L<.35)return {mx:0,my:0,ml:0,run:false};return {mx:dx/L,my:dy/L,ml:Math.min(1,L/1.2+.3),run:false}}
// what a shot would actually do: the spread against a man's width at that range, and whatever cover stands in the way
function hitChance(fx,fy,o,steady,moving){const me=SK.me,w=WPN[me.wpn],d=hyp(o.x-fx,o.y-fy);if(d>w.rng||!skLOS(fx,fy,o.x,o.y))return 0;
  const s=lerp(w.sp[1],w.sp[0],clamp(.25+(moving?.75:0)-steady,0,1)),a=Math.atan(.42/Math.max(.5,d))/D2R;let p=a>=s?1:1-Math.pow(1-a/s,2);p=1-Math.pow(1-p,w.pel||1);
  const ang=Math.atan2(o.y-fy,o.x-fx);for(let k=1.2;k<d;k+=.4){const x=fx+Math.cos(ang)*k,y=fy+Math.sin(ang)*k;const pr=propAt(x,y);if(pr&&!pr.soft){if(pr.hi)return 0;if(hyp(o.x-x,o.y-y)<2.3){p*=1-(o.crouch?.85:.45);break}}}return p}
function skTurnTap(cx,cy){const TB=SK.turn,me=SK.me,x=wx(cx),y=wy(cy);const foe=SK.u.filter(o=>o.team==="them"&&skAlive(o)).sort((a,b)=>hyp(a.x-x,a.y-y)-hyp(b.x-x,b.y-y))[0];
  if(foe&&hyp(foe.x-x,foe.y-y)<1.6){TB.shoot=TB.shoot===foe?null:foe;return}
  let dx=x-me.x,dy=y-me.y,L=hyp(dx,dy);if(L>TB_MOVE){dx*=TB_MOVE/L;dy*=TB_MOVE/L}const tx=me.x+dx,ty=me.y+dy;if(walkable(tx,ty)){TB.move=[tx,ty];TB.steady=false}else toast("Can't stand there.")}
function skGoTurn(){const TB=SK.turn;if(!TB.on||TB.phase!=="plan"||SK.over)return;TB.phase="run";TB.t=0;TB.fired=false}
function drawTurnPlan(){const TB=SK.turn,me=SK.me;if(!TB.on||SK.over||!skAlive(me))return;const k=CAM.z*EXP,px=sx(me.x),py=sy(me.y);
  if(TB.phase==="run"){ctx.fillStyle="rgba(255,213,106,.9)";ctx.fillRect(VW/2-60,VH-14,120*(1-TB.t/TB.len),4);return}
  ctx.strokeStyle="rgba(243,236,220,.55)";ctx.lineWidth=1.5;ctx.setLineDash([3,6]);ctx.beginPath();ctx.arc(px,py,TB_MOVE*CAM.z,0,6.283);ctx.stroke();ctx.setLineDash([]);
  if(TB.move&&!TB.steady){const mx=sx(TB.move[0]),my=sy(TB.move[1]);ctx.strokeStyle="#8fbf6a";ctx.lineWidth=2.5;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(mx,my);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle="rgba(143,191,106,.35)";ctx.beginPath();ctx.arc(mx,my,k*.5,0,6.283);ctx.fill();ctx.strokeStyle="#8fbf6a";ctx.stroke();
    const p=propNear(TB.move[0],TB.move[1],1.4).find(q=>!q.soft&&inProp(q,TB.move[0],TB.move[1],1.1));if(p){ctx.fillStyle="#8fbf6a";ctx.font="bold 12px Georgia,serif";ctx.textAlign="center";ctx.fillText("⛉ cover",mx,my+k*.9)}}
  // chance to hit for every foe in view, and the chosen target in red
  const fx=TB.steady||!TB.move?me.x:TB.move[0],fy=TB.steady||!TB.move?me.y:TB.move[1];
  for(const o of SK.u){if(o.team!=="them"||!skAlive(o))continue;const p=hitChance(fx,fy,o,TB.steady?1:0,!!TB.move&&!TB.steady),ox=sx(o.x),oy=sy(o.y)-k*2.4;const sel=TB.shoot===o;
    if(sel){ctx.strokeStyle="rgba(255,106,74,.9)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx(fx),sy(fy)-k*.75);ctx.lineTo(sx(o.x),sy(o.y)-k*.75);ctx.stroke();ctx.beginPath();ctx.arc(sx(o.x),sy(o.y)-k*.8,k*.7,0,6.283);ctx.stroke()}
    ctx.font=`bold ${sel?14:11}px Georgia,serif`;ctx.textAlign="center";const txt=p>0?Math.round(p*100)+"%":"no shot";ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,.7)";ctx.strokeText(txt,ox,oy);ctx.fillStyle=p>.6?"#8fbf6a":p>.3?"#ffd56a":"#ff8a6a";ctx.fillText(txt,ox,oy)}}
function skReload(){const me=SK.me;if(me.rel>0||me.ammo>=WPN[SK.me.wpn].mag)return;me.rel=WPN[SK.me.wpn].rel;skSound("reload",me);if(rnd()<.4)skBark(SK.u.find(u=>u.kind==="goon"&&skAlive(u)),pick(["Cover him!","He's loading, keep their heads down!"]))}
function skGoon(u,w,dt){const me=SK.me,slot=SK.u.filter(o=>o.kind==="goon").indexOf(u),fa=me.hd+Math.PI+(slot-1)*.8,home=SK.hold&&u.holdAt?u.holdAt:[me.x+Math.cos(fa)*2.6,me.y+Math.sin(fa)*2.6];
  const t=skTarget(u,w.melee?16:w.rng*1.2),leash=hyp(u.x-me.x,u.y-me.y);u.aiming=false;
  if(t&&(SK.hold?hyp(t.x-u.x,t.y-u.y)<w.rng*1.1||w.melee&&hyp(t.x-u.x,t.y-u.y)<8:leash<20)){const d=hyp(t.x-u.x,t.y-u.y),a=Math.atan2(t.y-u.y,t.x-u.x);
    if(w.melee){if(d>w.rng)skGo(u,t.x,t.y,6.4,dt);else{skMove(u,0,0,0,dt);u.hd=turn(u.hd,a,dt*12);if(u.cool<=0)skFire(u,a,0)}}
    else skShooter(u,w,dt,t,[me.x,me.y],12)}
  else{const d=hyp(home[0]-u.x,home[1]-u.y);if(d>1.2)skGo(u,home[0],home[1],d>8?8:5.8,dt);else skMove(u,0,0,0,dt)}}
function skGang(u,w,dt){u.aiming=false;
  if(u.state==="idle"){const t=skTarget(u,u.kind==="boss"?40:30);if(t&&hyp(t.x-u.x,t.y-u.y)<(u.kind==="boss"?40:30)*(SK.C.sight||1)*(SK.inCover?.8:1)&&(Math.abs(turn(0,Math.atan2(t.y-u.y,t.x-u.x)-u.hd,1))<1.4||hyp(t.x-u.x,t.y-u.y)<9*(SK.C.sight||1))){u.state="hunt";u.tgt=t;skBark(u,pick(["Oi! Who are you?","It's them! Get 'em!","Faen, they've got guns!","Kom igjen, boys!"]));for(const o of SK.u)if(o.team==="them"&&o.state==="idle"&&hyp(o.x-u.x,o.y-u.y)<38){o.state="hunt";o.tgt=t}}else{skMove(u,0,0,0,dt);u.hd+=Math.sin(SK.t*.5+u.id)*dt*.3}return}
  let t=u.tgt&&skAlive(u.tgt)?u.tgt:null;const seen=skTarget(u,45);if(seen&&(!t||rnd()<.01))t=seen;if(!t){t=SK.u.filter(o=>o.team==="us"&&skAlive(o)).sort((a,b)=>hyp(a.x-u.x,a.y-u.y)-hyp(b.x-u.x,b.y-u.y))[0];if(!t){skMove(u,0,0,0,dt);return}}u.tgt=t;
  const d=hyp(t.x-u.x,t.y-u.y),a=Math.atan2(t.y-u.y,t.x-u.x),los=skLOS(u.x,u.y,t.x,t.y);
  if(u.hp<u.max*.22&&u.kind!=="boss"&&!u.fled&&rnd()<dt*.6){u.fled=true;skBark(u,"I'm out! Not worth it!")}
  if(u.fled){skMove(u,-(t.x-u.x),-(t.y-u.y),7,dt);if(d>55){u.dead=true;u.gone=true}return}
  if(w.melee){if(d>w.rng){if(los&&d<25&&d>4){const z=Math.sin(SK.t*3+u.id)*.7;skMove(u,Math.cos(a)-Math.sin(a)*z,Math.sin(a)+Math.cos(a)*z,6.8,dt)}else skGo(u,t.x,t.y,6.6,dt)}else{skMove(u,0,0,0,dt);u.hd=turn(u.hd,a,dt*12);if(u.cool<=0)skFire(u,a,0)}return}
  if(los)u.lkp=[t.x,t.y];
  // a flanker swings wide to come at you from the side before he opens up
  if(u.role==="flank"&&!u.flanked){const fa=Math.atan2(u.y-t.y,u.x-t.x)+u.strafe*1.3,fx=t.x+Math.cos(fa)*14,fy=t.y+Math.sin(fa)*14;if(hyp(fx-u.x,fy-u.y)>3&&walkable(fx,fy)&&!u.flankT){u.flankGoal=[fx,fy];u.flankT=1;skBark(u,pick(["Going round!","I'll take the side!","Keep him busy!"]))}
    if(u.flankGoal){skGo(u,u.flankGoal[0],u.flankGoal[1],6.2,dt);if(hyp(u.flankGoal[0]-u.x,u.flankGoal[1]-u.y)<2||u.stuck>1.5)u.flanked=true;return}}
  skShooter(u,w,dt,t,null,0)}
// cover: a spot behind something solid, out of the threat's line, within reach of the fight
function coverSpot(u,t,w,anchor,leash){if(!t)return null;let best=null,bs=1e9;const taken=SK.u.filter(o=>o!==u&&o.cover).map(o=>o.cover);
  for(const p of propNear(anchor?anchor[0]:u.x,anchor?anchor[1]:u.y,anchor?leash:24)){if(p.soft)continue;const pr=p.r||Math.max(p.w,p.h)/2,dx=p.x-t.x,dy=p.y-t.y,dl=hyp(dx,dy)||1;
    const sx_=p.x+dx/dl*(pr+.7),sy_=p.y+dy/dl*(pr+.7),dT=hyp(sx_-t.x,sy_-t.y);if(dT<6||dT>w.rng)continue;if(!walkable(sx_,sy_))continue;if(taken.some(c=>hyp(c[0]-sx_,c[1]-sy_)<1.4))continue;
    if(!anchor&&hyp(sx_-u.x,sy_-u.y)>26)continue;const s=hyp(sx_-u.x,sy_-u.y)*1.2+Math.abs(dT-w.rng*.6)*.4-(p.hi?0:3);if(s<bs){bs=s;best=[sx_,sy_,p]}}return best}
function shielded(u,t){const c=u.cover;if(!c)return false;const p=c[2],pr=p.r||Math.max(p.w,p.h)/2,dx=u.x-t.x,dy=u.y-t.y,L=hyp(dx,dy)||1,px=p.x-t.x,py=p.y-t.y,tt=(px*dx+py*dy)/L;return tt>0&&tt<L&&Math.abs(px*dy-py*dx)/L<pr+.4}
function skShooter(u,w,dt,t,anchor,leash){const d=hyp(t.x-u.x,t.y-u.y),a=Math.atan2(t.y-u.y,t.x-u.x),los=skLOS(u.x,u.y,t.x,t.y);u.supp=Math.max(0,(u.supp||0)-dt*.5);
  // find cover when the fight starts, when flanked, and now and then to keep moving
  u.coverT=(u.coverT||0)-dt;const here=u.cover&&hyp(u.cover[0]-u.x,u.cover[1]-u.y)<1.3;if(here)u.inT=(u.inT||0)+dt;else u.inT=0;
  if(u.coverT<=0||(here&&u.inT>1.5&&!shielded(u,t))){u.coverT=4+rnd()*4;const c=coverSpot(u,t,w,anchor,leash);if(c&&(!u.cover||hyp(c[0]-u.cover[0],c[1]-u.cover[1])>1.5)){u.cover=c;if(rnd()<.3)skBark(u,pick(u.team==="us"?["Taking cover!","Behind the cart!","Got you covered, boss!"]:["Get behind something!","Cover, you idiots!","Flank him!"]))}else if(!c)u.cover=null}
  const inCover=here;u.crouch=inCover;
  if(u.cover&&!inCover){skGo(u,u.cover[0],u.cover[1],u.supp>.5?6.5:5.8,dt);u.aiming=los;if(los){u.hd=turn(u.hd,a,dt*6)}}
  else if(!inCover&&(!los||d>w.rng*.95)){u.cover=null;skGo(u,t.x,t.y,5.4,dt);return}
  else if(inCover&&(!los||d>w.rng*1.05)){skMove(u,0,0,0,dt);u.waitT=(u.waitT||0)+dt;if(u.waitT>3){u.waitT=0;u.cover=null;u.coverT=0}return}
  else{skMove(u,0,0,0,dt);if(!inCover){u.strafeT-=dt;if(u.strafeT<=0){u.strafeT=.8+rnd()*1.4;u.strafe*=-1}skMove(u,-Math.sin(a)*u.strafe,Math.cos(a)*u.strafe,2.2,dt)}}
  if(!los)return;u.aiming=true;u.hd=turn(u.hd,a,dt*(u.kind==="boss"?7:5));
  // pinned down: keep your head low and shoot wild
  if(u.ammo<=0&&u.rel<=0){u.rel=w.rel;if(rnd()<.35)skBark(u,u.team==="us"?"Reloading!":"Cover me, I'm loading!")}
  else if(u.cool<=0&&u.rel<=0&&Math.abs(turn(0,a-u.hd,1))<.3&&d<w.rng&&!(u.supp>1.2&&rnd()<.7)){const tm=hyp(t.vx,t.vy)>2?1.5:1,sp=(w.sp[1]+rnd()*(w.sp[0]-w.sp[1])*(u.team==="us"?.5:1))*tm*(1+u.supp*.6);u.cool=w.cyc*(.85+rnd()*.5)*(1+u.supp*.4);skFire(u,u.hd,sp)}}

// ---------- drawing ----------
function drawSkirmish(){if(!SK.on)return;const k=CAM.z*EXP;
  for(const b of SK.bodies){if(b.gone)continue;const px=sx(b.x),py=sy(b.y);ctx.save();ctx.translate(px,py);ctx.fillStyle="rgba(90,20,16,.35)";ctx.beginPath();ctx.ellipse(0,0,k*.7,k*.32,.3,0,6.28);ctx.fill();ctx.rotate(b.id%2?1.45:-1.45);ctx.globalAlpha=.85;figure(0,-k*.2,0,b.look,0,false,k,false);ctx.restore()}
  const live=SK.u.filter(u=>!u.dead).sort((a,b)=>b.y-a.y);
  for(const u of live){const px=sx(u.x),py=sy(u.y);
    if(u.down){ctx.save();ctx.translate(px,py);ctx.rotate(1.3);figure(0,-k*.2,0,u.look,0,false,k,false);ctx.restore();ctx.fillStyle="#ffd56a";ctx.font="bold 11px Georgia,serif";ctx.textAlign="center";ctx.fillText(u.rev?`helping up… ${Math.round(u.rev/2*100)}%`:`${u.name} is down · ${Math.ceil(u.bleed)}s`,px,py-k*1.2);continue}
    const walk=hyp(u.vx,u.vy)>.4;
    if(u.team==="them"&&u.state==="idle"){}
    const cr=u.crouch||u===SK.me&&SK.inCover;if(cr){ctx.save();ctx.translate(px,py);ctx.scale(1,.74);figure(0,0,u.hd,u.look,u.walked*2.4,false,k,u===SK.me);ctx.restore()}else figure(px,py,u.hd,u.look,u.walked*2.4,walk,k,u===SK.me);
    if(cr){ctx.fillStyle=u.team==="us"?"rgba(143,191,106,.9)":"rgba(226,113,92,.9)";ctx.font=`bold ${Math.max(9,k*.45)}px Georgia,serif`;ctx.textAlign="center";ctx.fillText("⛉",px+k*.55,py-k*1.3)}
    if(u.hurt>0){ctx.fillStyle=`rgba(255,80,60,${u.hurt*2})`;ctx.beginPath();ctx.arc(px,py-k*.9,k*.55,0,6.28);ctx.fill()}
    // the weapon, held out in the aim direction (screen space: y flips)
    const w=WPN[u.wpn],ax=Math.cos(u.hd),ay=-Math.sin(u.hd),hx=px+ax*k*.18,hy=py-k*.78+ay*k*.1;ctx.strokeStyle=w.melee?"#5a3a1e":"#1d1611";ctx.lineWidth=Math.max(2,k*(w.melee?.09:.07));ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+ax*k*w.len,hy+ay*k*w.len*.6);ctx.stroke();if(u.wpn==="rifle"){ctx.strokeStyle="#6b4a2a";ctx.lineWidth=k*.1;ctx.beginPath();ctx.moveTo(hx-ax*k*.15,hy-ay*k*.09);ctx.lineTo(hx+ax*k*.35,hy+ay*k*.21);ctx.stroke()}
    // armband marks the side
    ctx.fillStyle=u.look.band||"#c9a24a";ctx.fillRect(px-k*.24,py-k*1.02,k*.12,k*.1);
    if(u!==SK.me&&u.hp<u.max){const w2=k*.9;ctx.fillStyle="rgba(0,0,0,.5)";ctx.fillRect(px-w2/2,py-k*2.05,w2,3);ctx.fillStyle=u.team==="us"?"#8fbf6a":"#e2715c";ctx.fillRect(px-w2/2,py-k*2.05,w2*Math.max(0,u.hp/u.max),3)}
    if(u.kind==="boss"||u.kind==="brute"||u.team==="us"&&u!==SK.me){ctx.font="italic 10px Georgia,serif";ctx.textAlign="center";ctx.fillStyle=u.team==="us"?"#ffe9b0":"#ffc0b0";ctx.strokeStyle="rgba(0,0,0,.6)";ctx.lineWidth=2.5;ctx.strokeText(u.name,px,py-k*2.15);ctx.fillText(u.name,px,py-k*2.15)}
    if(u.team==="them"&&u.state==="idle"){ctx.fillStyle="rgba(243,236,220,.7)";ctx.font="bold 11px Georgia,serif";ctx.textAlign="center";ctx.fillText("…",px,py-k*2)}}
  ctx.globalCompositeOperation="lighter";
  for(const f of SK.fx){const px=sx(f.x),py=sy(f.y);
    if(f.k==="tracer"){const a=1-f.t/.12;ctx.strokeStyle=`rgba(${f.c},${a})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(sx(f.x2),sy(f.y2));ctx.stroke()}
    else if(f.k==="flash"){const a=1-f.t/.25,r=k*.9*(1-f.t*2);if(r>0){const g=ctx.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(255,240,190,${a})`);g.addColorStop(1,"rgba(255,160,60,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,r,0,6.28);ctx.fill()}}
    else if(f.k==="spark"){ctx.fillStyle=`rgba(255,220,150,${1-f.t/.25})`;for(let i=0;i<4;i++){ctx.fillRect(px+Math.cos(i*1.7+f.x)*f.t*30,py+Math.sin(i*2.3+f.y)*f.t*30,2,2)}}}
  ctx.globalCompositeOperation="source-over";
  for(const f of SK.fx){const px=sx(f.x),py=sy(f.y)-k*.8;
    if(f.k==="blood"){ctx.fillStyle=`rgba(140,24,20,${.7*(1-f.t/.5)})`;for(let i=0;i<5;i++){const d=f.t*k*2*(.5+i*.2),a=-f.a+(i-2)*.3;ctx.beginPath();ctx.arc(px+Math.cos(a)*d,py+Math.sin(a)*d,k*.07,0,6.28);ctx.fill()}}
    else if(f.k==="num"){ctx.font="bold 12px Georgia,serif";ctx.textAlign="center";ctx.fillStyle=`rgba(255,235,200,${1-f.t/.8})`;ctx.strokeStyle=`rgba(0,0,0,${.6*(1-f.t/.8)})`;ctx.lineWidth=2.5;ctx.strokeText(f.txt,px,py-k*1.1-f.t*30);ctx.fillText(f.txt,px,py-k*1.1-f.t*30)}
    else if(f.k==="swing"){ctx.strokeStyle=`rgba(255,255,255,${.6*(1-f.t/.25)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(sx(f.x),sy(f.y)-k*.7,k*1.2,-f.a-.8,-f.a+.8);ctx.stroke()}}
  // powder smoke: 1889 cartridges are black powder, and every shot leaves a cloud
  for(const s of SK.smoke){const px=sx(s.x),py=sy(s.y)-k*.7,r=s.r*k,a=.42*(1-s.t/3.5);const g=ctx.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(225,222,215,${a})`);g.addColorStop(1,"rgba(225,222,215,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,r,0,6.28);ctx.fill()}
  // your aim: a cone that narrows as you steady
  const me=SK.me;if(skAlive(me)){const w=WPN[SK.me.wpn],mv=hyp(me.vx,me.vy)/5.6,sp=lerp(w.sp[1],w.sp[0],clamp(.25+mv*.75-(SK.steady||0),0,1))*D2R,px=sx(me.x),py=sy(me.y)-k*.75;
    // how far the shot would actually fly before a wall or tall cover stops it
    let reach=Math.min(40,w.rng);for(let s=1;s<reach;s+=.5){const x=me.x+Math.cos(me.hd)*s,y=me.y+Math.sin(me.hd)*s;const pr=propAt(x,y);if(bldAt(x,y)||pr&&pr.hi&&s>1.2){reach=s;break}}const L=reach*CAM.z,ok=me.rel<=0&&me.cool<=0,ca=Math.cos(-me.hd),sa=Math.sin(-me.hd);
    ctx.fillStyle=`rgba(255,213,106,${ok?.16+.14*(SK.steady||0):.06})`;ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,L,-me.hd-sp,-me.hd+sp);ctx.closePath();ctx.fill();
    ctx.lineCap="round";ctx.strokeStyle="rgba(0,0,0,.55)";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(px+ca*k*.6,py+sa*k*.6);ctx.lineTo(px+ca*L,py+sa*L);ctx.stroke();
    ctx.strokeStyle=ok?"#ffd56a":"rgba(255,213,106,.45)";ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.beginPath();ctx.moveTo(px+ca*k*.6,py+sa*k*.6);ctx.lineTo(px+ca*L,py+sa*L);ctx.stroke();ctx.setLineDash([]);
    // the reticle where it lands; red when it would hit someone
    const ex=px+ca*L,ey=py+sa*L,hit=SK.u.some(o=>o.team==="them"&&skAlive(o)&&(()=>{const rx=o.x-me.x,ry=o.y-me.y,t=rx*Math.cos(me.hd)+ry*Math.sin(me.hd);return t>0&&t<reach&&Math.abs(rx*Math.sin(me.hd)-ry*Math.cos(me.hd))<.5})());
    ctx.strokeStyle="rgba(0,0,0,.6)";ctx.lineWidth=4;ctx.beginPath();ctx.arc(ex,ey,9,0,6.28);ctx.stroke();ctx.strokeStyle=hit?"#ff6a4a":"#ffd56a";ctx.lineWidth=2;ctx.beginPath();ctx.arc(ex,ey,9,0,6.28);ctx.moveTo(ex-14,ey);ctx.lineTo(ex-5,ey);ctx.moveTo(ex+5,ey);ctx.lineTo(ex+14,ey);ctx.moveTo(ex,ey-14);ctx.lineTo(ex,ey-5);ctx.moveTo(ex,ey+5);ctx.lineTo(ex,ey+14);ctx.stroke()}
  if(SK.aimStick)skDrawAimStick();drawTurnPlan()}

// ---------- HUD and touch ----------
function skHud(build){const el=$("#skhud");if(!SK.on){el.style.display="none";return}el.style.display="block";const me=SK.me,w=WPN[SK.me.wpn],them=SK.u.filter(u=>u.team==="them"&&!u.dead).length;
  if(build||!el.dataset.b){el.dataset.b=1;el.innerHTML=`<div class="skme"><div class="vb hp"><span></span></div><b class="skn"></b><span class="ska"></span><span class="skc"></span></div><div class="skgoons"></div><div class="skfoe"></div>
    <div class="skbtns">${SK.turn.on?`<button data-k="go" class="go">Go ▸<em>␣</em></button><button data-k="steady">Steady</button>`:""}<button data-k="r">Reload<em>R</em></button><button data-k="q">Bandage<em>Q</em></button><button data-k="f">Hold<em>F</em></button>${SK.turn.on?"":`<button data-k=" ">Roll<em>␣</em></button>`}<button data-k="t">${SK.turn.on?"Real time":"Turns"}<em>T</em></button></div>`;
    el.querySelector(".skbtns").onclick=e=>{const b=e.target.closest("button[data-k]");if(b)skKey(b.dataset.k)}}
  el.querySelector(".hp span").style.width=`${Math.max(0,me.hp/me.max*100)}%`;el.querySelector(".skn").textContent=`${Math.max(0,Math.round(me.hp))} / ${me.max}`;
  el.querySelector(".ska").innerHTML=`${me.rel>0?`<i>reloading… ${me.rel.toFixed(1)}s</i>`:"▮".repeat(me.ammo)+`<span class="emp">${"▯".repeat(w.mag-me.ammo)}</span>`} · ✚${me.band}`;
  el.querySelector(".skgoons").innerHTML=SK.u.filter(u=>u.kind==="goon").map(u=>`<div class="${u.dead?"dead":u.down?"down":""}"><b>${u.name}</b><small>${WPN[u.wpn].n}</small><div class="vb hp"><span style="width:${u.dead?0:Math.max(0,u.hp/u.max*100)}%"></span></div></div>`).join("");
  el.querySelector(".skc").textContent=SK.inCover?`⛉ In cover behind the ${SK.cover.type.replace("steamcar","steam car").replace("crates","crate stack")}`:"";
  el.querySelector(".skfoe").textContent=SK.over?"":`Gravane Gang: ${them} left${SK.wave===2?" · Svarte-Ola is here":""}`;
  el.querySelector('[data-k="f"]').firstChild.textContent=SK.hold?"Follow":"Hold";const st=el.querySelector('[data-k="steady"]');if(st)st.classList.toggle("lit",!!SK.turn.steady);const g=el.querySelector('[data-k="go"]');if(g)g.firstChild.textContent=SK.turn.phase==="run"?"…":`Go ▸ (turn ${SK.turn.n})`}
function skKey(k){const me=SK.me;if(!SK.on||SK.over||!skAlive(me))return false;const TB=SK.turn;
  if(k==="t"){TB.on=!TB.on;TB.phase="plan";TB.t=0;TB.n=TB.n||1;toast(TB.on?"Turn mode: time stops until you act":"Real time");skHud(true);return true}
  if(TB.on&&(k===" "||k==="enter"||k==="go")){skGoTurn();return true}
  if(TB.on&&k==="steady"){TB.steady=!TB.steady;if(TB.steady)TB.move=null;return true}
  if(k==="r")skReload();else if(k==="q"){if(me.band>0&&me.hp<me.max&&!(me.healT>0)){me.band--;me.healT=1.5;toast("Bandaging…")}}
  else if(k==="f"){SK.hold=!SK.hold;for(const u of SK.u)if(u.kind==="goon")u.holdAt=[u.x,u.y];skBark(SK.u.find(u=>u.kind==="goon"&&skAlive(u)),SK.hold?"Holding here.":"Right behind you.")}
  else if(k===" "){if(!me.roll&&!(me.rollCd>SK.t)){const I=moveInput();me.roll={t:0,a:I.ml>.1?Math.atan2(I.my,I.mx):me.hd};me.rollCd=SK.t+.7;sfx("scrape")}}else return false;return true}
function aimStickPos(){const R=clamp(Math.min(VW,VH)*.15,52,80);return {R,x:VW-R-26,y:VH-R-70}}
function skPointerDown(e){if(!SK.on)return false;if(SK.over)return true;if(SK.turn.on){if(SK.turn.phase==="plan"&&e.button!==2)skTurnTap(e.clientX,e.clientY);return true}
  if(e.pointerType==="touch"||e.pointerType==="pen"){MV.touch=true;const p=stickPos();if(hyp(e.clientX-p.x,e.clientY-p.y)<p.R*1.9){MV.stick=e.pointerId;MV.sx=p.x;MV.sy=p.y;MV.kx=e.clientX;MV.ky=e.clientY;const now=performance.now();if(now-MV.lastTap<320)skKey(" ");MV.downT=now;return true}
    const q=aimStickPos();if(hyp(e.clientX-q.x,e.clientY-q.y)<q.R*1.6){SK.aimStick={id:e.pointerId,x:e.clientX,y:e.clientY,a:SK.me.hd,far:false,t0:performance.now()};return true}return true}
  if(e.button===0){SK.fire=true}else if(e.button===2)SK.rmb=true;return true}
function skPointerMove(e){if(!SK.on)return false;SK.mx=e.clientX;SK.my=e.clientY;MV.touch=MV.touch&&e.pointerType!=="mouse";
  if(e.pointerId===MV.stick){MV.kx=e.clientX;MV.ky=e.clientY}if(SK.aimStick&&e.pointerId===SK.aimStick.id){const q=aimStickPos(),dx=e.clientX-q.x,dy=e.clientY-q.y;SK.aimStick.x=e.clientX;SK.aimStick.y=e.clientY;if(hyp(dx,dy)>q.R*.22){SK.aimStick.a=Math.atan2(-dy,dx);SK.aimStick.far=true}}return true}
function skPointerUp(e){if(!SK.on)return false;if(e.pointerId===MV.stick){MV.stick=null;if(performance.now()-MV.downT<220)MV.lastTap=performance.now()}
  if(SK.aimStick&&e.pointerId===SK.aimStick.id){const s=SK.aimStick;SK.aimStick=null;SK.fire=true}
  if(e.pointerType==="mouse"){if(e.button===2)SK.rmb=false}return true}
function skDrawAimStick(){}
function drawSkSticks(){if(!SK.on||!MV.touch||SK.over||SK.turn.on)return;const q=aimStickPos(),on=!!SK.aimStick;ctx.save();ctx.fillStyle=on?"rgba(255,213,106,.22)":"rgba(243,236,220,.14)";ctx.strokeStyle="rgba(255,213,106,.6)";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q.x,q.y,q.R,0,6.283);ctx.fill();ctx.stroke();
  let kx=q.x,ky=q.y;if(on){const dx=SK.aimStick.x-q.x,dy=SK.aimStick.y-q.y,l=hyp(dx,dy),c=Math.min(l,q.R*.8);if(l>0){kx+=dx/l*c;ky+=dy/l*c}}
  ctx.fillStyle="#ffd56a";ctx.beginPath();ctx.arc(kx,ky,q.R*.36,0,6.283);ctx.fill();ctx.strokeStyle="#2b2219";ctx.stroke();ctx.font="600 9px Georgia,serif";ctx.textAlign="center";ctx.fillStyle="rgba(243,236,220,.85)";ctx.fillText("AIM · LET GO TO FIRE",q.x,q.y+q.R+13);ctx.restore()}
function skPad(){const g=padPoll&&!PAD_BLOCKED&&navigator.getGamepads?[...(navigator.getGamepads()||[])].find(x=>x&&x.connected):null;if(!g){SK.padAim=null;return}const rx=g.axes[2]||0,ry=g.axes[3]||0;SK.padAim=hyp(rx,ry)>.3?Math.atan2(-ry,rx):null;
  const b=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.35));const pr=i=>{const v=b(i),w=SK["pb"+i];SK["pb"+i]=v;return v&&!w};if(pr(7))SK.fire=true;SK.rmb=b(6);if(pr(2))skKey("r");if(pr(3))skKey("q");if(pr(1))skKey("f");if(pr(0))skKey(" ")}
