/* ================= THE YEAR: four seasons =================
   A year in Idyll is eight days: two of spring, two of summer, two of autumn, two of winter. The game opens in autumn 1889.
   Seasons change the light (long white summer nights, short grey winter days), the weather (snow in winter, calm
   summers), the colours of the land, what's in the sea and the fields, and how busy the town is. */
const SEASON_DAYS=2,YEAR_DAYS=SEASON_DAYS*4,YEAR0=1889,SEASON_OFFSET=4;// day 0 is the first day of autumn
const SEASONS=[
  {n:"Spring",ic:"🌱",sun:[5.2,21],temp:8,wx:[.55,.35,.1],snow:.05,park:1,yachts:.5,fish:{herring:1.1,cod:1,mackerel:.9},crops:"planting"},
  {n:"Summer",ic:"☀",sun:[3.6,22.8],temp:19,wx:[.72,.23,.05],snow:0,park:1.8,yachts:1.4,fish:{herring:.7,cod:.9,mackerel:1.4},crops:"growing"},
  {n:"Autumn",ic:"🍂",sun:[6.6,18.6],temp:9,wx:[.48,.37,.15],snow:.08,park:.8,yachts:.6,fish:{herring:1,cod:1,mackerel:1},crops:"harvest"},
  {n:"Winter",ic:"❄",sun:[8.8,15.6],temp:-3,wx:[.4,.38,.22],snow:.85,park:.35,yachts:.15,fish:{herring:1.5,cod:1.3,mackerel:.5},crops:null}];
const yearDay=t=>dayOf(t)+SEASON_OFFSET,seasonIdx=t=>Math.floor((yearDay(t)%YEAR_DAYS)/SEASON_DAYS),SEA=t=>SEASONS[seasonIdx(t)];
const yearOf=t=>YEAR0+Math.floor((yearDay(t)-SEASON_OFFSET+4)/YEAR_DAYS);// a new year begins with spring
function seasonDateStr(t){const d=dayOf(t),s=SEA(t),ds=(yearDay(t)%SEASON_DAYS)+1;return `${WEEKDAY[(d+1)%7]} · ${s.n} ${ds===1?"I":"II"}, ${yearOf(t)}`}
// light: sunrise and sunset move with the season, eased across each change
function sunTimes(t){const y=(yearDay(t)%YEAR_DAYS)/SEASON_DAYS,i=Math.floor(y),f=y-i,a=SEASONS[i%4].sun,b=SEASONS[(i+1)%4].sun,e=f*f*(3-2*f)*.5;return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]}
function tempNow(t){t=t||S.t;const s=SEA(t),h=hourOf(t),day=dayOf(t);return Math.round(s.temp+Math.sin((h-9)/24*6.283)*4+((day*7919)%9-4)*.8-(S.wx&&S.wx.w==="gale"?3:0))}
// the land's colours for each season; roofs carry snow in winter
const PAL={
  0:{land:"#d6c9aa",grass:"#b3bd7a",forest:"#5f7d4e",trees:["#4d7040","#55783f","#466a3c","#5e8046"],tint:"rgba(190,220,140,.22)",roofSnow:0},
  1:{land:"#d9cba8",grass:"#9fb06a",forest:"#4f7044",trees:["#3e5a3a","#46633e","#355236","#4d6a40"],tint:"rgba(170,200,130,.22)",roofSnow:0},
  2:{land:"#d3c4a2",grass:"#b8a86a",forest:"#6a6a42",trees:["#a0622c","#b8853a","#7a5a2e","#4a5e3a","#c49a40","#8c4a24"],tint:"rgba(230,180,110,.2)",roofSnow:0},
  3:{land:"#e9ecee",grass:"#dfe5e8",forest:"#4a5a52",trees:["#2f4a3e","#3a5446","#2a4238","#dfe6ea"],tint:"rgba(255,255,255,.45)",roofSnow:.62}};
let PALC=PAL[2];
function applySeason(force){const i=seasonIdx(S.t);if(!force&&W.seasonI===i)return;const first=W.seasonI===undefined;W.seasonI=i;PALC=PAL[i];COL.land=PALC.land;COL.grass=PALC.grass;TCACHE.clear();
  if(!first&&S.started){const s=SEASONS[i];note(`${s.ic} ${s.n} comes to Kristiansand. ${["The ice goes out of the Otra and the boats are tarred.","White nights, yachts in Gjestehavna, and everyone in the park.","Storms, herring, and the potato harvest in Lund.","Snow on the roofs, short days, and the herring running."][i]}`,"good")}}
const roofSeason=c=>PALC.roofSnow&&c[0]==="#"?mixC(c,"#f4f6f8",PALC.roofSnow):c;
function mixC(a,b,k){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,"0")).join("")}
// seasonal weather odds
function seasonWeather(){const w=SEA(S.t).wx,r=rnd();return r<w[0]?"fair":r<w[0]+w[1]?"fresh":"gale"}
