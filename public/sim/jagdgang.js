/* Ewig Kölle – Jagdgang (Action-Minigame des Jägers, Client in public/jagd/). Der Lauf ist endlos, bis die Pfeile weg sind.
   Der Client meldet höchstens 1×/s einen Zwischenstand (Schüsse, aufgesammelte Pfeile, erlegte Tiere). Der Server prüft, ob das sein kann
   (Pfeile, Treffer je Pfeil, Tempo, Fell-Glück) und nimmt das Wild aus demselben Revier wie die Hütte. Ausrüstung kauft man mit Fellen. */
import {G,qadd,say,pay} from './state.js';
import {can} from './data.js';
import {lagers,nearestOf,trip} from './path.js';
import {reviere,wild} from './jagd.js';

/* Tiere. w = Häufigkeit, d = ab welcher Tiefe, stock = so viel Wild nimmt es aus dem Revier, fell = Fell-Chance (Volltreffer: sicher, wenn > 0) */
export const TIER={
 hase:{n:'Hase',i:'🐇',hp:1,wild:1,fell:0,stock:.3,w:30,d:0},
 reh:{n:'Reh',i:'🦌',hp:1,wild:3,fell:.15,stock:1,w:26,d:0},
 hirsch:{n:'Hirsch',i:'🦌',hp:2,wild:5,fell:.35,stock:1.5,w:14,d:1},
 schwein:{n:'Wildschwein',i:'🐗',hp:2,wild:5,fell:.1,stock:1.5,w:14,d:1,wut:1},
 ur:{n:'Auerochse',i:'🐂',hp:5,wild:15,fell:1,stock:4,w:3,d:4,wut:1},
 wolf:{n:'Wolf',i:'🐺',hp:2,wild:0,fell:1,stock:0,w:9,d:2,gefahr:1},
 baer:{n:'Bär',i:'🐻',hp:5,wild:4,fell:2,stock:0,w:3,d:4,gefahr:1},
 weiss:{n:'Weißer Hirsch',i:'🦌',hp:3,wild:12,fell:3,stock:2,w:0,d:5,legende:1}
};
export const TK=Object.keys(TIER);
export const KOECHER={pfeile:10,cost:{wood:5},ruhe:60};
/* Ausrüstung an der Hütte, kostet Felle aus dem Speicher, gilt für die ganze Stadt */
export const AUSR={
 bogen:{n:'Eibenbogen',i:'🏹',t:'spannt schneller',cost:[2,5,9]},
 koecher:{n:'Großer Köcher',i:'🎯',t:'+4 Pfeile',cost:[2,4,8]},
 wams:{n:'Lederwams',i:'🦺',t:'+1 Herz',cost:[3,7]},
 hund:{n:'Jagdhund',i:'🐕',t:'beißt mit, holt Pfeile',cost:[6]}
};
export const ausr=()=>G.jaus||{};
const gangs=()=>G.jg||(G.jg={});
const bestand=b=>reviere(b).reduce((n,k)=>n+wild(k),0);
/* aus dem vollsten Waldstück nehmen, gibt zurück, wie viel da war */
function nimm(b,v){let rest=v;for(const k of reviere(b).sort((x,y)=>wild(y)-wild(x))){if(rest<=0)break;const d=Math.min(rest,G.wild[k][0]);G.wild[k][0]-=d;rest-=d}return v-rest}
export function jagdStart(p,b){
 if(gangs()[p])jagdEnde(p,0);
 const pf=KOECHER.pfeile+4*(ausr().koecher||0);
 return gangs()[p]={b:b.id,t0:G.time,tl:G.time,pf,sh:0,pk:0,x:0,hp:0,k:0,fe:0,fx:0,wild:0,fell:0,best:0};
}
/* Zwischenstand vom Client: s Schüsse, a aufgesammelte Pfeile, x gefundene Pfeile (Truhen), k erlegte Tiere [Art, Volltreffer, golden, Serie, Fell] */
export function jagdZug(p,m,hut){
 const g=gangs()[p];if(!g)return;g.tl=G.time;const el=G.time-g.t0,n=v=>Math.max(0,Math.floor(+v||0));
 const s=Math.min(n(m.s),g.pf);g.pf-=s;g.sh+=s;
 const x=Math.min(n(m.x),Math.floor(8+el/4)-g.x);if(x>0){g.x+=x;g.pf+=x}
 const a=Math.min(n(m.a),g.sh-g.pk);if(a>0){g.pk+=a;g.pf+=a}
 for(const q of Array.isArray(m.k)?m.k.slice(0,8):[]){
  const T=TIER[TK[q[0]]];if(!T)continue;
  /* Plausibel? jeder Pfeil macht höchstens 3 Schaden (Brandpfeil, Doppelpfeil), nicht mehr als 1,5 Tiere je Sekunde */
  const kopf=!!q[1],need=kopf?1:Math.ceil(T.hp/3);if(g.hp+need>g.sh*1+g.x||g.k+1>2+el*1.5)continue;
  if(T.legende&&el<30)continue;
  g.hp+=need;g.k++;
  const gold=!!q[2]&&!T.gefahr,combo=Math.min(n(q[3]),g.k),bonus=1+Math.min(.5,combo*.1);
  const da=T.stock&&hut?nimm(hut,T.stock*(gold?1.5:1))/(T.stock*(gold?1.5:1)):1;
  const w=Math.round(T.wild*bonus*(gold?2:1)*da);
  /* Fell: sicher bei fell ≥ 1, Volltreffer oder golden; sonst nur so oft, wie das Glück hergibt */
  const sicher=Math.floor(T.fell)+(gold?1:0)+(kopf&&T.fell>0&&T.fell<1?1:0);g.fx+=T.fell%1;
  let f=Math.min(n(q[4]),sicher+3);if(f>sicher){const extra=Math.min(f-sicher,Math.floor(g.fx*1.5+1)-g.fe);f=sicher+Math.max(0,extra);g.fe+=Math.max(0,extra)}
  g.wild+=w;g.fell+=f;g.best=Math.max(g.best,combo);qadd('jagd_'+TK[q[0]]);qadd('jagd');trophaee(g.b,gold?'gold':TK[q[0]],kopf);
  if(TK[q[0]]==='wolf')wolfWeg(p);
  if(gold||T.legende||TK[q[0]]==='baer'||TK[q[0]]==='ur')say(`🏹 Spieler ${p+1} hat ${gold?'einen goldenen ':T.legende?'den ':'einen '}${T.n} erlegt! +${w} 🍖${f?` +${f} 🦊`:''}`);
 }
}
/* Ende: Beute zum Speicher. biss = alle Herzen weg: die Hälfte ist weg. d = erreichte Tiefe */
export function jagdEnde(p,biss,d=0){
 const g=gangs()[p];if(!g)return;delete G.jg[p];G._jgW=3;
 if(biss){g.wild=Math.floor(g.wild/2);g.fell=Math.floor(g.fell/2)}
 const R=G.jrek||(G.jrek={}),tiefe=Math.min(Math.floor(+d||0),Math.floor((G.time-g.t0)/4));
 if(g.best>(R.serie||[0])[0])R.serie=[g.best,p];
 if(g.wild>(R.beute||[0])[0])R.beute=[g.wild,p];
 if(tiefe>(R.tiefe||[0])[0])R.tiefe=[tiefe,p];
 const b=G.blds.find(o=>o.id===g.b),l=b&&nearestOf(b,lagers());
 for(const [k,v] of [['wild',g.wild],['fell',g.fell]])if(v>0){if(l)trip(b,l,k,v,'out');else G.st[k]=(G.st[k]||0)+v}
 say(biss?`🐺 Erwischt! Der Jäger flieht, die Hälfte der Beute ist weg. Heim kommen ${g.wild} 🍖 ${g.fell} 🦊.`:`🏹 Jagd vorbei: ${g.wild} 🍖${g.fell?` ${g.fell} 🦊`:''} gehen zum Speicher.`,p);
}
/* Ausrüstung kaufen */
export function ausrKauf(k){
 const A=AUSR[k];if(!A)return;const L=G.jaus||(G.jaus={}),lv=L[k]||0;if(lv>=A.cost.length)return;
 const c={fell:A.cost[lv]};if(!can(G.st,c))return;pay(c);L[k]=lv+1;say(`🏹 Neue Ausrüstung: ${A.i} ${A.n} ${lv+1}`);
}
/* vergessene Jagdgänge (Spieler weg, nichts gemeldet) beenden. Aufruf aus jagd() je Hütte */
export function jagdZeit(b){const J=G.jg;if(!J)return;for(const p in J)if(J[p].b===b.id&&G.time-J[p].tl>KOECHER.ruhe)jagdEnde(+p,0)}
/* für den Schnappschuss: {g:{Spieler:[Hütte, Start, Pfeile, Wild, Fell]}, r: Rekorde, w: Wild je Hütte, a: Ausrüstung} */
export const jgSnap=()=>(G._jgW&&G._jgW--,{t:G.jtro||{},wf:G.wolf?[G.wolf.b,G.wolf.n]:0,g:Object.fromEntries(Object.entries(G.jg||{}).map(([p,g])=>[p,[g.b,Math.round(g.t0*10)/10,g.pf,g.wild,g.fell]])),r:G.jrek||{},
 w:Object.fromEntries(G.blds.filter(b=>b.k==='jaeger').map(b=>[b.id,Math.floor(bestand(b))])),a:ausr()});
/* Trophäen an der Hütte: seltene und große Tiere, Hirsch nur mit Volltreffer. Je Art gezählt */
export const TROPH=['weiss','gold','ur','baer','hirsch','wolf'];
function trophaee(hut,k,kopf){if(!TROPH.includes(k)||(k==='hirsch'&&!kopf))return;const T=G.jtro||(G.jtro={}),h=T[hut]||(T[hut]={});h[k]=(h[k]||0)+1}
/* Wolfsrudel an der Stadt (Start in jagd.js): jeder erlegte Wolf vertreibt einen */
export function wolfWeg(p){const R=G.wolf;if(!R)return;R.n--;if(R.n>0){say(`🐺 Noch ${R.n} Wölfe an der Stadt!`,p);return}
 delete G.wolf;qadd('wolfweg');G.rep.jaeger=(G.rep.jaeger||0)+1;G.st.wood+=20;say('🏹 Das Wolfsrudel ist vertrieben! Ansehen für den Jäger, +20 🪵.')}
export const revierWild=b=>Math.floor(bestand(b));
