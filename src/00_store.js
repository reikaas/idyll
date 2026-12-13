/* ================= SAVES THAT SURVIVE (after Beyond the Vale's STORE) =================
   Every save key lives in memory first, is written through to localStorage when the browser allows it, and on the
   published page is mirrored to the artifact's private per-player storage. Each value carries a time; the newer copy wins. */
const STORE={keys:["idyll-slot1","idyll-slot2","idyll-slot3"],mem:{},mt:{},ls:true,db:null,base:"",dirty:new Set(),tm:0,state:"local",onSync:null};
(()=>{try{const old=localStorage.getItem("idyll-save1")||localStorage.getItem("brass-brine-save1");if(old&&!localStorage.getItem("idyll-slot1"))localStorage.setItem("idyll-slot1",old);
  for(const k of STORE.keys){const v=localStorage.getItem(k);if(v!=null)STORE.mem[k]=v}STORE.mt=JSON.parse(localStorage.getItem("idyll-mt")||"{}")}catch(e){STORE.ls=false}})();
function storeGet(k){return k in STORE.mem?STORE.mem[k]:null}
function storeLocal(k){try{if(k in STORE.mem)localStorage.setItem(k,STORE.mem[k]);else localStorage.removeItem(k);localStorage.setItem("idyll-mt",JSON.stringify(STORE.mt));STORE.ls=true}catch(e){STORE.ls=false}}
function storeSet(k,v){if(STORE.mem[k]===v)return;STORE.mem[k]=v;STORE.mt[k]=Date.now();storeLocal(k);STORE.dirty.add(k);storeFlushSoon()}
function storeDel(k){delete STORE.mem[k];STORE.mt[k]=Date.now();storeLocal(k);STORE.dirty.add(k);storeFlushSoon()}
function storeFlushSoon(){if(!STORE.db||STORE.tm)return;STORE.tm=setTimeout(storeFlush,4000)}
async function storeFlush(){STORE.tm=0;if(!STORE.db||STORE.busy)return;STORE.busy=true;const ks=[...STORE.dirty];STORE.dirty.clear();
  for(const k of ks){try{await STORE.db.doc(STORE.base+k).set({v:k in STORE.mem?STORE.mem[k]:null,t:STORE.mt[k]||Date.now()})}catch(e){STORE.dirty.add(k);STORE.state="error"}}
  STORE.busy=false;if(STORE.dirty.size)setTimeout(storeFlushSoon,8000);else STORE.state="cloud"}
async function storeConnect(){try{if(!window.claude||!claude.use)return;const db=await claude.use("db"),user=db&&await claude.use("user");if(!db||!user)return;
    const id=await user.id();if(!id)return;STORE.base=`data/users/${id}/`;const changed=[];
    for(const k of STORE.keys){let snap=null;try{snap=await db.doc(STORE.base+k).get()}catch(e){continue}const c=snap&&snap.exists?snap.data():null;
      const lt=STORE.mt[k]||0;if(c&&c.t>lt){if(c.v==null)delete STORE.mem[k];else STORE.mem[k]=c.v;STORE.mt[k]=c.t;storeLocal(k);changed.push(k)}
      else if((k in STORE.mem)&&(!c||lt>c.t))STORE.dirty.add(k)}
    STORE.db=db;STORE.state="cloud";if(STORE.dirty.size)storeFlush();if(changed.length&&STORE.onSync)STORE.onSync(changed)}
  catch(e){STORE.state=STORE.ls?"local":"memory"}}
addEventListener("pagehide",()=>{if(STORE.dirty.size)storeFlush()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&STORE.dirty.size)storeFlush()});
setTimeout(storeConnect,0);
function storeNote(){return STORE.state==="cloud"?"Your game is kept with your Claude account and follows you between devices.":STORE.ls?"Your game is kept in this browser.":"This browser blocks storage: the game lasts only until the page closes."}
