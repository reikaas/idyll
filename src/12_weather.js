/* ================= SEA AND SKY: waves, clouds, rain, snow, fog ================= */
// --- weather state: gameplay keeps S.wx.w (fair / fresh / gale); the sky adds cloud, rain, fog and snow on top
function skyFor(w){const r=rnd();const cold=rnd()<SEA(S.t).snow;
  const sky=w==="gale"?{cloud:.95,rain:.75+rnd()*.25,fog:0,shower:0}:w==="fresh"?{cloud:.55+rnd()*.35,rain:r<.45?.35+rnd()*.4:0,fog:0,shower:r<.45?1:0}:
    {cloud:r<.35?.05+rnd()*.2:r<.75?.25+rnd()*.35:.65+rnd()*.25,rain:r>.85?.25+rnd()*.3:0,fog:r<.22?.55+rnd()*.4:0,shower:r>.85?1:0};
  if(SEA(S.t).n==="Winter"&&sky.rain===0&&r<.45){sky.rain=.25+rnd()*.35;sky.shower=1}if(SEA(S.t).n==="Summer"&&!sky.shower&&w==="fair")sky.cloud*=.6;
  sky.snow=cold&&sky.rain>0?1:0;return sky}
const WXN=()=>{const k=W.sky||{};if(k.fog>.35)return "fog";if(k.rain>.15)return k.snow?"snow":k.rain>.6?"heavy rain":"rain";if(S.wx.w==="gale")return "gale";if(k.cloud>.7)return "overcast";if(k.cloud>.35)return "cloudy";return S.wx.w==="fresh"?"breezy":"fair"};
// the sky eases toward the day's weather: showers come and go, morning fog burns off before noon
function skyStep(dt){if(!S.wx.sky)S.wx.sky=skyFor(S.wx.w);const T=S.wx.sky,h=hourOf(S.t),k=W.sky||(W.sky={cloud:T.cloud,rain:0,fog:0,snow:T.snow});
  const shower=T.shower?Math.max(0,Math.sin(S.t/2600)+Math.sin(S.t/1130+1.3)*.6-.2):1;
  const tr={cloud:T.cloud,rain:T.rain*Math.min(1,shower*1.6),fog:T.fog*(h<10?1:h<12.5?(12.5-h)/2.5:0)*(h>4?1:.7)};
  const a=Math.min(1,dt*S.speed*.02+dt*.05);for(const q in tr)k[q]+=(tr[q]-k[q])*a;k.snow=T.snow;
  W.wt=(W.wt||0)+dt*(S.speed?1:.35)}

// --- waves: tiling crest patterns, rotated to the wind and drifting downwind
function wavePat(size,n,seed,minL,maxL,lw,kind){const c=document.createElement("canvas");c.width=c.height=size;const g=c.getContext("2d");const r=mulberry(seed);g.lineCap="round";
  for(let i=0;i<n;i++){const x=r()*size,y=r()*size,L=minL+r()*(maxL-minL),a=.35+r()*.65;
    for(const ox of [-size,0,size])for(const oy of [-size,0,size]){const X=x+ox,Y=y+oy;if(X<-maxL*2||X>size+maxL*2||Y<-maxL||Y>size+maxL)continue;
      if(kind==="dot"){g.fillStyle=`rgba(255,255,255,${a})`;g.beginPath();g.arc(X,Y,lw*(.5+r()*.8),0,6.28);g.fill()}
      else if(kind==="cap"){g.fillStyle=`rgba(255,255,255,${a*.9})`;g.beginPath();g.ellipse(X,Y,L,L*.28,0,0,6.28);g.fill()}
      else if(kind==="soft"){for(const [m,al] of [[5,.06],[3.2,.09],[2,.13],[1,.2]]){g.strokeStyle=`rgba(255,255,255,${a*al})`;g.lineWidth=lw*m;g.beginPath();g.moveTo(X-L,Y+L*.1);g.quadraticCurveTo(X,Y-L*.18,X+L,Y+L*.1);g.stroke()}
        for(const [m,al] of [[3,.06],[1.6,.1]]){g.strokeStyle=`rgba(0,25,35,${a*al})`;g.lineWidth=lw*m;g.beginPath();g.moveTo(X-L*.9,Y+lw*3);g.quadraticCurveTo(X,Y-L*.18+lw*3,X+L*.9,Y+lw*3);g.stroke()}}
      else{g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=lw;g.beginPath();g.moveTo(X-L,Y+L*.12);g.quadraticCurveTo(X,Y-L*.32,X+L,Y+L*.12);g.stroke();
        g.strokeStyle=`rgba(0,20,30,${a*.5})`;g.lineWidth=lw*.8;g.beginPath();g.moveTo(X-L*.8,Y+lw*1.6);g.quadraticCurveTo(X,Y-L*.32+lw*1.6,X+L*.8,Y+lw*1.6);g.stroke()}}}
  return ctx.createPattern(c,"repeat")}
let WAVES=null;
function wavesInit(){WAVES={fine:wavePat(512,150,11,10,26,2.4),fine2:wavePat(512,110,23,8,20,2),swell:wavePat(512,55,37,50,110,6,"soft"),glint:wavePat(256,90,51,0,0,1.6,"dot"),cap:wavePat(512,40,67,8,16,0,"cap")}}
function drawWaves(){if(!WAVES)wavesInit();const z=CAM.z,t=W.wt||0,dl=daylight(),wind=S.wx.wind||5,wn=clamp(wind/20,0,1);
  const trav=(90-(S.wx.dir+180))*D2R,ux=Math.cos(trav),uy=Math.sin(trav),phi=Math.PI/2-trav;
  const layer=(pat,Ls,ang,speed,alpha)=>{if(alpha<.01)return;const k=z*Ls/512,d=t*speed,c=Math.cos(phi+ang),s=Math.sin(phi+ang);
    pat.setTransform(new DOMMatrix([k*c,k*s,-k*s,k*c,sx(ux*d),sy(uy*d)]));ctx.globalAlpha=alpha;ctx.fillStyle=pat;ctx.fillRect(0,0,VW,VH)};
  const fineA=clamp((z-.5)/1.2,0,1);
  layer(WAVES.swell,420,0,1.4+wn*2,(.1+.4*wn)*(1-fineA*.5)*clamp(z/.45,.35,1));
  layer(WAVES.fine,55,0,1.1+wn*2.2,(.08+.22*wn)*fineA);
  layer(WAVES.fine2,38,.45,.7+wn,(.05+.12*wn)*fineA);
  if(wind>9)layer(WAVES.cap,70,.2,2+wn*2,clamp((wind-9)/10,0,1)*.55*Math.max(fineA,.4));
  if(dl>.3&&(W.sky?W.sky.cloud:0)<.7){const gk=z*30/256,gp=WAVES.glint;gp.setTransform(new DOMMatrix([gk,0,0,gk,sx(Math.sin(t*.3)*2),sy(Math.cos(t*.23)*2)]));ctx.globalAlpha=fineA*dl*(.12+.1*Math.sin(t*2.1))*(1-(W.sky?W.sky.cloud:0));ctx.fillStyle=gp;ctx.fillRect(0,0,VW,VH)}
  ctx.globalAlpha=1}

// --- clouds: soft puffs drifting with the wind; seen from above when zoomed out, as moving shadows when close
let CSPR=null;
function cloudSprites(){CSPR=[];for(let s=0;s<4;s++){const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d"),r=mulberry(91+s*7);
    for(let i=0;i<26;i++){const a=r()*6.28,d=r()*70*(1-i/40),x=128+Math.cos(a)*d*1.3,y=128+Math.sin(a)*d*.8,R=30+r()*38;const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,"rgba(255,255,255,.55)");gr.addColorStop(.6,"rgba(250,250,250,.3)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(x-R,y-R,R*2,R*2)}
    const sh=document.createElement("canvas");sh.width=sh.height=256;const h=sh.getContext("2d");h.drawImage(c,0,0);h.globalCompositeOperation="source-in";h.fillStyle="#0c1418";h.fillRect(0,0,256,256);
    CSPR.push({c,sh})}}
const CC=900;
function cloudsIn(fn){const k=W.sky;if(!k||k.cloud<.03)return;const t=S.t*(S.wx.wind||5)*.05,trav=(90-(S.wx.dir+180))*D2R,dx=Math.cos(trav)*t,dy=Math.sin(trav)*t;
  const x0=wx(-600)-dx,x1=wx(VW+600)-dx,y0=wy(VH+600)-dy,y1=wy(-600)-dy,M=700;
  for(let i=Math.floor((x0-M)/CC);i<=Math.floor((x1+M)/CC);i++)for(let j=Math.floor((y0-M)/CC);j<=Math.floor((y1+M)/CC);j++){const h=((i*73856093)^(j*19349663))>>>0,q=(h%1000)/1000;
    const a=clamp((k.cloud-q)*6,0,1);if(a<=0)continue;const cx=(i+.5)*CC+((h>>10)%400-200)+dx,cy=(j+.5)*CC+((h>>18)%400-200)+dy,R=330+(h>>4)%320;fn(cx,cy,R,a,CSPR[h%4])}}
function drawCloudShadows(){if(!CSPR)cloudSprites();const dl=daylight();if(dl<.05||!W.sky)return;const al=.2*dl*(1-(W.sky.fog||0));
  cloudsIn((x,y,R,a,s)=>{const px=sx(x+R*.25),py=sy(y-R*.15),r=R*CAM.z*1.25;if(px+r<0||px-r>VW||py+r<0||py-r>VH)return;ctx.globalAlpha=a*al;ctx.drawImage(s.sh,px-r,py-r,r*2,r*2)});ctx.globalAlpha=1}
function drawClouds(){const vis=clamp((.75-CAM.z)/.6,0,1);if(vis<=0)return;const dl=daylight(),k=.25+.75*dl;
  cloudsIn((x,y,R,a,s)=>{const px=sx(x),py=sy(y),r=R*CAM.z*1.25;if(px+r<0||px-r>VW||py+r<0||py-r>VH)return;ctx.globalAlpha=a*vis*.6*k;ctx.drawImage(s.c,px-r,py-r,r*2,r*2)});ctx.globalAlpha=1}

// --- precipitation, fog and the odd flash of lightning
function drawSkyOverlay(){const k=W.sky;if(!k)return;const dl=daylight();const grey=k.cloud*.12+k.rain*.12;if(grey>.01){ctx.fillStyle=`rgba(${k.snow?90:55},${k.snow?100:66},${k.snow?110:78},${grey})`;ctx.fillRect(0,0,VW,VH)}}
function drawPrecip(){const k=W.sky;if(!k)return;const t=W.wt||0,dl=daylight();
  if(k.rain>.03){const area=VW*VH/(390*844),trav=(90-(S.wx.dir+180))*D2R,slant=Math.cos(trav)*clamp((S.wx.wind||5)/14,0,1.2);
    if(!k.snow){const n=Math.min(500,Math.round(k.rain*260*area)),L=12+k.rain*10;ctx.strokeStyle=`rgba(${dl>.4?205:150},${dl>.4?215:165},${dl>.4?228:190},${.22+.2*k.rain})`;ctx.lineWidth=1;ctx.beginPath();
      for(let i=0;i<n;i++){const sp=900+(i%5)*120,x=((i*97.31+t*sp*slant*.5)%(VW+80)+VW+80)%(VW+80)-40,y=((i*53.77+t*sp)%(VH+60))-30;ctx.moveTo(x,y);ctx.lineTo(x-slant*L*.6,y-L)}ctx.stroke();
      // rings where drops hit the water
      if(CAM.z>1.2){W.spl=W.spl||[];for(let i=0;i<k.rain*5;i++){const px=rnd()*VW,py=rnd()*VH;if(clearance(wx(px),wy(py))>0)W.spl.push({x:px,y:py,t:t})}W.spl=W.spl.filter(s=>t-s.t<.6);
        ctx.strokeStyle=`rgba(220,235,240,${.12+.23*dl})`;ctx.lineWidth=.8;ctx.beginPath();for(const s of W.spl){const r=(t-s.t)*9+1;ctx.moveTo(s.x+r,s.y);ctx.ellipse(s.x,s.y,r,r*.5,0,0,6.28)}ctx.stroke()}}
    else{const n=Math.min(600,Math.round(k.rain*320*area));ctx.fillStyle=`rgba(250,252,255,${.55+.3*k.rain})`;ctx.beginPath();
      for(let i=0;i<n;i++){const sp=40+(i%7)*9,x=((i*97.31+t*sp*slant+Math.sin(t*1.3+i)*14)%(VW+40)+VW+40)%(VW+40)-20,y=((i*53.77+t*sp)%(VH+40))-20,r=.8+(i%4)*.45;ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,6.28)}ctx.fill()}}
  if(k.fog>.02){const c=dl>.4?"214,220,222":"70,78,88";ctx.fillStyle=`rgba(${c},${k.fog*.42})`;ctx.fillRect(0,0,VW,VH);
    const ft=S.t*.6;for(let i=0;i<7;i++){const x=sx(((i*577)%1600)-800+CAM.x+((ft+i*300)%1600)-800),y=sy(CAM.y+((i*331)%1000)-500),r=Math.max(120,260*CAM.z);if(x<-r||x>VW+r||y<-r||y>VH+r)continue;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${k.fog*.35})`);g.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}}
  if(S.wx.w==="gale"&&k.rain>.5&&!k.snow&&S.speed&&rnd()<.0025){W.flash=1;setTimeout(()=>typeof sfx==="function"&&sfx("thud"),900)}
  if(W.flash>.02){ctx.fillStyle=`rgba(235,240,255,${W.flash*.55})`;ctx.fillRect(0,0,VW,VH);W.flash*=.82}}
