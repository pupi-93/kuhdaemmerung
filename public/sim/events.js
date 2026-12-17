/* Ewig Kölle – Ereignisse (Händler, Hochwasser, Missernte, Überfall) und Meilensteine. */
import {AUE,BACH,BUILD,DIKE,GATE,H,LVA,MSK,MSK2,MSN,MSN2,N4,POP2,RING2,W,WALL,WATER,id,inb,ringCells,season} from './data.js';
import {E,G,delB,pop,rnd,say} from './state.js';
import {floodedB} from './houses.js';
import {tavern} from './koebes.js';

/* ---------- Ereignisse ---------- */
export function nextEvent(){
 const P=pop(),harbor=G.blds.some(b=>b.k==='harbor'),s=season(G.time);
 const pool=[['trader',(harbor?4:2.5)*(G.era?1.5:1)],['flood',s===0?3:1.5],['blight',P>30?1.2:0],['raid',P>=40&&G.time>600?2+G.wave*.2:0]].filter(([k,w])=>w>0&&k!==G.evLast);
 let r=Math.random()*pool.reduce((a,p)=>a+p[1],0),k=pool[0][0];
 for(const [n,w] of pool)if((r-=w)<=0){k=n;break}
 G.evLast=k;G.evT=G.time+rnd(150,300);
 if(k==='trader')startTrader();
 if(k==='flood')startFlood(rnd(3,8)|0);
 if(k==='blight'){G.evs.blight=G.time+120;say('🥀 Missernte! Die Gehöfte bringen 2 Minuten lang kaum Getreide.',-1,'blight')}
 if(k==='raid'){G.evs.raidAt=G.time+30;say('👀 Späher melden: Sugambrer sammeln sich am anderen Rheinufer! In 30 Sekunden greifen sie an.',-1);if(G.blds.some(b=>b.k==='tavern'))say('🍺 Köbes: „Sugambrer? Die kriejen hee hüchstens e Wasser.“')}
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
  if(G.era===1&&MSK2.every(k=>G.ms[k])){G.era=2;say('👑 Die Colonia ist vollendet!',-1,'ccaa')}
 }
}
