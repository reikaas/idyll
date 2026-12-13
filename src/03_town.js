/* ================= STATE & START-UP ================= */
const MK=1/7.5;           // motion runs slower than the clock, so walking a street doesn't take a blink
const DAY=86400,START_T=4.5*3600;
const WEEKDAY=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
let S=null;               // everything that is saved
const W={people:[],veh:[],plc:{},shoals:[],npcShips:[],air:null,fx:[],qN:[]};
const P=id=>W.plc[id];
const hourOf=t=>(t%DAY)/3600,dayOf=t=>Math.floor(t/DAY);
function dateStr(t){const d=dayOf(t),dt=new Date(1889,9,1+d);return `${WEEKDAY[(d+1)%7]} ${dt.getDate()} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][dt.getMonth()]} ${dt.getFullYear()}`}
const clockStr=t=>{const h=Math.floor(hourOf(t)),m=Math.floor((t%3600)/60);return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`};
const kr=v=>`${Math.round(v).toLocaleString("en-US")} kr`;

function setupPlaces(){
  const used=new Set();
  for(const p0 of PLACES){const p=Object.assign({},p0);
    // snap to a real building nearby (biggest within 60 m) unless it's an open space
    if(!["leisure","market","farm","light","fence"].includes(p.kind)||p.id==="fiske"||p.id==="tangen"||p.id==="voie"||p.id==="flekk"){const c=bldNear(p.x,p.y,70).filter(b=>!used.has(b.i)&&b.area>60).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y));if(c[0]){p.b=c[0];used.add(c[0].i);p.x=c[0].x;p.y=c[0].y}}
    const n=nearestNode(p.x,p.y);p.node=n?n.i:0;
    if(p.qx!==undefined){const q=nearestWater(p.qx,p.qy,10);p.qx=q[0];p.qy=q[1];const qn=nearestNode(p.qx,p.qy);p.qnode=qn?qn.i:p.node}
    W.plc[p.id]=p}
  W.plotList=Object.values(W.plc).filter(p=>p.kind==="plot");
}
function newMarkets(){return{
  fiske:{n:"Fiskebrygga",goods:{fish:{stock:90,target:90,cons:70}}},
  torvet:{n:"Torvet",goods:{fish:{stock:25,target:25,cons:18},smoked:{stock:30,target:30,cons:26},klipp:{stock:25,target:25,cons:16},cans:{stock:40,target:40,cons:22}}},
  voie:{n:"Voie fish buyer",mult:1.12,goods:{fish:{stock:30,target:30,cons:22}}},
  flekk:{n:"Flekkerøy fish buyer",mult:1.18,goods:{fish:{stock:24,target:24,cons:18}}},
  tangen:{n:"Tangen coal quay",goods:{coal:{stock:260,target:260,imp:140},timber:{stock:220,target:220,imp:110},salt:{stock:120,target:120,imp:60},tin:{stock:80,target:80,imp:40}}},
}}
const SHOALPTS=[[470,-560,"Østerhavna"],[430,-900,"Bendiksbukta"],[1100,-520,"off Tangen"],[760,-1180,"Kjerregårdsbukta"],[-420,-1050,"Vesterhavna"],[1500,-900,"Kuholmen deeps"],[100,-1300,"Flisebukta"],[1000,-2200,"Kristiansandsfjorden"],[-700,-3650,"Steinsundet"],[3200,-4300,"off Dvergsøya"],[2000,-5100,"Kinnskjæret"],[-1300,-5650,"Kjerregårdsbukta"],[100,-8800,"south of Flekkerøy"],[3500,-8700,"Oksøy banks"],[-4000,-7900,"Vågsbygd skerries"],[5800,-6000,"Kalvøy grounds"]];
function setupShoals(){W.shoals=SHOALPTS.map(([x,y,n],i)=>{const q=nearestWater(x,y,24);return {i,n,x:q[0],y:q[1],ax:q[0],ay:q[1],r:60+i%3*15,d:1,max:1+(i%3)*.25,ph:rnd()*6}})}

function newGame(){
  RND=mulberry(1889);
  S={v:2,t:7*3600,money:4,me:null,ev:{},rep:0,title:0,speed:1,boats:[],biz:{},contracts:[],cid:1,log:[],hires:{},mk:newMarkets(),weather:"fair",wx:{w:"fair",wind:4,dir:220},
     rivals:{wer:{money:2600},tid:{money:2400}},robbed:{},obj:0,stats:{fishSold:0,earned:0,spent:0,contracts:0,day:{in:0,out:0}},bid:1,sold:{},seenTip:{}};
  for(const p of W.plotList)S.biz[p.id]={owner:p.owner||null,stock:{},prog:0,auto:{buy:false,sell:false},workers:[],cart:null};
  // rivals start with fishing smacks and a business each
  const add=(type,owner,home,name)=>{const b=makeBoat(type,owner,home,name);S.boats.push(b);return b};
  const jens=add("launch","npc","gjeste","Måken");S.flag=null;
  for(const [o,n] of [["wer","Wergeland I"],["wer","Fremad"],["tid","Tidemand"],["tid","Haabet"]]){const b=add("smack",o,"fiske",n);b.routine="fish"}
  for(let i=0;i<9;i++){const b=add(i<6?"launch":"smack","npc",i%3===0?"gjeste":"fiske",BOATNAMES[(i+3)%BOATNAMES.length]);b.routine="fish"}
  for(const id of ["p_smoke2","p_salt2"]){const bz=S.biz[id];bz.auto={buy:true,sell:true};bz.stock={fish:20,timber:10,salt:10}}
  newDayContracts();
}
function makeBoat(type,owner,home,name){const T=BOATS[type],h=P(home);
  // spread moored boats along the quay
  const sp=berthSpot(h.qx,h.qy,T.len,T.beam,S.boats.concat(W.moor||[]))||{x:h.qx,y:h.qy,h:0};const off=[sp.x,sp.y];
  return {id:S.bid++,type,owner,name,home,x:off[0],y:off[1],h:sp.h,v:0,thr:0,rud:0,cargo:{},state:"moored",at:home,path:null,dest:null,routine:null,crew:0,
    berth:off,manual:false,sellTo:"fiske",hold:0,fishT:0,log:"",wake:[],smoke:0,dmg:0}}

/* ================= PEOPLE ================= */
const TOWNR=[-750,1950,-1450,1550];const inTown=(x,y)=>x>TOWNR[0]&&x<TOWNR[1]&&y>TOWNR[2]&&y<TOWNR[3];let TOWNC=-1,TOWNNODES=[];
function homeBuildings(){const used=new Set(Object.values(W.plc).map(p=>p.b));return BLD.filter(b=>b.area>=40&&b.area<=700&&!used.has(b)&&inTown(b.x,b.y)&&b.y>-1250&&!b.tag)}
function setupPeople(){
  RND=mulberry(4321);W.people=[];TOWNC=COMP[P("lodge").node];TOWNNODES=NODES.filter(n=>WALKOK[n.i]&&COMP[n.i]===TOWNC).map(n=>n.i);
  const homes=homeBuildings();const shops=BLD.filter(b=>!b.gone&&!b.tag&&b.x>-450&&b.x<350&&b.y>-350&&b.y<420&&b.area>80);
  const mk=(kind,place,start,end,extra)=>{const fem=rnd()<(kind==="fisher"||kind==="dock"||kind==="yard"?.06:.5);let b=pick(homes),hn=nearestNode(b.x,b.y,false,TOWNC);for(let t=0;t<6&&(!hn||hyp(hn.x-b.x,hn.y-b.y)>80);t++){b=pick(homes);hn=nearestNode(b.x,b.y,false,TOWNC)}
    const p={id:W.people.length,name:`${pick(FIRST.slice(fem?20:0,fem?40:20))} ${pick(LASTN)}`,fem,kind,home:b.i,homeN:hn.i,x:hn.x,y:hn.y,state:"in",where:"home",
      job:{kind,place,start,end},atN:hn.i,skill:1+Math.floor(rnd()*3),wage:3+Math.floor(rnd()*3),path:null,pi:0,off:Math.floor(rnd()*50)-20,emp:null,next:0,lane:rnd()<.5?-1:1,spd:.85+rnd()*.35,eve:null};
    Object.assign(p,extra||{});W.people.push(p);return p};
  // crews for the fishing boats (rivals and independents)
  for(const b of S.boats)if(b.owner!=="you"){for(let k=0;k<BOATS[b.type].crew;k++){const p=mk("fisher","boat:"+b.id,4.8,15.5);p.emp=b.owner;p.boat=b.id}}
  for(let i=0;i<30;i++)mk("dock","tangen",6,17);
  for(let i=0;i<16;i++)mk("vendor","fiske",5.5,15);
  for(let i=0;i<26;i++)mk("vendor","torvet",7.5,17);
  for(let i=0;i<8;i++)mk("clerk","office",8,16);
  for(let i=0;i<4;i++)mk("server","kettle",11,23);
  for(let i=0;i<30;i++)mk("yard","yard",6.5,17.5);
  for(let i=0;i<16;i++)mk("dock","silo",6,17);
  for(const id of ["p_smoke2","p_salt2"]){for(let i=0;i<3;i++){const p=mk("worker","biz:"+id,6.5,17.5);p.emp=S.biz[id].owner;S.biz[id].workers.push(p.id)}}
  for(let i=0;i<140;i++){const b=pick(shops);const p=mk("shop","bld:"+b.i,8+rnd(),17+rnd()*2);p.shopB=b.i}
  for(let i=0;i<70;i++){const p=mk("seeker",null,0,0);p.wage=3+Math.floor(rnd()*2)}
  for(let i=0;i<170;i++)mk("home",null,0,0);
  for(const p of W.people)giveTraits(p);
  RND=mulberry(Date.now()%100000);
}
function placeNode(ref){if(!ref)return null;const [k,v]=ref.split(":");if(!v)return P(ref)?P(ref).node:null;
  if(k==="boat"){const b=boatById(+v);if(!b)return null;return P(b.home).qnode}
  if(k==="biz")return P(v).node;if(k==="bld"){const b=BLD[+v],n=nearestNode(b.x,b.y);return n?n.i:null}return null}
const placeName=ref=>{if(!ref)return "home";const [k,v]=ref.split(":");if(!v)return P(ref)?P(ref).n:ref;if(k==="boat"){const b=boatById(+v);return b?`the ${b.name}`:"the quay"}if(k==="biz")return P(v).n;return "a shop in Kvadraturen"};
const isSunday=t=>(dayOf(t)+1)%7===6;
// a random street corner within a short walk of home
function strollNode(p,seed){const h=NODES[p.homeN],L=TOWNNODES;for(let k=0;k<20;k++){const i=L[((p.id*7919+seed*104729+k*31)>>>0)%L.length],n=NODES[i];if(hyp(n.x-h.x,n.y-h.y)<650)return i}return p.homeN}
// where should this person be right now?
function want(p,t){
  const h=hourOf(t)+p.off/60,sun=isSunday(t),j=p.job,day=dayOf(t);
  const working=j.place&&!sun&&h>=j.start&&h<j.end&&!(p.kind==="fisher"&&p.done===day);
  if(working){
    if(p.kind==="fisher"||p.kind==="crew"){const b=boatById(p.boat);if(!b)return {node:p.homeN,stay:"in",what:"home"};return {node:P(b.home).qnode,stay:"board",what:`crewing the ${b.name}`}}
    return {node:placeNode(j.place),stay:"in",what:`working at ${placeName(j.place)}`};}
  if(sun&&h>=9.6&&h<11.8&&p.id%3!==0)return {node:P("church").node,stay:"in",what:"at church"};
  if(h>=22.3||h<5)return {node:p.homeN,stay:"in",what:"asleep"};
  // evenings and free days
  if(p.eveDay!==day){p.eveDay=day;const r=rnd();p.eve=r<.24?"kettle":r<.3&&S.biz.p_tav1.owner?"p_tav1":r<.42?"park":r<.52?"beach":r<.6?"torvet":r<.64?"fiske":null}
  const free=(!j.place||sun)&&h>=8&&h<20;
  if(free){const slot=Math.floor(h/1.5),r=((p.id*2654435761+slot*40503+day*977)>>>0)%100;
    if(r<38)return {node:strollNode(p,slot+day*16),stay:"loiter",what:"out for a walk"};
    const opts=["torvet","fiske","beach","church","park","park"];const o=opts[r%6];if(r<80&&!(o==="church"&&!sun))return {node:P(o).node,stay:o==="beach"||o==="torvet"||o==="fiske"||o==="park"?"loiter":"in",what:`at ${P(o).n}`}}
  if(h>=18&&h<22.3&&p.eve){const pl=P(p.eve);return {node:pl.node,stay:pl.kind==="leisure"||p.eve==="fiske"?"loiter":"in",what:`at ${pl.n}`}}
  return {node:p.homeN,stay:"in",what:"at home"}}
function peopleStep(gdt){
  const t=S.t;let budget=16;
  for(const p of W.people){
    if(p.state==="aboard"||p.state==="follow")continue;
    if(t>=p.next&&p.state!=="walk"){p.next=t+600+((p.id*37)%300);
      const w=want(p,t);p.doing=w.what;
      if(w.stay==="board"&&p.state==="loiter"&&p.atN===w.node){p.goal=w;arrive(p)}
      else if(w.node!=null&&(w.node!==p.atN||p.state==="walk")&&budget>0){const from=p.atN!=null?p.atN:nearestNode(p.x,p.y).i;const path=streetPath(from,w.node,false);budget--;
        if(path&&path.length>1){p.path=path;p.pi=0;p.state="walk";p.goal=w}else{p.atN=w.node;p.state=w.stay==="loiter"?"loiter":"in";p.goal=w;arrive(p)}}
      else if(budget<=0)p.next=t+30}
    if(p.state==="walk"){let d=1.35*p.spd*gdt*MK;
      while(d>0&&p.path){const n=NODES[p.path[p.pi+1]];if(!n){p.atN=p.path[p.pi];p.path=null;p.state=p.goal.stay==="loiter"?"loiter":"in";arrive(p);break}
        const dx=n.x-p.x,dy=n.y-p.y,L=hyp(dx,dy);if(L<=d){p.x=n.x;p.y=n.y;d-=L;p.pi++;p.hd=Math.atan2(dy,dx)}else{p.x+=dx/L*d;p.y+=dy/L*d;p.hd=Math.atan2(dy,dx);d=0}}}
    else if(p.state==="loiter"){p.lt=(p.lt||0)+gdt*MK;if(p.lt>8){p.lt=0;const n=NODES[p.atN];p.tx=n.x+(rnd()-.5)*30;p.ty=n.y+(rnd()-.5)*30}
      if(p.tx!==undefined){const dx=p.tx-p.x,dy=p.ty-p.y,L=hyp(dx,dy);if(L>.5){const s=Math.min(L,.6*gdt*MK);p.x+=dx/L*s;p.y+=dy/L*s;p.hd=Math.atan2(dy,dx)}}}
  }}
function arrive(p){const g=p.goal;if(!g)return;
  if(g.stay==="board"){const b=boatById(p.boat);if(b&&b.state==="moored"&&b.at===b.home&&hyp(b.x-P(b.home).qx,b.y-P(b.home).qy)<120){p.state="aboard";b.crew=(b.crew||0)+1}else p.state="loiter"}}
function disembark(b){if(!b.crew)return;const q=P(b.home);for(const p of W.people)if(p.boat===b.id&&p.state==="aboard"){p.state="loiter";p.x=q.qx;p.y=q.qy;const n=nearestNode(q.qx,q.qy);p.atN=n.i;p.x=n.x;p.y=n.y;p.done=dayOf(S.t);p.next=S.t+300}b.crew=0}
const boatById=id=>S.boats.find(b=>b.id===id);
// moved people board with their boat if it's leaving with them waiting on the quay
function boardWaiting(b){const q=P(b.home);for(const p of W.people)if(p.boat===b.id&&p.state==="loiter"&&hyp(p.x-q.qx,p.y-q.qy)<140){p.state="aboard";b.crew++}}

/* ================= TRAFFIC ================= */
const VEH={cart:{n:"Horse cart",v:2.2,len:6.2,w:1.8,col:"#6b4a2b"},wagon:{n:"Steam lorry",v:4.2,len:5.5,w:2.1,col:"#4b4f55",smoke:1},cab:{n:"Steam cab",v:5.2,len:4.2,w:1.9,col:"#2c2c34",smoke:1},
  tram:{n:"Steam tram",v:4,len:11,w:2.5,col:"#7a3b22",smoke:1},bike:{n:"Velocipede",v:3.3,len:1.8,w:.6,col:"#222"}};
const CARNODES=()=>NODES.filter(n=>CAROK[n.i]&&COMP[n.i]===TOWNC);
function setupTraffic(){W.veh=[];const cn=CARNODES();W.carNodes=cn;
  for(let i=0;i<80;i++){const kind=i<30?"cart":i<48?"wagon":i<64?"cab":"bike";const n=pick(cn);W.veh.push({id:i,kind,x:n.x,y:n.y,at:n.i,path:null,pi:0,v:0,h:0,wait:rnd()*600})}
  // two steam trams shuttle between Kvadraturen and Lund
  const a=nearestNode(-320,80,true),b=nearestNode(1000,900,true);if(a&&b){const path=streetPath(a.i,b.i,true);if(path)for(let k=0;k<2;k++)W.veh.push({id:100+k,kind:"tram",x:a.x,y:a.y,at:a.i,line:[a.i,b.i],path:k?path.slice().reverse():path,pi:0,v:0,h:0,wait:k*900})}}
function vehStep(gdt){const h=hourOf(S.t);const busy=h>6&&h<20?1:h>5&&h<23?.45:.12;
  for(const v of W.veh){const T=VEH[v.kind];
    if(!v.path){v.wait-=gdt;if(v.wait>0)continue;
      if(v.task){finishCartLeg(v);continue}
      if(v.kind==="tram"){const to=v.at===v.line[0]?v.line[1]:v.line[0];v.path=streetPath(v.at,to,true);v.pi=0;v.wait=0;continue}
      if(rnd()>busy){v.wait=900;v.hidden=true;continue}v.hidden=false;
      const to=pick(W.carNodes);v.path=streetPath(v.at,to.i,true);v.pi=0;if(!v.path)v.wait=60;continue}
    // keep a gap to whoever is ahead in the same lane
    let lim=T.v;for(const o of W.veh){if(o===v||o.hidden||o.gone||!o.path&&o.kind!=="tram")continue;const dx=o.x-v.x,dy=o.y-v.y,d=hyp(dx,dy);if(d>14*VSC||d<.01)continue;
      const fx=Math.cos(v.h),fy=Math.sin(v.h),ahead=dx*fx+dy*fy,side=Math.abs(-dx*fy+dy*fx);if(ahead>0&&side<2.6*VSC&&Math.cos(o.h-v.h)>.3)lim=Math.min(lim,Math.max(0,(ahead-T.len*VSC-2)*.5))}
    v.v+=(lim-v.v)*Math.min(1,gdt*MK*1.5);let d=v.v*gdt*MK;
    while(d>0&&v.path){const n=NODES[v.path[v.pi+1]];if(!n){v.at=v.path[v.pi];v.path=null;v.wait=v.kind==="tram"?600:120+rnd()*1500;break}
      const dx=n.x-v.x,dy=n.y-v.y,L=hyp(dx,dy);if(L>.01)v.h=Math.atan2(dy,dx);if(L<=d){v.x=n.x;v.y=n.y;d-=L;v.pi++}else{v.x+=dx/L*d;v.y+=dy/L*d;d=0}}
  }
  W.veh=W.veh.filter(v=>!v.gone)}
// supply carts: a business sends a cart to market to buy inputs or sell its goods
function sendCart(bizId,task){const pl=P(bizId),bz=S.biz[bizId];if(bz.cart)return false;const from=nearestNode(pl.x,pl.y,true);const mk=P(task.market),to=nearestNode(mk.x,mk.y,true);if(!from||!to)return false;
  const path=streetPath(from.i,to.i,true);if(!path)return false;
  const v={id:1000+Math.floor(rnd()*1e6),kind:"cart",owner:bz.owner,x:from.x,y:from.y,at:from.i,path,pi:0,v:0,h:0,wait:0,task:Object.assign({biz:bizId,leg:"out",home:from.i},task),load:task.load||{}};
  W.veh.push(v);bz.cart=v.id;return true}
function finishCartLeg(v){const t=v.task,bz=S.biz[t.biz];if(!bz){v.gone=true;return}
  if(t.leg==="out"){const m=S.mk[t.market]||null;const owner=bz.owner;
    if(t.type==="buy"&&m){for(const [g,q] of Object.entries(t.want)){let n=0;while(n<q&&m.goods[g].stock>1){const pr=buyPrice(m,g);if(!pay(owner,pr,"supplies"))break;m.goods[g].stock--;n++}v.load[g]=(v.load[g]||0)+n}}
    if(t.type==="sell"&&m){for(const [g,q] of Object.entries(v.load)){for(let i=0;i<q;i++){const pr=sellPrice(m,g);earn(owner,pr,"sales");m.goods[g].stock++}if(owner==="you"&&g==="smoked")S.sold.smoked=(S.sold.smoked||0)+q}v.load={}}
    if(t.type==="deliver"){const c=S.contracts.find(c=>c.id===t.contract);if(c){const q=Math.min(v.load[c.good]||0,c.qty-c.got);c.got+=q;v.load[c.good]-=q;checkContract(c)}}
    pay(owner,3,"carter");t.leg="back";v.path=streetPath(v.at,t.home,true);v.pi=0;if(!v.path)finishCartLeg(v)}
  else{for(const [g,q] of Object.entries(v.load))if(q>0)bz.stock[g]=(bz.stock[g]||0)+q;v.load={};bz.cart=null;v.task=null;v.gone=true}}
/* ---------- passers-by: extra walkers and wagons spawned around the camera so streets feel alive ---------- */
let AMBID=5000;
function ambStep(gdt){if(!W.amb)W.amb=[];const h=hourOf(S.t),busy=h>=7&&h<19?1:h>=19&&h<23?.55:h>=5.5&&h<7?.4:h<1.5||h>=23?.25:.08;
  const x0=wx(-150),x1=wx(VW+150),y0=wy(VH+150),y1=wy(-150),vis=(x,y)=>x>wx(0)&&x<wx(VW)&&y>wy(VH)&&y<wy(0);
  W.amb=W.amb.filter(a=>a.x>x0-150&&a.x<x1+150&&a.y>y0-150&&a.y<y1+150);
  if(CAM.z<2){W.amb.length=0;return}
  const area=(x1-x0)*(y1-y0)/10000,wantP=Math.round(Math.min(60,area*1.6*busy)),wantV=Math.round(Math.min(10,area*.22*busy));
  const nP=W.amb.filter(a=>!a.veh).length,nV=W.amb.length-nP;
  for(let tries=0;tries<6&&(nP<wantP||nV<wantV);tries++){const veh=nV<wantV&&(nP>=wantP||rnd()<.3);
    const x=x0+rnd()*(x1-x0),y=y0+rnd()*(y1-y0);const n=nearestNode(x,y,veh);if(!n||hyp(n.x-x,n.y-y)>60)continue;if(vis(n.x,n.y)&&W.amb.length>4)continue;
    const id=AMBID++;const lateN=hourOf(S.t)>=21||hourOf(S.t)<2;const kind=veh?pick(["cart","cart","wagon","cab","bike"]):pick(["home","home","shop","seeker","dock","vendor","clerk","fisher","worker"]);
    const A={id,veh,kind,fem:!veh&&rnd()<.45,x:n.x,y:n.y,at:n.i,prev:-1,to:null,spd:.8+rnd()*.4,lane:rnd()<.5?-1:1,hd:0,h:0,v:0,state:"walk"};if(!veh){giveTraits(A);if(lateN&&rnd()<.5&&!A.traits.includes("drunk"))A.traits.push("drunk")}W.amb.push(A);if(veh)break}
  for(const a of W.amb){if(a.to===null){const es=NODES[a.at].e.filter(e=>(!a.veh||e.car)&&e.to!==a.prev);const e=es.length?pick(es):NODES[a.at].e[0];if(!e){a.gone=true;continue}a.to=e.to}
    const n=NODES[a.to],dx=n.x-a.x,dy=n.y-a.y,L=hyp(dx,dy);const sp=(a.veh?VEH[a.kind].v:1.3)*a.spd*gdt*MK;a.v=(a.veh?VEH[a.kind].v:1.3)*a.spd;
    if(L>.01){a.hd=a.h=Math.atan2(dy,dx)}if(L<=sp){a.x=n.x;a.y=n.y;a.prev=a.at;a.at=a.to;a.to=null}else{a.x+=dx/L*sp;a.y+=dy/L*sp}}
  W.amb=W.amb.filter(a=>!a.gone)}

/* ---------- boats lying at their moorings all around town: the river, Gravane, the villages ---------- */
const MOOR_SEEDS=[[480,100,4],[470,260,4],[520,430,4],[560,620,3],[660,160,3],[705,340,3],[-20,-505,5],[40,-470,3],[300,-330,4],[380,-470,4],[600,-90,3],[-250,-560,3],[200,-700,3],[-160,-520,3],
  ["voie",5],["flekk",5],["dverg",5],["tommer",4],["kongs",3],["landing",2],["cove",2],["silo",2]];
function setupMoorings(){const r=mulberry(77);W.moor=[];const types=["faering","sjekte","sjekte","sloop","launch","faering","sjekte"];
  for(const sd of MOOR_SEEDS){const [x,y,n]=typeof sd[0]==="string"?[P(sd[0]).qx,P(sd[0]).qy,sd[1]]:sd;for(let i=0;i<n;i++){const type=types[Math.floor(r()*types.length)],T=BOATS[type];
    const sp=berthSpot(x+(r()-.5)*40,y+(r()-.5)*40,T.len,T.beam,W.moor.concat(S.boats));if(!sp)continue;W.moor.push({id:-2000-W.moor.length,type,owner:"npc",name:pick(BOATNAMES),x:sp.x,y:sp.y,h:sp.h,v:0,state:"moored",wake:[],cargo:{},len:T.len,ship:true,deco:true})}}}
