/* Ewig Kölle – Jagdgang (Minigame des Jägers). Der Server würfelt die Tiere aus dem Revier einer Jägerhütte,
   der Client meldet Schüsse, der Server prüft (Pfeile, Tier war da, lebt noch) und verteilt die Beute. Gleicher Wildbestand wie die Hütte. */
import {G,qadd,say} from './state.js';
import {lagers,nearestOf,trip} from './path.js';
import {reviere,wild} from './jagd.js';

/* Tiere. w = Häufigkeit, stock = so viel Wild nimmt es aus dem Revier, fell = Fell-Chance (Kopfschuss: sicher, wenn > 0) */
export const TIER={
 hase:{n:'Hase',i:'🐇',hp:1,wild:1,fell:0,stock:.3,w:30},
 reh:{n:'Reh',i:'🦌',hp:1,wild:3,fell:.15,stock:1,w:28},
 hirsch:{n:'Hirsch',i:'🦌',hp:2,wild:5,fell:.35,stock:1.5,w:14},
 schwein:{n:'Wildschwein',i:'🐗',hp:2,wild:5,fell:.1,stock:1.5,w:14,wut:1},
 ur:{n:'Auerochse',i:'🐂',hp:3,wild:15,fell:1,stock:4,w:2,gold:1},
 wolf:{n:'Wolf',i:'🐺',hp:1,wild:0,fell:1,stock:0,w:6,gefahr:1},
 baer:{n:'Bär',i:'🐻',hp:3,wild:4,fell:2,stock:0,w:2,gefahr:1}
};
export const TK=Object.keys(TIER);
export const KOECHER={pfeile:10,cost:{wood:5},tiere:12,dauer:120};
const gangs=()=>G.jg||(G.jg={});
/* Wild im Revier einer Hütte */
const bestand=b=>reviere(b).reduce((n,k)=>n+wild(k),0);
/* aus dem vollsten Waldstück nehmen */
function nimm(b,v){let rest=v;for(const k of reviere(b).sort((x,y)=>wild(y)-wild(x))){if(rest<=0)break;const d=Math.min(rest,G.wild[k][0]);G.wild[k][0]-=d;rest-=d}}
/* neuer Jagdgang: Tierliste [Art, erscheint nach s, Spur 0–2 (fern–nah), Richtung ±1, Zufallszahl] */
export function jagdStart(p,b){
 if(gangs()[p])jagdEnde(p,0);
 let budget=bestand(b),t=1.5;const a=[];
 for(let i=0;i<KOECHER.tiere;i++){
  const ok=TK.filter(k=>TIER[k].stock<=budget),sum=ok.reduce((n,k)=>n+TIER[k].w,0);let r=Math.random()*sum,k=ok[0];
  for(const x of ok){r-=TIER[x].w;if(r<=0){k=x;break}}
  if(!k)break;budget-=TIER[k].stock*.6; /* nicht jedes Tier wird getroffen */
  a.push([TK.indexOf(k),Math.round(t*10)/10,TIER[k].gefahr?0:Math.random()*3|0,Math.random()<.5?1:-1,Math.round(Math.random()*1000)/1000]);
  t+=2+Math.random()*3.5;
 }
 gangs()[p]={b:b.id,t0:G.time,a,hp:a.map(x=>TIER[TK[x[0]]].hp),pf:KOECHER.pfeile,wild:0,fell:0,combo:0,best:0};
 return gangs()[p];
}
/* Schuss: i = Tier (−1 = daneben), q = Güte (≥ .85 = Kopfschuss). Gibt Ergebnis für die Meldung zurück */
export function schuss(p,i,q,hut){
 const g=gangs()[p];if(!g||g.pf<=0)return null;g.pf--;
 const x=g.a[i];
 if(!x||g.hp[i]<=0||G.time-g.t0<x[1]-3){g.combo=0;return{miss:1}}
 const T=TIER[TK[x[0]]],kopf=q>=.85;
 g.hp[i]=kopf?0:g.hp[i]-1;
 if(g.hp[i]>0)return{wund:1};
 const bonus=1+Math.min(.5,g.combo*.1);g.combo++;g.best=Math.max(g.best,g.combo);
 const w=Math.round(T.wild*bonus),f=T.fell>=1?Math.floor(T.fell):kopf&&T.fell>0?1:Math.random()<T.fell?1:0;
 g.wild+=w;g.fell+=f;if(T.stock&&hut)nimm(hut,T.stock);qadd('jagd_'+TK[x[0]]);qadd('jagd');
 if(T.gold||TK[x[0]]==='baer')say(`🏹 Spieler ${p+1} hat einen ${T.n} erlegt! +${w} 🍖${f?` +${f} 🦊`:''}`);
 return{tot:1,w,f,kopf};
}
/* Ende: Beute zum Speicher. biss = von Wolf oder Bär erwischt: die Hälfte ist weg */
export function jagdEnde(p,biss){
 const g=gangs()[p];if(!g)return;delete G.jg[p];G._jgW=3; /* Ende noch ein paar Schnappschüsse lang melden */
 if(biss){g.wild=Math.floor(g.wild/2);g.fell=Math.floor(g.fell/2)}
 const R=G.jrek||(G.jrek={});
 if(g.best>(R.serie||[0])[0])R.serie=[g.best,p];
 if(g.wild>(R.beute||[0])[0])R.beute=[g.wild,p];
 const b=G.blds.find(o=>o.id===g.b),l=b&&nearestOf(b,lagers());
 for(const [k,v] of [['wild',g.wild],['fell',g.fell]])if(v>0){if(l)trip(b,l,k,v,'out');else G.st[k]=(G.st[k]||0)+v}
 say(biss?`🐺 Erwischt! Der Jäger flieht, die Hälfte der Beute ist weg. Heim kommen ${g.wild} 🍖 ${g.fell} 🦊.`:`🏹 Jagd vorbei: ${g.wild} 🍖${g.fell?` ${g.fell} 🦊`:''} gehen zum Speicher.`,p);
}
/* vergessene Jagdgänge (Spieler weg) nach KOECHER.dauer s beenden. Aufruf aus jagd() je Hütte */
export function jagdZeit(b){const J=G.jg;if(!J)return;for(const p in J)if(J[p].b===b.id&&G.time-J[p].t0>KOECHER.dauer)jagdEnde(+p,0)}
/* für den Schnappschuss: {Spieler:[Hütte, Start, Tiere, Treffer übrig, Pfeile, Wild, Fell, Serie]} */
export const jgSnap=()=>(G._jgW&&G._jgW--,{g:Object.fromEntries(Object.entries(G.jg||{}).map(([p,g])=>[p,[g.b,Math.round(g.t0*10)/10,g.a,g.hp,g.pf,g.wild,g.fell,g.combo]])),r:G.jrek||{},
 w:Object.fromEntries(G.blds.filter(b=>b.k==='jaeger').map(b=>[b.id,Math.floor(bestand(b))]))});
export const revierWild=b=>Math.floor(bestand(b));
