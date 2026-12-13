/* ================= SOUND: everything is synthesised, nothing is downloaded ================= */
const AU={ctx:null,muted:false,stepT:0,gullT:0,beatT:0,chugT:0};
const SND_ICON=m=>m?"<svg class=\"i\" viewBox=\"0 0 24 24\"><path d=\"M4 9.5h3.5L12 6v12l-4.5-3.5H4z\"/><path d=\"M16 10l4 4M20 10l-4 4\"/></svg>":"<svg class=\"i\" viewBox=\"0 0 24 24\"><path d=\"M4 9.5h3.5L12 6v12l-4.5-3.5H4z\"/><path d=\"M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10\"/></svg>";
try{AU.muted=localStorage.getItem("bb-mute")==="1"}catch(e){}
function audioInit(){if(AU.ctx)return;let C;try{C=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}AU.ctx=C;
  AU.master=C.createGain();AU.master.gain.value=AU.muted?0:.9;AU.master.connect(C.destination);
  const len=C.sampleRate*2,buf=C.createBuffer(1,len,C.sampleRate),d=buf.getChannelData(0);let b=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=w*.5+b*3}AU.noise=buf;
  const loop=(f,type,q,g)=>{const s=C.createBufferSource();s.buffer=buf;s.loop=true;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=C.createGain();gn.gain.value=0;s.connect(fl);fl.connect(gn);gn.connect(AU.master);s.start(0,Math.random()*2);return {g:gn,f:fl}};
  AU.waves=loop(420,"lowpass",.6);AU.wind=loop(900,"bandpass",.5);AU.town=loop(340,"bandpass",1.2);AU.inside=loop(220,"lowpass",.7)}
function toggleMute(){AU.muted=!AU.muted;try{localStorage.setItem("bb-mute",AU.muted?"1":"0")}catch(e){}if(AU.master)AU.master.gain.value=AU.muted?0:.9;$("#bSnd").innerHTML=SND_ICON(AU.muted)}
function env(g,t,a,peak,dec){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec)}
function burst(freq,type,dur,vol,q){const C=AU.ctx,t=C.currentTime,s=C.createBufferSource();s.buffer=AU.noise;const f=C.createBiquadFilter();f.type=type||"bandpass";f.frequency.value=freq;f.Q.value=q||1;const g=C.createGain();s.connect(f);f.connect(g);g.connect(AU.master);env(g,t,.005,vol,dur);s.start(t,Math.random()*1.5);s.stop(t+dur+.1)}
function tone(f0,f1,dur,vol,type,delay){const C=AU.ctx,t=C.currentTime+(delay||0),o=C.createOscillator();o.type=type||"sine";o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=C.createGain();o.connect(g);g.connect(AU.master);env(g,t,.01,vol,dur);o.start(t);o.stop(t+dur+.1)}
function sfx(k){if(!AU.ctx||AU.muted)return;
  switch(k){
    case "click":tone(2400,1800,.04,.18,"square");burst(3000,"highpass",.03,.15);break;
    case "scrape":burst(1800,"bandpass",.25,.25,3);tone(900,600,.2,.05,"sawtooth");break;
    case "snap":burst(4000,"highpass",.06,.5);tone(1500,300,.08,.2,"square");break;
    case "thud":burst(140,"lowpass",.18,.6);tone(90,50,.15,.3);break;
    case "creak":tone(180,260,.5,.08,"sawtooth");tone(240,170,.4,.05,"sawtooth",.35);break;
    case "coins":for(let i=0;i<4;i++)tone(2600+Math.random()*1400,2200,.08,.1,"triangle",i*.06);break;
    case "shout":tone(420,300,.35,.14,"sawtooth");tone(380,520,.3,.1,"sawtooth",.3);break;
    case "whistle":for(let i=0;i<3;i++){tone(2600,2650,.18,.16,"sine",i*.24);tone(2900,2950,.12,.06,"sine",i*.24)}break;
    case "steam":tone(220,215,1.4,.2,"sawtooth");tone(277,272,1.4,.14,"sawtooth");burst(900,"bandpass",1.2,.08,.5);break;
    case "bell":{const f=196;for(const [m,v] of [[1,.25],[2.01,.12],[2.7,.08],[4.1,.05]])tone(f*m,f*m*.995,2.8,v,"sine")}break;
    case "gull":{const d=Math.random()*.1;tone(1500,2200,.12,.07,"triangle",d);tone(2200,1300,.22,.07,"triangle",d+.12);if(Math.random()<.5){tone(1600,2300,.1,.05,"triangle",d+.45);tone(2300,1400,.2,.05,"triangle",d+.55)}}break;
    case "step":burst(m_sneak()?260:420,"lowpass",.05,m_sneak()?.06:.14);break;
    case "beat":tone(60,40,.12,.5);tone(55,38,.12,.35,"sine",.18);break;
    case "chug":burst(160,"lowpass",.12,.3);tone(70,50,.1,.16,"square");break;
    case "splash":burst(700,"lowpass",.5,.4);break;
    case "door":tone(150,220,.3,.07,"sawtooth");burst(250,"lowpass",.15,.3);break;
  }}
const m_sneak=()=>S.me&&S.me.sneak;
// the ambient bed follows what the camera is looking at
function audioStep(dt){if(!AU.ctx||!S.started)return;const C=AU.ctx,t=C.currentTime,day=daylight();
  let water=0,n=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++){n++;if(isWater(wx(VW*(i+.5)/3),wy(VH*(j+.5)/3)))water++}water/=n;
  const zoomF=clamp(CAM.z/3,.3,1),m=S.me,inside=m&&(m.inside||m.sleeping||m.working&&!m.aboard);
  const set=(g,v)=>g.g.gain.setTargetAtTime(AU.muted?0:v,t,.4);
  set(AU.waves,(.05+.13*water)*(1+Math.sin(t*.37)*.3+Math.sin(t*.11)*.2)*(inside?.3:1));
  set(AU.wind,(clamp(S.wx.wind/22,0,1)*.12+(W.sky?W.sky.rain*.08:0))*(1+Math.sin(t*.8)*.4)*(inside?.2:1));
  const town=m&&inTown(CAM.x,CAM.y)?1:0;set(AU.town,town*zoomF*(day>.5?.05:.015)*(1-water)*(inside?.2:1));set(AU.inside,inside?.05:0);
  if(!AU.muted){
    // footsteps
    if(m&&m.moving&&!m.inside&&!m.aboard&&CAM.z>1.5){AU.stepT-=dt;if(AU.stepT<=0){AU.stepT=m.sneak?.55:m.chased||m.running?.24:.36;sfx("step")}}
    // gulls by day over the water
    if(day>.6&&water>.25){AU.gullT-=dt;if(AU.gullT<=0){AU.gullT=4+Math.random()*9;sfx("gull")}}
    // your heart when someone is looking your way
    if(m&&(m.det>.3||m.chased)){AU.beatT-=dt;if(AU.beatT<=0){AU.beatT=m.chased?.45:clamp(1-m.det*.6,.45,1);sfx("beat")}}
    // the engine of the boat you're aboard
    const b=m&&m.aboard&&boatById(m.aboard);if(b&&BOATS[b.type].coal&&Math.abs(b.v)>.2){AU.chugT-=dt;if(AU.chugT<=0){AU.chugT=clamp(.5-Math.abs(b.v)*.07,.16,.5);sfx("chug")}}}}
