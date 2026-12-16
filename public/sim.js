/* Kuhdämmerung – Spielsimulation.
   Läuft autoritativ im Durable Object (Online) oder im Browser (Solo).
   Der Zustand ist reines JSON: Einheiten/Gebäude referenzieren sich über IDs. */
export const W=80,H=120,SEASON=270,DT=0.05,SNOW=10,VERSION=4;
export const GRASS=0,FOREST=1,STONE=2,GOLD=3,WATER=4,CANAL=5,TRAP=6;
export const AGES=['Steinzeit','Bronzezeit','Eisenzeit','Mittelalter','Pulverzeit'];
export const SEAS=['🌱 Frühling','☀️ Sommer','🍂 Herbst','❄️ Winter'];
export const ICON={food:'🌾',wood:'🪵',stone:'🪨',gold:'🪙',relic:'🏺'};
export const AGECOST=[{food:120,wood:100,relic:1},{food:220,wood:180,stone:80,relic:1},{food:350,stone:180,gold:100,relic:1},{food:500,wood:350,stone:250,gold:250,relic:1}];
/* Bau-Baum: age = ab Zeitalter, req = Gebäude, das schon stehen muss */
export const BUILD={
 center:{n:'Dorfzentrum',i:'🏛️',hp:700,s:2,age:9,cost:{}},
 house:{n:'Haus',i:'🏠',hp:120,s:1,age:0,cost:{wood:40},d:'+5 Einwohner'},
 farm:{n:'Acker',i:'🟫',hp:60,s:1,age:0,cost:{wood:30},d:'Nahrung anbauen'},
 lumber:{n:'Holzfällerhütte',i:'🪓',hp:120,s:1,age:0,cost:{wood:35},d:'Holz abladen, +20% nah'},
 mine:{n:'Bergwerk',i:'⛏️',hp:140,s:1,age:0,cost:{wood:50},d:'Stein/Gold abladen, +20% nah'},
 store:{n:'Lager',i:'📦',hp:150,s:1,age:0,cost:{wood:50},d:'alles abladen'},
 barracks:{n:'Kaserne',i:'⚔️',hp:250,s:2,age:0,cost:{wood:90},d:'Fußvolk'},
 mill:{n:'Mühle',i:'🌀',hp:180,s:1,age:1,cost:{wood:100},req:'farm',d:'+40% Ernte nah'},
 pasture:{n:'Kuhweide',i:'🐄',hp:80,s:2,age:1,cost:{wood:60,food:60},req:'farm',d:'Milch – Achtung!'},
 smithy:{n:'Schmiede',i:'⚒️',hp:200,s:1,age:1,cost:{wood:100,stone:20},req:'barracks',d:'Waffen & Rüstung'},
 wall:{n:'Mauer',i:'🧱',hp:260,s:1,age:1,cost:{stone:12}},
 tower:{n:'Turm',i:'🗼',hp:250,s:1,age:2,cost:{wood:50,stone:80},req:'smithy',d:'schießt selbst'},
 market:{n:'Markt',i:'⚖️',hp:180,s:2,age:2,cost:{wood:100},req:'mill',d:'handeln'},
 stable:{n:'Stall',i:'🐎',hp:220,s:2,age:2,cost:{wood:120},req:'barracks',d:'Reiterei'},
 academy:{n:'Universität',i:'🎓',hp:220,s:2,age:2,cost:{wood:150,stone:80},req:'smithy',d:'Forschung'},
 workshop:{n:'Werkstatt',i:'🛠️',hp:200,s:2,age:3,cost:{wood:160,gold:40},req:'academy',d:'Belagerung'},
 temple:{n:'Tempel',i:'⛩️',hp:240,s:2,age:3,cost:{stone:150,gold:60},req:'market',d:'heilt Truppen'},
 tavern:{n:'Schenke',i:'🍺',hp:140,s:1,age:0,cost:{wood:70},req:'house',d:'Kürbis bewirtet Gäste'},
 nest:{n:'Frostnest',i:'❄️',hp:1800,s:3,age:9,cost:{},enemy:true},
 lair:{n:'Frosthöhle',i:'❄️',hp:900,s:2,age:9,cost:{},enemy:true}
};
export const UNIT={
 vil:{n:'Dorfbewohner',hp:40,dmg:3,range:1.1,spd:2.2,cost:{food:40},age:0,at:'center',t:8},
 priest:{n:'Priester',hp:60,dmg:0,range:1.1,spd:2.4,cost:{},age:0,t:0,d:'segnet und heilt'},
 dog:{n:'Hütehund',hp:30,dmg:2,range:1.1,spd:4.2,cost:{food:50},age:0,at:'center',t:6,d:'Späher, sieht weit'},
 club:{n:'Keulenkämpfer',hp:80,dmg:11,range:1.1,spd:2,cost:{food:45,wood:15},age:0,at:'barracks',t:8},
 spear:{n:'Speerträger',hp:70,dmg:8,range:1.2,spd:2.1,cost:{food:35,wood:25},age:1,at:'barracks',t:7,bonus:3,d:'×3 gegen Kühe'},
 bow:{n:'Bogenschütze',hp:55,dmg:9,range:4.5,spd:2,cost:{food:40,wood:45},age:1,at:'barracks',t:9},
 rider:{n:'Reiter',hp:140,dmg:16,range:1.2,spd:3.4,cost:{food:90,gold:30},age:2,at:'stable',t:11},
 knight:{n:'Ritter',hp:230,dmg:22,range:1.2,spd:3,cost:{food:120,gold:75},age:3,at:'stable',t:14},
 siege:{n:'Katapult',hp:110,dmg:45,range:6,spd:1.1,cost:{wood:120,gold:60},age:3,at:'workshop',t:16},
 zombie:{n:'Frostzombie',hp:36,dmg:7,range:1.1,spd:1,z:1},
 cow:{n:'Zombiekuh',hp:70,dmg:12,range:1.2,spd:1.5,z:1},
 rcow:{n:'Kuhreiter',hp:110,dmg:18,range:1.3,spd:1.7,z:1}
};
/* Technologie-Baum: wird im Gebäude "at" erforscht */
export const TECH={
 loom:{n:'Webstuhl',at:'center',age:0,cost:{food:80},t:20,d:'Dorfbewohner +50% Leben'},
 wheel:{n:'Schubkarre',at:'center',age:1,cost:{food:150,wood:75},t:30,d:'Arbeiter tragen +50%, laufen +10%'},
 axe:{n:'Doppelaxt',at:'lumber',age:0,cost:{food:80,wood:40},t:20,d:'Holz +25%'},
 saw:{n:'Bügelsäge',at:'lumber',age:2,req:'axe',cost:{food:150,wood:100},t:30,d:'Holz +25%'},
 pick:{n:'Spitzhacke',at:'mine',age:1,cost:{food:100,wood:60},t:25,d:'Stein & Gold +25%'},
 shaft:{n:'Schachtbau',at:'mine',age:2,req:'pick',cost:{food:180,wood:120},t:30,d:'Stein & Gold +25%'},
 plough:{n:'Schwerer Pflug',at:'mill',age:1,cost:{food:100,wood:80},t:25,d:'Ernte +20%'},
 rotation:{n:'Dreifelderwirtschaft',at:'mill',age:2,req:'plough',cost:{food:200,wood:120},t:30,d:'Boden erholt sich schneller'},
 forge:{n:'Schmiedekunst',at:'smithy',age:1,cost:{food:120,wood:60},t:25,d:'Nahkämpfer +15% Angriff'},
 fletch:{n:'Befiederung',at:'smithy',age:1,cost:{food:100,wood:80},t:25,d:'Bögen & Türme +1 Reichweite'},
 mail:{n:'Kettenhemd',at:'smithy',age:2,req:'forge',cost:{food:150,gold:60},t:30,d:'Kämpfer −20% Schaden'},
 plate:{n:'Plattenrüstung',at:'smithy',age:3,req:'mail',cost:{food:250,gold:150},t:40,d:'Kämpfer −20% Schaden'},
 conscript:{n:'Wehrpflicht',at:'barracks',age:2,cost:{food:200,gold:100},t:30,d:'Ausbildung 30% schneller'},
 horse:{n:'Hufeisen',at:'stable',age:2,cost:{food:150,gold:50},t:25,d:'Reiterei +20% Tempo'},
 guild:{n:'Händlergilde',at:'market',age:2,cost:{food:200,gold:50},t:30,d:'bessere Preise'},
 masonry:{n:'Steinmetzkunst',at:'academy',age:2,cost:{wood:150,stone:100},t:30,d:'Gebäude +30% Leben'},
 ballistics:{n:'Ballistik',r:'feld',at:'academy',age:2,cost:{wood:200,gold:100},t:35,d:'Türme & Zentrum +30% Schaden'},
 fortify:{n:'Befestigung',r:'feld',at:'academy',age:3,req:'masonry',cost:{stone:200,gold:100},t:35,d:'Mauern & Türme +50% Leben'},
 chemistry:{n:'Chemie',r:'feld',at:'academy',age:3,req:'ballistics',cost:{food:250,gold:200},t:40,d:'Belagerung +30% Schaden'},
 faith:{n:'Glaube',at:'temple',age:3,cost:{gold:150},t:30,d:'Tempelheilung doppelt'}
};
export const MIL=['club','spear','bow','rider','knight','siege'];
/* Sichtweite in Feldern (Nebel) */
export const SIGHT={priest:5,vil:4,dog:8,club:5,spear:5,bow:6,rider:6,knight:6,siege:5};
export const BSIGHT={center:8,tower:9};
/* Rollen: jeder Spieler spielt gerade eine davon und darf nur deren Aufgaben erledigen. Wechsel jederzeit. */
export const ROLES={
 bau:{n:'Baumeister',i:'🧱',d:'baut Häuser, Höfe und Wirtschaft'},
 handel:{n:'Händler',i:'⚖️',d:'Markt, Preise und Gold'},
 feld:{n:'Feldherr',i:'⚔️',d:'Militärgebäude, Ausbildung, Truppen führen'},
 priest:{n:'Priester',i:'🙏',d:'läuft durchs Dorf, auch in Häuser – segnet und heilt'},
 kuerbis:{n:'Kürbis',i:'🎃',d:'bedient die Gäste in der Schenke'}
};
export const RK=Object.keys(ROLES);
const BROLE={barracks:'feld',stable:'feld',smithy:'feld',tower:'feld',wall:'feld',workshop:'feld',market:'handel',temple:'priest'};
export const broleOf=k=>BROLE[k]||'bau';
export const troleOf=k=>TECH[k].r||broleOf(TECH[k].at);
/* wer welche Einheit befehligen bzw. ausbilden darf */
export const uroleOf=k=>k==='priest'?'priest':MIL.includes(k)?'feld':'';
export const roleLock=(pl,r)=>r&&pl.role!==r?`nur ${ROLES[r].i} ${ROLES[r].n}`:'';
/* Schenke: Bestellungen der Gäste */
export const DRINK={beer:'🍺 Bier',milk:'🥛 Milch',soup:'🥣 Suppe',cake:'🥧 Kürbiskuchen'};
export const DK=Object.keys(DRINK);
export const UK=Object.keys(UNIT),BK=Object.keys(BUILD),TK=Object.keys(TECH),CROPS=['auto','wheat','turnip'],OK=['','gather','farm','dig','move','attack'];
/* Bedingungen, die Client (Buttons/Baum) und Server (Prüfung) teilen */
export const hasB=(blds,p,k)=>{for(const b of blds)if(b.p===p&&b.k===k)return true;return false};
export function buildLock(pl,blds,p,k){const d=BUILD[k];if(d.age>pl.age)return`ab ${AGES[d.age]}`;if(d.req&&!hasB(blds,p,d.req))return`braucht ${BUILD[d.req].n}`;return''}
export function techLock(pl,k){const d=TECH[k];if(pl.tech.includes(k))return'erforscht';if(d.age>pl.age)return`ab ${AGES[d.age]}`;if(d.req&&!pl.tech.includes(d.req))return`braucht ${TECH[d.req].n}`;return''}
export const RES={[FOREST]:'wood',[STONE]:'stone',[GOLD]:'gold'};
export const inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H;
export const id=(x,y)=>y*W+x;
export const season=g=>Math.floor(g.time/SEASON)%4;
export function watered(tt,b){for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const x=b.x+i,y=b.y+j;if(inb(x,y)&&tt[id(x,y)]===CANAL)return true}return false}
/* Sichtfeld aller eigenen Einheiten und Gebäude (Team-Sicht): Array mit 0/1 je Feld */
export function computeVis(units,blds,ages){
 const v=new Uint8Array(W*H);
 const see=(cx,cy,r)=>{for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(H-1,Math.ceil(cy+r));y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(W-1,Math.ceil(cx+r));x++)if((x+.5-cx)**2+(y+.5-cy)**2<=r*r)v[y*W+x]=1};
 for(const u of units)if(!u.z&&u.hp>0&&u.p>=0)see(u.x,u.y,(SIGHT[u.k]||5)+(ages[u.p]>=3?1:0));
 for(const b of blds)if(b.p>=0)see(b.x+b.s/2,b.y+b.s/2,BSIGHT[b.k]||4);
 return v;
}
export const can=(res,c)=>Object.entries(c).every(([k,v])=>res[k]>=v);

/* Ein Isolate kann mehrere Räume bedienen: jeder Einstiegspunkt setzt G synchron neu. */
let G,IDX;
const rnd=(a,b)=>a+Math.random()*(b-a);
const E=i=>IDX.get(i);
const alive=e=>e&&e.hp>0;
const ssn=()=>season(G);
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
function say(s,to=-1){G.ev.push([to,s])}
function setT(c,t){if(G.tt[c]!==t){G.tt[c]=t;G.tch.push(c);G.dirty=1}}
function use(s){G=s;for(const p of G.pl){if(!p.tech)p.tech=[];if(!p.role){p.role='bau';p.st={};p.qs={};p.rep={};p.mood=60;p.prt=28}}IDX=new Map();for(const u of G.units)IDX.set(u.id,u);for(const b of G.blds)IDX.set(b.id,b)}
const bAt=c=>G.tb[c]?E(G.tb[c]):null;
const pay=(res,c)=>Object.entries(c).forEach(([k,v])=>res[k]-=v);
const isUnit=e=>e&&e.s===undefined;
/* Technologie-Effekte */
const has=(p,k)=>p>=0&&!!G.pl[p]&&G.pl[p].tech.includes(k);
const hpMul=(k,p)=>k==='vil'&&has(p,'loom')?1.5:1;
const bMul=(k,p)=>(has(p,'masonry')?1.3:1)*((k==='wall'||k==='tower')&&has(p,'fortify')?1.5:1);
const range=u=>UNIT[u.k].range+(u.k==='bow'&&has(u.p,'fletch')?1:0);
function dmgOf(u,e){
 let d=UNIT[u.k].dmg*u.m*(u.bl>0?1.2:1);
 if(['club','spear','rider','knight'].includes(u.k)&&has(u.p,'forge'))d*=1.15;
 if(u.k==='siege'&&has(u.p,'chemistry'))d*=1.3;
 if(UNIT[u.k].bonus&&(e.k==='cow'||e.k==='rcow'))d*=UNIT[u.k].bonus;
 return d;
}
const taken=t=>isUnit(t)&&!t.z&&MIL.includes(t.k)?(has(t.p,'mail')?.8:1)*(has(t.p,'plate')?.8:1):1;
function scaleHp(e,f){e.max*=f;e.hp*=f}

export function newGame(n){
 G={v:VERSION,n,time:0,wave:0,next:210,over:0,paused:0,nid:1,pl:[],units:[],blds:[],tt:[],ta:[],tb:[],relics:[],loot:{},seen:new Array(W*H).fill(0),snDirty:1,shots:[],ev:[],tch:[],dirty:1};
 IDX=new Map();
 for(let i=0;i<n;i++)G.pl.push({res:{food:200,wood:200,stone:30,gold:0,relic:0},age:0,queue:[],eat:0,price:{food:1,wood:1,stone:1.4},out:0,tech:[],role:'bau',st:{},qs:{},rep:{},mood:60,prt:0});
 /* Fluss in der Mitte (Furten frei), Dörfer unten links und rechts, Frostnest oben */
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const river=(x===39||x===40)&&y>=SNOW&&![44,45,80,81].includes(y);
  G.tt.push(river?WATER:GRASS);G.ta.push(0);G.tb.push(0);
 }
 const blob=(cx,cy,r,t,a)=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){const c=id(x,y);if(inb(x,y)&&Math.hypot(x-cx,y-cy)<=r+rnd(-.5,.3)&&G.tt[c]===GRASS){G.tt[c]=t;G.ta[c]=a}}};
 const both=(x,y,r,t,a)=>{blob(x,y,r,t,a);blob(W-1-x,y,r,t,a)};
 /* Dorfnähe: spiegelbildlich für beide Spieler */
 for(const [x,y,r] of [[14,104,2],[16,116,2]])both(x,y,r,FOREST,60);
 both(12,100,1,STONE,250);both(22,108,1,GOLD,300);
 /* Wildnis */
 for(const [x,y,r] of [[22,92,3],[30,70,3],[10,70,2],[22,56,3],[26,40,2],[8,40,2],[30,24,3],[12,14,2],[20,6,2],[30,106,2],[30,86,2]])both(x,y,r,FOREST,60);
 for(const [x,y] of [[16,80],[28,50],[34,30],[8,94],[24,20]])both(x,y,1,STONE,300);
 for(const [x,y] of [[4,64],[20,46],[16,30],[32,8],[34,60]])both(x,y,1,GOLD,300);
 addB('nest',38,2,-1);
 for(let p=0;p<n;p++){
  const X=(x,s=1)=>p?W-s-x:x;
  addB('center',X(8,2),108,p);
  const f1=addB('farm',X(4),108,p),f2=addB('farm',X(4),109,p);
  const v=[[6,110],[9,110],[10,109]].map(([x,y])=>addU('vil',X(x)+.5,y+.5,p));
  addU('priest',X(11)+.5,111.5,p);order(v[0],{k:'farm',b:f1.id});order(v[1],{k:'farm',b:f2.id});order(v[2],{k:'gather',x:X(14),y:105});
 }
 /* Frosthöhlen links und rechts in der Wildnis */
 addB('lair',7,46,-1);addB('lair',W-9,46,-1);
 for(const [x,y] of [[30,100],[22,70],[12,50],[30,30],[10,12],[25,8]])for(const c of [id(x,y),id(W-1-x,y)]){G.tt[c]=GRASS;G.relics.push(c)}
 for(const [x,y,r] of [[10,94,{wood:100}],[24,58,{food:120}],[30,76,{stone:80}],[18,40,{gold:60}],[26,30,{food:100,wood:60}],[34,12,{gold:80}],[4,6,{gold:100,stone:60}],[12,28,{wood:120,stone:40}],[22,8,{food:150}],[14,64,{gold:90}]])
  for(const c of [id(x,y),id(W-1-x,y)]){G.tt[c]=GRASS;G.loot[c]=r}
 updVis();
 return G;
}
/* Sichtfeld neu berechnen; neu erkundete Felder werden gespeichert */
function updVis(){
 G._vis=computeVis(G.units,G.blds,G.pl.map(p=>p.age));
 for(let c=0;c<W*H;c++)if(G._vis[c]&&!G.seen[c]){G.seen[c]=1;G.snDirty=1}
}
function addB(k,x,y,p){
 const d=BUILD[k],hp=d.hp*bMul(k,p),b={id:G.nid++,p,k,x,y,s:d.s,hp,max:hp,cd:0,rs:null,crop:'auto',last:'',plant:'wheat',g:0,fert:1,milk:0};
 G.blds.push(b);IDX.set(b.id,b);
 for(let j=0;j<d.s;j++)for(let i=0;i<d.s;i++){const c=id(x+i,y+j);setT(c,GRASS);G.tb[c]=b.id;G.tch.push(c)}
 G.dirty=1;return b;
}
function delB(b){
 G.blds.splice(G.blds.indexOf(b),1);IDX.delete(b.id);
 for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++){const c=id(b.x+i,b.y+j);if(G.tb[c]===b.id){G.tb[c]=0;G.tch.push(c)}}
 G.dirty=1;
}
function addU(k,x,y,p){
 const d=UNIT[k],z=!!d.z,m=z?1+G.wave*.02:1+G.pl[p].age*(k==='vil'?.1:.25);
 const hp=d.hp*m*hpMul(k,p),u={id:G.nid++,p:z?-1:p,k,x,y,hp,max:hp,m,z,o:null,path:null,cd:0,carry:0,ct:null,stun:0,wait:0,next:null};
 G.units.push(u);IDX.set(u.id,u);return u;
}
/* ghost: der Priester darf in eigene Gebäude hineingehen */
function solid(x,y,z,ghost){
 if(!inb(x,y))return true;const c=id(x,y),t=G.tt[c];
 if(t===WATER||t===CANAL||t===FOREST||t===STONE||t===GOLD)return true;
 const b=bAt(c);if(b&&b.k!=='farm'&&!(ghost&&b.p>=0))return true;
 return !z&&t===TRAP;
}
/* Wegsuche (Breitensuche) zu einem Rechteck; adj=true heißt: daneben stehen */
function path(u,x,y,s,adj){
 const sx=u.x|0,sy=u.y|0,goal=(a,b)=>adj?a>=x-1&&a<=x+s&&b>=y-1&&b<=y+s:a===x&&b===y;
 if(goal(sx,sy))return[];
 const prev=new Int32Array(W*H).fill(-1),q=[id(sx,sy)];prev[q[0]]=q[0];
 let best=q[0],bd=1e9;
 for(let h=0;h<q.length;h++){
  const c=q[h],cx=c%W,cy=c/W|0,dist=Math.hypot(cx-x,cy-y);
  if(dist<bd){bd=dist;best=c}
  if(goal(cx,cy)){best=c;break}
  for(const [dx,dy] of DIRS){
   const nx=cx+dx,ny=cy+dy;if(!inb(nx,ny)||prev[id(nx,ny)]>=0||solid(nx,ny,false,u.k==='priest'))continue;
   prev[id(nx,ny)]=c;q.push(id(nx,ny));
  }
 }
 const p=[];for(let c=best;c!==id(sx,sy);c=prev[c])p.unshift([c%W+.5,(c/W|0)+.5]);return p;
}
/* Flussfeld für die Untoten (Dijkstra mit Heap): Mauern sind teuer, aber nicht unmöglich */
function field(){
 const D=new Float32Array(W*H).fill(1e9),h=[];
 const push=(v,c)=>{h.push([v,c]);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}};
 const pop=()=>{const top=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){const a=2*i+1,b=a+1;let m=i;if(a<h.length&&h[a][0]<h[m][0])m=a;if(b<h.length&&h[b][0]<h[m][0])m=b;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return top};
 for(const b of G.blds)if(b.p>=0&&b.k!=='wall'&&b.k!=='farm')for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++){const c=id(b.x+i,b.y+j),v=b.k==='center'?0:6;D[c]=v;push(v,c)}
 while(h.length){
  const [v,c]=pop();if(v>D[c])continue;
  const cx=c%W,cy=c/W|0;
  for(const [dx,dy] of DIRS){
   const nx=cx+dx,ny=cy+dy;if(!inb(nx,ny))continue;
   const n=id(nx,ny),t=G.tt[n];if(t===WATER||t===CANAL)continue;
   const b=bAt(n),cost=t===FOREST||t===STONE||t===GOLD?14:b&&b.k==='wall'?18:1;
   if(v+cost<D[n]){D[n]=v+cost;push(v+cost,n)}
  }
 }
 G._flow=D;G.dirty=0;
}
function order(u,o){u.o=o;u.path=null;u.wait=0}
/* Formation: n begehbare Felder um (x,y), nach Winkel sortiert zugeordnet, damit sich Wege kaum kreuzen */
function slots(list,x,y){
 const n=list.length,R=Math.ceil(Math.sqrt(n))+3,cand=[];
 for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const X=x+i,Y=y+j;if(solid(X,Y))continue;cand.push([X,Y,Math.hypot(i,j)])}
 cand.sort((a,b)=>a[2]-b[2]);
 const pick=cand.slice(0,n),ang=(px,py)=>Math.atan2(py-y,px-x);
 const us=list.slice().sort((a,b)=>ang(a.x,a.y)-ang(b.x,b.y));
 pick.sort((a,b)=>ang(a[0],a[1])-ang(b[0],b[1]));
 return us.map((u,i)=>pick[i]||[x,y]);
}
/* Einheiten schieben sich gegenseitig auseinander (Mindestabstand 0,6 Felder), nie auf unbegehbare Felder */
function separate(){
 const L=G.units.filter(u=>u.hp>0);
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){
  const a=L[i],b=L[j];let dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
  if(d2>=.36)continue;
  if(d2<1e-6){dx=.01;dy=.01;d2=2e-4}
  const d=Math.sqrt(d2),k=(.6-d)*.25/d;
  const ax=a.x-dx*k,ay=a.y-dy*k,bx=b.x+dx*k,by=b.y+dy*k;
  if(!solid(ax|0,ay|0,a.z,a.k==='priest')){a.x=ax;a.y=ay}
  if(!solid(bx|0,by|0,b.z,b.k==='priest')){b.x=bx;b.y=by}
 }
}
function step(u,p,sp,dt){
 const dx=p[0]-u.x,dy=p[1]-u.y,d=Math.hypot(dx,dy),m=sp*dt;
 if(d<=m){u.x=p[0];u.y=p[1];return true}u.x+=dx/d*m;u.y+=dy/d*m;return false;
}
function walk(u,dt){
 if(!u.path||!u.path.length)return true;
 let f=1;
 if(!u.z){if(G.pl[u.p].res.food<=0)f*=.6;if(u.k==='vil'&&has(u.p,'wheel'))f*=1.1;if((u.k==='rider'||u.k==='knight')&&has(u.p,'horse'))f*=1.2}
 if(step(u,u.path[0],UNIT[u.k].spd*f,dt))u.path.shift();
 return !u.path.length;
}
function goTo(u,x,y,s,adj,dt){
 const near=adj?u.x>=x-1&&u.x<x+s+1&&u.y>=y-1&&u.y<y+s+1:(u.x|0)===x&&(u.y|0)===y;
 if(near){u.path=null;return true}
 if(!u.path||!u.path.length){if((u.wait-=dt)>0)return false;u.wait=1;u.path=path(u,x,y,s,adj)}
 walk(u,dt);return false;
}
const rectDist=(u,b)=>Math.hypot(Math.max(b.x-u.x,0,u.x-b.x-b.s),Math.max(b.y-u.y,0,u.y-b.y-b.s));
const dist=(a,b)=>b.s?rectDist(a,b):Math.hypot(a.x-b.x,a.y-b.y);
function hit(a,t,dmg,range){
 if(range>2)G.shots.push({x:a.x,y:a.y,tx:t.x+(t.s?t.s/2:0),ty:t.y+(t.s?t.s/2:0),l:.2});
 t.hp-=dmg*taken(t);
 if(t.hp<=0&&t.z&&!t.dead&&a.p>=0&&G.pl[a.p]){t.dead=1;G.pl[a.p].st.kill=(G.pl[a.p].st.kill||0)+1}
}
function nearest(u,list,max){let r=null,bd=max;for(const e of list){const d=dist(u,e);if(d<bd){bd=d;r=e}}return r}
function findRes(x,y,t){let r=null,bd=12;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(G.tt[id(i,j)]===t&&G.seen[id(i,j)]){const d=Math.hypot(i-x,j-y);if(d<bd){bd=d;r=[i,j]}}return r}
function deliver(u,dt){
 const drop=u.ct==='wood'?'lumber':u.ct==='food'?'mill':'mine';
 const s=nearest(u,G.blds.filter(b=>b.p===u.p&&(b.k==='center'||b.k==='store'||b.k===drop)),1e9);if(!s)return true;
 if(goTo(u,s.x,s.y,s.s,true,dt)){G.pl[u.p].res[u.ct]+=u.carry;u.carry=0;return true}return false;
}
function villager(u,dt){
 const o=u.o;if(!o)return;
 if(o.k==='gather'){
  if(u.carry>=(has(u.p,'wheel')?18:12)||(u.carry&&u.ct!==o.res&&o.res)){if(deliver(u,dt))u.path=null;return}
  const c=id(o.x,o.y);
  if(!RES[G.tt[c]]){const n=findRes(o.x,o.y,o.type);if(n){o.x=n[0];o.y=n[1];u.path=null}else u.o=null;return}
  o.type=G.tt[c];o.res=RES[G.tt[c]];
  if(goTo(u,o.x,o.y,1,true,dt)){
   u.ct=o.res;const wood=o.res==='wood',camp=wood?'lumber':'mine';
   let rate=(1.4+G.pl[u.p].age*.3)*(u.bl>0?1.25:1)*(.9+G.pl[u.p].mood/500);
   if(wood){if(has(u.p,'axe'))rate*=1.25;if(has(u.p,'saw'))rate*=1.25}else{if(has(u.p,'pick'))rate*=1.25;if(has(u.p,'shaft'))rate*=1.25}
   if(G.blds.some(b=>b.p===u.p&&b.k===camp&&Math.hypot(b.x-o.x,b.y-o.y)<=6))rate*=1.2;
   const q=Math.min(G.ta[c],dt*rate);u.carry+=q;G.ta[c]-=q;if(G.ta[c]<=0)setT(c,GRASS)}
  return;
 }
 if(o.k==='farm'){
  const b=E(o.b);if(!alive(b)){u.o=null;return}
  if(u.carry>=1){if(deliver(u,dt))u.path=null;return}
  if(!goTo(u,b.x,b.y,1,false,dt))return;
  if(b.g===0){
   const next=b.crop==='auto'?(ssn()>=2?'turnip':'wheat'):b.crop;
   const rot=has(u.p,'rotation');b.fert=Math.max(.4,Math.min(1.3,b.fert+(next===b.last?(rot?-.06:-.12):(rot?.3:.2))));b.plant=next;b.g=.001;
  }
  if(b.g>=1){
   const mill=G.blds.some(m=>m.k==='mill'&&m.p===u.p&&Math.hypot(m.x-b.x,m.y-b.y)<=5);
   u.ct='food';u.carry=(b.plant==='wheat'?48:30)*b.fert*(mill?1.4:1)*(has(u.p,'plough')?1.2:1);b.last=b.plant;b.g=0;
  }
  return;
 }
 if(o.k==='dig'){
  if(!o.list.length){u.o=null;return}
  const [x,y]=o.list[0],c=id(x,y);
  if(G.tt[c]!==GRASS||G.tb[c]){o.list.shift();u.path=null;return}
  if((u.x|0)===x&&(u.y|0)===y){ /* erst vom Feld heruntertreten */
   if(!u.path||!u.path.length){const f=DIRS.find(([a,b])=>!solid(x+a,y+b));if(!f){o.list.shift();return}u.path=[[x+f[0]+.5,y+f[1]+.5]]}
   walk(u,dt);return}
  if(goTo(u,x,y,1,true,dt)&&((u.x|0)!==x||(u.y|0)!==y)){
   o.p=(o.p||0)+dt;
   if(o.p>=3){
    o.p=0;o.list.shift();u.path=null;
    const wet=DIRS.some(([a,b])=>inb(x+a,y+b)&&[WATER,CANAL].includes(G.tt[id(x+a,y+b)]));
    const r=G.relics.indexOf(c);
    if(r>=0){G.relics.splice(r,1);G.pl[u.p].res.relic++;say('🏺 Relikt ausgegraben!',u.p)}
    else if(wet){setT(c,CANAL);say('💧 Graben läuft voll: Äcker in 2 Feldern Umkreis wachsen doppelt.',u.p)}
    else setT(c,TRAP);
   }
  }
  return;
 }
 if(o.k==='move'){if(goTo(u,o.x,o.y,1,false,dt)||(u.path&&!u.path.length))u.o=null}
}
/* Priester: heilt alle in der Nähe, segnet Familien beim Hausbesuch */
function priest(u,dt,own){
 const st=G.pl[u.p].st;
 for(const o of own)if(o!==u&&o.hp<o.max&&Math.hypot(o.x-u.x,o.y-u.y)<=3){const h=Math.min(o.max-o.hp,dt*3);o.hp+=h;st.heal=(st.heal||0)+h}
 if(u.hp<u.max)u.hp=Math.min(u.max,u.hp+dt);
 const b=bAt(id(u.x|0,u.y|0));
 if(b&&b.p===u.p&&b.k==='house'&&G.time-(b.vt??-999)>=90){
  b.vt=G.time;st.visit=(st.visit||0)+1;
  for(const o of own)if(Math.hypot(o.x-b.x-.5,o.y-b.y-.5)<=5)o.bl=30;
  say('🏠 Hausbesuch: Die Familie ist gesegnet (arbeitet 25% schneller).',u.p);
 }
 if(u.o&&u.o.k==='move'){if(goTo(u,u.o.x,u.o.y,1,false,dt)||(u.path&&!u.path.length))u.o=null}
 else u.o=null;
}
function friendly(u,dt,foes,own){
 if(u.k==='priest'){priest(u,dt,own);return}
 const d=UNIT[u.k],civ=u.k==='vil'||u.k==='dog';
 if(civ&&u.o&&u.o.k!=='attack'){villager(u,dt);return}
 if(u.o&&u.o.k==='attack'&&!alive(E(u.o.e)))u.o=null;
 if(u.o&&u.o.k==='move'){if(goTo(u,u.o.x,u.o.y,1,false,dt)||(u.path&&!u.path.length))u.o=null;return}
 const r=range(u),e=u.o?E(u.o.e):nearest(u,foes,civ?1.3:Math.max(5,r));
 if(!e)return;
 if(dist(u,e)<=r){u.path=null;if(u.cd<=0){u.cd=u.k==='siege'?2.5:1;hit(u,e,dmgOf(u,e),r)}}
 else if(!civ||u.o){
  if(!u.path||!u.path.length||(u.wait-=dt)<0){u.wait=1;u.path=path(u,e.x|0,e.y|0,e.s||1,true)}
  walk(u,dt);
 }
}
function zombie(u,dt,prey,targets){
 if(u.stun>0){u.stun-=dt;return}
 const d=UNIT[u.k],cx=u.x|0,cy=u.y|0,c=id(cx,cy);
 if(G.tt[c]===TRAP){
  setT(c,GRASS);
  if(u.k==='zombie'){u.hp=0;say('🕳️ Zombie in der Grube!')}
  else if(u.k==='cow'){u.hp=0;say('🕳️ Muuuh! Kuh in der Grube.')}
  else{u.k='zombie';u.max=UNIT.zombie.hp*u.m;u.hp=u.max*.6;u.stun=2;say('🕳️ Kuh weg – der Reiter muss zu Fuß weiter.')}
  return;
 }
 const e=nearest(u,prey,Math.max(d.range,2.5));
 if(e&&dist(u,e)<=d.range){if(u.cd<=0){u.cd=1;e.hp-=d.dmg*u.m*taken(e)}return}
 const n=nearest(u,targets,d.range);
 if(n){if(u.cd<=0){u.cd=1;n.hp-=d.dmg*u.m*.6}return}
 if(!u.path||!u.path.length){
  let best=null,bv=G._flow[c];
  for(const [a,b] of DIRS){const x=cx+a,y=cy+b;if(inb(x,y)&&G._flow[id(x,y)]<bv){bv=G._flow[id(x,y)];best=[x,y]}}
  if(!best)return;u.next=best;u.path=[[best[0]+.5,best[1]+.5]];
 }
 if(!u.next)u.next=[cx,cy];
 const nc=id(u.next[0],u.next[1]),b=bAt(nc);
 if(b&&b.k!=='farm'){if(u.cd<=0){u.cd=1;b.hp-=d.dmg*u.m*(u.k==='zombie'?.6:1.5)}return}
 if([FOREST,STONE,GOLD].includes(G.tt[nc])){u.path=null;G.ta[nc]-=d.dmg*dt;if(G.ta[nc]<=0)setT(nc,GRASS);return}
 walk(u,dt);
}
function spawn(){
 G.wave++;const w=G.wave,winter=ssn()===3,f=G.n>1?1.3:1;
 const cnt=(v,cap)=>Math.round(Math.max(0,Math.min(v,cap))*f);
 const list=[];
 for(let i=0;i<cnt(1+Math.floor(w*.7)+(winter&&w>2?2:0),12);i++)list.push('zombie');
 for(let i=0;i<cnt(w-3,4);i++)list.push('cow');
 for(let i=0;i<cnt(w-7,3);i++)list.push('rcow');
 const nest=G.blds.find(b=>b.k==='nest');
 list.forEach(k=>addU(k,nest.x+rnd(0,3),nest.y+3.5+rnd(0,1.5),-1));
 say(`⚠️ Welle ${w} aus dem Norden: ${list.length} Untote${winter?' (Winterverstärkung)':''}`);
}
function freeNear(b){for(let r=1;r<5;r++)for(let j=b.y+b.s+r-1;j>=b.y-r;j--)for(let i=b.x-r;i<b.x+b.s+r;i++)if(!solid(i,j))return[i,j];return null}
const popCap=p=>5+G.blds.filter(b=>b.p===p&&b.k==='house').length*5;
const pop=p=>G.units.filter(u=>u.p===p&&u.k!=='priest').length+G.pl[p].queue.length;

/* ---------- ein Simulationsschritt (DT Sekunden) ---------- */
export function tick(state){
 use(state);if(G.over||G.paused)return;
 const dt=DT;G.time+=dt;if(G.time%.2<dt)updVis();
 if(G.dirty||!G._flow)field();
 if((G.next-=dt)<=0){if(G.blds.some(b=>b.k==='nest'))spawn();G.next=Math.max(110,150-G.wave*4)}
 const foes=G.units.filter(u=>u.z&&u.hp>0),own=G.units.filter(u=>!u.z&&u.hp>0),targets=G.blds.filter(b=>b.p>=0&&b.k!=='wall');
 for(const u of G.units){if(u.hp<=0)continue;u.cd-=dt;if(u.bl>0)u.bl-=dt;u.z?zombie(u,dt,own,targets):friendly(u,dt,foes,own)}
 separate();
 for(const b of G.blds){
  b.cd-=dt;
  if(b.k==='farm'&&b.g>0&&b.g<1){const s=ssn(),r=s===3?(b.plant==='turnip'?.5:0):s===1?1.2:1;b.g=Math.min(1,b.g+dt/20*r*(watered(G.tt,b)?2:1))}
  if(b.k==='temple'){const h=dt*(has(b.p,'faith')?4:2);for(const u of own)if(u.hp<u.max&&Math.hypot(u.x-b.x-1,u.y-b.y-1)<=4)u.hp=Math.min(u.max,u.hp+h)}
  if(b.rs&&(b.rs.t-=dt)<=0){const k=b.rs.k;b.rs=null;research(b.p,k)}
  if(b.k==='tavern')tavern(b,dt);
  if(b.k==='pasture'&&(b.milk+=dt)>=4){b.milk=0;G.pl[b.p].res.food+=ssn()===3?3:6}
  if((b.k==='tower'||b.p<0||b.k==='center')&&b.cd<=0){
   const o={x:b.x+b.s/2,y:b.y+b.s/2,p:b.p},e=nearest(o,b.p<0?own:foes,(b.k==='center'?4:5.5)+(b.k==='tower'&&has(b.p,'fletch')?1:0));
   if(e){const a=b.p<0?0:G.pl[b.p].age;b.cd=b.k==='center'?1.6:1.2;hit(o,e,b.p<0?(b.k==='lair'?6:9):(b.k==='center'?16+a*3:8+a*3)*(has(b.p,'ballistics')?1.3:1),5)}
  }
 }
 G.pl.forEach((pl,p)=>{
  /* jedes Gebäude bildet parallel aus, jeweils der vorderste Auftrag */
  const seen=new Set();
  for(const q of [...pl.queue]){
   if(seen.has(q.b))continue;seen.add(q.b);
   const b=E(q.b);if(!alive(b)){pl.queue.splice(pl.queue.indexOf(q),1);continue}
   if((q.t-=dt)<=0){pl.queue.splice(pl.queue.indexOf(q),1);const f=freeNear(b);if(f){addU(q.k,f[0]+.5,f[1]+.5,p);if(MIL.includes(q.k))pl.st.train=(pl.st.train||0)+1}}
  }
  /* Priester kommt nach 30 s wieder */
  if(!pl.out&&!own.some(u=>u.p===p&&u.k==='priest')&&(pl.prt+=dt)>=30){
   pl.prt=0;const c=G.blds.find(b=>b.p===p&&b.k==='center'),f=c&&freeNear(c);
   if(f){addU('priest',f[0]+.5,f[1]+.5,p);say('🙏 Ein Priester ist im Dorf angekommen.',p)}
  }
  if((pl.qc=(pl.qc||0)+dt)>=1){pl.qc=0;quests(p)}
  if((pl.eat+=dt)>=10){
   pl.eat=0;const mine=own.filter(u=>u.p===p);
   pl.res.food=Math.max(0,pl.res.food-mine.reduce((n,u)=>n+(u.k==='vil'||u.k==='dog'?1:2),0));
   if(pl.res.food<=0&&mine.length){say('🍽️ Hunger! Dein Volk wird schwach.',p);mine.forEach(u=>u.hp-=6)}
  }
 });
 for(const b of [...G.blds])if(b.hp<=0){
  if(b.k==='pasture'){for(let i=0;i<3;i++)addU('cow',b.x+.5+i%2,b.y+.5+(i>>1),-1);say('🐄💀 Kühe sind jetzt Zombiekühe!')}
  delB(b);
  if(b.k==='center'){G.pl[b.p].out=1;say(`💀 Dorfzentrum von Spieler ${b.p+1} gefallen!`);if(G.pl.every(p=>p.out))G.over=2}
  if(b.p<0){if(G.blds.some(o=>o.p<0))say(`❄️ ${BUILD[b.k].n} zerstört! Noch ${G.blds.filter(o=>o.p<0).length} Frostbau${G.blds.filter(o=>o.p<0).length>1?'ten':''}.`);else G.over=1}
 }
 for(const u of own){const c=id(u.x|0,u.y|0),l=G.loot[c];if(l){delete G.loot[c];const r=G.pl[u.p].res;let t='';for(const k in l){r[k]+=l[k];t+=l[k]+ICON[k]+' '}say(`🎁 Vergessene Vorräte: ${t.trim()}`,u.p);G.pl[u.p].st.loot=(G.pl[u.p].st.loot||0)+1}}
 G.units=G.units.filter(u=>u.hp>0);
 G.shots=G.shots.filter(s=>(s.l-=dt)>0);
}

/* ---------- Schenke (Minispiel des Kürbis) ---------- */
function tavern(b,dt){
 const pl=G.pl[b.p];if(!pl)return;b.ord=b.ord||[];
 for(const o of b.ord)o.t-=dt;
 const gone=b.ord.filter(o=>o.t<=0).length;
 if(gone){b.ord=b.ord.filter(o=>o.t>0);pl.mood=Math.max(0,pl.mood-5*gone);pl.st.streak=0;say('😠 Ein Gast ist gegangen – keiner hat bedient! Stimmung sinkt.',b.p)}
 if((b.oc=(b.oc??4)-dt)<=0){b.oc=rnd(5,9)-Math.min(3,pl.age*.6);if(b.ord.length<4)b.ord.push({d:DK[Math.random()*DK.length|0],t:16})}
}
/* ---------- Aufgaben je Rolle ---------- */
const cntB=(p,k)=>G.blds.filter(b=>b.p===p&&b.k===k).length;
const stv=(p,k)=>G.pl[p].st[k]||0;
const nextB=(p,r)=>BK.find(k=>!['center','house','farm','wall'].includes(k)&&!BUILD[k].enemy&&broleOf(k)===r&&!buildLock(G.pl[p],G.blds,p,k)&&!cntB(p,k));
const newB=r=>({r,t:q=>`Baue ${BUILD[q.a].i} ${BUILD[q.a].n}`,m:(p,q)=>cntB(p,q.a),mk:p=>{const a=nextB(p,r);return a&&{a,n:1}},rw:{stone:30,gold:25}});
export const QUEST={
 b_house:{r:'bau',t:q=>`Baue ${q.n} Häuser`,m:p=>cntB(p,'house'),mk:()=>({n:2}),rw:{food:60,gold:10}},
 b_farm:{r:'bau',t:q=>`Lege ${q.n} Äcker an`,m:p=>cntB(p,'farm'),mk:()=>({n:2}),rw:{wood:60}},
 b_new:newB('bau'),
 b_age:{r:'bau',t:()=>'Führe das Dorf ins nächste Zeitalter',m:p=>G.pl[p].age,mk:p=>G.pl[p].age<4&&{n:1},rw:{food:100,gold:40}},
 h_sell:{r:'handel',t:q=>`Verkaufe ${q.n}× auf dem Markt`,m:p=>stv(p,'sell'),mk:p=>cntB(p,'market')&&{n:3},rw:{gold:40}},
 h_buy:{r:'handel',t:q=>`Kaufe ${q.n}× auf dem Markt`,m:p=>stv(p,'buy'),mk:p=>cntB(p,'market')&&{n:2},rw:{food:80,wood:40}},
 h_gold:{r:'handel',abs:1,t:q=>`Habe ${q.n} 🪙 Gold in der Kasse`,m:p=>G.pl[p].res.gold,mk:p=>({n:60+G.pl[p].age*80}),rw:{stone:60}},
 h_loot:{r:'handel',t:()=>'Finde eine 🎁 Vorratskiste',m:p=>stv(p,'loot'),mk:p=>Object.keys(G.loot).length&&{n:1},rw:{gold:30}},
 h_new:newB('handel'),
 f_train:{r:'feld',t:q=>`Bilde ${q.n} Kämpfer aus`,m:p=>stv(p,'train'),mk:p=>cntB(p,'barracks')&&{n:3+G.pl[p].age},rw:{food:80,gold:20}},
 f_kill:{r:'feld',t:q=>`Besiege ${q.n} Untote`,m:p=>stv(p,'kill'),mk:p=>({n:5+G.wave*2}),rw:{gold:40}},
 f_army:{r:'feld',abs:1,t:q=>`Halte ein Heer von ${q.n} Kämpfern bereit`,m:p=>G.units.filter(u=>u.p===p&&MIL.includes(u.k)).length,mk:p=>({n:3+G.wave}),rw:{wood:60,stone:30}},
 f_lair:{r:'feld',t:()=>'Zerstöre eine ❄️ Frosthöhle',m:()=>3-G.blds.filter(b=>b.p<0).length,mk:p=>G.pl[p].age>=2&&G.blds.some(b=>b.k==='lair')&&{n:1},rw:{gold:150,relic:1}},
 f_new:newB('feld'),
 p_heal:{r:'priest',t:q=>`Heile ${q.n} ❤️ Leben`,m:p=>Math.floor(stv(p,'heal')),mk:()=>({n:120}),rw:{gold:30}},
 p_bless:{r:'priest',t:q=>`Segne ${q.n} Leute`,m:p=>stv(p,'bless'),mk:()=>({n:6}),rw:{food:60,gold:15}},
 p_visit:{r:'priest',t:q=>`Besuche ${q.n} Häuser`,m:p=>stv(p,'visit'),mk:p=>cntB(p,'house')&&{n:Math.min(3,cntB(p,'house'))},rw:{food:80}},
 p_new:newB('priest'),
 k_tav:{r:'kuerbis',abs:1,t:()=>'Lass den 🧱 Baumeister eine 🍺 Schenke bauen',m:p=>cntB(p,'tavern'),mk:p=>!cntB(p,'tavern')&&{n:1},rw:{food:40}},
 k_serve:{r:'kuerbis',t:q=>`Bediene ${q.n} Gäste`,m:p=>stv(p,'serve'),mk:p=>cntB(p,'tavern')&&{n:5},rw:{food:60,gold:10}},
 k_streak:{r:'kuerbis',abs:1,t:q=>`${q.n} Gäste in Folge richtig bedienen`,m:p=>stv(p,'streak'),mk:p=>cntB(p,'tavern')&&{n:4},rw:{gold:35}},
 k_gold:{r:'kuerbis',t:q=>`Verdiene ${q.n} 🪙 in der Schenke`,m:p=>stv(p,'tgold'),mk:p=>cntB(p,'tavern')&&{n:40},rw:{wood:50,stone:30}}
};
export const QK=Object.keys(QUEST);
const qCur=(p,q)=>Math.max(0,QUEST[q.k].m(p,q)-q.b);
function quests(p){
 const pl=G.pl[p];if(pl.out)return;
 for(const r of RK){
  const L=pl.qs[r]=(pl.qs[r]||[]).filter(q=>QUEST[q.k]);
  for(const q of [...L])if(qCur(p,q)>=q.n){
   L.splice(L.indexOf(q),1);
   const rw={},f=1+pl.age*.5;for(const [k,v] of Object.entries(QUEST[q.k].rw)){rw[k]=k==='relic'?v:Math.round(v*f);pl.res[k]+=rw[k]}
   pl.rep[r]=(pl.rep[r]||0)+1;
   say(`✅ ${ROLES[r].i} ${QUEST[q.k].t(q)} – Belohnung: ${Object.entries(rw).map(([k,v])=>v+ICON[k]).join(' ')}`,p);
  }
  if(L.length<2){
   const c=QK.filter(k=>QUEST[k].r===r&&!L.some(q=>q.k===k)).map(k=>[k,QUEST[k].mk(p)]).filter(x=>x[1]);
   if(c.length){const [k,o]=c[Math.random()*c.length|0],q={k,a:o.a,n:o.n,b:0};if(!QUEST[k].abs)q.b=QUEST[k].m(p,q);L.push(q)}
  }
 }
}
function research(p,k){
 const pl=G.pl[p];if(pl.tech.includes(k))return;pl.tech.push(k);
 if(k==='loom')for(const u of G.units)if(u.p===p&&u.k==='vil')scaleHp(u,1.5);
 if(k==='masonry')for(const b of G.blds)if(b.p===p)scaleHp(b,1.3);
 if(k==='fortify')for(const b of G.blds)if(b.p===p&&(b.k==='wall'||b.k==='tower'))scaleHp(b,1.5);
 say(`🔬 ${TECH[k].n} erforscht: ${TECH[k].d}`,p);
}

/* ---------- Befehle eines Spielers (vom Server geprüft) ---------- */
export function command(state,p,m){
 use(state);
 if(m.c==='pause'){G.paused=G.paused?0:1;say(G.paused?`⏸️ Spieler ${p+1} hat pausiert.`:'▶️ Weiter geht’s!');return}
 const pl=G.pl[p];if(G.over||!pl)return;
 if(m.c==='role'&&ROLES[m.r]){if(pl.role!==m.r){pl.role=m.r;say(`${ROLES[m.r].i} Du bist jetzt ${ROLES[m.r].n}.`,p)}return}
 const all=(Array.isArray(m.ids)?m.ids.slice(0,200):[]).map(E).filter(u=>isUnit(u)&&u.p===p&&u.hp>0);
 const mine=all.filter(u=>!roleLock(pl,uroleOf(u.k)));
 if(all.length&&!mine.length&&(m.c==='act'||m.c==='bless')){say(`Das darf ${roleLock(pl,uroleOf(all[0].k))}.`,p);return}
 const x=Math.floor(+m.x),y=Math.floor(+m.y),c=inb(x,y)?id(x,y):-1;
 if(m.c==='act'&&c>=0){
  const zu=nearest({x:+m.x,y:+m.y},G.units.filter(u=>u.z&&u.hp>0),.8),b=bAt(c),e=zu||(b&&b.p<0?b:null);
  const go=[];
  for(const u of mine){
   if(u.k==='priest'){order(u,{k:'move',x,y});continue}
   if(e)order(u,{k:'attack',e:e.id});
   else if(u.k==='vil'&&RES[G.tt[c]]&&G.seen[c])order(u,{k:'gather',x,y});
   else if(u.k==='vil'&&b&&b.k==='farm'&&b.p===p)order(u,{k:'farm',b:b.id});
   else go.push(u);
  }
  if(go.length){const sl=slots(go,x,y);go.forEach((u,i)=>order(u,{k:'move',x:sl[i][0],y:sl[i][1]}))}
 }
 if(m.c==='dig'&&c>=0){
  if(G.tt[c]!==GRASS||G.tb[c]||!G.seen[c]){say(G.seen[c]?'Hier kann man nicht graben.':'Erst erkunden.',p);return}
  for(const u of mine)if(u.k==='vil'){if(!u.o||u.o.k!=='dig')order(u,{k:'dig',list:[]});if(!u.o.list.some(q=>q[0]===x&&q[1]===y))u.o.list.push([x,y])}
 }
 if(m.c==='build'&&c>=0){
  const k=m.k,d=BUILD[k];if(!d||d.age>pl.age||pl.out)return;
  const lock=roleLock(pl,broleOf(k))||buildLock(pl,G.blds,p,k);if(lock){say(`${d.n}: ${lock}.`,p);return}
  for(let j=0;j<d.s;j++)for(let i=0;i<d.s;i++){const X=x+i,Y=y+j,cc=inb(X,Y)&&id(X,Y);
   if(cc===false||G.tt[cc]!==GRASS||G.tb[cc]||Y<SNOW||!G.seen[cc]||(k!=='farm'&&G.units.some(u=>(u.x|0)===X&&(u.y|0)===Y))){say('Kein Platz hier.',p);return}}
  if(!can(pl.res,d.cost)){say('Nicht genug Rohstoffe.',p);return}
  pay(pl.res,d.cost);const b=addB(k,x,y,p);
  if(k==='farm'){const u=mine.find(u=>u.k==='vil'&&(!u.o||u.o.k!=='farm'));if(u)order(u,{k:'farm',b:b.id})}
 }
 if(m.c==='train'){
  const b=E(m.b),d=UNIT[m.k];
  if(alive(b)&&b.p===p&&d&&!d.z&&d.at===b.k&&d.age<=pl.age&&!roleLock(pl,uroleOf(m.k))&&can(pl.res,d.cost)&&pop(p)<popCap(p)&&pl.queue.length<20){pay(pl.res,d.cost);pl.queue.push({k:m.k,b:b.id,t:d.t*(has(p,'conscript')?.7:1)})}
 }
 if(m.c==='age'&&pl.age<4&&!pl.out&&can(pl.res,AGECOST[pl.age])){
  pay(pl.res,AGECOST[pl.age]);pl.age++;
  for(const u of G.units)if(u.p===p){u.m+=u.k==='vil'?.1:.25;u.hp=u.max=UNIT[u.k].hp*u.m*hpMul(u.k,p)}
  say(`🎉 Willkommen in der ${AGES[pl.age]}!`.replace('der Mittelalter','dem Mittelalter'),p);
  if(G.n>1)say(`📯 Spieler ${p+1} erreicht: ${AGES[pl.age]}`,1-p);
 }
 if(m.c==='research'){
  const b=E(m.b),d=TECH[m.k];
  if(alive(b)&&b.p===p&&d&&d.at===b.k&&!b.rs&&!techLock(pl,m.k)&&!roleLock(pl,troleOf(m.k))&&!G.blds.some(o=>o.p===p&&o.rs&&o.rs.k===m.k)&&can(pl.res,d.cost)){pay(pl.res,d.cost);b.rs={k:m.k,t:d.t}}
 }
 if(m.c==='crop'){const b=E(m.b);if(b&&b.p===p&&b.k==='farm'&&CROPS.includes(m.v)&&!(m.v==='turnip'&&pl.age<1))b.crop=m.v}
 if(m.c==='trade'&&['wood','food','stone'].includes(m.k)&&G.blds.some(b=>b.p===p&&b.k==='market')){
  const r=pl.res,k=m.k,[sell,buy]=prices(pl,k);
  if(roleLock(pl,'handel')){say(`Handeln darf ${roleLock(pl,'handel')}.`,p);return}
  if(!m.buy&&r[k]>=50){r[k]-=50;r.gold+=sell;pl.price[k]=Math.max(.4,pl.price[k]*.88);pl.st.sell=(pl.st.sell||0)+1}
  if(m.buy&&r.gold>=buy){r.gold-=buy;r[k]+=50;pl.price[k]=Math.min(2.5,pl.price[k]*1.12);pl.st.buy=(pl.st.buy||0)+1}
 }
 if(m.c==='bless'){
  const u=mine.find(u=>u.k==='priest');if(!u)return;
  if(u.cd>0){say(`🙏 Segen erst wieder in ${Math.ceil(u.cd)} s.`,p);return}
  let n=0;for(const o of G.units)if(!o.z&&o.hp>0&&o!==u&&Math.hypot(o.x-u.x,o.y-u.y)<=4){o.bl=30;n++}
  u.cd=10;pl.st.bless=(pl.st.bless||0)+n;say(n?`🙏 ${n} gesegnet: 30 s schneller bei der Arbeit, stärker im Kampf.`:'🙏 Niemand in der Nähe zum Segnen.',p);
 }
 if(m.c==='serve'){
  const b=E(m.b);if(!alive(b)||b.p!==p||b.k!=='tavern'||!DRINK[m.d])return;
  if(roleLock(pl,'kuerbis')){say(`Bedienen darf ${roleLock(pl,'kuerbis')}.`,p);return}
  const st=pl.st,o=(b.ord=b.ord||[]),i=o.findIndex(q=>q.d===m.d);
  if(i<0){if(o.length){o.shift();pl.mood=Math.max(0,pl.mood-3);st.streak=0;say('🤢 Falsch serviert – der Gast geht beleidigt.',p)}return}
  const q=o.splice(i,1)[0],g=3+Math.ceil(q.t/3);
  pl.res.gold+=g;st.tgold=(st.tgold||0)+g;st.serve=(st.serve||0)+1;st.streak=(st.streak||0)+1;pl.mood=Math.min(100,pl.mood+3);
 }
}

/* ---------- Netzwerk-Schnappschuss (kompakt) ---------- */
/* Erkundet-Maske als Base64: 1 Bit je Feld */
export function encSeen(a){let o='';for(let i=0;i<a.length;i+=8){let b=0;for(let j=0;j<8;j++)if(a[i+j])b|=1<<j;o+=String.fromCharCode(b)}return btoa(o)}
export function decSeen(str){const o=atob(str),a=new Uint8Array(W*H);for(let i=0;i<W*H;i++)a[i]=(o.charCodeAt(i>>3)>>(i&7))&1;return a}
const r2=v=>Math.round(v*100)/100;
export function snapshot(state,full){
 G=state;
 const s={t:'s',ts:r2(G.time),n:G.n,wave:G.wave,next:Math.ceil(G.next),over:G.over,paused:G.paused,
  pl:G.pl.map(p=>({res:Object.fromEntries(Object.entries(p.res).map(([k,v])=>[k,Math.floor(v)])),age:p.age,q:p.queue.map(q=>[q.k,q.b]),price:p.price,out:p.out,tech:p.tech,role:p.role,mood:Math.round(p.mood),rep:p.rep,qs:Object.fromEntries(RK.map(r=>[r,(p.qs[r]||[]).map(q=>[QUEST[q.k].t(q),Math.min(q.n,Math.floor(qCur(G.pl.indexOf(p),q))),q.n])]))})),
  u:G.units.map(u=>[u.id,u.p,UK.indexOf(u.k),r2(u.x),r2(u.y),Math.ceil(u.hp),Math.ceil(u.max),u.o?OK.indexOf(u.o.k):0,u.bl>0?1:0]),
  dg:G.units.filter(u=>u.o&&u.o.k==='dig').map(u=>[u.id,u.o.list]),
  b:G.blds.map(b=>[b.id,b.p,BK.indexOf(b.k),b.x,b.y,Math.ceil(b.hp),b.max,r2(b.g),b.plant==='wheat'?1:2,r2(b.fert),CROPS.indexOf(b.crop),b.rs?TK.indexOf(b.rs.k):-1,b.rs?Math.ceil(b.rs.t):0,b.ord?b.ord.map(o=>[DK.indexOf(o.d),Math.ceil(o.t)]):0]),
  sh:G.shots.map(q=>[r2(q.x),r2(q.y),r2(q.tx),r2(q.ty)]),
  rl:G.relics,lt:Object.keys(G.loot).map(Number),ev:full?[]:G.ev};
 if(full||G.snDirty)s.sn=encSeen(G.seen);
 G.snDirty=0;
 if(full){s.full=1;s.tt=G.tt;s.tb=G.tb}
 else s.tc=[...new Set(G.tch)].map(c=>[c,G.tt[c],G.tb[c]]);
 return s;
}
export const prices=(pl,k)=>{const g=pl.tech.includes('guild'),p=30*pl.price[k];return[Math.round(p*(g?1.25:1)),Math.round(p*2*(g?.8:1))]};
export function flush(state){state.ev=[];state.tch=[]}
/* Speicherform: ohne abgeleitete Felder (_flow) */
export const pack=state=>JSON.parse(JSON.stringify(state,(k,v)=>k[0]==='_'?undefined:v));
