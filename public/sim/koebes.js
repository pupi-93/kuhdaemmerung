/* Ewig Kölle – Schänke (Gäste, Stimmung) und Beliebtheit Kölns. */
import {BUILD,DK,GLAS,KUECHE} from './data.js';
import {G,rnd,say} from './state.js';

/* ---------- Schänke: Minispiel des Köbes ---------- */
export const ESSEN=['bread','fish']; /* kommen vom Teller aus der Küche, nicht aus dem Speicher */
export const mood=(b,d)=>{b.mood=Math.max(0,Math.min(100,(b.mood??50)+d))};
/* Spüle und Küche: Felder nachträglich ergänzen, alte Spielstände haben sie nicht */
export function kinit(b){
 b.glas??=GLAS.n;b.dreck??=0;b.teller??={bread:0,fish:0};b.kochen??=[];
}
export function tavern(b,dt){
 b.ord=b.ord||[];b.mood??=50;b.cd=b.cd||{};kinit(b);
 if(!b.wk){b.ord.length=0;b.mood+=(20-b.mood)*.01*dt;return}
 for(const o of b.ord)o.t-=dt;
 /* Küche: fertige Teller stehen bereit */
 for(const k of b.kochen)k.t-=dt;
 for(const k of b.kochen.filter(k=>k.t<=0))b.teller[k.d]++;
 b.kochen=b.kochen.filter(k=>k.t>0);
 /* ohne Köbes zapft das Personal selbst – langsam und knapp vor knapp, das hält die Stimmung nur mittelmäßig */
 if((b.as=(b.as||0)-dt)<=0){const i=b.ord.findIndex(o=>o.t<5&&!ESSEN.includes(o.d)&&G.st[o.d]>=1);if(i>=0){G.st[b.ord[i].d]--;b.ord.splice(i,1);b.as=3;mood(b,b.mood<45?2:-1)}}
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
export function fameStep(){
 const tv=G.blds.filter(b=>b.k==='tavern'&&b.wk);
 const avg=tv.length?tv.reduce((a,b)=>a+(b.mood??50),0)/tv.length:0,best=tv.reduce((a,b)=>Math.max(a,b.mood??0),0);
 G.km=tv.length?avg:G.km+(50-G.km)*.004;const km=(avg+best)/2; /* eine richtig gute Kneipe spricht sich herum */
 const target=tv.length?.45*km+.35*G.val.happy*100+.2*G.val.joy*100:Math.min(40,G.val.happy*45);
 G.fame+=(target-G.fame)*.02;
}
