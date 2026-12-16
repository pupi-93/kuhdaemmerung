/* Ewig Kölle – Spielsimulation, Epoche 1: Ubier (38 v. Chr. – 50 n. Chr.).
   Läuft autoritativ im Durable Object (Online, bis 5 Spieler) oder im Browser (Solo).
   Eine gemeinsame Stadt: alle Spieler teilen Lager, Einwohner und Gebäude.
   Der Zustand ist reines JSON; Felder mit "_" werden nicht gespeichert. */
export const W=96,H=96,DT=0.05,VERSION=5,SEASON=45,YEAR=SEASON*4;
export const GRASS=0,AUE=1,FOREST=2,CLAY=3,STONE=4,WATER=5,BACH=6,FORD=7,ROAD=8,BRIDGE=9,WALL=10,GATE=11,DIKE=12;
export const SEAS=['🌱 Frühling','☀️ Sommer','🍂 Herbst','❄️ Winter'];
export const GOODS=['wood','clay','stone','grain','fish','bread','pottery','roman','beer'];
export const ICON={wood:'🪵',clay:'🧱',stone:'🪨',grain:'🌾',fish:'🐟',bread:'🍞',pottery:'🏺',roman:'🍷',beer:'🍺'};
export const GNAME={wood:'Holz',clay:'Lehm',stone:'Stein',grain:'Getreide',fish:'Fisch',bread:'Brot',pottery:'Keramik',roman:'Römische Waren',beer:'Bier (Cervesia)'};
export const ROLES={bau:{n:'Baumeister',i:'📐'},handel:{n:'Händler',i:'⚖️'},feld:{n:'Feldherr',i:'⚔️'},priester:{n:'Priester',i:'🔥'},koebes:{n:'Köbes',i:'🍺'}};
export const RK=Object.keys(ROLES);
/* Zuständigkeit: nur wer gerade diese Rolle spielt, darf das tun. Wechsel jederzeit. */
const BROLE={market:'handel',harbor:'handel',watch:'feld',well:'priester',altar:'priester',tavern:'koebes'};
export const broleOf=k=>BROLE[k]||(k==='wall'?'feld':'bau');
export const roleOf=(roles,p)=>roles&&roles[p]||'bau';
export const roleLock=(roles,p,r)=>roleOf(roles,p)!==r?`Das macht ${ROLES[r].i} ${ROLES[r].n}.`:'';
/* Schänke: Bestellungen der Gäste, jede kostet eine Ware aus dem Speicher */
export const DRINK={beer:['🍺','Cervesia'],roman:['🍷','Wein'],bread:['🍞','Brot'],fish:['🐟','Fisch']};
export const DK=Object.keys(DRINK);
/* Hausstufen (Anno): Bedürfnisse je Stufe */
export const LV=[{n:'Hütte',cap:6,need:['food']},{n:'Langhaus',cap:14,need:['food','health','safety']},{n:'Großes Langhaus',cap:24,need:['food','health','safety','pottery','joy']}];
const LVA=['eine Hütte','ein Langhaus','ein großes Langhaus'];
export const NEEDN={food:'🍞 Nahrung',health:'💧 Wasser',safety:'🛡️ Sicherheit',pottery:'🏺 Keramik',joy:'🍺 Geselligkeit'};
/* Gebäude. jobs = Arbeitsplätze, out/amt/t = Erzeugnis je Durchgang, inp = Zutaten, cov/r = Versorgungsradius */
export const BUILD={
 hut:{n:'Wohnhaus',i:'🛖',s:1,hp:40,auto:1},
 lager:{n:'Speicher',i:'📦',s:2,hp:150,cost:{wood:40},jobs:2,cov:'supply',r:6,d:'Träger bringen alle Waren hierher. Versorgt Häuser in der Nähe'},
 fisher:{n:'Fischer',i:'🐟',s:1,hp:60,cost:{wood:20},jobs:2,out:'fish',amt:3,t:16,need:'water',d:'direkt am Rhein bauen'},
 wood:{n:'Holzfäller',i:'🪓',s:1,hp:60,cost:{wood:10},jobs:2,out:'wood',amt:3,t:14,need:'forest',d:'braucht Wald in der Nähe'},
 farm:{n:'Gehöft',i:'🌾',s:2,hp:80,cost:{wood:30},jobs:4,out:'grain',amt:5,t:20,d:'Getreide. Auf der fruchtbaren Rheinaue +50 %, im Winter Pause'},
 bakery:{n:'Backhaus',i:'🍞',s:1,hp:60,cost:{wood:30,stone:5},jobs:2,inp:{grain:2},out:'bread',amt:4,t:16,d:'2 🌾 → 4 🍞'},
 clay:{n:'Lehmgrube',i:'🟤',s:1,hp:60,cost:{wood:20},jobs:3,out:'clay',amt:3,t:18,need:'clay',d:'braucht Lehmboden in der Nähe'},
 potter:{n:'Töpferei',i:'🏺',s:1,hp:60,cost:{wood:30,clay:10},jobs:3,inp:{clay:2,wood:1},out:'pottery',amt:2,t:20,d:'2 🧱 + 1 🪵 → 2 🏺'},
 quarry:{n:'Steinbruch',i:'⛏️',s:1,hp:80,cost:{wood:30},jobs:4,out:'stone',amt:2,t:22,need:'stone',d:'braucht Tuffstein in der Nähe'},
 tavern:{n:'Schänke',i:'🍺',s:1,hp:60,cost:{wood:30,clay:5},jobs:2,inp:{grain:2},out:'beer',amt:3,t:18,cov:'joy',r:7,d:'2 🌾 → 3 🍺 Cervesia. Geselligkeit im Umkreis, solange Bier im Speicher ist. Hier arbeitet der Köbes'},
 well:{n:'Brunnen',i:'💧',s:1,hp:60,cost:{wood:5,stone:10},cov:'health',r:6,d:'Wasser für Häuser im Umkreis'},
 market:{n:'Marktplatz',i:'⚖️',s:2,hp:80,cost:{wood:40},jobs:2,cov:'supply',r:10,d:'versorgt Häuser im großen Umkreis, Händler kommen hierher'},
 watch:{n:'Wachposten',i:'🛡️',s:1,hp:100,cost:{wood:40},jobs:3,cov:'safety',r:8,d:'Sicherheit im Umkreis. Stellt Regimenter auf'},
 harbor:{n:'Rheinhafen',i:'⚓',s:2,hp:150,cost:{wood:80,stone:20},jobs:4,need:'shore',cov:'supply',r:6,ms:'harbor',d:'Meilenstein. Römische Händler kommen öfter, bessere Preise'},
 altar:{n:'Ara Ubiorum',i:'🔥',s:2,hp:300,cost:{wood:40,stone:60,roman:20},ms:'altar',d:'Meilenstein. Altar für Augustus, braucht römische Waren'}
};
export const BK=Object.keys(BUILD);
/* Flächen, die man mit dem Finger zieht */
export const PAINT={
 road:{n:'Weg',i:'🛣️',cost:{wood:1},d:'Häuser wachsen nur an Wegen, Träger laufen dort schneller'},
 zone:{n:'Wohnzone',i:'🏠',cost:{},d:'hier ziehen Ubier ein, wenn Nahrung da ist'},
 wall:{n:'Holz-Erd-Wall',i:'🪵',cost:{wood:3},d:'hält Germanen auf. Auf einem Weg wird er zum Tor'},
 dike:{n:'Damm',i:'⛰️',cost:{wood:2},d:'hält das Rheinhochwasser ab'},
 clear:{n:'Abreißen',i:'🧹',cost:{},d:'Gebäude, Wege, Wälle und Zonen entfernen'}
};
export const FORMS={line:{n:'Linie',atk:1,def:1.25,spd:1},wedge:{n:'Keil',atk:1.35,def:.85,spd:1.12}};
export const REG={men:12,cost:{wood:20,fish:15},pop:12};
export const TRADES=[{give:{pottery:5},get:{roman:5}},{give:{grain:10},get:{stone:6}},{give:{fish:10},get:{roman:2}},{give:{wood:20},get:{stone:5}}];
export const EVN={flood:'🌊 Rheinhochwasser',raid:'⚔️ Germanen-Überfall',blight:'🥀 Missernte',trader:'🍷 Römischer Händler'};
/* Der Köbes: Kellner im Kölner Brauhaus. Seine Sprüche (Kölsch) erscheinen, sobald es eine Schänke gibt */
export const KOEBES=[
 'Wat wells do? Kölsch? Dat jitt et eets en 1.900 Johr. Hück jitt et Cervesia.',
 'Wasser? Dat kriss do am Brunne, nit bei mir.',
 'Ich bin hee dä Köbes, nit dinge Kellner!',
 'Ich frog nit, ich bring. Deckel drop, dann es Schluss.',
 'Dä Römer well Wein. Soll hä doch noh Rom jonn.',
 'Et kütt wie et kütt.',
 'Et hätt noch immer jot jejange.',
 'Wat fott es, es fott. Och dat Bier.',
 'Mer muss och jönne künne. Noch e Bier?',
 'Jede Jeck es anders. Ävver all han se Doosch.',
 'Dä Kuh jitt et nix. Die hätt ald Milch.',
 'Bier es och Brot, nur flüssig.',
 'Rheinhochwasser? Dann rück ens e Stück op dr Bank.'
];
export const FEST={cost:{beer:12},dur:90,cool:150};
/* Köbes-Metaspiel: Aktionen an der Theke (Abklingzeit in s) */
export const KACT={verz:{cd:30,m:8},lied:{cd:90,m:15,need:60}};
export const KRANZ=11; /* so viele Stangen passen in den Kölschkranz */
const VERZ=['Wat fott es, es fott.','Et hätt noch immer jot jejange.','Drink doch eine met!','Et kütt wie et kütt.','Jede Jeck es anders.','Wat wellste maache?','Kenne mer nit, bruche mer nit, fott domet!'];
export const FAME=[[85,3],[65,2],[0,1]]; /* ab Beliebtheit → Familien je Zuzug */
export const MSN={wall:'Holz-Erd-Wall (40 Felder)',altar:'Ara Ubiorum',harbor:'Rheinhafen',pop:'1.000 Einwohner'};
export const MSK=Object.keys(MSN);
/* Geschichte: kurze, historisch belegte Texte zu Start, Meilensteinen und Ereignissen */
export const HIST={
 start:['38 v. Chr. – Die Ubier','Der römische Feldherr Marcus Agrippa siedelt den germanischen Stamm der Ubier vom rechten auf das linke Rheinufer um. Auf einer hochwassersicheren Terrasse am Strom entsteht ihr Hauptort: das Oppidum Ubiorum, die Stadt der Ubier. Hier beginnt Köln.'],
 wall:['Der Holz-Erd-Wall','Ein Wall aus Erde und Holzbalken schützt das Oppidum. Auf der anderen Rheinseite leben Stämme wie die Sugambrer, die den romfreundlichen Ubiern feindlich gesinnt sind.'],
 altar:['Ara Ubiorum','Um die Zeitenwende errichten die Römer im Oppidum den Altar der Ubier, ein Kultzentrum für Kaiser Augustus und ganz Germanien. Im Jahr 9 n. Chr. dient hier der Cherusker Segimundus als Priester, bis er zu Arminius überläuft.'],
 harbor:['Der Rheinhafen','Vor der Siedlung liegt eine lang gestreckte Rheininsel. Der ruhige Rheinarm dahinter wird zum Hafen: Hier legen Händler mit Wein, Öl und feiner Keramik aus dem Süden an.'],
 pop:['Tausend Ubier','Das Oppidum ist zur größten Siedlung am Niederrhein gewachsen. Römische Soldaten, Händler und Ubier leben Seite an Seite.'],
 agrippina:['15 n. Chr. – Agrippina','Im Oppidum Ubiorum wird Julia Agrippina geboren, Tochter des Feldherrn Germanicus. Als Frau von Kaiser Claudius erwirkt sie im Jahr 50 n. Chr. für ihren Geburtsort das Stadtrecht: Colonia Claudia Ara Agrippinensium, kurz CCAA. Die Epoche der Römerstadt folgt im nächsten Update.'],
 flood:['Rheinhochwasser','Schmelzwasser und Regen lassen den Rhein über die Ufer treten. Die Aue steht unter Wasser. Deshalb bauten die Ubier ihre Siedlung auf die höhere Terrasse. Dämme halten das Wasser fern.'],
 raid:['Germanen-Überfall','Krieger der Sugambrer setzen über die Furten des Rheins. Stell Regimenter am Wachposten auf, wähle eine Formation und greif sie von der Seite an.'],
 blight:['Missernte','Nässe und Fäulnis verderben das Getreide auf den Feldern. Wer Vorräte im Speicher hat oder Fisch fängt, kommt durch.'],
 koebes:['Bier bei den Ubiern','Germanen und Kelten brauten Bier aus Gerste und Weizen, die Römer nannten es Cervesia und tranken lieber Wein. Den Köbes gibt es in Köln erst viel später: Er ist der Kellner im Brauhaus, mit blauer Schürze, und sein Name kommt von Jakob. Hier hilft er mit Augenzwinkern schon den Ubiern.'],
 trader:['Römischer Händler','Ein Händler aus dem Süden bietet Wein, Öl und Tuffstein aus der Eifel. Er nimmt Keramik, Getreide, Fisch und Holz.']
};
export const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
export const id=(x,y)=>y*W+x;
export const season=t=>Math.floor(t/SEASON)%4;
export const yearOf=t=>{const y=-38+Math.floor(t/YEAR);return y>=0?y+1:y}; /* es gibt kein Jahr 0 */
export const yearStr=y=>y<0?`${-y} v. Chr.`:`${y} n. Chr.`;
export const can=(res,c)=>Object.entries(c).every(([k,v])=>(res[k]||0)>=v);
export const costStr=c=>Object.entries(c).map(([k,v])=>v+ICON[k]).join(' ')||'kostenlos';
export const walkable=t=>t!==WATER&&t!==BACH&&t!==WALL;
export const buildable=t=>t===GRASS||t===AUE;
const N4=[[1,0],[-1,0],[0,1],[0,-1]];
const hs=(x,y,n=0)=>{const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
/* Versorgungsabdeckung (Markt/Speicher, Brunnen, Wachposten). Nur besetzte Gebäude zählen. Client und Server rechnen gleich. */
export function coverage(blds){
 const c={supply:new Uint8Array(W*H),health:new Uint8Array(W*H),safety:new Uint8Array(W*H),joy:new Uint8Array(W*H)};
 for(const b of blds){const d=BUILD[b.k];if(!d.cov||(d.jobs&&!b.wk))continue;
  const cx=b.x+d.s/2,cy=b.y+d.s/2,r=d.r,a=c[d.cov];
  for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(H-1,Math.ceil(cy+r));y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(W-1,Math.ceil(cx+r));x++)if((x+.5-cx)**2+(y+.5-cy)**2<=r*r)a[y*W+x]=1}
 return c;
}
/* Standortbedingung eines Gebäudes: leer = erlaubt */
export function siteErr(tt,tb,fl,k,x,y){
 const d=BUILD[k],s=d.s;
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){const X=x+i,Y=y+j;if(!inb(X,Y))return'Kein Platz hier.';const c=id(X,Y);if(!buildable(tt[c])||tb[c]||fl[c])return'Kein Platz hier.'}
 const near=(r,f)=>{for(let j=-r;j<s+r;j++)for(let i=-r;i<s+r;i++){const X=x+i,Y=y+j;if(inb(X,Y)&&f(tt[id(X,Y)]))return true}return false};
 if(d.need==='water'&&!near(1,t=>t===WATER))return'Fischer: direkt ans Rheinufer bauen.';
 if(d.need==='shore'&&!near(1,t=>t===WATER))return'Hafen: muss ans Rheinufer grenzen.';
 if(d.need==='forest'&&!near(4,t=>t===FOREST))return'Holzfäller: kein Wald in der Nähe.';
 if(d.need==='clay'&&!near(3,t=>t===CLAY))return'Lehmgrube: kein Lehmboden in der Nähe.';
 if(d.need==='stone'&&!near(3,t=>t===STONE))return'Steinbruch: kein Tuffstein in der Nähe.';
 return'';
}

/* Ein Isolate kann mehrere Räume bedienen: jeder Einstiegspunkt setzt G synchron neu. */
let G,IDX;
const rnd=(a,b)=>a+Math.random()*(b-a);
const E=i=>IDX.get(i);
function say(s,to=-1,h){G.ev.push(h?[to,s,h]:[to,s])}
function setT(c,t){if(G.tt[c]!==t){G.tt[c]=t;G.tch.push(c);G.mapV++}}
function use(s){G=s;if(!G.qs){G.qs={};G.rep={};G.qst={};G.km=50}if(G.fame==null)G.fame=30;G.km??=50;if(!G.pr)G.pr=newPriest();IDX=new Map();for(const b of G.blds)IDX.set(b.id,b);for(const r of G.regs)IDX.set(r.id,r)}
const pay=(c)=>{for(const k in c)G.st[k]-=c[k]};
const pop=()=>G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0);

/* ---------- Karte: Köln um 38 v. Chr. (Norden oben, Rhein im Osten) ---------- */
export const riverX=y=>62+y*.08+2.5*Math.sin(y/13);
export const ISLE=[34,54]; /* Rheininsel vor der Siedlung (y-Bereich) */
export const FORDS=[12,84];
export function genMap(){
 const tt=new Array(W*H).fill(GRASS),ta=new Array(W*H).fill(0);
 const set=(x,y,t,a=0)=>{if(inb(x,y)){tt[id(x,y)]=t;ta[id(x,y)]=a}};
 for(let y=0;y<H;y++){
  const cx=riverX(y),isle=y>=ISLE[0]&&y<=ISLE[1];
  const west=Math.round(cx-4-(isle?3:0)),east=Math.round(cx+4);
  /* Aue: breit im Norden und Süden, schmal vor der Terrasse der Siedlung */
  const terrace=y>=28&&y<=64,aw=terrace?1:Math.round(5+3*Math.sin(y/9)+(y<28?(28-y)*.12:(y-64)*.1));
  for(let x=0;x<W;x++){
   if(x>=west&&x<=east)set(x,y,WATER);
   else if(x<west&&x>=west-aw)set(x,y,AUE);
   else if(x>east&&x<=east+4+Math.round(2*hs(0,y,3)))set(x,y,AUE);
  }
  if(isle)for(let x=west+2;x<=west+4;x++)if(!(y===ISLE[0]||y===ISLE[1])||x===west+3)set(x,y,AUE);
  if(FORDS.includes(y)||FORDS.includes(y-1))for(let x=west;x<=east;x++)set(x,y,FORD);
 }
 /* Duffesbach: kommt von Westen und mündet südlich der Siedlung in den Rhein */
 let py=null;
 for(let x=0;x<W;x++){
  const y=Math.round(70-x*.13+1.5*Math.sin(x/7));
  if(tt[id(x,y)]===WATER)break;
  if(py!==null)for(let j=Math.min(py,y);j<=Math.max(py,y);j++)if(tt[id(x,j)]!==WATER)set(x,j,BACH);
  set(x,y,BACH);py=y;
 }
 const blob=(cx,cy,r,t,a,only=[GRASS,AUE])=>{for(let y=cy-r-1;y<=cy+r+1;y++)for(let x=cx-r-1;x<=cx+r+1;x++)if(inb(x,y)&&only.includes(tt[id(x,y)])&&Math.hypot(x-cx,y-cy)<=r+(hs(x,y,5)-.5)*1.6)set(x,y,t,a)};
 /* Wälder: Ville im Westen, Bergisches Land rechtsrheinisch, Haine nahe der Siedlung */
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const c=id(x,y);if(tt[c]!==GRASS&&tt[c]!==AUE)continue;
  const westF=x<10+5*Math.sin(y/8)+4*hs(1,y,2),eastF=x>riverX(y)+11+3*Math.sin(y/6)&&hs(x,y,9)>.18;
  if(westF||eastF){tt[c]=FOREST;ta[c]=50}
 }
 for(const [x,y,r] of [[38,34,2],[34,52,2],[24,14,3],[18,30,2],[30,86,3],[44,80,2],[26,62,2],[46,10,2]])blob(x,y,r,FOREST,50);
 /* Lehm (Lössboden) im Westen, Tuffstein im Südwesten (Richtung Eifel) */
 for(const [x,y,r] of [[26,24,2],[20,44,2],[34,74,2]])blob(x,y,r,CLAY,400);
 for(const [x,y,r] of [[8,86,2],[16,92,1],[4,76,1]])blob(x,y,r,STONE,300,[GRASS,AUE,FOREST]);
 return{tt,ta};
}
/* ---------- Neues Spiel ---------- */
export function newGame(){
 const m=genMap();
 G={v:VERSION,time:0,sp:1,paused:0,nid:1,mapV:1,tt:m.tt,bt:m.tt.slice(),ta:m.ta,tb:new Array(W*H).fill(0),zn:new Array(W*H).fill(0),fl:new Array(W*H).fill(0),
  st:{wood:150,clay:0,stone:15,grain:0,fish:40,bread:0,pottery:0,roman:0,beer:0},blds:[],regs:[],trips:[],roles:[],qs:{},rep:{},qst:{},km:50,fame:30,pr:null,
  val:{food:1,health:0,safety:0,joy:0,happy:1,work:1},dem:1,hunger:0,ms:{},era:0,evs:{},evT:240,evLast:'',wave:0,cowT:600,
  t1:0,t10:0,ev:[],tch:[],flc:0,bch:new Set(),bdel:[],newTrips:[]};
 IDX=new Map();
 /* Startsiedlung der Ubier auf der Terrasse */
 const X=48,Y=42;
 addB('lager',X,Y);
 for(let x=X-4;x<=X+6;x++)paintCell('road',x,Y+2,true);
 for(let y=Y-3;y<=Y+7;y++)paintCell('road',X+3,y,true);
 for(let y=Y+3;y<=Y+5;y++)for(let x=X-4;x<=X+2;x++)paintCell('zone',x,y,true);
 for(const [x,y] of [[X-3,Y+3],[X-1,Y+3],[X+1,Y+3]]){const h=addB('hut',x,y);h.res=4}
 G.pr=newPriest();
 return G;
}
function addB(k,x,y){
 const d=BUILD[k],b={id:G.nid++,k,x,y,s:d.s,hp:d.hp,max:d.hp,wk:0,prog:0,inp:{},fetch:0,st:0,lv:0,res:0,ok:0,okT:0,badT:0};
 G.blds.push(b);IDX.set(b.id,b);
 for(let j=0;j<d.s;j++)for(let i=0;i<d.s;i++){const c=id(x+i,y+j);G.tb[c]=b.id;G.tch.push(c)}
 G.bch.add(b.id);G.mapV++;G._cov=null;return b;
}
function delB(b){
 G.blds.splice(G.blds.indexOf(b),1);IDX.delete(b.id);
 for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++){const c=id(b.x+i,b.y+j);if(G.tb[c]===b.id){G.tb[c]=0;G.tch.push(c)}}
 G.bdel.push(b.id);G.mapV++;G._cov=null;
}
/* ---------- Wegsuche (A*) über das Gitter; Wege sind schnell ---------- */
function cost(c,raider){
 const t=G.tt[c];
 if(t===WATER||t===BACH)return 0;
 if(t===WALL)return raider?14:0;
 if(t===GATE)return raider?14:1;
 if(t===ROAD||t===BRIDGE)return 1;
 if(t===FOREST||t===CLAY||t===STONE)return 4;
 if(t===FORD)return 3;
 if(G.tb[c])return 3;
 return 2.4;
}
function astar(from,goals,raider,max=6000){
 const goal=new Set(goals);if(!goal.size)return null;
 const gx=goals.reduce((s,c)=>s+c%W,0)/goals.length,gy=goals.reduce((s,c)=>s+(c/W|0),0)/goals.length;
 const D=new Map([[from,0]]),P=new Map(),h=[[0,from]];
 const push=(v,c)=>{h.push([v,c]);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}};
 const pop=()=>{const top=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<h.length&&h[a][0]<h[m][0])m=a;if(b<h.length&&h[b][0]<h[m][0])m=b;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return top};
 let n=0;
 while(h.length&&n++<max){
  const [,c]=pop();
  if(goal.has(c)){const p=[c];let k=c;while(P.has(k)){k=P.get(k);p.unshift(k)}return{path:p,cost:D.get(c)}}
  const cx=c%W,cy=c/W|0,dc=D.get(c);
  for(const [dx,dy] of N4){
   const x=cx+dx,y=cy+dy;if(!inb(x,y))continue;const nc=id(x,y),k=goal.has(nc)?1:cost(nc,raider);if(!k)continue;
   const v=dc+k;if(v<(D.get(nc)??1e9)){D.set(nc,v);P.set(nc,c);push(v+Math.hypot(x-gx,y-gy),nc)}
  }
 }
 return null;
}
const ring=b=>{const o=[];for(let j=-1;j<=b.s;j++)for(let i=-1;i<=b.s;i++){if(i>=0&&j>=0&&i<b.s&&j<b.s)continue;const x=b.x+i,y=b.y+j;if(inb(x,y))o.push(id(x,y))}return o};
const door=b=>{let best=id(b.x,b.y),bv=1e9;for(const c of ring(b)){const k=cost(c);if(k&&k<bv){bv=k;best=c}}return best};
function route(a,b){
 if(!G._pc||G._pcV!==G.mapV){G._pc=new Map();G._pcV=G.mapV}
 const key=a.id+'>'+b.id;let r=G._pc.get(key);
 if(r===undefined){r=astar(door(a),ring(b).filter(c=>cost(c)),false);G._pc.set(key,r)}
 if(r)return r;
 const d=Math.hypot(a.x-b.x,a.y-b.y);return{path:[door(a),door(b)],cost:d*2.4}; /* kein Weg: querfeldein */
}
/* ---------- Träger (Siedler): Waren laufen sichtbar über die Wege ---------- */
const CARRY=2.2; /* Kosteneinheiten pro Sekunde */
function trip(from,to,g,a,kind){
 const r=route(from,to),t={id:G.nid++,g,a,to:to.id,kind,path:r.path,t0:G.time,dur:Math.max(1,r.cost/CARRY)};
 G.trips.push(t);G.newTrips.push(t);return t;
}
const lagers=()=>G.blds.filter(b=>b.k==='lager'&&b.wk>0);
function nearestOf(b,list){let r=null,bd=1e9;for(const o of list){const d=Math.hypot(o.x-b.x,o.y-b.y);if(d<bd){bd=d;r=o}}return r}
/* ---------- Arbeit ---------- */
function staff(){
 const P=pop(),force=Math.floor(P*.55);let left=force,jobs=0;
 for(const b of G.blds){const j=BUILD[b.k].jobs||0;if(!j)continue;jobs+=j;const w=Math.min(j,left);left-=w;if(b.wk!==w){b.wk=w;G._cov=null;G.bch.add(b.id)}}
 G.jobs=jobs;G.force=force;G.val.work=jobs?Math.min(1,(force-left)/jobs):1;
}
function resNear(b,t,r){for(let rr=1;rr<=r;rr++){let best=-1;for(let j=-rr;j<b.s+rr;j++)for(let i=-rr;i<b.s+rr;i++){const x=b.x+i,y=b.y+j;if(inb(x,y)&&G.tt[id(x,y)]===t){best=id(x,y);break}}if(best>=0)return best}return-1}
function produce(b,dt){
 const d=BUILD[b.k];if(!d.out)return;
 const flooded=floodedB(b);
 let st=0;
 if(flooded)st=4;else if(!b.wk)st=1;else if(!lagers().length)st=5;
 if(!st&&d.need&&d.need!=='water'&&d.need!=='shore'&&resNear(b,{forest:FOREST,clay:CLAY,stone:STONE}[d.need],d.need==='forest'?4:3)<0)st=2;
 if(!st&&d.inp){
  if(!can(b.inp,d.inp)){
   st=3;
   if(!b.fetch&&can(G.st,d.inp)){const l=nearestOf(b,lagers());pay(d.inp);for(const g in d.inp)trip(l,b,g,d.inp[g],'in');b.fetch=Object.keys(d.inp).length}
  }
 }
 if(!st){
  let m=b.wk/d.jobs;
  if(b.k==='farm'){
   const s=season(G.time);m*=s===3?0:s===1?1.2:1;if(s===3)st=6;
   let aue=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++)if(G.bt[id(b.x+i,b.y+j)]===AUE)aue++;
   if(aue>=2)m*=1.5*(G.evs.fert>G.time?1.3:1);
   if(G.evs.blight>G.time)m*=.3;
  }
  b.prog+=dt/d.t*m;
  if(b.prog>=1){
   b.prog=0;
   if(d.inp)for(const g in d.inp)b.inp[g]-=d.inp[g];
   if(d.need==='forest'||d.need==='clay'||d.need==='stone'){const c=resNear(b,{forest:FOREST,clay:CLAY,stone:STONE}[d.need],4);if(c>=0&&(G.ta[c]-=d.amt)<=0){setT(c,GRASS);G.bt[c]=GRASS}}
   trip(b,nearestOf(b,lagers()),d.out,d.amt,'out');
  }
 }
 if(b.st!==st){b.st=st;G.bch.add(b.id)}
}
export const STN=['','keine Arbeiter','Rohstoff fehlt in der Nähe','wartet auf Zutaten','überflutet','kein besetzter Speicher','Winterpause'];
/* ---------- Häuser (Anno-Stufen) und Zuzug (SimCity) ---------- */
const floodedB=b=>{for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)if(G.fl[id(b.x+i,b.y+j)])return true;return false};
function needsOf(b,cov){
 const c=id(b.x,b.y),food=G.st.fish+G.st.bread>0&&!!cov.supply[c];
 return{food,health:!!cov.health[c],safety:!!cov.safety[c],pottery:G.st.pottery>0&&!!cov.supply[c],joy:G.st.beer>0&&!!cov.joy[c]};
}
const meets=(n,lv)=>LV[lv].need.every(k=>n[k]);
function houses(dt){
 const cov=G._cov||(G._cov=coverage(G.blds));
 let fed=0,hl=0,sf=0,jy=0,hp=0,cnt=0;const fest=G.evs.fest>G.time?.25:0;
 for(const b of [...G.blds]){
  if(b.k!=='hut')continue;cnt++;
  const n=needsOf(b,cov),old=[b.lv,b.res];
  if(n.food)fed++;if(n.health)hl++;if(n.safety)sf++;if(n.joy)jy++;
  const fl=floodedB(b);
  /* Zufriedenheit des Hauses: Nahrung zählt am meisten, Hunger und Flut drücken sie */
  const bl=b.bl>G.time;b.hap=G.hunger?0:Math.max(0,Math.min(1,.35*n.food+.2*n.health+.2*n.safety+.25*n.joy+fest+(bl?.2:0)+(n.joy?(G.km-50)/250:0)+(G.fame-50)/500-(fl?.3:0)));hp+=b.hap;
  const okNow=meets(n,b.lv)&&!G.hunger&&!fl,okNext=b.lv<2&&!G.hunger&&!fl&&meets(n,b.lv+1);
  if(okNow)b.badT=0;else b.badT+=dt;
  if(fl||!n.food||G.hunger){if(fl||b.badT>6)b.res=Math.max(fl?0:1,b.res-1)}
  else if(b.res<LV[b.lv].cap)b.res=Math.min(LV[b.lv].cap,b.res+(G.fame>=75?2:1));
  if(okNext){b.okT+=dt*(.6+.8*b.hap);if(b.okT>=12){b.lv++;b.okT=0;b.max=b.hp=40+b.lv*30}}else b.okT=0;
  if(b.lv>0&&!okNow&&b.badT>20){b.lv--;b.badT=0;b.res=Math.min(b.res,LV[b.lv].cap)}
  /* Unzufriedene ziehen weg */
  if(b.hap<.25&&!G.hunger&&!fl){b.sadT=(b.sadT||0)+dt;if(b.sadT>15&&b.res>1){b.res--;b.sadT=0;if(!G._sadSaid){G._sadSaid=1;say('😞 Unzufriedene Ubier ziehen weg. Wasser, Sicherheit und Geselligkeit fehlen.')}}}else b.sadT=0;
  if(b.res<=0&&b.badT>30){delB(b);continue}
  const k=n.food+2*n.health+4*n.safety+8*n.pottery+16*n.joy+32*bl;
  if(old[0]!==b.lv||old[1]!==b.res||b.ok!==k){b.ok=k;G.bch.add(b.id)}
 }
 G.val.food=cnt?fed/cnt:1;G.val.health=cnt?hl/cnt:0;G.val.safety=cnt?sf/cnt:0;G.val.joy=cnt?jy/cnt:0;G.val.happy=cnt?Math.round(hp/cnt*100)/100:1;
}
function immigrate(){
 const P=pop(),food=G.st.fish+G.st.bread,unemp=G.force-G.jobs;
 const free=[];
 for(let c=0;c<W*H;c++)if(G.zn[c]&&!G.tb[c]&&buildable(G.tt[c])&&!G.fl[c]){
  const x=c%W,y=c/W|0;let road=false;
  for(let j=-2;j<=2&&!road;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j)<=2&&inb(x+i,y+j)&&[ROAD,BRIDGE,GATE].includes(G.tt[id(x+i,y+j)])){road=true;break}
  if(road)free.push(c);
 }
 /* Bedarf: Essen vorhanden und nicht zu viele Arbeitslose */
 const small=P<24,want=small||!G.hunger&&food>P*.15+4&&unemp<(G.fame>=70?18:10)&&(P<40||G.val.happy>=.25||G.fame>=60);
 G.dem=want?(free.length?2:1):0; /* 2 = Zuzug läuft, 1 = Bedarf, aber keine freie Wohnzone am Weg, 0 = kein Bedarf */
 /* sehr zufriedene Stadt: es spricht sich herum, doppelter Zuzug */
 /* beliebte Stadt: es spricht sich herum – mehr und größere Familien ziehen her */
 for(let n=want&&free.length?(small?1:FAME.find(([f])=>G.fame>=f)[1]):0;n>0&&free.length;n--){const i=(Math.random()*free.length)|0,c=free.splice(i,1)[0];const h=addB('hut',c%W,c/W|0);h.res=G.fame>=70?4:2;if(small)G.st.fish+=4} /* kleine Siedlung: Neuankömmlinge bringen Vorräte mit */
}
function eat(){
 const P=pop();let need=Math.ceil(P/25);
 const take=k=>{const v=Math.min(G.st[k],need);G.st[k]-=v;need-=v};
 if(G.st.bread>=G.st.fish){take('bread');take('fish')}else{take('fish');take('bread')}
 const was=G.hunger;G.hunger=need>0&&P>0?1:0;
 if(G.hunger&&!was)say('🍽️ Hunger! Die Vorräte an Fisch und Brot sind leer. Häuser verlieren Bewohner.');
 const lux=G.blds.reduce((n,b)=>n+(b.k==='hut'&&b.lv===2?b.res:0),0);
 G.st.pottery=Math.max(0,G.st.pottery-Math.ceil(lux/30));
 const cov=G._cov||(G._cov=coverage(G.blds)),thirsty=G.blds.reduce((n,b)=>n+(b.k==='hut'&&cov.joy[id(b.x,b.y)]?b.res:0),0);
 G.st.beer=Math.max(0,G.st.beer-Math.ceil(thirsty/40));
}
/* ---------- Ereignisse ---------- */
function nextEvent(){
 const P=pop(),harbor=G.blds.some(b=>b.k==='harbor'),s=season(G.time);
 const pool=[['trader',harbor?4:2.5],['flood',s===0?3:1.5],['blight',P>30?1.2:0],['raid',P>=40&&G.time>600?2+G.wave*.2:0]].filter(([k,w])=>w>0&&k!==G.evLast);
 let r=Math.random()*pool.reduce((a,p)=>a+p[1],0),k=pool[0][0];
 for(const [n,w] of pool)if((r-=w)<=0){k=n;break}
 G.evLast=k;G.evT=G.time+rnd(150,300);
 if(k==='trader')startTrader();
 if(k==='flood')startFlood(rnd(3,8)|0);
 if(k==='blight'){G.evs.blight=G.time+120;say('🥀 Missernte! Die Gehöfte bringen 2 Minuten lang kaum Getreide.',-1,'blight')}
 if(k==='raid'){G.evs.raidAt=G.time+30;say('👀 Späher melden: Sugambrer sammeln sich am anderen Rheinufer! In 30 Sekunden greifen sie an.',-1);if(G.blds.some(b=>b.k==='tavern'))say('🍺 Köbes: „Sugambrer? Die kriejen hee hüchstens e Wasser.“')}
}
function startTrader(){
 const at=G.blds.find(b=>b.k==='harbor')||G.blds.find(b=>b.k==='market');
 if(!at){say('🍷 Ein römischer Händler zieht vorbei. Ohne Marktplatz oder Rheinhafen kann er nicht handeln.');return}
 G.evs.trader=G.time+90;G.evs.tradeAt=at.k;
 say(`🍷 Ein römischer Händler ist am ${BUILD[at.k].n} – 90 Sekunden Zeit zum Handeln!`,-1,'trader');
}
/* Hochwasser: Breitensuche vom Rhein durch die Aue, Dämme halten es auf */
function startFlood(depth){
 const dist=new Int16Array(W*H).fill(-1),q=[];
 for(let c=0;c<W*H;c++)if(G.tt[c]===WATER){dist[c]=0;q.push(c)}
 for(let h=0;h<q.length;h++){const c=q[h],x=c%W,y=c/W|0;if(dist[c]>=depth)continue;
  for(const [dx,dy] of N4){const X=x+dx,Y=y+dy;if(!inb(X,Y))continue;const n=id(X,Y);if(dist[n]>=0)continue;
   const t=G.tt[n],base=G.bt[n];if(t===DIKE||t===WALL||t===GATE||base!==AUE&&t!==BACH)continue;dist[n]=dist[c]+1;q.push(n)}}
 G._fd=dist;G.evs.flood=G.time+40;G.evs.flood0=G.time;G.evs.depth=depth;G._fhit=new Set();
 say(`🌊 Rheinhochwasser! Der Strom steigt (Stärke ${depth}). Gebäude in der Aue sind in Gefahr.`,-1,'flood');
}
function flood(dt){
 if(!(G.evs.flood>G.time)){if(G._fd){G._fd=null;G.fl.fill(0);G.flc=0;G.flCh=1;const n=G._fhit?G._fhit.size:0;say(`🌊 Das Wasser geht zurück. ${n?n+' Gebäude standen unter Wasser.':'Kein Gebäude wurde getroffen.'} Die Aue ist jetzt besonders fruchtbar.`);G.evs.fert=G.time+240}return}
 if(!G._fd){G.evs.flood=0;return}
 const t=G.time-G.evs.flood0,lvl=Math.min(G.evs.depth,G.evs.depth*t/12)*(G.evs.flood-G.time<10?(G.evs.flood-G.time)/10:1);
 if(Math.floor(G.time*2)===Math.floor((G.time-dt)*2)&&G.flc)return dmgFlood(dt);
 let ch=0;
 for(let c=0;c<W*H;c++){const f=G._fd[c]>0&&G._fd[c]<=lvl?1:0;if(G.fl[c]!==f){G.fl[c]=f;ch=1}}
 if(ch){G.flc=1;G.flCh=1}
 dmgFlood(dt);
}
function dmgFlood(dt){
 for(const b of [...G.blds])if(floodedB(b)){G._fhit.add(b.id);b.hp-=dt*(b.k==='hut'?1.5:1);G.bch.add(b.id);if(b.hp<=0){say(`🌊 ${b.k==='hut'?LVA[b.lv]:BUILD[b.k].n} wurde fortgespült.`.replace('🌊 e','🌊 E'));delB(b)}}
}
/* ---------- Regimenter (Total War): Formation, Blickrichtung, Moral, Flanken ---------- */
function addReg(side,owner,x,y,men,fx,fy){
 const r={id:G.nid++,side,owner,x,y,men,max:men,fx,fy,tx:x,ty:y,form:'line',morale:100,rout:0,eng:0,charge:0,loss:0,path:null,pt:0,pcV:0,hit:0,age:0};
 G.regs.push(r);IDX.set(r.id,r);return r;
}
function startRaid(){
 G.wave++;const P=pop(),n=Math.min(6,1+Math.floor(P/150)+Math.floor(G.wave/2)),fy=FORDS[Math.random()<.5?0:1];
 const men=Math.min(16,8+G.wave);
 for(let i=0;i<n;i++)addReg(1,-1,W-1.5,fy+rnd(-3,3),men,-1,0);
 G.evs.raid=G.time+160;G.evs.raidAt=0;
 say(`⚔️ ${n} Kriegerhaufen der Sugambrer kommen über die ${fy<40?'nördliche':'südliche'} Furt!`,-1,'raid');
}
function regTarget(r){
 if(r.side===0)return[r.tx,r.ty];
 /* Germanen: über die Furt, dann zum nächsten Gebäude */
 const fy=FORDS.reduce((a,f)=>Math.abs(f-r.y)<Math.abs(a-r.y)?f:a,FORDS[0]);
 if(r.rout||G.evs.raid<G.time)return[W-1,r.y];
 if(r.x>riverX(r.y)+5)return[riverX(fy)-6,fy+.5];
 const b=nearestOf(r,G.blds);return b?[b.x+b.s/2,b.y+b.s/2]:[r.x,r.y];
}
function moveReg(r,dt){
 const [tx,ty]=regTarget(r);
 const d=Math.hypot(tx-r.x,ty-r.y);
 if(d<.3){r.path=null;return}
 const sp=(r.side?1.3:1.6)*FORMS[r.form].spd*(r.rout?1.4:1);
 if(!r.path||(r.pt-=dt)<0||r.pcV!==G.mapV){
  r.pt=2;r.pcV=G.mapV;const tc=id(Math.max(0,Math.min(W-1,tx|0)),Math.max(0,Math.min(H-1,ty|0)));
  const p=astar(id(r.x|0,r.y|0),[tc],r.side===1,10000);r.path=p?p.path.slice(1).map(c=>[c%W+.5,(c/W|0)+.5]):[[tx,ty]];
  if(r.path.length)r.path[r.path.length-1]=[tx,ty];
 }
 const nx=r.path[0];if(!nx)return;
 const nc=id(Math.max(0,Math.min(W-1,nx[0]|0)),Math.max(0,Math.min(H-1,nx[1]|0)));
 /* Germanen brechen durch Wall und Tor */
 if(r.side===1&&(G.tt[nc]===WALL||G.tt[nc]===GATE)&&Math.hypot(nx[0]-r.x,nx[1]-r.y)<1.2){
  G.ta[nc]-=r.men*.35*dt;if(G.ta[nc]<=0){setT(nc,G.tt[nc]===GATE?ROAD:G.bt[nc]);say('🪵 Die Germanen haben den Wall durchbrochen!')}return}
 const dx=nx[0]-r.x,dy=nx[1]-r.y,dd=Math.hypot(dx,dy),m=sp*dt;
 if(dd>.01&&!r.eng){const tf=Math.atan2(dy,dx);turn(r,tf,dt*3)}
 if(dd<=m){r.x=nx[0];r.y=nx[1];r.path.shift()}else{r.x+=dx/dd*m;r.y+=dy/dd*m}
}
function turn(r,ang,max){
 const cur=Math.atan2(r.fy,r.fx);let d=ang-cur;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
 const a=cur+Math.max(-max,Math.min(max,d));r.fx=Math.cos(a);r.fy=Math.sin(a);
}
/* Flanke: von hinten ×2, von der Seite ×1,5 */
function flank(att,def){const dx=att.x-def.x,dy=att.y-def.y,d=Math.hypot(dx,dy)||1,dot=(dx*def.fx+dy*def.fy)/d;return dot<-.3?2:dot<.4?1.5:1}
function combat(dt){
 const own=G.regs.filter(r=>r.side===0&&r.men>0),foe=G.regs.filter(r=>r.side===1&&r.men>0);
 let fighting=0;
 for(const r of G.regs){r.eng=0;r.age+=dt}
 for(const a of [...own,...foe]){
  if(a.rout)continue;
  const others=a.side?own:foe;let t=null,bd=1.6;
  for(const o of others){const d=Math.hypot(o.x-a.x,o.y-a.y);if(d<bd){bd=d;t=o}}
  if(!t){
   if(a.charge>0)a.charge-=dt;
   /* Germanen ohne Gegner greifen Gebäude an */
   if(a.side===1){const b=G.blds.find(b=>Math.hypot(b.x+b.s/2-a.x,b.y+b.s/2-a.y)<b.s/2+1.2);
    if(b){b.hp-=a.men*.15*dt;G.bch.add(b.id);a.hit=1;
     if(b.k==='lager')for(const g of GOODS)G.st[g]=Math.max(0,G.st[g]-G.st[g]*.02*dt);
     if(b.hp<=0){say(`🔥 Die Germanen haben ${b.k==='hut'?LVA[b.lv]:BUILD[b.k].n} zerstört!`);delB(b)}}}
   /* eigene Regimenter stürmen auf nahe Feinde zu */
   if(a.side===0){let n=null,nd=3;for(const o of foe){const d=Math.hypot(o.x-a.x,o.y-a.y);if(d<nd&&!o.rout){nd=d;n=o}}if(n&&!a.path){a.tx=n.x;a.ty=n.y;a.charge=a.form==='wedge'?3:1.5}}
   continue;
  }
  fighting=1;a.eng=t.id;turn(a,Math.atan2(t.y-a.y,t.x-a.x),dt*.7);
  const fl=flank(a,t),chg=a.charge>0?(a.form==='wedge'?1.8:1.25):1;
  const dmg=a.men*.08*FORMS[a.form].atk*chg*fl*(a.morale<50?.8:1)/FORMS[t.form].def*(t.rout?1.5:1)*dt;
  t.loss+=dmg;
  while(t.loss>=1&&t.men>0){t.loss-=1;t.men--;t.morale-=100/t.max*1.4*(fl>1?1.6:1)}
  if(fl>1)t.morale-=dt*3;
  a.charge=Math.max(0,a.charge-dt);
 }
 for(const r of G.regs){
  if(!r.eng&&!r.rout)r.morale=Math.min(100,r.morale+dt*2);
  if(r.morale<20&&!r.rout){r.rout=1;say(r.side?'🏃 Ein Kriegerhaufen der Germanen flieht!':'😱 Ein Regiment flieht!')}
  if(r.rout&&r.side===0){r.morale+=dt*3;const l=nearestOf(r,G.blds.filter(b=>b.k==='watch'||b.k==='lager'));if(l){r.tx=l.x+.5;r.ty=l.y+l.s+.5}if(r.morale>=50){r.rout=0;say('🚩 Das Regiment sammelt sich wieder.')}}
 }
 /* besetzte Wachposten setzen nahen Germanen zu */
 for(const b of G.blds)if(b.k==='watch'&&b.wk)for(const f of foe)if(Math.hypot(f.x-b.x-.5,f.y-b.y-.5)<3.5){f.loss+=.35*b.wk/3*dt;if(f.loss>=1){f.loss-=1;f.men--;f.morale-=100/f.max}}
 /* Regimenter derselben Seite schieben sich auseinander */
 for(let i=0;i<G.regs.length;i++)for(let j=i+1;j<G.regs.length;j++){const a=G.regs[i],b=G.regs[j];if(a.side!==b.side)continue;
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>1.1)continue;if(d<.01){dx=.1;dy=.05;d=.11}const k=(1.1-d)*.15/d;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}
 G.regs=G.regs.filter(r=>{
  if(r.men<=0||r.side===1&&(r.rout||G.evs.raid<G.time)&&r.x>W-3){IDX.delete(r.id);if(r.men>0&&!r.rout)G.evs.plunder=1;if(r.men<=0){say(r.side?'⚔️ Ein Kriegerhaufen der Germanen ist geschlagen.':'💀 Ein Regiment ist gefallen.');if(r.side)qadd('kill')}return false}return true});
 if(G.evs.raid&&!G.regs.some(r=>r.side===1)){G.evs.raid=0;say(G.evs.plunder?'💰 Die Sugambrer ziehen mit ihrer Beute zurück über den Rhein.':'🏆 Der Überfall ist abgewehrt! Die Ubier atmen auf.');G.evs.plunder=0}
 /* Zeitlupe während der Schlacht */
 G.sp+=((fighting?.5:1)-G.sp)*Math.min(1,dt*2);
}
/* ---------- Meilensteine ---------- */
function milestones(){
 const P=pop(),walls=G.tt.reduce((n,t)=>n+(t===WALL||t===GATE?1:0),0);
 const now={wall:walls>=40,altar:G.blds.some(b=>b.k==='altar'),harbor:G.blds.some(b=>b.k==='harbor'),pop:P>=1000};
 for(const k of MSK)if(now[k]&&!G.ms[k]){G.ms[k]=1;say(`🏛️ Meilenstein erreicht: ${MSN[k]}!`,-1,k)}
 G.wallN=walls;
 if(!G.era&&MSK.every(k=>G.ms[k])){G.era=1;say('👑 Die Ubier-Epoche ist vollendet!',-1,'agrippina')}
}

/* ---------- ein Simulationsschritt ---------- */
export function tick(state){
 use(state);if(G.paused)return;
 const dt=DT*G.sp;G.time+=dt;
 for(const b of [...G.blds])if(IDX.has(b.id))produce(b,dt);
 /* angekommene Träger */
 for(const t of G.trips)if(G.time>=t.t0+t.dur){
  t.done=1;
  if(t.kind==='out')G.st[t.g]+=t.a;
  else{const b=E(t.to);if(b){b.inp[t.g]=(b.inp[t.g]||0)+t.a;if(--b.fetch<0)b.fetch=0}}
 }
 G.trips=G.trips.filter(t=>!t.done);
 for(const r of [...G.regs])if(r.men>0)moveReg(r,dt);
 combat(dt);flood(dt);
 priestStep(dt);for(const b of G.blds)if(b.k==='tavern')tavern(b,dt);
 if((G.t1+=dt)>=1){G.t1=0;staff();houses(1);fameStep();milestones();quests()}
 if((G.t10+=dt)>=10){G.t10=0;eat()}
 if(Math.floor(G.time/2.5)!==Math.floor((G.time-dt)/2.5))immigrate();
 if(G.time>=G.evT)nextEvent();
 if(G.evs.raidAt&&G.time>=G.evs.raidAt)startRaid();
 if(G.evs.trader&&G.evs.trader<G.time){G.evs.trader=0;say('🍷 Der Händler zieht weiter.')}
 if((G.kbT=(G.kbT??200)-dt)<=0){G.kbT=rnd(180,360);if(G.blds.some(b=>b.k==='tavern'&&b.wk))say('🍺 Köbes: „'+KOEBES[(Math.random()*KOEBES.length)|0]+'“')}
 if((G.cowT-=dt)<=0){G.cowT=rnd(500,900);say(G.wallN?'🐄 Eine Kuh ist auf den Wall geklettert und muht Richtung Deutz. Niemand weiß, warum.':'🐄 Muuuh. Eine Kuh bestaunt den Rhein. Sie wird hier noch lange bleiben.')}
}

/* ---------- Priester: läuft über die Wege und in die Häuser, segnet und heilt ---------- */
const PRSP=2.2;
function newPriest(){const l=G&&G.blds&&G.blds.find(b=>b.k==='lager');return{x:l?l.x+1.5:48,y:l?l.y+2.5:44,path:[],go:0,cd:0,fx:1}}
function priestStep(dt){
 const pr=G.pr;pr.cd=Math.max(0,pr.cd-dt);
 if(pr.path.length){
  const [tx,ty]=pr.path[0],dx=tx-pr.x,dy=ty-pr.y,d=Math.hypot(dx,dy),road=[ROAD,BRIDGE,GATE].includes(G.tt[id(pr.x|0,pr.y|0)]),m=PRSP*(road?1.4:1)*dt;
  if(Math.abs(dx)>.01)pr.fx=dx>0?1:-1;
  if(d<=m){pr.x=tx;pr.y=ty;pr.path.shift();if(!pr.path.length)arrive()}else{pr.x+=dx/d*m;pr.y+=dy/d*m}
 }
 /* Soldaten in der Nähe werden geheilt */
 if((pr.ht=(pr.ht||0)+dt)>=2.5){pr.ht=0;
  for(const r of G.regs)if(r.side===0&&!r.rout&&Math.hypot(r.x-pr.x,r.y-pr.y)<2.5){if(r.men<r.max){r.men++;qadd('heal')}r.morale=Math.min(100,r.morale+8)}}
}
function blessHut(b){if(b.k!=='hut'||b.bl>G.time+60)return 0;b.bl=G.time+150;G.bch.add(b.id);qadd('bless');return 1}
function arrive(){
 const b=E(G.tb[id(G.pr.x|0,G.pr.y|0)]);
 if(b&&b.k==='hut'){if(blessHut(b))say('🔥 Hausbesuch: Der Priester segnet die Familie. 150 s lang zufriedener.',G.pr.by??-1)}
}
/* ---------- Schänke: Minispiel des Köbes ---------- */
const mood=(b,d)=>{b.mood=Math.max(0,Math.min(100,(b.mood??50)+d))};
function tavern(b,dt){
 b.ord=b.ord||[];b.mood??=50;b.cd=b.cd||{};
 if(!b.wk){b.ord.length=0;b.mood+=(20-b.mood)*.01*dt;return}
 for(const o of b.ord)o.t-=dt;
 /* ohne Köbes zapft das Personal selbst – langsam und knapp vor knapp, das hält die Stimmung nur mittelmäßig */
 if((b.as=(b.as||0)-dt)<=0){const i=b.ord.findIndex(o=>o.t<5&&G.st[o.d]>=1);if(i>=0){G.st[b.ord[i].d]--;b.ord.splice(i,1);b.as=3;mood(b,b.mood<45?2:-1)}}
 const gone=b.ord.filter(o=>o.t<=0).length;
 if(gone){b.ord=b.ord.filter(o=>o.t>0);mood(b,-4*gone);b.combo=0;G.qst.streak=0;
  if(!(G._kbm>G.time)){G._kbm=G.time+40;say('😠 Köbes, wo bleibst du? Gäste gehen durstig nach Hause.',G.roles.indexOf('koebes'))}}
 /* Stimmung driftet: leeres Fass drückt, volle Theke ohne Wartende hebt leicht */
 const goal=G.st.beer<1?15:b.ord.length?45:55;b.mood+=(goal-b.mood)*.006*dt;
 /* Stammgäste: je mehr Leute im Umkreis wohnen und je besser die Stimmung, desto mehr kommen */
 const near=G.blds.reduce((n,h)=>n+(h.k==='hut'&&Math.hypot(h.x-b.x,h.y-b.y)<=BUILD.tavern.r?h.res:0),0);
 const max=Math.min(6,2+Math.floor(near/25));
 if((b.oc=(b.oc??5)-dt)<=0){b.oc=rnd(3,7)*(1.3-b.mood/200)*(near>40?.8:1);
  if(b.ord.length<max)b.ord.push({d:Math.random()<.5?'beer':DK[Math.random()*DK.length|0],t:14+b.mood/10})}
}
/* Beliebtheit Kölns: Kneipenstimmung, Zufriedenheit, Geselligkeit – ändert sich langsam */
function fameStep(){
 const tv=G.blds.filter(b=>b.k==='tavern'&&b.wk);
 const avg=tv.length?tv.reduce((a,b)=>a+(b.mood??50),0)/tv.length:0,best=tv.reduce((a,b)=>Math.max(a,b.mood??0),0);
 G.km=tv.length?avg:G.km+(50-G.km)*.004;const km=(avg+best)/2; /* eine richtig gute Kneipe spricht sich herum */
 const target=tv.length?.45*km+.35*G.val.happy*100+.2*G.val.joy*100:Math.min(40,G.val.happy*45);
 G.fame+=(target-G.fame)*.02;
}
/* ---------- Aufgaben je Rolle (gehören der Rolle, nicht dem Spieler) ---------- */
function qadd(k,v=1){G.qst[k]=(G.qst[k]||0)+v}
const qv=k=>G.qst[k]||0;
const cntB=k=>G.blds.filter(b=>b.k===k).length;
const cntT=(...t)=>G.tt.reduce((n,v)=>n+(t.includes(v)?1:0),0);
const huts=()=>G.blds.filter(b=>b.k==='hut');
const newB=(r,list)=>({r,t:q=>`Baue ${BUILD[q.a].i} ${BUILD[q.a].n}`,m:q=>cntB(q.a),mk:()=>{const a=list.find(k=>!cntB(k)&&(k!=='altar'||G.st.roman>=20));return a&&{a,n:1}},rw:{wood:30,stone:10}});
const up=(v,s)=>(Math.floor(v/s)+1)*s;
export const QUEST={
 b_new:newB('bau',['fisher','wood','farm','bakery','clay','quarry','potter']),
 b_road:{r:'bau',t:q=>`Lege ${q.n} Felder Weg`,m:()=>cntT(ROAD,BRIDGE,GATE),mk:()=>({n:12}),rw:{wood:25}},
 b_pop:{r:'bau',abs:1,t:q=>`Bringe Köln auf ${q.n} Einwohner`,m:()=>pop(),mk:()=>({n:up(pop(),40)}),rw:{fish:30,wood:30}},
 b_lv:{r:'bau',abs:1,t:q=>`${q.n} Häuser auf Stufe Langhaus`,m:()=>huts().filter(b=>b.lv>=1).length,mk:()=>huts().length>=4&&{n:huts().filter(b=>b.lv>=1).length+2},rw:{clay:20,stone:10}},
 h_new:newB('handel',['market','harbor']),
 h_trade:{r:'handel',t:q=>`Handle ${q.n}× mit dem römischen Händler`,m:()=>qv('trade'),mk:()=>(cntB('market')||cntB('harbor'))&&{n:2},rw:{stone:20}},
 h_food:{r:'handel',abs:1,t:q=>`Lagere ${q.n} Nahrung (🐟 + 🍞)`,m:()=>G.st.fish+G.st.bread,mk:()=>({n:up(Math.max(G.st.fish+G.st.bread,pop()*.6),20)}),rw:{wood:40}},
 h_pot:{r:'handel',abs:1,t:q=>`Lagere ${q.n} 🏺 Keramik`,m:()=>G.st.pottery,mk:()=>cntB('potter')&&{n:up(G.st.pottery,10)},rw:{roman:4}},
 f_new:newB('feld',['watch']),
 f_wall:{r:'feld',t:q=>`Ziehe ${q.n} Felder Holz-Erd-Wall`,m:()=>cntT(WALL,GATE),mk:()=>!G.ms.wall&&pop()>=30&&{n:10},rw:{wood:30,stone:10}},
 f_reg:{r:'feld',t:()=>'Stelle ein Regiment auf',m:()=>qv('recruit'),mk:()=>cntB('watch')&&pop()>=32&&{n:1},rw:{fish:30}},
 f_kill:{r:'feld',t:()=>'Schlage einen Kriegerhaufen der Germanen',m:()=>qv('kill'),mk:()=>pop()>=40&&{n:1},rw:{stone:30,roman:3}},
 f_safe:{r:'feld',abs:1,t:q=>`Sicherheit für ${q.n} % der Häuser`,m:()=>Math.round(G.val.safety*100),mk:()=>cntB('watch')&&G.val.safety<.95&&{n:Math.min(100,up(G.val.safety*100,20))},rw:{wood:30}},
 p_bless:{r:'priester',t:q=>`Segne ${q.n} Häuser`,m:()=>qv('bless'),mk:()=>({n:4}),rw:{fish:20,clay:10}},
 p_heal:{r:'priester',t:q=>`Heile ${q.n} Soldaten`,m:()=>qv('heal'),mk:()=>G.regs.some(r=>r.side===0)&&{n:4},rw:{stone:15}},
 p_new:newB('priester',['well','altar']),
 p_water:{r:'priester',abs:1,t:q=>`Wasser für ${q.n} % der Häuser`,m:()=>Math.round(G.val.health*100),mk:()=>cntB('well')&&G.val.health<.95&&{n:Math.min(100,up(G.val.health*100,20))},rw:{clay:15}},
 k_new:newB('koebes',['tavern']),
 k_serve:{r:'koebes',t:q=>`Bediene ${q.n} Gäste`,m:()=>qv('serve'),mk:()=>cntB('tavern')&&{n:5},rw:{grain:15,wood:15}},
 k_streak:{r:'koebes',abs:1,t:q=>`${q.n} Gäste in Folge richtig bedienen`,m:()=>qv('streak'),mk:()=>cntB('tavern')&&{n:4},rw:{roman:3}},
 k_krone:{r:'koebes',t:q=>`Zapfe ${q.n} Kölsch mit schönem Krönchen`,m:()=>qv('krone'),mk:()=>cntB('tavern')&&{n:4},rw:{wood:20,clay:10}},
 k_runde:{r:'koebes',t:()=>'Schmeiß eine Runde',m:()=>qv('runde'),mk:()=>cntB('tavern')&&{n:1},rw:{grain:20}},
 k_fame:{r:'koebes',abs:1,t:q=>`Bring Kölns ⭐ Beliebtheit auf ${q.n} %`,m:()=>Math.round(G.fame),mk:()=>cntB('tavern')&&G.fame<95&&{n:Math.min(100,up(G.fame,15))},rw:{roman:4,wood:20}},
 k_beer:{r:'koebes',abs:1,t:q=>`Lagere ${q.n} 🍺 Bier`,m:()=>G.st.beer,mk:()=>cntB('tavern')&&{n:up(G.st.beer,10)},rw:{fish:25}}
};
export const QK=Object.keys(QUEST);
const qCur=q=>Math.max(0,Math.floor(QUEST[q.k].m(q)-q.b));
function quests(){
 for(const r of RK){
  const L=G.qs[r]=(G.qs[r]||[]).filter(q=>QUEST[q.k]);
  for(const q of [...L])if(qCur(q)>=q.n){
   L.splice(L.indexOf(q),1);for(const [k,v] of Object.entries(QUEST[q.k].rw))G.st[k]+=v;G.rep[r]=(G.rep[r]||0)+1;
   say(`✅ ${ROLES[r].i} ${ROLES[r].n}: ${QUEST[q.k].t(q)} – Belohnung ${costStr(QUEST[q.k].rw)}`);
  }
  if(L.length<2){
   const c=QK.filter(k=>QUEST[k].r===r&&!L.some(q=>q.k===k)).map(k=>[k,QUEST[k].mk()]).filter(x=>x[1]&&!(QUEST[x[0]].abs&&QUEST[x[0]].m(x[1])>=x[1].n));
   if(c.length){const [k,o]=c[Math.random()*c.length|0],q={k,a:o.a,n:o.n,b:0};if(!QUEST[k].abs)q.b=QUEST[k].m(q);L.push(q)}
  }
 }
}
/* ---------- Befehle (vom Server geprüft). online: wer gerade da ist ---------- */
function paintCell(k,x,y,free){
 if(!inb(x,y))return false;const c=id(x,y),t=G.tt[c];
 if(k==='zone'){if(!buildable(t)||G.tb[c]||G.zn[c])return false;G.zn[c]=1;G.tch.push(c);return true}
 if(k==='clear'){
  const b=E(G.tb[c]);if(b&&!b.k.match(/^(altar)$/)){delB(b);return true}
  if(G.zn[c]){G.zn[c]=0;G.tch.push(c);return true}
  if(t===ROAD||t===WALL||t===DIKE){setT(c,G.bt[c]);return true}
  if(t===BRIDGE){setT(c,BACH);return true}
  if(t===GATE){setT(c,ROAD);return true}
  return false;
 }
 if(G.tb[c])return false;
 const d=PAINT[k];let nt=-1,ex={};
 if(k==='road'){if(buildable(t))nt=ROAD;else if(t===BACH){nt=BRIDGE;ex={wood:4}}}
 if(k==='wall'){if(buildable(t)||t===DIKE)nt=WALL;else if(t===ROAD)nt=GATE}
 if(k==='dike'&&buildable(t))nt=DIKE;
 if(nt<0||t===nt)return false;
 const cs={...d.cost};for(const g in ex)cs[g]=(cs[g]||0)+ex[g];
 if(!free){if(!can(G.st,cs))return null;pay(cs)}
 setT(c,nt);G.zn[c]=0;if(nt===WALL||nt===GATE)G.ta[c]=60;
 return true;
}
export function command(state,p,m,online=[]){
 use(state);
 if(m.c==='pause'){G.paused=G.paused?0:1;say(G.paused?`⏸️ Spieler ${p+1} hat pausiert.`:'▶️ Weiter geht’s!');return}
 if(m.c==='role'&&RK.includes(m.r)){if(G.roles[p]!==m.r){G.roles[p]=m.r;say(`${ROLES[m.r].i} Du bist jetzt ${ROLES[m.r].n}.`,p)}return}
 const lock=r=>{const e=roleLock(G.roles,p,r);if(e)say(e,p);return!!e};
 if(m.c==='pgo'){
  if(lock('priester'))return;const x=Math.floor(+m.x),y=Math.floor(+m.y);if(!inb(x,y))return;
  const pr=G.pr,r=astar(id(Math.min(W-1,pr.x|0),Math.min(H-1,pr.y|0)),[id(x,y)],false,8000);
  pr.path=r?r.path.slice(1).map(c=>[c%W+.5,(c/W|0)+.5]):[];pr.by=p;if(!r)say('Dahin findet der Priester keinen Weg.',p);return;
 }
 if(m.c==='segen'){
  if(lock('priester'))return;const pr=G.pr;
  if(pr.cd>0){say(`🔥 Der nächste Segen geht in ${Math.ceil(pr.cd)} s.`,p);return}
  let n=0;for(const b of G.blds)if(Math.hypot(b.x+.5-pr.x,b.y+.5-pr.y)<=4)n+=blessHut(b);
  for(const r of G.regs)if(r.side===0&&Math.hypot(r.x-pr.x,r.y-pr.y)<4)r.morale=100;
  pr.cd=25;say(n?`🔥 ${n} Häuser gesegnet: 150 s lang zufriedener.`:'🔥 Hier ist kein Haus, das noch Segen braucht.',p);return;
 }
 if(m.c==='serve'){
  if(lock('koebes'))return;const b=E(m.b);if(!b||b.k!=='tavern'||!b.wk||!DRINK[m.d])return;
  const o=b.ord=b.ord||[],i=o.findIndex(q=>q.d===m.d);
  if(i<0){if(o.length){o.shift();mood(b,-5);b.combo=0;G.qst.streak=0;say('🤦 Köbes: „Dat hätt keiner bestellt!“ Der Gast geht beleidigt.',p)}return}
  if(G.st[m.d]<1&&!(m.d==='beer'&&b.kz&&b.kz.length)){say(`🍺 Köbes: „${DRINK[m.d][1]} es alle!“ Erst muss Nachschub in den Speicher.`,p);return}
  /* Kölsch kommt zuerst aus dem Kranz: frisch gezapft, gutes Krönchen = bessere Stimmung */
  const kq=m.d==='beer'&&b.kz&&b.kz.length?b.kz.shift():null;
  const q=o.splice(i,1)[0];if(kq==null)G.st[m.d]--;b.combo=(b.combo||0)+1;mood(b,4+Math.min(4,b.combo>>1)+(kq==null?0:Math.round(kq*3)));qadd('serve');qadd('streak');
  if(b.combo%5===0)say(`🔥 ${b.combo} in Folge! Köbes: „Läuft wie jeschmiert!“`,p);
  if(q.t>12){const g=['wood','clay','stone'][Math.random()*3|0];G.st[g]+=2;say(`🍺 Flott bedient! Trinkgeld: 2${ICON[g]}`,p)}
  return;
 }
 if(m.c==='paint'&&PAINT[m.k]&&Array.isArray(m.cells)){
  if(lock(broleOf(m.k)))return;
  let n=0,broke=false;
  for(const c of m.cells.slice(0,600)){const x=c%W,y=c/W|0;const r=paintCell(m.k,x,y,false);if(r===null){broke=true;break}if(r)n++}
  if(broke)say(`Nicht genug Rohstoffe für mehr ${PAINT[m.k].n}.`,p);
  return;
 }
 if(m.c==='build'){
  const k=m.k,d=BUILD[k];if(!d||d.auto)return;if(lock(broleOf(k)))return;const x=Math.floor(+m.x),y=Math.floor(+m.y);
  const e=siteErr(G.tt,G.tb,G.fl,k,x,y);if(e){say(e,p);return}
  if(d.ms&&G.blds.some(b=>b.k===k)){say(`${d.n} gibt es nur einmal.`,p);return}
  if(!can(G.st,d.cost)){say('Nicht genug Rohstoffe.',p);return}
  const first=k==='tavern'&&!G.blds.some(b=>b.k==='tavern');
  pay(d.cost);for(let j=0;j<d.s;j++)for(let i=0;i<d.s;i++)G.zn[id(x+i,y+j)]=0;addB(k,x,y);
  if(first)say('🍺 Die erste Schänke! Der Köbes bindet sich die Schürze um.',-1,'koebes');return;
 }
 /* Theke: Kölschkranz bedient alle Bier-Bestellungen auf einmal */
 if(m.c==='kranz'){
  if(lock('koebes'))return;const b=E(m.b);if(!b||b.k!=='tavern'||!b.wk)return;
  const o=b.ord=b.ord||[],kz=b.kz=b.kz||[],w=o.filter(q=>q.d==='beer').length;
  if(!w){say('🍻 Köbes: „Keiner will Kölsch? Dann bliev dä Kranz em Schaaf.“',p);return}
  /* der Köbes geht mit dem Kranz rum: erst gezapfte Stangen, der Rest wie früher aus dem Speicher */
  const z=Math.min(w,kz.length),r=w-z;
  if(G.st.beer<r){say(`🍻 Köbes: „Für dä Kranz bruch ich noch ${r} 🍺, et sin ävver nur ${Math.floor(G.st.beer)}. Eets zappe!“`,p);return}
  const qs=kz.splice(0,z),avg=z?qs.reduce((a,q)=>a+q,0)/z:0;G.st.beer-=r;
  b.ord=o.filter(q=>q.d!=='beer');b.combo=(b.combo||0)+w;mood(b,3*w+Math.round(z*3*avg)+(w>=3?4:0));qadd('serve',w);qadd('streak',w);
  say(`🍻 Kranz! ${w} Kölsch auf einen Schlag${z&&avg>=.85?', frisch gezapft mit schönem Krönchen':''}.`,p);return;
 }
 /* Theke: Zapfen (Minispiel) – eine Stange aus dem Fass in den Kranz */
 if(m.c==='zapf'){
  if(lock('koebes'))return;const b=E(m.b);if(!b||b.k!=='tavern'||!b.wk)return;
  const kz=b.kz=b.kz||[],q=Math.max(0,Math.min(1,+m.q||0));
  if(kz.length>=KRANZ){say('🍻 Köbes: „Dä Kranz es voll! Eets ens erömjonn.“',p);return}
  if(G.st.beer<1){say('🍺 Köbes: „Dat Fass es leer!“',p);return}
  G.st.beer--;
  if(q<.2){mood(b,-1);return}
  kz.push(Math.round(q*100)/100);qadd('zapf');if(q>=.85){mood(b,1);qadd('krone')}
  return;
 }
 if(m.c==='verz'||m.c==='lied'){
  if(lock('koebes'))return;const b=E(m.b),a=KACT[m.c];if(!b||b.k!=='tavern'||!b.wk)return;b.cd=b.cd||{};
  if((b.cd[m.c]||0)>G.time){say(`Köbes: „Nit esu flöck! Noch ${Math.ceil(b.cd[m.c]-G.time)} s.“`,p);return}
  if(a.need&&(b.mood??50)<a.need){say(`🎶 Für ein Lied ist die Stimmung zu flau (${Math.round(b.mood)} %, braucht ${a.need} %). Erst flott bedienen!`,p);return}
  b.cd[m.c]=G.time+a.cd;
  if(m.c==='lied'){for(const t of G.blds)if(t.k==='tavern'&&t.wk)mood(t,t===b?a.m:a.m/3);for(const q of b.ord)q.t+=6;
   say('🎶 Die ganze Schänke singt! Die Stimmung schwappt in die Nachbar-Kneipen, die Gäste warten gern.',p)}
  else{mood(b,a.m);for(const q of b.ord)q.t+=3;say(`🗣️ Köbes verzällt: „${VERZ[Math.random()*VERZ.length|0]}“`,p)}
  return;
 }
 if(m.c==='runde'){
  if(lock('koebes'))return;
  if(!G.blds.some(b=>b.k==='tavern'&&b.wk)){say('Ohne besetzte Schänke kein Köbes, ohne Köbes keine Runde.',p);return}
  if((G.evs.festCool||0)>G.time){say(`🍺 Köbes: „Langsam! Die nächste Runde jitt et en ${Math.ceil(G.evs.festCool-G.time)} Sekunde.“`,p);return}
  if(!can(G.st,FEST.cost)){say('🍺 Köbes: „Kein Bier, kein Fest. Erst brauen, dann feiern.“',p);return}
  pay(FEST.cost);qadd('runde');G.evs.fest=G.time+FEST.dur;G.evs.festCool=G.time+FEST.cool;
  say(`🍺 Spieler ${p+1} schmeißt eine Runde! Köbes: „Eine för all! Prost, Ubier!“ (${FEST.dur} s zufriedener)`);return;
 }
 if(m.c==='del'){const b=E(m.b);if(b&&b.s&&b.k!=='altar'&&!lock('bau'))delB(b);return}
 if(m.c==='recruit'){
  if(lock('feld'))return;
  const b=E(m.b);if(!b||b.k!=='watch'||!b.wk)return;
  if(pop()<REG.pop+20){say('Zu wenige Einwohner für ein Regiment (mindestens 32).',p);return}
  if(!can(G.st,REG.cost)){say('Nicht genug Rohstoffe.',p);return}
  pay(REG.cost);let need=REG.pop;
  for(const h of G.blds.filter(h=>h.k==='hut').sort((a,b)=>b.res-a.res)){const v=Math.min(need,h.res-1);if(v>0){h.res-=v;need-=v;G.bch.add(h.id)}if(!need)break}
  qadd('recruit');const r=addReg(0,p,b.x+.5,b.y+1.6,REG.men,0,1);r.ty=b.y+2.5;say(`🚩 Neues Regiment aufgestellt (${REG.men} Mann).`,p);return;
 }
 const r=E(m.id);
 if(r&&r.side===0){
  if(lock('feld'))return;
  const ok=r.owner===p||!online[r.owner];
  if(!ok){say('Dieses Regiment führt gerade ein anderer Feldherr.',p);return}
  if(m.c==='reg'&&!r.rout){r.tx=Math.max(.5,Math.min(W-.5,+m.x));r.ty=Math.max(.5,Math.min(H-.5,+m.y));r.path=null;r.charge=0;if(Number.isFinite(+m.fx)&&(m.fx||m.fy)){const l=Math.hypot(m.fx,m.fy);r.fx=m.fx/l;r.fy=m.fy/l}}
  if(m.c==='form'&&FORMS[m.f])r.form=m.f;
  if(m.c==='disband'){
   let back=r.men;for(const h of G.blds.filter(h=>h.k==='hut')){const v=Math.min(back,LV[h.lv].cap-h.res);if(v>0){h.res+=v;back-=v;G.bch.add(h.id)}if(!back)break}
   G.regs.splice(G.regs.indexOf(r),1);IDX.delete(r.id);say('🏠 Das Regiment kehrt nach Hause zurück.',p);
  }
  return;
 }
 if(m.c==='trade'&&G.evs.trader>G.time){
  if(lock('handel'))return;
  const t=TRADES[m.i];if(!t)return;if(!can(G.st,t.give)){say('Nicht genug Waren.',p);return}
  const f=G.evs.tradeAt==='harbor'?1:.6;pay(t.give);qadd('trade');for(const g in t.get)G.st[g]+=Math.max(1,Math.round(t.get[g]*f));
 }
}

/* ---------- Netzwerk-Schnappschuss ---------- */
const r2=v=>Math.round(v*100)/100;
const bArr=b=>[b.id,BK.indexOf(b.k),b.x,b.y,Math.ceil(b.hp),b.max,b.lv,b.res,b.wk,Math.round(b.prog*10),b.st,b.ok];
const tArr=t=>[t.id,GOODS.indexOf(t.g),t.a,t.path,r2(t.t0),r2(t.dur)];
export function snapshot(state,full){
 G=state;if(!G.qs||!G.pr)use(state);
 const P=G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0);
 const s={t:'s',ts:r2(G.time),sp:r2(G.sp),paused:G.paused,pop:P,force:G.force||0,jobs:G.jobs||0,
  st:Object.fromEntries(GOODS.map(k=>[k,Math.floor(G.st[k])])),val:G.val,dem:G.dem,hunger:G.hunger,ms:G.ms,era:G.era,roles:G.roles,wall:G.wallN||0,km:Math.round(G.km),fame:Math.round(G.fame),rep:G.rep,
  qs:Object.fromEntries(RK.map(r=>[r,(G.qs[r]||[]).map(q=>[QUEST[q.k].t(q),Math.min(q.n,qCur(q)),q.n])])),
  pr:[r2(G.pr.x),r2(G.pr.y),Math.ceil(G.pr.cd),G.pr.path.length?1:0,G.pr.fx],
  ord:G.blds.filter(b=>b.k==='tavern'&&b.ord&&b.ord.length).map(b=>[b.id,b.ord.map(o=>[DK.indexOf(o.d),Math.ceil(o.t)])]),
  tv:G.blds.filter(b=>b.k==='tavern').map(b=>[b.id,Math.round(b.mood??50),b.combo||0,Math.max(0,Math.ceil(((b.cd||{}).verz||0)-G.time)),Math.max(0,Math.ceil(((b.cd||{}).lied||0)-G.time)),(b.kz||[]).map(q=>Math.round(q*9)).join('')]),
  evs:{flood:G.evs.flood>G.time?1:0,blight:G.evs.blight>G.time?Math.ceil(G.evs.blight-G.time):0,trader:G.evs.trader>G.time?Math.ceil(G.evs.trader-G.time):0,tradeAt:G.evs.tradeAt,raid:G.evs.raid?1:0,fert:G.evs.fert>G.time?1:0,fest:G.evs.fest>G.time?Math.ceil(G.evs.fest-G.time):0,festCool:G.evs.festCool>G.time?Math.ceil(G.evs.festCool-G.time):0,next:Math.ceil(G.evT-G.time)},
  u:G.regs.map(r=>[r.id,r.side,r.owner,r2(r.x),r2(r.y),r.men,r.max,r2(r.fx),r2(r.fy),r.form==='wedge'?1:0,Math.round(r.morale),r.rout,r.eng?1:0,r.hit?1:0]),
  ev:full?[]:G.ev};
 for(const r of G.regs)r.hit=0;
 if(full){
  s.full=1;s.tt=encT(G.tt);s.zn=encT(G.zn);s.fl=flList();s.b=G.blds.map(bArr);s.tr=G.trips.map(tArr);
 }else{
  s.b=[...G.bch].map(E).filter(b=>b&&b.s).map(bArr);s.bd=G.bdel;s.tr=G.newTrips.map(tArr);
  s.tc=[...new Set(G.tch)].map(c=>[c,G.tt[c],G.zn[c]]);
  if(G.flCh)s.fl=flList();
 }
 return s;
}
const flList=()=>{const o=[];for(let c=0;c<W*H;c++)if(G.fl[c])o.push(c);return o};
/* Felder als Zeichenkette: ein Zeichen je Feld */
export const encT=a=>String.fromCharCode(...a.map(v=>48+v));
export const decT=s=>Array.from(s,ch=>ch.charCodeAt(0)-48);
export function flush(state){state.ev=[];state.tch=[];state.bdel=[];state.newTrips=[];state.bch=new Set();state.flCh=0}
/* Speicherform: ohne abgeleitete Felder; Sets werden zu Listen */
export function pack(state){
 const o=JSON.parse(JSON.stringify(state,(k,v)=>k[0]==='_'||k==='tb'||k==='fl'?undefined:v instanceof Set?[...v]:v));
 o.tt=encT(o.tt);o.bt=encT(o.bt);o.zn=encT(o.zn);o.ta=o.ta.map(v=>Math.round(v)).join(',');return o;
}
export function unpack(s){
 if(!s||typeof s.tt!=='string')return s;
 s.tt=decT(s.tt);s.bt=decT(s.bt);s.zn=decT(s.zn);s.ta=s.ta.split(',').map(Number);
 s.fl=new Array(W*H).fill(0);s.flc=0;if(s.evs)s.evs.flood=0;
 s.tb=new Array(W*H).fill(0);for(const b of s.blds)for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)s.tb[id(b.x+i,b.y+j)]=b.id;
 for(const k of GOODS)s.st[k]=s.st[k]||0;s.val.happy??=1;s.val.joy??=0;
 s.bch=new Set(s.bch||[]);return s;
}
