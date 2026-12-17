/* Ewig Kölle – Kampagne Epoche 2: Etappen (Ziel 10.000), Zuzug-Check, Verlauf der Einwohner für den Rückblick. */
import {BRIDGE,GATE,ROAD,W,H,buildable,id,inb} from './data.js';
import {G,pop,say} from './state.js';

/* ---------- Etappen: je eine kleine Belohnung (Waren + Geschichtstext) ---------- */
export const ETAPPEN=[
 {n:'Vicus vor der Mauer',pop:1500,rw:{wood:150,stone:60,fish:80},tip:'Wohnzonen am Weg, genug Fisch und Brot.',
  txt:'Rund um das Oppidum wachsen Handwerkerhäuser. Wer in Köln Arbeit sucht, findet sie: Töpfer, Schmiede, Fischer. Die Römer nennen so eine Siedlung vor den Mauern einen Vicus.'},
 {n:'Colonia am Rhein',pop:3000,rw:{clay:120,stone:100,pottery:20},tip:'Brunnen und Wachposten halten die Zufriedenheit oben.',
  txt:'Im Jahr 50 n. Chr. erhebt Kaiser Claudius auf Wunsch seiner Frau Agrippina Köln zur Colonia. Veteranen siedeln sich an, und die Stadt bekommt römisches Recht.'},
 {n:'Stadt der Steine',pop:6000,rw:{stone:200,wood:200,roman:15},tip:'Viele Arbeitsplätze, ein starker Markt und Händler.',
  txt:'Aus Holz wird Stein: Die Mauer mit neun Toren, Tempel und Straßenzüge entstehen. Das Nordtor steht noch heute am Dom. Wer hier lebt, hört fünf Sprachen am Hafen.'},
 {n:'Hauptstadt am Rhein',pop:10000,rw:{stone:300,wood:300,roman:30,beer:40},tip:'Alles zusammen: Nahrung, Arbeit, Ruhe und Ansehen.',
  txt:'Mit rund 20.000 Menschen ist Colonia Claudia Ara Agrippinensium im 2. Jahrhundert die größte Stadt am Rhein, Sitz des Statthalters von Niedergermanien. Ihr habt sie gebaut.'}
];
export const GOAL=ETAPPEN[ETAPPEN.length-1].pop;

/* ---------- Verlauf (in G.camp, wird gespeichert) ---------- */
const MAXH=200; /* Messpunkte; darüber wird ausgedünnt */
export function camp(){return G.camp||(G.camp={st:0,h:[pop()],t0:G.time,d:30,m:[],fz:0,end:0})}
const mark=(k)=>{const c=camp();c.m.push([Math.round(G.time),k]);if(c.m.length>60)c.m.shift();c._d=1};
/* freie Wohnzonen an Wegen: wie in houses.js immigrate(), gezählt alle 10 s */
function freeZones(){
 let n=0;
 for(let c=0;c<W*H;c++)if(G.zn[c]&&!G.tb[c]&&buildable(G.tt[c])&&!G.fl[c]){
  const x=c%W,y=c/W|0;
  loop:for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j)<=2&&inb(x+i,y+j)&&[ROAD,BRIDGE,GATE].includes(G.tt[id(x+i,y+j)])){n++;break loop}
 }
 return n;
}
export function kampagne(){
 const c=camp(),P=pop();
 /* Messpunkt */
 if(G.time>=c.t0+c.h.length*c.d){
  c.h.push(P);c._d=1;
  if(c.h.length>MAXH){c.h=c.h.filter((_,i)=>i%2===0);c.d*=2}
 }
 if(!(G._fzT>G.time-10)){G._fzT=G.time;const f=freeZones();if(f!==c.fz){c.fz=f;c._d=1}}
 /* Ereignisse markieren (nur Änderungen, nicht der Zustand beim Laden) */
 const now={f:G.evs.flood>G.time?1:0,r:G.evs.raid?1:0,b:G.evs.blight>G.time?1:0,h:G.hunger?1:0,m:Object.keys(G.ms).filter(k=>G.ms[k]).length+(G.era?1:0)};
 const p=G._kp;G._kp=now;
 if(p){
  for(const k of ['f','r','b'])if(now[k]&&!p[k])mark(k);
  if(now.h&&!p.h){const l=c.m.filter(x=>x[1]==='h').pop();if(!l||G.time-l[0]>120)mark('h')}
  if(now.m>p.m)mark('m');
 }
 /* Etappen: zählen erst in Epoche 2 */
 if(G.era)while(c.st<ETAPPEN.length&&P>=ETAPPEN[c.st].pop){
  const e=ETAPPEN[c.st++];for(const k in e.rw)G.st[k]=(G.st[k]||0)+e.rw[k];
  mark('e');say(`⭐ Etappe ${c.st} erreicht: ${e.n} (${P} Einwohner)`,-1,'kp'+c.st);
  if(c.st===ETAPPEN.length){c.end=Math.round(G.time);say('📜 Die Epoche ist vollendet. Rückblick auf euren Weg!',-1,'kpend')}
 }
}

/* ---------- Zuzug-Check (nur aus dem Schnappschuss, läuft im Client) ---------- */
export function zuzug(S){
 const P=S.pop,food=S.st.fish+S.st.bread,unemp=Math.max(0,S.force-S.jobs),small=P<24,fz=(S.kp&&S.kp.fz)||0;
 const need=Math.ceil(P*.15+4),lim=S.fame>=70?18:10,v=S.val||{};
 const weak=[['health','priester','Brunnen bauen und Häuser segnen'],['safety','feld','Wachposten und Regimenter für Sicherheit'],['joy','koebes','Schänke bauen, Bier lagern']].sort((a,b)=>(v[a[0]]??1)-(v[b[0]]??1))[0];
 return[
  {k:'food',ic:'🐟',n:'Nahrung',ok:small||!S.hunger&&food>need,txt:`${food} Fisch/Brot, nötig mehr als ${need}`,role:'bau',hint:'Fischer, Gehöft und Bäckerei bauen; der Händler kann Nahrung kaufen'},
  {k:'zone',ic:'🏠',n:'Freie Wohnzone',ok:fz>0,txt:`${fz} freie Felder an einem Weg`,role:'bau',hint:'Wohnzone neben einen Weg ziehen'},
  {k:'work',ic:'🔨',n:'Arbeit',ok:small||unemp<lim,txt:`${unemp} Arbeitslose, höchstens ${lim-1}`,role:'bau',hint:'Werkstätten, Höfe und Händler schaffen Arbeitsplätze'},
  {k:'happy',ic:'😊',n:'Zufriedenheit',ok:P<40||(v.happy??1)>=.25||S.fame>=60,txt:`${Math.round((v.happy??1)*100)} % zufrieden, nötig 25 %`,role:weak[1],hint:weak[2]},
  {k:'fame',ic:'⭐',n:'Beliebtheit',ok:S.fame>=70,opt:1,txt:`${S.fame} %, ab 70 % kommen größere Familien`,role:'koebes',hint:'Gäste in der Schänke richtig bedienen, Runden schmeißen'}
 ];
}
