/* Ewig Kölle – Ereignisse (Händler, Hochwasser, Missernte, Überfall) und Meilensteine. */
import {kneipe,AUE,BACH,BUILD,DIKE,FIRE,GATE,H,LVA,MSK,MSK2,MSN,MSN2,N4,POP2,RING2,WARN2,W,WALL,WATER,id,inb,ringCells,season} from './data.js';
import {E,G,delB,pop,rnd,say} from './state.js';
import {floodedB} from './houses.js';
import {tavern} from './koebes.js';

/* ---------- Ereignisse ---------- */
export function nextEvent(){
 const P=pop(),harbor=G.blds.some(b=>b.k==='harbor'),s=season(G.time);
 const pool=[['trader',(harbor?4:2.5)*(G.era?1.5:1)],['flood',s===0?3:1.5],['blight',P>30?1.2:0],['raid',P>=40&&G.time>600&&!G.evs.kind?2+G.wave*.2:0]].filter(([k,w])=>w>0&&k!==G.evLast);
 let r=Math.random()*pool.reduce((a,p)=>a+p[1],0),k=pool[0][0];
 for(const [n,w] of pool)if((r-=w)<=0){k=n;break}
 G.evLast=k;G.evT=G.time+rnd(150,300);
 if(k==='trader')startTrader();
 if(k==='flood')startFlood(rnd(3,8)|0);
 if(k==='blight'){G.evs.blight=G.time+120;say('🥀 Missernte! Die Gehöfte bringen 2 Minuten lang kaum Getreide.',-1,'blight')}
 if(k==='raid'){G.evs.raidAt=G.time+30;if(G._w){G.evs.zieht=1;G.evs.raidAt=G.time+600} /* Weltkarte: lager.js schickt sie sichtbar los */
  else say('👀 Späher melden: Sugambrer sammeln sich am anderen Rheinufer! In 30 Sekunden greifen sie an.',-1);if(G.blds.some(b=>kneipe(b.k)))say('🍺 Köbes: „Sugambrer? Die kriejen hee hüchstens e Wasser.“')}
}
export function startTrader(){
 const at=G.blds.find(b=>b.k==='harbor')||G.blds.find(b=>b.k==='market');
 if(!at){say('🍷 Ein römischer Händler zieht vorbei. Ohne Marktplatz oder Rheinhafen kann er nicht handeln.');return}
 G.evs.trader=G.time+90;G.evs.tradeAt=at.k;
 say(`🍷 Ein römischer Händler ist am ${BUILD[at.k].n} – 90 Sekunden Zeit zum Handeln!`,-1,'trader');
}
/* Hochwasser: Breitensuche vom Rhein durch die Aue, Dämme halten es auf */
export function startFlood(depth){
 const dist=new Int16Array(W*H).fill(-1),q=[];
 for(let c=0;c<W*H;c++)if(G.tt[c]===WATER){dist[c]=0;q.push(c)}
 for(let h=0;h<q.length;h++){const c=q[h],x=c%W,y=c/W|0;if(dist[c]>=depth)continue;
  for(const [dx,dy] of N4){const X=x+dx,Y=y+dy;if(!inb(X,Y))continue;const n=id(X,Y);if(dist[n]>=0)continue;
   const t=G.tt[n],base=G.bt[n];if(t===DIKE||t===WALL||t===GATE||base!==AUE&&t!==BACH)continue;dist[n]=dist[c]+1;q.push(n)}}
 G._fd=dist;G.evs.flood=G.time+40;G.evs.flood0=G.time;G.evs.depth=depth;G._fhit=new Set();
 say(`🌊 Rheinhochwasser! Der Strom steigt (Stärke ${depth}). Gebäude in der Aue sind in Gefahr.`,-1,'flood');
}
export function flood(dt){
 if(G.fire)fireStep();
 if(!(G.evs.flood>G.time)){if(G._fd){G._fd=null;G.fl.fill(0);G.flc=0;G.flCh=1;const n=G._fhit?G._fhit.size:0;say(`🌊 Das Wasser geht zurück. ${n?n+' Gebäude standen unter Wasser.':'Kein Gebäude wurde getroffen.'} Die Aue ist jetzt besonders fruchtbar.`);G.evs.fert=G.time+240}return}
 if(!G._fd){G.evs.flood=0;return}
 const t=G.time-G.evs.flood0,lvl=Math.min(G.evs.depth,G.evs.depth*t/12)*(G.evs.flood-G.time<10?(G.evs.flood-G.time)/10:1);
 if(Math.floor(G.time*2)===Math.floor((G.time-dt)*2)&&G.flc)return dmgFlood(dt);
 let ch=0;
 for(let c=0;c<W*H;c++){const f=G._fd[c]>0&&G._fd[c]<=lvl?1:0;if(G.fl[c]!==f){G.fl[c]=f;ch=1}}
 if(ch){G.flc=1;G.flCh=1}
 dmgFlood(dt);
}
export function dmgFlood(dt){
 for(const b of [...G.blds])if(floodedB(b)){G._fhit.add(b.id);b.hp-=dt*(b.k==='hut'?1.5:1);G.bch.add(b.id);if(b.hp<=0){say(`🌊 ${b.k==='hut'?LVA[b.lv]:BUILD[b.k].n} wurde fortgespült.`.replace('🌊 e','🌊 E'));delB(b)}}
}
/* ---------- Meilensteine ---------- */
export function milestones(){
 const P=pop(),walls=G.tt.reduce((n,t)=>n+(t===WALL||t===GATE?1:0),0);
 const now={wall:walls>=40,altar:G.blds.some(b=>b.k==='altar'),harbor:G.blds.some(b=>b.k==='harbor'),pop:P>=1000};
 for(const k of MSK)if(now[k]&&!G.ms[k]){G.ms[k]=1;say(`🏛️ Meilenstein erreicht: ${MSN[k]}!`,-1,k)}
 G.wallN=walls;
 if(!G.era&&MSK.every(k=>G.ms[k])){G.era=1;say('👑 Die Ubier-Epoche ist vollendet!',-1,'agrippina');say('🏛️ Colonia: Domus und Insula brauchen 🍇 Wein, 🫒 Öl und 🫙 Glas. Neue Ziele: Stadtmauer mit Nordtor, Eifelwasserleitung, Praetorium, Kapitol und Thermen, 10.000 Einwohner.')}
 /* Epoche 2: Colonia (CCAA) */
 if(G.era>=1){
  const has=k=>G.blds.some(b=>b.k===k),ring=ringCells();
  /* Mauerlinie: Wall/Tor oder die Wahrzeichen Nordtor und Römerturm, die auf ihr stehen */
  let rn=0;for(const c of ring)if(G.tt[c]===WALL||G.tt[c]===GATE||G.tb[c]&&['nordtor','roemerturm'].includes(E(G.tb[c])?.k))rn++;G.ring=rn;
  const n2={mauer:rn>=ring.length*RING2&&has('nordtor')&&has('roemerturm'),aqua:has('aqua'),praet:has('praet'),kapitol:has('kapitol')&&has('thermen'),pop2:P>=POP2};
  for(const k of MSK2)if(n2[k]&&!G.ms[k]){G.ms[k]=1;say(`🏛️ Meilenstein erreicht: ${MSN2[k]}!`,-1,k)}
  epoche2(ring);
  if(G.era===1&&MSK2.every(k=>G.ms[k])){G.era=2;say('👑 Die Colonia ist vollendet!',-1,'ccaa')}
 }
}

/* ---------- Epoche 2: Bataveraufstand, Frankeneinfälle, Brand ---------- */
/* Zeitplan (G.e2): Bataveraufstand 15 Minuten nach Beginn der Epoche (Warnung 2 Minuten vorher), danach wiederkehrende Frankeneinfälle,
   dazwischen Brände. Nie zwei Überfälle gleichzeitig. Gestartet wird in startRaid() (combat.js) über G.evs.kind. */
export function epoche2(ring){
 const e=G.e2??={bat:0,fr:0,fire:0},quiet=!G.evs.raid&&!G.evs.raidAt;
 if(!e.bat)e.bat=G.time+900;
 if(e.bat>0&&G.time>=e.bat&&quiet){
  e.bat=-1;e.w=0;G.evs.kind='batav';G.evs.raidAt=G.time+WARN2;
  const p=ring&&ring.length?Math.round(100*(G.ring||0)/ring.length):0;
  say(`👀 Bataveraufstand! Iulius Civilis sammelt Bataver und ihre Reiterei am anderen Ufer. In 2 Minuten stehen sie an der Furt. Die Mauer sollte stehen: ${p} % der Mauerlinie sind gebaut.`,-1,'batav');
 }
 if(G.evs.kind==='batav'&&G.evs.raidAt){const rem=G.evs.raidAt-G.time;
  if(rem<=60&&e.w<1){e.w=1;say('🐎 Bataver: noch 60 Sekunden. Reiter gehen an Mauern und Linien kaputt – Wachposten besetzen, Regimenter in Linie!')}
  if(rem<=30&&e.w<2){e.w=2;say('🐎 Bataver: noch 30 Sekunden!')}}
 if(e.bat<0&&!e.fr)e.fr=G.time+600;
 if(e.fr>0&&G.time>=e.fr&&quiet&&!G.evs.kind){
  G.evs.kind='franken';G.evs.raidAt=G.time+45;e.fr=G.time+rnd(420,660)-Math.min(150,(G.frank|0)*15);
  say('🪓 Späher melden: Franken setzen über den Rhein! In 45 Sekunden sind sie da.',-1,'franken');
 }
 if(!e.fire)e.fire=G.time+420;
 if(G.time>=e.fire)e.fire=G.time+(startFire()?rnd(300,540):60);
}
/* Wasser (Brunnen 1, Thermen 2, Wasserleitung 3) und Löschtrupp (besetzter Wachposten) im Umkreis */
const manned=o=>!BUILD[o.k].jobs||o.wk>0;
function guard(b){
 let w=0,s=0;const cx=b.x+b.s/2,cy=b.y+b.s/2;
 for(const o of G.blds){const d=BUILD[o.k];if(!d.r||!manned(o))continue;
  if(Math.hypot(o.x+o.s/2-cx,o.y+o.s/2-cy)>d.r)continue;
  if(o.k==='well')w+=1;else if(o.k==='thermen')w+=2;else if(o.k==='aqua')w+=3;else if(o.k==='watch')s+=1}
 return[w,s];
}
const dense=b=>{let n=0;for(const o of G.blds)if(o!==b&&o.k==='hut'&&o.lv>=1&&Math.hypot(o.x-b.x,o.y-b.y)<=FIRE.r)n++;return n};
export function startFire(){
 const c=[];let tot=0;
 for(const b of G.blds)if(b.k==='hut'&&b.lv>=FIRE.minLv&&!(G.fire&&G.fire[b.id])){const d=dense(b);if(d<3)continue;const[w,s]=guard(b),k=d*d/(1+w+s);c.push([b,k]);tot+=k}
 if(!c.length)return false;
 let r=Math.random()*tot,b=c[0][0];for(const[x,k]of c)if((r-=k)<=0){b=x;break}
 (G.fire??={})[b.id]=G.time;(G.e2??={bat:0,fr:0,fire:0}).fl=0;G.bch.add(b.id);
 const[w,s]=guard(b);
 say(`🔥 Brand! ${LVA[b.lv][0].toUpperCase()+LVA[b.lv].slice(1)} brennt, die Nachbarhäuser sind in Gefahr.${w+s?'':' Weit und breit kein Brunnen und kein Wachposten!'}`,-1,'fire');
 return true;
}
/* einmal je Spielsekunde: Schaden, Löschen, Funkenflug */
export function fireStep(){
 const sec=Math.floor(G.time);if(G._fs===sec)return;G._fs=sec;
 const F=G.fire,ids=Object.keys(F);G.e2??={bat:0,fr:0,fire:0};
 for(const k of ids){
  const b=E(+k);if(!b||b.k!=='hut'){delete F[k];continue}
  const[w,s]=guard(b);
  if(Math.random()<Math.min(.6,w*FIRE.well+s*FIRE.watch)){delete F[k];say(`🧯 Ein Brand ist gelöscht${w&&s?' – Brunnen und Wachposten waren zur Stelle':''}.`);continue}
  b.hp-=FIRE.burn/(1+.4*w);G.bch.add(b.id);
  if(b.hp<=0){delete F[k];G.e2.fl=(G.e2.fl|0)+1;say(`🔥 ${LVA[b.lv][0].toUpperCase()+LVA[b.lv].slice(1)} ist niedergebrannt.`);delB(b);continue}
  for(const o of G.blds)if(o.k==='hut'&&o.lv>=1&&!F[o.id]&&Math.hypot(o.x-b.x,o.y-b.y)<=FIRE.r){const[w2,s2]=guard(o);if(Math.random()<FIRE.spread/(1+.6*(w2+s2))){F[o.id]=G.time;G.bch.add(o.id)}}
 }
 if(!Object.keys(F).length){G.fire=null;say(`🧯 Das Feuer ist aus.${G.e2.fl?` ${G.e2.fl} ${G.e2.fl>1?'Häuser':'Haus'} niedergebrannt. Brunnen und besetzte Wachposten in der Nähe der Insulae schützen vor dem nächsten Brand.`:' Es ist glimpflich ausgegangen.'}`)}
}
