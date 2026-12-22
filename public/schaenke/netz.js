/* Ewig Kölle – Schicht zu mehreren: Protokoll zwischen den Handys (ohne DOM). Das Handy des Köbes rechnet, der Raum reicht nur weiter.
   Gast → Köbes: {a:'e',x,y,dx,dy,bob,use,ops}  – der eigene Platz kommt vom Gast, darum läuft er ohne Verzögerung.
     ops = Handlungen {i,k,…} mit laufender Nummer; sie werden so lange mitgeschickt, bis der Köbes sie bestätigt (p.op). Nichts geht verloren, nichts zählt doppelt.
     k: 'g' nehmen · 'u' benutzen (beide mit Platz) · 'z' Zapfen {f Bier, g Gläser geholt, d dreckig} · 'zu' Zapfen fertig {kz,l,d}
   Köbes → Gäste: {a:'s',S,fx}, 10× je Sekunde. */
import {laufen,zapfApi,raus,dazu} from './kneipe.js';
export const MAX=4,TAKT=.1,WEG=8; /* Sekunden: Sendetakt, ohne Nachricht gilt ein Mitspieler als weg */
const rund=o=>typeof o==='number'?Math.round(o*100)/100:Array.isArray(o)?o.map(rund):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,rund(v)])):o;
/* Zustand für die Leitung: Wege der Gäste und Rechenwerte bleiben beim Köbes */
export const packe=S=>rund({...S,fx:undefined,vorrat:undefined,zeig:undefined,gaeste:S.gaeste.map(({path,fix,...g})=>g)});
const zahl=(v,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+v)?+v:0));

/* Köbes: sitze[i] = Platz (seat) des Spielers i, sitze[0] ist er selbst */
export function gastgeber(S,sitze,send){
 sitze=[...sitze];const leer=()=>({q:[],last:0,pos:null,use:false,still:0}),M=sitze.map(leer);let acc=0,fx=[];
 const andere=()=>sitze.slice(1);
 function op(i,o){const p=S.pl[i];p.op=o.i;
  if(o.k==='z'&&p.zapf){const a=zapfApi(S,i);a.fluss(zahl(o.f,0,5));const g=zahl(o.g,0,4)|0,d=zahl(o.d,0,4)|0;S.R-=g;p.zg+=g;for(let k=0;k<d;k++)a.dreckig()}
  if(o.k==='zu'&&p.zapf){const kz=(Array.isArray(o.kz)?o.kz:[]).slice(0,11).map(g=>({q:zahl(g.q,0,1),L:zahl(g.L,0,1),F:zahl(g.F,0,1)}));zapfApi(S,i).zu(kz,zahl(o.l,0,2)|0,zahl(o.d,0,2)|0)}}
 return{
  sitze:()=>[...sitze],frei:()=>MAX-S.pl.filter(p=>!p.off).length,
  /* Einstieg unterwegs: eigener alter Platz, sonst einer, der weg ist, sonst ein neuer. Gibt den Platz, -1 = voll */
  dazu(seat){let i=sitze.indexOf(seat,1);if(i<0)i=S.pl.findIndex((p,k)=>k&&p.off);if(i<0)i=sitze.length;if(i>=MAX||seat===sitze[0])return-1;
   dazu(S,i);sitze[i]=seat;M[i]=leer();return i},
  von(seat,m){const i=sitze.indexOf(seat,1);if(i<1)return;const p=S.pl[i],e=M[i];e.still=0;
   if(m.a==='weg'){raus(S,i);return}
   if(m.a!=='e')return;p.off=false;
   e.pos={x:zahl(m.x,0,400),y:zahl(m.y,0,400),dx:Math.sign(m.dx)||0,dy:Math.sign(m.dy)||0,bob:zahl(m.bob,0,1e6)};e.use=!!m.use;
   for(const o of m.ops||[])if(o.i>e.last&&e.q.length<60){e.last=o.i;e.q.push(o)}},
  /* Eingaben eines Bildes: Handlungen der Reihe nach, höchstens ein Nehmen/Benutzen je Bild (mit dem Platz von damals) */
  eingaben(ich,dt){return sitze.map((_,i)=>{if(!i)return ich;const e=M[i],p=S.pl[i];if((e.still+=dt)>WEG)raus(S,i);
   while(e.q.length){const o=e.q.shift();op(i,o);if((o.k==='g'||o.k==='u')&&!p.zapf)return{pos:{...e.pos,x:zahl(o.x,0,400),y:zahl(o.y,0,400),dx:Math.sign(o.dx)||0,dy:Math.sign(o.dy)||0},grab:o.k==='g',useP:o.k==='u',use:e.use}}
   return e.pos?{pos:e.pos,use:e.use}:{}})},
  senden(dt,neu){fx.push(...neu.filter(f=>f.t==='say'||f.t==='sag'||f.t==='snd'));if((acc+=dt)<TAKT)return;acc=0;if(fx.length>24)fx.splice(0,fx.length-24);
   if(sitze.length>1)send(andere(),{a:'s',S:packe(S),fx});fx=[]},
  stopp(){if(sitze.length>1)send(andere(),{a:'stopp'})}};
}

/* Mitspieler i: eigener Platz sofort, alles andere aus dem letzten Bild des Köbes, weich nachgezogen */
export function gast(S,ich,send){
 let nr=0,acc=0,still=0,ops=[],auf={f:0,g:0,d:0},zuNr=0,war='';const sicht=new Map(),fx=[];
 const me=()=>S.pl[ich],lokal={x:me().x,y:me().y,dx:0,dy:1,bob:0};
 const neu=o=>{ops.push({i:++nr,...o});return nr};
 const offen=k=>auf[k]+ops.reduce((n,o)=>n+(o.k==='z'?o[k]:0),0);
 const spuel=()=>{if(auf.f||auf.g||auf.d){neu({k:'z',f:Math.round(auf.f*1000)/1000,g:auf.g,d:auf.d});auf={f:0,g:0,d:0}}};
 const alle=()=>[...S.pl.map((p,i)=>i===ich?null:['p'+i,p]),...S.gaeste.map(g=>['g'+g.id,g])].filter(Boolean);
 return{
  von(m){if(m.a!=='s')return;still=0;for(const k in S)delete S[k];Object.assign(S,m.S,{fx:[]});fx.push(...(m.fx||[]));
   ops=ops.filter(o=>o.i>(me().op||0));Object.assign(me(),lokal);if((me().op||0)<zuNr)me().zapf=false;
   const da=new Set();for(const[k,o]of alle()){da.add(k);const v=sicht.get(k);if(!v||Math.hypot(v.x-o.x,v.y-o.y)>40)sicht.set(k,{x:o.x,y:o.y,zx:o.x,zy:o.y});else{v.zx=o.x;v.zy=o.y}o.x=sicht.get(k).x;o.y=sicht.get(k).y}
   for(const k of sicht.keys())if(!da.has(k))sicht.delete(k)},
  schritt(dt,e){still+=dt;if(S.ende)return;S.t+=dt;const p=me();
   if(!p.zapf){laufen(lokal,e,dt);Object.assign(p,lokal)}
   const pos={x:Math.round(lokal.x*10)/10,y:Math.round(lokal.y*10)/10,dx:lokal.dx,dy:lokal.dy};
   if(!p.zapf&&e.grab)neu({k:'g',...pos});if(!p.zapf&&e.useP)neu({k:'u',...pos});
   for(const[k,o]of alle()){const v=sicht.get(k);if(!v)continue;const f=Math.min(1,dt*12);v.x+=(v.zx-v.x)*f;v.y+=(v.zy-v.y)*f;o.x=v.x;o.y=v.y}
   /* senden: 10×/s, wenn sich etwas tut, sonst 1×/s als Lebenszeichen */
   if((acc+=dt)<TAKT)return;spuel();const m={a:'e',...pos,bob:Math.round(lokal.bob*10)/10,use:!!e.use&&!p.zapf,ops},s=JSON.stringify(m);if(s===war&&acc<(ops.length?.25:1))return;war=s;acc=0;send(m)},
  fx:()=>fx.splice(0),still:()=>still,
  /* Zapfen läuft auf dem Handy des Gasts, die Mengen gehen als Handlungen zum Köbes */
  darfZapfen:()=>me().zapf&&(me().op||0)>=zuNr,
  zapf(){const z=()=>S.st[me().zk]||{};return{
   rest:()=>{const f=z().fass;return f&&f.an?Math.max(0,f.rest-offen('f')):0},fluss:q=>{auf.f+=q},
   glas:()=>S.R-offen('g')>0?(auf.g++,true):false,kranz:()=>z().kranz||[],dreckig:()=>{auf.d++},
   zu(kz,l,d=0){spuel();zuNr=neu({k:'zu',kz:kz.map(rund),l,d});me().zapf=false;acc=1}}},
  weg(){send({a:'weg'})}};
}
