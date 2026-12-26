/* Ewig Kölle – Germanenlager auf der Weltkarte: Überfälle ziehen von hier los, der Feldherr kann sie angreifen oder plündern.
   w.lager[k]={s,b,t}: Stärke und Beute (0–1) zur Zeit t, beide erholen sich von selbst. Unberührt = 1, dann sind Überfälle wie immer.
   Die Schlacht um Köln läuft auf der Stadtkarte (combat.js), der Kampf um ein Lager wird hier berechnet. Werte: welt-data.js */
import {RAIDK,costStr} from './data.js';
import {G,IDX,pop,qadd,rnd,say,use} from './state.js';
import {addReg,raidStaerke} from './combat.js';
import {ANKUNFT,SCHRITT,losschicken} from './welt.js';
import {bericht,heimwaerts,mmss} from './reisen.js';
import {HEIM,KAMPF,LAGER,ORTE,STAMMN,ZIEL} from './welt-data.js';

export const LK=Object.keys(ORTE).filter(k=>ORTE[k].art==='lager');
const stand=(w,k)=>{const q=w.lager[k];if(!q)return{s:1,b:1};const d=(w.time-q.t)/LAGER.erholung;return{s:Math.min(1,q.s+d),b:Math.min(1,q.b+d)}};
/* Besatzung bei voller Stärke: so viele wie ein Überfall, weiter weg und ab der Colonia mehr. use(G) vorher */
const voll=k=>{const {n,men}=raidStaerke();return Math.max(LAGER.min[k],Math.round(n*men*LAGER.groesse[k]*(G.era?LAGER.era:1)))};
/* Was man über ein Lager weiß, nachdem man dort war */
export function lagerWissen(w,k){
 const {s}=stand(w,k),{n,men}=raidStaerke(),still=pop()<40||G.time<600;
 return w.wissen[k]={t:Math.round(w.time),m:Math.round(voll(k)*s),...(still?{still:1}:{n:Math.max(1,Math.round(n*s)),men}),...(s<LAGER.ab?{leer:Math.round(w.time+(LAGER.ab-s)*LAGER.erholung)}:{})};
}

/* ---------- Überfall: nextEvent() meldet ihn an (evs.zieht=1), hier zieht er sichtbar los, am Rhein beginnt die Schlacht ---------- */
SCHRITT.push(w=>{
 const H=w.staedte[HEIM],e=H.evs;if(!e.raidAt)return;
 if(e.zieht===1){
  use(H);const k=LK[Math.random()*LK.length|0],{s}=stand(w,k);
  if(s<LAGER.ab){e.raidAt=e.zieht=0;say(`🌲 Am anderen Ufer bleibt es ruhig: Das ${ORTE[k].n} hat sich noch nicht erholt.`);return}
  const z=losschicken(w,'raid',k,HEIM,['fuss'],{k:ORTE[k].stamm});
  e.zieht=2;e.raidAt=G.time+z.dur+120; /* Notnagel, falls der Zug verloren geht */
  e.furt=ORTE[k].y>ORTE[HEIM].y?2:1;if(s<1)e.rs=s;w._neu=1;
  say(`👀 Späher melden: ${STAMMN[ORTE[k].stamm]} ziehen vom ${ORTE[k].n} los! In ${mmss(z.dur)} Min. sind sie an der ${e.furt===2?'südlichen':'nördlichen'} Furt.`);
 }else if(e.kind&&e.kind!=='sug'&&e.raidAt>H.time&&!w.zuege.some(z=>z.art==='raid')){
  /* Bataver und Franken: Zeitplan der Epoche 2 bleibt, der Zug zeigt ihn nur */
  const z=losschicken(w,'raid','l_lippe',HEIM,['fuss'],{k:e.kind});z.dur=e.raidAt-H.time;w._neu=1;
 }
});
ANKUNFT.raid=(w,z)=>{const H=w.staedte[HEIM];if(H.evs.zieht===2)H.evs.raidAt=H.time};

/* ---------- Eigene Truppen ---------- */
/* Kampfkraft: Männer × Können. Reiter taugen nicht gegen Palisaden, aber zum Plündern. Auch für die Aussicht im Client */
export const wucht=(regs,art)=>regs.reduce((n,r)=>n+r.men*(r.reit?KAMPF.reiter[art]:1),0);
export const verhaeltnis=(regs,art,m)=>wucht(regs,art)/Math.max(1,m*KAMPF.palisade);
/* v = Verhältnis der Kräfte → Anteil eigener Verluste, Verluste des Lagers, Anteil der Beute */
export function ausgang(art,v){
 if(art==='pluendern')return v>KAMPF.pluendern?{sieg:1,wir:Math.min(.25,.12/v),sie:Math.min(.5,.25*v),beute:.5}:{sieg:0,wir:.4,sie:.1*v,beute:0};
 return v>1?{sieg:1,wir:1-Math.sqrt(1-1/(v*v)),sie:1,beute:1}:{sieg:0,wir:Math.min(.9,.6+.3*(1-v)),sie:1-Math.sqrt(1-v*v),beute:0};
}
export function lagerBefehl(w,p,m,online){
 if(!LK.includes(m.o)||!Array.isArray(m.r)||!['angriff','pluendern'].includes(m.c))return;
 if(!G.blds.some(b=>b.k==='watch')){say('🛡️ Für einen Feldzug braucht Köln einen Wachposten.',p);return}
 const regs=[...new Set(m.r)].map(i=>IDX.get(i)).filter(r=>r&&G.regs.includes(r)&&r.side===0&&r.men>0&&!r.rout&&!r.eng&&(r.owner===p||!online[r.owner]));
 if(!regs.length){say('⚔️ Kein freies Regiment dabei.',p);return}
 for(const r of regs){G.regs.splice(G.regs.indexOf(r),1);IDX.delete(r.id)}
 const last={p,regs:regs.map(r=>({o:r.owner,men:r.men,max:r.max,form:r.form,x:r.tx,y:r.ty,...(r.st?{st:r.st}:{}),...(r.reit?{reit:1}:{})}))};
 const z=losschicken(w,m.c,HEIM,m.o,[...new Set(regs.map(r=>r.reit?'reiter':'fuss'))],last);w._neu=1;
 say(`🚩 ${regs.length===1?'Ein Regiment bricht':regs.length+' Regimenter brechen'} auf: ${ORTE[m.o].n}, Ankunft in ${mmss(z.dur)} Min.`,p);
}
/* wieder zu Hause: am Wachposten, dann zurück auf ihren Posten */
function heim(L){
 const b=G.blds.find(b=>b.k==='watch')||G.blds.find(b=>b.k==='lager');
 for(const q of L.regs){const r=addReg(0,q.o,b?b.x+.5:q.x,b?b.y+b.s+.6:q.y,q.men,0,1,q.reit||0);Object.assign(r,{max:q.max,form:q.form,tx:q.x,ty:q.y});if(q.st)r.st=q.st}
 for(const g in L.g||{})G.st[g]=(G.st[g]||0)+L.g[g];
 say(`🚩 ${L.regs.length===1?'Ein Regiment ist':L.regs.length+' Regimenter sind'} zurück in Köln${L.g&&Object.keys(L.g).length?`, Beute: ${costStr(L.g)}`:''}.`);
}
const kampf=(w,z)=>{
 use(w.staedte[HEIM]);const L=z.last,k=z.nach;if(z.heim){heim(L);return}
 const o=ORTE[k],q=stand(w,k),m=Math.round(voll(k)*q.s),vor=L.regs.reduce((n,r)=>n+r.men,0);
 const e=ausgang(z.art,verhaeltnis(L.regs,z.art,m)*rnd(1-KAMPF.glueck,1+KAMPF.glueck));
 for(const r of L.regs)r.men=Math.round(r.men*(1-e.wir));
 const regs=L.regs.filter(r=>r.men>0),nach=regs.reduce((n,r)=>n+r.men,0),platz=regs.reduce((n,r)=>n+r.men*(r.reit?KAMPF.last.reiter:KAMPF.last.fuss),0);
 /* Beute: so viel, wie das Lager hat und die Überlebenden tragen */
 const alles=Object.entries(LAGER.beute).map(([g,v])=>[g,v*voll(k)*q.b*e.beute]),sum=alles.reduce((n,[,v])=>n+v,0),f=sum>platz?platz/sum:1,g={};
 for(const [x,v] of alles){const a=Math.floor(v*f);if(a>0)g[x]=a}
 w.lager[k]={s:q.s*(1-e.sie),b:q.b*(1-e.beute*f),t:w.time};const wi=lagerWissen(w,k),tot=vor-nach;
 const bilanz=`${vor} Mann gegen ${m} Krieger, ${tot?`${tot} Gefallene`:'keine Verluste'}.`,bt=Object.keys(g).length?` Beute: ${costStr(g)}.`:'';
 if(z.art==='angriff')bericht(w,z.art,k,e.sieg?`🏆 Sieg! Das ${o.n} ist zerstört. ${bilanz}${bt}${wi.leer?` Von hier droht ca. ${Math.round((wi.leer-w.time)/60)} Min. kein Überfall.`:''}`:`💀 Niederlage am ${o.n}: ${bilanz} Im Lager sind noch ${wi.m} Krieger.`);
 else bericht(w,z.art,k,e.sieg?`💰 ${o.n} geplündert: ${bilanz}${bt} Noch ${wi.m} Krieger dort.`:`💀 Das ${o.n} war zu stark zum Plündern: ${bilanz}`);
 if(e.sieg&&z.art==='angriff'){qadd('kill');if(!w.ziel[k]){w.ziel[k]=1;ziel(w)}}
 if(regs.length)heimwaerts(w,z,{p:L.p,regs,g});else say('💀 Von eurem Heer kehrt niemand zurück.');
};
ANKUNFT.angriff=ANKUNFT.pluendern=kampf;
/* Rheinland-Ziel der Ubier-Zeit: jedes Lager einmal besiegt */
function ziel(w){
 const n=LK.filter(k=>w.ziel[k]).length;
 if(n<LK.length){say(`🎯 Rheinland-Ziel: ${n} von ${LK.length} Lagern besiegt.`);return}
 for(const g in ZIEL.lohn)G.st[g]=(G.st[g]||0)+ZIEL.lohn[g];
 say(`👑 Rheinland-Ziel erreicht: Alle Lager am rechten Ufer sind besiegt! Belohnung: ${costStr(ZIEL.lohn)}`,-1,'rheinland');
}
export const raidName=k=>(RAIDK[k]||RAIDK.sug).n;
