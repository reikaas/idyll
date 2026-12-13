/* ================= STREET FURNITURE AND COVER =================
   Parked carts, wagons and steam cars along the kerbs, ash bins and barrels by the walls, fish boxes and nets on the quays.
   Everything blocks your feet; tall things (wagons, cars, stacked crates) stop bullets and sight, low things (barrels, bins,
   boxes) shelter whoever crouches right behind them. */
const PROPS=[],PCELL=24,PGRID=new Map();
const PT={
  steamcar:{w:4.4,h:1.9,hi:true,col:"#2f4a3a"},lorry:{w:6.2,h:2.3,hi:true,col:"#5a3a24"},wagon:{w:4.6,h:2,hi:true,col:"#7a5a34"},cart:{w:2.6,h:1.3,hi:false,col:"#8a6a42"},
  crates:{w:1.5,h:1.5,hi:true,col:"#a07a48"},crate:{w:1.1,h:1.1,hi:false,col:"#a8824e"},barrel:{r:.38,hi:false,col:"#6a4a2a"},bin:{r:.32,hi:false,col:"#4a4f52"},
  fishbox:{w:1.4,h:.9,hi:false,col:"#9a8a6a"},stall:{w:3,h:1.6,hi:false,col:"#8a6a42"},nets:{r:.8,hi:false,soft:true,col:"#6a5a3a"},bench:{w:1.8,h:.5,hi:false,soft:true,col:"#6b5236"},pump:{r:.25,hi:false,col:"#3a4044"}};
function addProp(type,x,y,a){const T=PT[type],p={type,x,y,a:a||0,hi:T.hi,soft:!!T.soft};if(T.r){p.r=T.r}else{p.w=T.w;p.h=T.h;const c=Math.cos(p.a),s=Math.sin(p.a);p.p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*T.w/2*c-v*T.h/2*s,y+u*T.w/2*s+v*T.h/2*c])}
  // never on water, in a house, or on top of another prop
  const pts=p.p||[[x+p.r,y],[x-p.r,y],[x,y+p.r],[x,y-p.r]];const stilts=type==="shed"||type==="shedw"||type==="hjell";for(const [px,py] of pts.concat([[x,y]]))if(isWater(px,py)&&!onPier(px,py)&&!(stilts&&!isWater(x,y))||bldAt(px,py))return null;if(propNear(x,y,(p.r||Math.max(p.w,p.h)/2)+.6).length)return null;
  p.i=PROPS.length;PROPS.push(p);const r=p.r||Math.max(p.w,p.h)/2;for(let cx=Math.floor((x-r)/PCELL);cx<=Math.floor((x+r)/PCELL);cx++)for(let cy=Math.floor((y-r)/PCELL);cy<=Math.floor((y+r)/PCELL);cy++){const k=cx+","+cy;if(!PGRID.has(k))PGRID.set(k,[]);PGRID.get(k).push(p)}return p}
function propNear(x,y,r){const out=[],seen=new Set();for(let cx=Math.floor((x-r)/PCELL);cx<=Math.floor((x+r)/PCELL);cx++)for(let cy=Math.floor((y-r)/PCELL);cy<=Math.floor((y+r)/PCELL);cy++){const L=PGRID.get(cx+","+cy);if(!L)continue;for(const p of L){if(seen.has(p))continue;seen.add(p);const pr=p.r||Math.max(p.w,p.h)/2;if(hyp(p.x-x,p.y-y)<r+pr)out.push(p)}}return out}
function inProp(p,x,y,pad){pad=pad||0;if(p.r)return hyp(x-p.x,y-p.y)<p.r+pad;const c=Math.cos(-p.a),s=Math.sin(-p.a),u=(x-p.x)*c-(y-p.y)*s,v=(x-p.x)*s+(y-p.y)*c;return Math.abs(u)<p.w/2+pad&&Math.abs(v)<p.h/2+pad}
function propAt(x,y,pad){const L=PGRID.get(Math.floor(x/PCELL)+","+Math.floor(y/PCELL));if(!L)return null;for(const p of L)if(!p.soft&&inProp(p,x,y,pad))return p;return null}
// how far a street runs clear to one side before the first wall
function kerb(x,y,nx,ny){for(let d=1;d<14;d+=.5){if(bldAt(x+nx*d,y+ny*d)||isWater(x+nx*d,y+ny*d))return d}return 14}
const PROP_R=1400,PROP_C=[120,-150];// props only in and around the old town, to keep start-up quick
function setupProps(){const r=mulberry(1889),done=new Set(),pick2=a=>a[Math.floor(r()*a.length)];
  for(const n of NODES){if(!inTown(n.x,n.y)||hyp(n.x-PROP_C[0],n.y-PROP_C[1])>PROP_R)continue;for(const e of n.e){const m=NODES[e.to];if(m.i<n.i||e.cls==="park"||n.park||m.park)continue;const k=n.i+"-"+m.i;if(done.has(k))continue;done.add(k);
    const L=hyp(m.x-n.x,m.y-n.y);if(L<14)continue;const ux=(m.x-n.x)/L,uy=(m.y-n.y)/L,a=Math.atan2(uy,ux);
    for(let d=6;d<L-6;d+=4+r()*7){const x=n.x+ux*d,y=n.y+uy*d;
      for(const side of [1,-1]){const nx=-uy*side,ny=ux*side,kb=kerb(x,y,nx,ny),q=r();
        if(kb>=6.5&&q<.24){const t=pick2(e.car?["steamcar","steamcar","wagon","cart","lorry"]:["cart","wagon","crates"]),T=PT[t],o=Math.min(kb-T.h/2-.5,3.2+T.h/2);addProp(t,x+nx*o,y+ny*o,a+(r()<.5?0:Math.PI));d+=T.w*.6}
        else if(kb>=3&&kb<11&&q<.6){const t=pick2(["bin","bin","barrel","barrel","crate","crates","bench","pump","barrel"]),T=PT[t],o=(T.r||T.h/2)+.25;addProp(t,x+nx*(kb-o),y+ny*(kb-o),a);if(r()<.35)addProp(pick2(["barrel","crate","bin"]),x+nx*(kb-o)+ux*1.1,y+ny*(kb-o)+uy*1.1,a)}
        else if(kb>=11&&e.car&&q<.3){const t=pick2(["barrel","crates","crate","cart"]),o=3+r()*4;addProp(t,x+nx*o,y+ny*o,r()*3)}}}}}
  // the quays: fish boxes, barrels, nets and a cart or two
  for(const pl of Object.values(W.plc)){if(pl.qx===undefined)continue;const ax=pl.qx,ay=pl.qy;for(let i=0;i<70;i++){const x=ax+(r()-.5)*80,y=ay+(r()-.5)*70;if(clearance(x,y)>0)continue;
      let near=false;for(let k=1;k<=6&&!near;k++)if(clearance(x+k*2,y)>0||clearance(x-k*2,y)>0||clearance(x,y+k*2)>0||clearance(x,y-k*2)>0)near=true;if(!near&&r()<.6)continue;
      const t=pick2(["fishbox","fishbox","barrel","crates","nets","crate","cart","barrel"]);addProp(t,x,y,r()*Math.PI)}}}
function propBlock(x,y){return !!propAt(x,y,.05)}
const PROP_DRAW_R=160;
function drawProps(){return;if(CAM.z<1.6||!PROPS.length)return;const x0=wx(-30),x1=wx(VW+30),y0=wy(VH+30),y1=wy(-30),k=CAM.z,seen=new Set(),L=[];
  for(let cx=Math.floor(x0/PCELL);cx<=Math.floor(x1/PCELL);cx++)for(let cy=Math.floor(y0/PCELL);cy<=Math.floor(y1/PCELL);cy++){const G=PGRID.get(cx+","+cy);if(G)for(const p of G)if(!seen.has(p)){seen.add(p);L.push(p)}}
  L.sort((a,b)=>b.y-a.y);for(const p of L)if(hyp(p.x-CAM.x,p.y-CAM.y)<PROP_DRAW_R)drawProp(p,k)}
function drawPropOn(ctx,p,k,lw){const T=PT[p.type],ink="#1d1611";ctx.lineWidth=lw;ctx.strokeStyle=ink;
  const box=(w,h,c,lift)=>{ctx.fillStyle="rgba(20,14,8,.4)";ctx.fillRect(-w/2*k+lift*.3*k,-h/2*k+lift*.15*k,w*k,h*k);ctx.fillStyle=c;ctx.fillRect(-w/2*k,-h/2*k-lift*.3*k,w*k,h*k);ctx.strokeRect(-w/2*k,-h/2*k-lift*.3*k,w*k,h*k)};
  const disc=(r,c,lift)=>{ctx.fillStyle="rgba(20,14,8,.4)";ctx.beginPath();ctx.arc(lift*.3*k,lift*.15*k,r*k,0,6.28);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,-lift*.3*k,r*k,0,6.28);ctx.fill();ctx.stroke()};
  const wheel=(x,y,r)=>{ctx.fillStyle="#1d1611";ctx.beginPath();ctx.ellipse(x*k,y*k,r*k,r*.35*k,0,0,6.28);ctx.fill()};
  switch(p.type){
    case "steamcar":case "lorry":{const w=T.w,h=T.h;for(const sx_ of [-.32,.32])for(const sy_ of [-.5,.5])wheel(sx_*w,sy_*h,.42);box(w,h,T.col,1.1);
      ctx.fillStyle=p.type==="lorry"?"#3a2a1c":"#1f2a24";ctx.fillRect(-w/2*k+w*.08*k,-h/2*k-.33*k,w*.42*k,h*k);ctx.fillStyle="#c9a24a";ctx.beginPath();ctx.arc(w*.38*k,-.33*k,h*.22*k,0,6.28);ctx.fill();ctx.stroke();
      ctx.fillStyle="#2a2a2a";ctx.fillRect(w*.3*k,-h*.12*k-.33*k,w*.06*k,h*.24*k);if(p.type==="lorry"){ctx.fillStyle="#8a7a5a";ctx.fillRect(-w/2*k+.2*k,-h/2*k-.5*k,w*.45*k,h*k-.4*k);ctx.strokeRect(-w/2*k+.2*k,-h/2*k-.5*k,w*.45*k,h*k-.4*k)}break}
    case "wagon":case "cart":{const w=T.w,h=T.h;wheel(-w*.2,-h*.55,.5);wheel(-w*.2,h*.55,.5);if(p.type==="wagon"){wheel(w*.3,-h*.55,.4);wheel(w*.3,h*.55,.4)}box(w,h,T.col,.8);
      ctx.strokeStyle="rgba(0,0,0,.35)";for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(-w/2*k+i*w/4*k,-h/2*k-.24*k);ctx.lineTo(-w/2*k+i*w/4*k,h/2*k-.24*k);ctx.stroke()}
      ctx.strokeStyle="#5a3a1e";ctx.lineWidth=k*.08;ctx.beginPath();ctx.moveTo(w/2*k,-h*.25*k);ctx.lineTo(w/2*k+1.4*k,-h*.1*k);ctx.moveTo(w/2*k,h*.25*k);ctx.lineTo(w/2*k+1.4*k,h*.1*k);ctx.stroke();
      if(p.type==="wagon"){ctx.fillStyle="#c9b48a";ctx.fillRect(-w*.35*k,-h*.35*k-.4*k,w*.4*k,h*.7*k);ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.strokeRect(-w*.35*k,-h*.35*k-.4*k,w*.4*k,h*.7*k)}break}
    case "crates":box(1.5,1.5,T.col,1.4);box(1,1,"#b08a54",2);ctx.strokeStyle="rgba(0,0,0,.3)";ctx.beginPath();ctx.moveTo(-.5*k,-.5*k-.6*k);ctx.lineTo(.5*k,.5*k-.6*k);ctx.stroke();break;
    case "crate":box(1.1,1.1,T.col,.7);ctx.strokeStyle="rgba(0,0,0,.3)";ctx.beginPath();ctx.moveTo(-.55*k,-.55*k-.21*k);ctx.lineTo(.55*k,.55*k-.21*k);ctx.moveTo(.55*k,-.55*k-.21*k);ctx.lineTo(-.55*k,.55*k-.21*k);ctx.stroke();break;
    case "fishbox":box(1.4,.9,T.col,.5);ctx.fillStyle="#b9c4c8";for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse((-.4+i*.4)*k,-.15*k,.16*k,.07*k,.3,0,6.28);ctx.fill()}break;
    case "barrel":disc(.38,T.col,.9);ctx.strokeStyle="#2a2a2a";ctx.beginPath();ctx.arc(0,-.27*k,.26*k,0,6.28);ctx.stroke();break;
    case "bin":disc(.32,T.col,.8);ctx.fillStyle="#2a2f32";ctx.beginPath();ctx.arc(0,-.24*k,.12*k,0,6.28);ctx.fill();break;
    case "pump":disc(.22,T.col,1.3);ctx.strokeStyle=ink;ctx.lineWidth=k*.06;ctx.beginPath();ctx.moveTo(0,-.4*k);ctx.lineTo(.5*k,-.5*k);ctx.stroke();break;
    case "nets":ctx.fillStyle="rgba(20,14,8,.2)";ctx.beginPath();ctx.ellipse(.1*k,.05*k,.85*k,.6*k,0,0,6.28);ctx.fill();ctx.fillStyle=T.col;ctx.beginPath();ctx.ellipse(0,-.1*k,.8*k,.55*k,0,0,6.28);ctx.fill();ctx.strokeStyle="rgba(30,20,10,.5)";ctx.lineWidth=1;
      for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(i*.2*k,-.6*k);ctx.lineTo(i*.2*k+.15*k,.4*k);ctx.stroke()}ctx.fillStyle="#c9a24a";ctx.beginPath();ctx.arc(.5*k,-.2*k,.1*k,0,6.28);ctx.fill();break;
    case "shed":case "shedw":{const w=T.w,h=T.h,wall=p.type==="shed"?"#a8402c":"#efe8da",roof=p.type==="shed"?"#3a3330":"#a8432e",lift=2.2;
      ctx.fillStyle="rgba(20,14,8,.38)";ctx.fillRect(-w/2*k+lift*.3*k,-h/2*k+lift*.15*k,w*k,h*k);ctx.fillStyle=wall;ctx.fillRect(-w/2*k,-h/2*k,w*k,h*k);ctx.strokeRect(-w/2*k,-h/2*k,w*k,h*k);
      ctx.strokeStyle="rgba(0,0,0,.18)";for(let i=1;i<w*2;i++){ctx.beginPath();ctx.moveTo((-w/2+i*.5)*k,-h/2*k);ctx.lineTo((-w/2+i*.5)*k,h/2*k);ctx.stroke()}ctx.strokeStyle=ink;
      ctx.fillStyle="#3a2a1c";ctx.fillRect(w/2*k-.15*k,-.9*k,.3*k,1.8*k);
      const ry=-lift*.3*k;ctx.fillStyle=roof;ctx.fillRect(-w/2*k-.3*k,-h/2*k+ry-.2*k,(w+.6)*k,h/2*k+.2*k);ctx.fillStyle=mixC(roof[0]==="#"?roof:"#3a3330","#ffffff",.12);ctx.fillRect(-w/2*k-.3*k,ry,(w+.6)*k,h/2*k+.2*k);
      ctx.strokeRect(-w/2*k-.3*k,-h/2*k+ry-.2*k,(w+.6)*k,(h+.4)*k);ctx.beginPath();ctx.moveTo(-w/2*k-.3*k,ry);ctx.lineTo(w/2*k+.3*k,ry);ctx.stroke();
      if(PALC.roofSnow){ctx.fillStyle="rgba(244,246,248,.7)";ctx.fillRect(-w/2*k-.3*k,-h/2*k+ry-.2*k,(w+.6)*k,(h+.4)*k)}break}
    case "crane":{box(2.4,2.4,"#5a3e24",.6);ctx.strokeStyle="#4a3420";ctx.lineWidth=Math.max(lw,k*.22);ctx.beginPath();ctx.moveTo(-.9*k,-.9*k);ctx.lineTo(0,-3.2*k);ctx.lineTo(.9*k,.9*k);ctx.moveTo(.9*k,-.9*k);ctx.lineTo(0,-3.2*k);ctx.stroke();
      ctx.lineWidth=Math.max(lw,k*.16);ctx.beginPath();ctx.moveTo(0,-1.6*k);ctx.lineTo(6.5*k,-3.6*k);ctx.stroke();ctx.strokeStyle="#2a2018";ctx.lineWidth=Math.max(lw*.6,k*.05);ctx.beginPath();ctx.moveTo(0,-3.2*k);ctx.lineTo(6.5*k,-3.6*k);ctx.lineTo(6.5*k,-.8*k);ctx.stroke();
      ctx.fillStyle="#a07a48";ctx.fillRect(6*k,-.9*k,1*k,.8*k);ctx.lineWidth=lw;ctx.strokeStyle=ink;ctx.strokeRect(6*k,-.9*k,1*k,.8*k);break}
    case "hjell":{ctx.strokeStyle="#5a3e24";ctx.lineWidth=Math.max(lw,k*.12);for(const yy of [-.5,.5]){ctx.beginPath();ctx.moveTo(-2.5*k,yy*k-.9*k);ctx.lineTo(2.5*k,yy*k-.9*k);ctx.stroke()}
      for(const xx of [-2.4,0,2.4]){ctx.beginPath();ctx.moveTo(xx*k,-.6*k);ctx.lineTo(xx*k,-1.6*k);ctx.stroke()}ctx.fillStyle="#e2d6b4";for(let i=0;i<10;i++){ctx.beginPath();ctx.ellipse((-2.2+i*.48)*k,-.75*k,.12*k,.32*k,0,0,6.28);ctx.fill()}ctx.lineWidth=lw;ctx.strokeStyle=ink;break}
    case "bollard":disc(.25,T.col,.5);ctx.fillStyle="#5a5048";ctx.beginPath();ctx.arc(0,-.15*k,.12*k,0,6.28);ctx.fill();break;
    case "rope":ctx.strokeStyle="#b89a6a";ctx.lineWidth=Math.max(lw,k*.08);for(const r of [.4,.28,.16]){ctx.beginPath();ctx.arc(0,0,r*k,0,6.28);ctx.stroke()}ctx.lineWidth=lw;ctx.strokeStyle=ink;break;
    case "bench":box(1.8,.5,T.col,.4);break;
    case "stall":{box(3,1.6,T.col,.8);ctx.fillStyle=["#9c3424","#2f5a7a","#4f6a3a"][p.i%3];ctx.globalAlpha=.85;ctx.fillRect(-1.6*k,-1.1*k-.6*k,3.2*k,1.1*k);ctx.globalAlpha=1;ctx.fillStyle="#f3ecdc";for(let i=0;i<4;i++)ctx.fillRect((-1.6+i*.8)*k,-1.1*k-.6*k,.4*k,1.1*k);ctx.strokeStyle=ink;ctx.strokeRect(-1.6*k,-1.1*k-.6*k,3.2*k,1.1*k);
      ctx.fillStyle="#d8b56a";for(let i=0;i<5;i++){ctx.beginPath();ctx.arc((-1.1+i*.55)*k,.35*k-.24*k,.16*k,0,6.28);ctx.fill()}break}}
  }

// props are part of the map: drawn once into the cached tiles, in metres
function drawPropsStatic(g,x0,y0,x1,y1,s){if(s<.9||!PROPS.length)return;const seen=new Set(),L=[];
  for(let cx=Math.floor((x0-8)/PCELL);cx<=Math.floor((x1+8)/PCELL);cx++)for(let cy=Math.floor((y0-8)/PCELL);cy<=Math.floor((y1+8)/PCELL);cy++){const G=PGRID.get(cx+","+cy);if(G)for(const p of G)if(!seen.has(p)){seen.add(p);L.push(p)}}
  L.sort((a,b)=>b.y-a.y);const lw=Math.max(.06,.9/s);for(const p of L){if(s<2&&!(p.type in {steamcar:1,lorry:1,wagon:1,cart:1,shed:1,shedw:1,crane:1,stall:1,crates:1}))continue;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.scale(1,-1);drawPropOn(g,p,1,lw);g.restore()}}
