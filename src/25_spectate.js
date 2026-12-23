/* ================= WATCH THE TOWN: spectate the houses without playing =================
   No character, no player businesses. Time runs from a day a second up to several years a second;
   the map shows who owns what, the panel shows the houses, the town and the chronicle. */
const SPEC={rate:0,tab:"houses",hl:null,sel:null,uiT:0,lastDay:-1};
// hours of game time per real second
const SPEC_RATES=[["⏸",0],["Live",.4],["Day/s",24],["Season/s",SEASON_DAYS*24],["Year/s",YEAR_DAYS*24],["5 yrs/s",YEAR_DAYS*24*5]];
function specOpen(){audioInit();titleClose();S.spectate=true;S.me=null;S.started=false;S.sel=null;S.follow=false;SPEC.rate=YEAR_DAYS*24/3;
  worldInit();document.body.classList.add("spec");$("#spec").style.display="flex";CAM.x=150;CAM.y=-150;CAM.z=.38;CAM.man=performance.now();specRender(true)}
function specClose(){location.reload()}
function specStep(dt){const rate=SPEC.rate;if(!rate)return;
  if(rate<1){S.speed=8;simStep(dt);return}
  let left=rate*dt;while(left>0){const h=Math.min(3,left);left-=h;const d0=dayOf(S.t);S.t+=h*3600;
    if(dayOf(S.t)!==d0){rollWeather();if(S.wx)S.wx.sky=null}marketsStep(h);econStep(h)}}
// every business as a coloured dot, the chosen house ringed
function specOverlay(){if(!S.spectate)return;const z=CAM.z,r=clamp(z*9,2.5,7);
  for(const p of W.plotList){const bz=S.biz[p.id];if(!bz)continue;const px=sx(p.x),py=sy(p.y);if(px<-20||px>VW+20||py<-20||py>VH+20)continue;
    const o=bz.owner,col=o&&HOUSES[o]?HOUSES[o].col:"#9a8f7a",hl=SPEC.hl&&o===SPEC.hl;
    ctx.beginPath();ctx.arc(px,py,hl?r*1.7:r,0,6.283);ctx.fillStyle=o?col:"rgba(243,236,220,.85)";ctx.fill();ctx.lineWidth=hl?2.5:1.2;ctx.strokeStyle=hl?"#fff":o?"rgba(20,15,10,.75)":col;ctx.stroke();
    if(bz.dmg>0){ctx.fillStyle="#ff8a3a";ctx.beginPath();ctx.arc(px+r,py-r,2.5,0,6.283);ctx.fill()}
    if(SPEC.sel===p.id){ctx.strokeStyle="#ffd56a";ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,r+5,0,6.283);ctx.stroke()}}
  // gang turf
  for(const f of Object.values(S.fac)){if(f.kind!=="gang"||!facAlive(f))continue;const T=S.wsim.turf&&S.wsim.turf[f.id]||TURF[f.id];if(!T)continue;
    ctx.setLineDash([6,6]);ctx.strokeStyle=f.col;ctx.globalAlpha=SPEC.hl===f.id?.9:.45;ctx.lineWidth=2;ctx.beginPath();ctx.arc(sx(T.x),sy(T.y),T.r*z,0,6.283);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1}}
function specTap(px,py){let best=null,bd=18;for(const p of W.plotList){const d=hyp(sx(p.x)-px,sy(p.y)-py);if(d<bd){bd=d;best=p}}
  SPEC.sel=best?best.id:null;if(best){SPEC.tab="biz";SPEC.hl=S.biz[best.id].owner}specRender(true)}
function specChart(){const c=$("#specChart");if(!c)return;const H=S.wsim.hist,dpr=devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight;c.width=w*dpr;c.height=h*dpr;const g=c.getContext("2d");g.scale(dpr,dpr);
  g.clearRect(0,0,w,h);const n=H.t.length;if(n<2){g.fillStyle="#7d6c55";g.font="11px Georgia";g.fillText("The story starts…",8,h/2);return}
  const ids=Object.keys(H.w);let mx=1;for(const id of ids)for(const v of H.w[id])if(v)mx=Math.max(mx,v);
  g.strokeStyle="#d3c4a4";g.lineWidth=1;for(let k=1;k<4;k++){const y=h-h*k/4;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
  const X=i=>i/(n-1)*(w-2)+1,Y=v=>h-2-v/mx*(h-14);
  for(const id of ids.sort((a,b)=>(a===SPEC.hl)-(b===SPEC.hl))){const f=S.fac[id];if(!f)continue;const A=H.w[id];g.strokeStyle=f.col;g.lineWidth=id===SPEC.hl?2.6:f.size==="dom"?1.6:1;g.globalAlpha=SPEC.hl&&id!==SPEC.hl?.35:1;g.beginPath();let on=false;
    for(let i=0;i<n;i++){const v=A[i];if(v==null){on=false;continue}if(on)g.lineTo(X(i),Y(v));else{g.moveTo(X(i),Y(v));on=true}}g.stroke()}
  g.globalAlpha=1;g.fillStyle="#7d6c55";g.font="10px Georgia";g.fillText(kr(mx),4,10);g.fillText(String(yearOf(H.t[0])),4,h-4);g.textAlign="right";g.fillText(String(yearOf(H.t[n-1])),w-4,h-4)}
function specRender(force){const now=performance.now();if(!force&&now-SPEC.uiT<450)return;SPEC.uiT=now;const el=$("#spec .sp-body");if(!el)return;
  const W_=S.wsim,live=Object.values(S.fac).filter(facAlive),fam=live.filter(f=>f.kind==="family").length,gangs=live.filter(f=>f.kind==="gang").length;
  $("#spec .sp-head").innerHTML=`<div><b>${SEA(S.t).ic} ${SEA(S.t).n}, ${yearOf(S.t)}</b><small>${Math.round(W_.pop).toLocaleString("en-US")} people · ${fam} houses · ${gangs} gang${gangs===1?"":"s"} · ${W.plotList.filter(p=>S.biz[p.id]&&S.biz[p.id].owner).length} businesses</small></div>
    <div class="sp-rates">${SPEC_RATES.map(([n,r])=>`<button data-r="${r}" class="${SPEC.rate===r?"on":""}">${n}</button>`).join("")}</div>`;
  $("#spec .sp-tabs").innerHTML=[["houses","Houses"],["town","Town"],["chron","Chronicle"],["biz","Business"]].map(([k,n])=>`<button data-tab="${k}" class="${SPEC.tab===k?"on":""}">${n}</button>`).join("");
  let h="";
  if(SPEC.tab==="houses"){h+=`<canvas id="specChart"></canvas>`+facRows().map(facLine).join("")}
  else if(SPEC.tab==="town"){const T=S.town;h+=`<p class="dim">What the town gets of what it needs. When something runs short the price climbs, and somebody builds.</p>`;
    for(const [k,N] of Object.entries(NEEDS)){const v=T.need[k];h+=`<div class="ndr"><b>${N.ic} ${N.n}</b><div class="vb nd"><span style="width:${Math.round(v*100)}%;background:${v>.75?"#4b6b3a":v>.5?"#c9a24a":"#9c3424"}"></span></div><span>${Math.round(v*100)}%</span></div>`}
    h+=`<h4>Prices</h4><div class="sp-prices">`+Object.keys(GOODS).map(g=>{const [mid,p]=bestSell(g);if(!mid)return "";const r=p/(GOODS[g].b*.9);return `<span class="${r>1.3?"hi":r<.75?"lo":""}">${GOODS[g].n} <b>${p.toFixed(1)}</b></span>`}).join("")+`</div>`;
    const by={};for(const p of W.plotList){const bz=S.biz[p.id];if(!bz)continue;const k=p.biz;by[k]=by[k]||{n:0,idle:0,free:0};if(!bz.owner)by[k].free++;else{by[k].n++;if(!bz.wn||bz.dmg>0)by[k].idle++}}
    h+=`<h4>Businesses</h4>`+Object.entries(by).map(([t,v])=>`<div class="row"><span>${BIZ[t].n}</span><span class="dim">${v.n} running${v.idle?` · ${v.idle} idle`:""}${v.free?` · ${v.free} for sale`:""}</span></div>`).join("")}
  else if(SPEC.tab==="chron"){h+=W_.chron.slice(0,80).map(c=>`<p class="cl ${c.kind}"><span class="dim">${c.kind==="year"?"":seasonDateStr(c.t).split(" · ")[1]}</span> ${esc(c.msg)}</p>`).join("")||`<p class="dim">Nothing has happened yet. Speed time up.</p>`}
  else if(SPEC.tab==="biz"){const p=SPEC.sel&&W.plc[SPEC.sel];if(!p)h+=`<p class="dim">Tap a dot on the map to see that business.</p>`;else{const bz=S.biz[p.id],B=BIZ[p.biz],o=bz.owner&&S.fac[bz.owner];
    h+=`<h3>${esc(p.n)}</h3><p>${B.n} · ${o?`owned by <b style="color:${o.col}">${esc(famName(o))}</b>`:"<i>for sale</i>"}${bz.since?` since ${yearOf(bz.since)}`:""}</p><p class="dim">${esc(B.desc)}</p>
      <p>${bz.dmg>0?`<span class="warn">Closed for repairs</span> · `:""}Staff ${bz.wn??0}/${B.slots} · ${bz.ema!=null?`about ${kr(bz.ema)} a day`:""}</p>${Object.entries(bz.stock||{}).filter(([g,q])=>q>=1).map(([g,q])=>`<span class="dim">${Math.round(q)} ${GOODS[g]?GOODS[g].u:g}</span>`).join(" · ")}`;
    if(o)h+=`<h4>The house</h4>`+facLine(o)+`<p class="dim">${o.members.filter(m=>!m.head).map(m=>`${esc(m.n)} (${m.age})`).join(", ")}</p>`}}
  el.innerHTML=h;specChart()}
function specInit(){const el=$("#spec");el.addEventListener("click",e=>{const r=e.target.closest("[data-r]");if(r){SPEC.rate=+r.dataset.r;specRender(true);return}
    const t=e.target.closest("[data-tab]");if(t){SPEC.tab=t.dataset.tab;specRender(true);return}
    const f=e.target.closest("[data-fac]");if(f){SPEC.hl=SPEC.hl===f.dataset.fac?null:f.dataset.fac;specRender(true);return}
    if(e.target.closest(".sp-x"))specClose()})}
