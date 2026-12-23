/* ================= GOODS, MARKETS, PLACES ================= */
const GOODS={
  fish:{n:"Fresh fish",u:"crates",b:4,c:"#9cc3cf"},
  coal:{n:"Coal",u:"sacks",b:3,c:"#3b3b3b"},
  timber:{n:"Timber",u:"bundles",b:2.5,c:"#a8743f"},
  salt:{n:"Salt",u:"barrels",b:3,c:"#e8e4da"},
  tin:{n:"Tinplate",u:"stacks",b:5,c:"#b9c0c6"},
  smoked:{n:"Smoked fish",u:"crates",b:15,c:"#c0703a"},
  klipp:{n:"Klippfisk",u:"bales",b:13,c:"#e2cf9a"},
  cans:{n:"Tinned fish",u:"cases",b:12,c:"#d9b54a"},
};
// stock-driven prices: few in stock → dear, glut → cheap
function unitPrice(m,g){const s=m.goods[g];if(!s)return null;return GOODS[g].b*(m.mult||1)*clamp(Math.pow(s.target/Math.max(1,s.stock),.55),.25,2.4)}
const buyPrice=(m,g)=>unitPrice(m,g)*1.12,sellPrice=(m,g)=>unitPrice(m,g)*.9;
// foreign ports, reached off the south edge of the map
const PORTS={
  mandal:{n:"Mandal",h:5,sz:1,sell:{fish:4.6,smoked:15,klipp:13,cans:12},buy:{timber:1.9,salt:3}},
  arendal:{n:"Arendal",h:7,sz:1,sell:{fish:5,smoked:17,klipp:14,cans:13.5},buy:{timber:2,coal:2.8}},
  skagen:{n:"Skagen",h:9,sz:2,sell:{fish:6.4,smoked:16,klipp:15,cans:13},buy:{salt:2.2}},
  prowl:{n:"the Skagerrak shipping lanes",h:3,sz:1,sell:{},buy:{},prowl:true},
  hamburg:{n:"Hamburg",h:26,sz:3,sell:{fish:5,smoked:19,klipp:21,cans:20},buy:{coal:1.7,tin:3.4,salt:2.4}},
};
const TITLES=[
  {n:"Townsfolk",rep:0,cost:0},
  {n:"Skipper",rep:15,cost:250},
  {n:"Shipowner",rep:55,cost:1200},
  {n:"Merchant",rep:140,cost:4000},
  {n:"Alderman of the Harbour Guild",rep:320,cost:12000},
];
const BOATS={
  faering:{n:"Færing (rowing boat)",len:6.5,beam:1.8,v:1.7,acc:.3,turn:30,cap:3,nets:.6,crew:0,coal:0,price:70,title:0,sea:0,col:"#a5784a",trim:"#5a3a1e"},
  sjekte:{n:"Sjekte",len:7,beam:2.4,v:2.8,acc:.3,turn:26,cap:4,nets:1,crew:0,coal:0,price:0,title:0,sea:0,col:"#ece6d6",trim:"#2f5a7a"},
  sloop:{n:"Sailing sloop",len:11,beam:3.4,v:3,acc:.2,turn:18,cap:10,nets:0,crew:0,coal:0,price:0,title:0,sea:1,col:"#f0ebdf",trim:"#7a2a1e"},
  launch:{n:"Steam launch",len:12.5,beam:3.4,v:4.2,acc:.35,turn:26,cap:8,nets:1,crew:1,coal:1.2,price:450,title:0,sea:1,col:"#f2ede0",trim:"#2f6a4a"},
  smack:{n:"Steam fishing smack",len:22,beam:6,v:4.6,acc:.25,turn:17,cap:26,nets:3,crew:3,coal:3,price:1900,title:1,sea:2,col:"#2f4f3c",trim:"#e8e0c8"},
  lighter:{n:"Cargo lighter",len:28,beam:7.5,v:3.4,acc:.18,turn:12,cap:70,nets:0,crew:2,coal:3.5,price:2600,title:2,sea:1,col:"#2b2622",trim:"#a0432e"},
  trawler:{n:"Steam trawler",len:40,beam:8.5,v:5,acc:.18,turn:10,cap:80,nets:7,crew:6,coal:7,price:6200,title:2,sea:3,col:"#24282b",trim:"#b0432e"},
  coaster:{n:"Coastal steamer",len:55,beam:9.5,v:5.4,acc:.14,turn:8,cap:180,nets:0,crew:7,coal:9,price:9800,title:3,sea:3,col:"#f0ebdf",trim:"#1f3a5a"},
};
const BIZ={
  smokehouse:{n:"Smokehouse",price:1300,title:1,slots:3,wage:4,store:80,in:{fish:2,timber:1},out:{smoked:1},rate:1.1,desc:"Smokes fresh fish over alder wood. 2 fish + 1 timber → 1 smoked fish"},
  saltery:{n:"Saltery",price:1700,title:1,slots:3,wage:4,store:90,in:{fish:3,salt:1},out:{klipp:2},rate:.8,desc:"Salts and dries cod into klippfisk on the rocks. 3 fish + 1 salt → 2 klippfisk"},
  cannery:{n:"Cannery",price:4600,title:2,slots:6,wage:5,store:160,in:{fish:2,tin:1,coal:1},out:{cans:3},rate:.9,desc:"A steam-driven canning line. 2 fish + 1 tinplate + 1 coal → 3 cases of tinned fish"},
  warehouse:{n:"Warehouse",price:900,title:0,slots:1,wage:3,store:400,in:{},out:{},rate:0,desc:"Holds 400 units of any goods at its quay"},
  tavern:{n:"Tavern",price:2200,title:1,slots:2,wage:3,store:0,in:{},out:{},rate:0,desc:"Earns from thirsty townsfolk every evening; more staff, more guests"},
};
// places on the map (snapped to the nearest building, street and water at start-up)
const PLACES=[
  {id:"fiske",n:"Fiskebrygga",sub:"fish market",x:-35,y:-460,qx:45,qy:-470,kind:"market",icon:"🐟"},
  {id:"torvet",n:"Torvet",sub:"market square",x:-72,y:-2,kind:"market",icon:"⚖"},
  {id:"tangen",n:"Tangen coal quay",sub:"coal, timber, salt and tinplate",x:810,y:-250,qx:790,qy:-350,kind:"market",icon:"⚒"},
  {id:"gjeste",n:"Gjestehavna",sub:"guest harbour",x:330,y:-300,qx:340,qy:-420,kind:"harbour",icon:"⚓"},
  {id:"office",n:"Harbour office",sub:"contracts and licences",x:300,y:-215,qx:390,qy:-300,kind:"office",icon:"✉"},
  {id:"kettle",n:"The Brass Kettle",sub:"tavern · hire crew and workers",x:95,y:-395,kind:"tavern",icon:"🍺"},
  {id:"yard",n:"Lund Mechanical Works",sub:"shipyard · buy boats",x:690,y:420,qx:590,qy:360,kind:"yard",icon:"⚙"},
  {id:"silo",n:"Silokaia export quay",sub:"export contracts are delivered here",x:-330,y:-650,qx:-250,qy:-560,kind:"export",icon:"⛴"},
  {id:"lodge",n:"Sailors' Home",sub:"a bed for 0.4 kr a night",x:150,y:-200,kind:"lodge",icon:"🛏"},
  {id:"farm",n:"Lund potato fields",sub:"day labour",x:832,y:769,kind:"farm",icon:"🥔"},
  {id:"school",n:"Latinskolen",sub:"the Cathedral School · evening classes",x:-70,y:111,kind:"school",icon:"✎"},
  {id:"radhus",n:"Rådhuset",sub:"town hall · the magistrate and the court",x:0,y:74,kind:"civic",icon:"⚖"},
  {id:"toll",n:"Tollboden",sub:"the custom house · duties, seizures, informers",x:-132,y:-163,kind:"civic",icon:"⚓"},
  {id:"gimle",n:"Gimle gård",sub:"a merchant's manor across the Otra",x:410,y:1420,kind:"civic",icon:"♜"},
  {id:"books",n:"Bøker & Kart",sub:"bookshop",x:-120,y:-60,kind:"shop",icon:"📚"},
  {id:"fort",n:"Christiansholm Fortress",sub:"fighting & shooting lessons",x:560,y:-20,kind:"fort",icon:"⚔"},
  {id:"lodgeb",n:"Lodge of the Brass Compass",sub:"a gentlemen's lodge, officially",x:-100,y:-3000,kind:"faction",icon:"⚜"},
  {id:"cove",n:"Hidden cove",sub:"Brass Compass moorings",x:215,y:-3292,qx:205,qy:-3318,kind:"harbour",icon:"⚓"},
  {id:"landing",n:"Bragdøy landing",sub:"a jetty facing the town",x:-318,y:-2788,qx:-310,qy:-2735,kind:"harbour",icon:"⚓"},
  {id:"tower",n:"Brass Compass watchtower",sub:"someone is always watching the fjord",x:-500,y:-2852,kind:"faction",icon:"🔭"},
  {id:"voie",n:"Voie",sub:"fishing village · buys fish",x:-1361,y:-3780,qx:-1330,qy:-3900,kind:"market",icon:"🐟"},
  {id:"flekk",n:"Flekkerøy",sub:"island village · buys fish",x:174,y:-7769,qx:900,qy:-7880,kind:"market",icon:"🐟"},
  {id:"dverg",n:"Dvergsnes",sub:"village harbour",x:3864,y:-2711,qx:3880,qy:-2735,kind:"harbour",icon:"⚓"},
  {id:"tommer",n:"Tømmerstø",sub:"village quay",x:5530,y:-2840,qx:5545,qy:-2830,kind:"harbour",icon:"⚓"},
  {id:"kongs",n:"Kongshavn",sub:"pilot station",x:6852,y:-3242,qx:6852,qy:-3242,kind:"harbour",icon:"⚓"},
  {id:"oksoy",n:"Oksøy lighthouse",sub:"the light on the Skagerrak",x:3345,y:-7927,qx:3345,qy:-7927,kind:"light",icon:"✦"},
  {id:"police",n:"Politikammeret",sub:"police station and cells",x:60,y:-60,kind:"police",icon:"🛡"},
  {id:"fence",n:"The man in the bowler hat",sub:"fence · only after dark",x:-395,y:-640,kind:"fence",icon:"🎩"},
  {id:"park",n:"Wergelandsparken",sub:"the park · crowds, gossip and shady deals",x:-79,y:81,kind:"leisure",icon:"🌳"},
  {id:"mast",n:"Odderøya airship mast",sub:"the daily mail airship",x:300,y:-960,kind:"mast",icon:"✈"},
  {id:"ravne",n:"Ravnedalen",sub:"General Wergeland's new park · quiet paths under the cliffs",x:-740,y:1170,kind:"leisure",icon:"🌲"},
  {id:"bane",n:"Baneheia",sub:"pine woods above the town · nobody asks questions",x:-822,y:885,kind:"leisure",icon:"🌲"},
  {id:"beach",n:"Bystranda",sub:"promenade",x:540,y:40,kind:"leisure",icon:"☀"},
  {id:"church",n:"Domkirken",sub:"cathedral",x:-104,y:12,kind:"leisure",icon:"✝"},
  // business plots
  {id:"p_smoke1",n:"Gravane smokehouse",x:-70,y:-560,qx:20,qy:-560,kind:"plot",biz:"smokehouse"},
  {id:"p_smoke2",n:"Nodeviga smokehouse",x:180,y:-620,qx:140,qy:-560,kind:"plot",biz:"smokehouse",owner:"tid"},
  {id:"p_salt1",n:"Odderøya saltery",x:250,y:-800,qx:370,qy:-830,kind:"plot",biz:"saltery"},
  {id:"p_salt2",n:"Kanalbyen saltery",x:40,y:-920,qx:-30,qy:-900,kind:"plot",biz:"saltery",owner:"wer"},
  {id:"p_can1",n:"Silokaia cannery",x:-220,y:-760,qx:-180,qy:-860,kind:"plot",biz:"cannery"},
  {id:"p_ware1",n:"Gravane warehouse",x:-160,y:-440,qx:-160,qy:-520,kind:"plot",biz:"warehouse"},
  {id:"p_ware2",n:"Tangen warehouse",x:760,y:-80,qx:640,qy:-150,kind:"plot",biz:"warehouse"},
  {id:"p_tav1",n:"The Golden Anchor",x:720,y:620,kind:"plot",biz:"tavern"},
];
const HOUSES={
  you:{n:"House Ravn",col:"#c8a04a"},
  wer:{n:"House Wergeland",col:"#4f8a5b"},
  tid:{n:"Tidemand & Sons",col:"#8a4f7a"},
  npc:{n:"independent",col:"#7a7568"},
};
const FIRST=["Ole","Hans","Lars","Nils","Knut","Anders","Johan","Peder","Erik","Tor","Gunnar","Olaf","Sven","Jens","Halvor","Sigurd","Torvald","Kristian","Tobias","Elias",
  "Anna","Marie","Ingrid","Karen","Berit","Sigrid","Kari","Hanne","Elise","Gudrun","Ragnhild","Astrid","Signe","Martha","Inger","Olga","Helga","Johanne","Dorthea","Live"];
const LASTN=["Olsen","Hansen","Larsen","Nilsen","Johansen","Pedersen","Andersen","Eriksen","Tobiassen","Gundersen","Salvesen","Thorsen","Kristiansen","Svendsen","Abrahamsen",
  "Vigeland","Fidjeland","Sødal","Lund","Odderstøl","Grim","Hellesund","Torjussen","Fjeld","Moen","Strand","Berge","Holte","Vik","Sande"];
const BOATNAMES=["Måken","Terna","Sølvpil","Hermine","Brisen","Lykken","Haabet","Anna Kathrine","Sjøblomsten","Kobberkjelen","Stormfuglen","Fremad","Dampjenta","Sørlandet",
  "Kristine","Odin","Tordenskjold","Sild","Havørn","Messing","Valkyrjen","Nordstjernen","Ternen","Skarven","Ærfuglen","Tobias","Laksen","Rosa","Gamle Jens","Kvikk"];
