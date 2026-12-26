/* Ewig Kölle – Die Welt um Köln: Städte, Weltuhr und Züge (Truppen und Waren unterwegs).
   w = {v,time,nid,zuege,staedte,orte,wissen,ber,lager,ziel} (ab orte: reisen.js, lager.js). Jede Stadt ist ein eigenes G (state.js), Köln ist die erste.
   Die Weltuhr läuft gleichmäßig: Zeitlupe (G.sp) bremst nur die Schlacht in der Stadt, Pause in Köln hält die ganze Welt an. */
import {DT,VERSION} from './data.js';
import {tick} from './core.js';
import {pack,unpack} from './net.js';
import {HEIM,ORTE,TEMPO,ZUG_MIN} from './welt-data.js';

export const WELTV=1;
export const newWelt=G=>({v:WELTV,time:0,nid:1,zuege:[],orte:{},wissen:{},ber:[],lager:{},ziel:{},staedte:{[HEIM]:G}});

/* ---------- ein Schritt der Welt ---------- */
/* Was am Ziel passiert, je Art des Zugs: ANKUNFT.<art>=(w,z)=>… (reisen.js) */
export const ANKUNFT={};
/* Was die Welt nach jedem Schritt der Städte tut: fn(w) (Überfälle: lager.js) */
export const SCHRITT=[];
export function weltTick(w){
 if(w.staedte[HEIM].paused)return;
 w.staedte[HEIM]._w=1; /* Überfälle melden sich erst bei der Welt an, siehe nextEvent() */
 for(const k in w.staedte)tick(w.staedte[k]);
 w.time+=DT;for(const f of SCHRITT)f(w);
 const da=w.zuege.filter(z=>w.time>=z.t0+z.dur);if(!da.length)return;
 w._neu=1;w.zuege=w.zuege.filter(z=>!da.includes(z));
 for(const z of da.sort((a,b)=>a.t0+a.dur-b.t0-b.dur))ANKUNFT[z.art]?.(w,z); /* wer zuerst ankommt, zuerst */
}

/* ---------- Züge ---------- */
export const weit=(a,b)=>Math.hypot(ORTE[a].x-ORTE[b].x,ORTE[a].y-ORTE[b].y);
/* Laufzeit in Sekunden; teile = Schlüssel aus TEMPO, der langsamste zählt */
export const laufzeit=(von,nach,teile)=>Math.max(ZUG_MIN,Math.round(weit(von,nach)*Math.max(...teile.map(t=>TEMPO[t]))));
/* last: was mitkommt (Männer, Waren …), nur für ANKUNFT von Bedeutung */
export function losschicken(w,art,von,nach,teile,last={}){
 if(von===nach||!Object.hasOwn(ORTE,von)||!Object.hasOwn(ORTE,nach)||!teile.length||!teile.every(t=>Object.hasOwn(TEMPO,t)))return null;
 const z={id:w.nid++,art,von,nach,teile,t0:w.time,dur:laufzeit(von,nach,teile),last};
 w.zuege.push(z);return z;
}
/* Umkehren: der Rückweg dauert so lange, wie der Zug schon unterwegs ist. p0 = Anteil der Strecke, der dabei schon hinter ihm liegt */
export function umkehren(w,i){
 const z=w.zuege.find(z=>z.id===i);if(!z||z.heim)return false;
 const weg=w.time-z.t0;
 Object.assign(z,{von:z.nach,nach:z.von,p0:1-weg/z.dur,t0:w.time,dur:weg,heim:1});return true;
}
/* Wo ist der Zug gerade? [x,y] auf der Weltkarte, rechnet auch der Client */
export function wo(z,time){
 const a=ORTE[z.von],b=ORTE[z.nach],p0=z.p0||0,p=p0+(1-p0)*(z.dur?Math.min(1,Math.max(0,(time-z.t0)/z.dur)):1);
 return[a.x+(b.x-a.x)*p,a.y+(b.y-a.y)*p];
}

/* ---------- Speichern ----------
   Köln bleibt unter dem Schlüssel „G“ im alten Format, weitere Städte liegen als „G:<ort>“ daneben, der Rest der Welt unter „W“.
   So laden alte Stände ohne Umzug (es fehlt nur „W“), und auch älterer Code findet sein Köln noch. */
const key=k=>k===HEIM?'G':'G:'+k;
export function weltPack(w){
 const {staedte,_neu,...W}=w,o={W:JSON.parse(JSON.stringify(W))};
 for(const k in staedte)o[key(k)]=pack(staedte[k]);
 return o;
}
/* o: gespeicherte Einträge {G,W,'G:bonn',…}. null = kein (passendes) Köln darin; Stände vor v5 (Frostnest) passen nicht mehr */
const passt=g=>g&&g.v>=5&&g.v<=VERSION;
export function weltUnpack(o){
 if(!passt(o.G))return null;
 const w=newWelt(null);if(o.W&&o.W.v<=WELTV)Object.assign(w,o.W,{v:WELTV});
 for(const k of Object.keys(ORTE)){const g=o[key(k)];if(passt(g)){w.staedte[k]=unpack(g);w.staedte[k].v=VERSION}}
 return w;
}
