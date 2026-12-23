/* ================= A TOWN OF 1889 THAT GROWS INTO TODAY'S =================
   The map holds today's buildings. In 1889 only Kvadraturen, the harbour and a few villages stood;
   the rest was fields and meadow. Each building gets a place in the queue by how far it lies from the old
   town; as the population grows the queue moves on, and a business built on a site raises its building at once. */
let BRANK=null,BV0=0;
const CORE={x0:-470,x1:390,y0:-480,y1:470};
const VILLAGES=[[640,480,190],[800,-200,150],[-1150,250,170],[420,1350,140],[250,-850,130],[1000,700,160],[-60,-900,120]];
function growInit(){const keep=[],rest=[];
  for(const b of BLD){if(b.gone)continue;const inCore=b.x>CORE.x0&&b.x<CORE.x1&&b.y>CORE.y0&&b.y<CORE.y1;let dv=1e9,inV=false;
    for(const [x,y,r] of VILLAGES){const d=hyp(b.x-x,b.y-y);if(d<r)inV=true;dv=Math.min(dv,Math.max(0,d-r))}
    const dc=Math.max(0,CORE.x0-b.x,b.x-CORE.x1)+Math.max(0,CORE.y0-b.y,b.y-CORE.y1),d=Math.min(dc,dv);
    if(b.tag||inCore||inV&&b.hue%3===0||b.hue%31===0)keep.push(b.i);else rest.push([d+(b.hue%997)/997*180,b.i])}
  rest.sort((a,b)=>a[0]-b[0]);BRANK=rest.map(r=>r[1]);BV0=keep;}
// how far down the queue the town has come
function growApply(force){if(!BRANK)growInit();const pop=S.wsim?S.wsim.pop:14000,n=Math.floor(clamp((pop-14000)/30000,0,1)*BRANK.length);
  const want=new Uint8Array(BLD.length);for(const i of BV0)want[i]=1;for(let k=0;k<n;k++)want[BRANK[k]]=1;
  for(const p of W.plotList)if(p.b&&S.biz[p.id]&&(S.biz[p.id].owner||p.id[0]==="p"))want[p.b.i]=1;
  for(const p of Object.values(W.plc))if(p.kind!=="plot"&&p.b)want[p.b.i]=1;
  let ch=0;for(let i=0;i<BLD.length;i++)if(BLD[i].gone)want[i]=0;else if(want[i]!==BVIS[i])ch++;
  if(ch||force){BVIS.set(want);W.growN=n;TCACHE.clear()}return ch}
// open land where a building will one day stand: fields, meadow and kitchen gardens, coloured by the season
const FIELDC=[["#a7b96c","#9fb062","#b5c27a","#8ea65a"],["#8fae5a","#c9b85a","#7fa04e","#b8c068"],["#c9a24a","#b08a46","#9fa25a","#d0b062"],["#e8ebe6","#dfe3dc","#e4e6e0","#d6dcd4"]];
function drawFields(g,bl,s){const si=S&&S.t!=null?seasonIdx(S.t):0,P=FIELDC[si];
  for(const b of bl){if(BVIS[b.i]||b.gone||isForest(b.x,b.y))continue;const k=1.9,c=Math.cos(b.a*D2R),sn=Math.sin(b.a*D2R),w=b.w*k+6,h=b.h*k+6;
    g.fillStyle=P[b.hue%4];g.globalAlpha=.55;g.beginPath();for(const [u,v] of [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]])g.lineTo(b.x+u*c-v*sn,b.y+u*sn+v*c);g.closePath();g.fill();
    // furrows on the ploughed ones, a stone dyke round the rest
    if(s>=1.5&&si!==3){g.globalAlpha=.25;g.strokeStyle="#5a4a2a";g.lineWidth=.25;g.beginPath();if(b.hue%3===0)for(let t=-w/2+2;t<w/2;t+=2.2){g.moveTo(b.x+t*c+h/2*sn,b.y+t*sn-h/2*c);g.lineTo(b.x+t*c-h/2*sn,b.y+t*sn+h/2*c)}g.stroke()}
    g.globalAlpha=1}}
