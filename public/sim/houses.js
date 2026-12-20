/* Ewig Kölle – Häuser (Anno-Stufen), Zufriedenheit, Zuzug und Essen. */
import {BRIDGE,FAME,GATE,H,LV,ROAD,W,buildable,coverage,id,inb} from './data.js';
import {G,addB,delB,pop,say} from './state.js';
import {seuche} from './wasser.js';
/* Nahrung im Speicher: Fisch, Brot und Wild */
export const foodSt=()=>G.st.fish+G.st.bread+(G.st.wild||0);

/* ---------- Häuser (Anno-Stufen) und Zuzug (SimCity) ---------- */
export const floodedB=b=>{for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++)if(G.fl[id(b.x+i,b.y+j)])return true;return false};
export function needsOf(b,cov){
 const c=id(b.x,b.y),food=foodSt()>0&&!!cov.supply[c];
 const sup=g=>G.st[g]>0&&!!cov.supply[c];
 return{food,health:!!cov.health[c],safety:!!cov.safety[c],pottery:sup('pottery'),joy:G.st.beer>0&&!!cov.joy[c],wine:sup('wine'),oil:sup('oil'),glass:sup('glass'),kleid:sup('kleid')};
}
export const meets=(n,lv)=>LV[lv].need.every(k=>n[k]);
/* Domus und Insula erst in der Epoche CCAA */
const canUp=lv=>lv<LV.length-1&&(G.era||0)>=(LV[lv+1].era||0);
/* Esser: Römer in Domus und Insula brauchen weniger aus dem eigenen Speicher */
export const eaters=()=>G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res*(LV[b.lv].eat||1):0),0);
export function houses(dt){
 const cov=G._cov||(G._cov=coverage(G.blds));
 let fed=0,hl=0,sf=0,jy=0,hp=0,cnt=0;const fest=G.evs.fest>G.time?.25:0;
 for(const b of [...G.blds]){
  if(b.k!=='hut')continue;cnt++;
  const n=needsOf(b,cov),old=[b.lv,b.res];
  if(n.food)fed++;if(n.health)hl++;if(n.safety)sf++;if(n.joy)jy++;
  const fl=floodedB(b);
  /* Zufriedenheit des Hauses: Nahrung zählt am meisten, Hunger und Flut drücken sie */
  const bl=b.bl>G.time,sk=b.sick>G.time;b.hap=G.hunger?0:Math.max(0,Math.min(1,.35*n.food+.2*n.health+.2*n.safety+.25*n.joy+fest+(bl?.2:0)+(n.joy?(G.km-50)/250:0)+(G.fame-50)/500-(fl?.3:0)-(sk?.3:0)+(n.kleid&&b.lv>=1?.1:0)));hp+=b.hap;
  const okNow=meets(n,b.lv)&&!G.hunger&&!fl,okNext=canUp(b.lv)&&!G.hunger&&!fl&&meets(n,b.lv+1);
  if(okNow)b.badT=0;else b.badT+=dt;
  if(fl||!n.food||G.hunger){if(fl||b.badT>6)b.res=Math.max(fl?0:1,b.res-1)}
  else if(b.res<LV[b.lv].cap)b.res=Math.min(LV[b.lv].cap,b.res+(G.fame>=75?2:1));
  if(okNext){b.okT+=dt*(.6+.8*b.hap);if(b.okT>=12){b.lv++;b.okT=0;b.max=b.hp=40+b.lv*30}}else b.okT=0;
  if(b.lv>0&&!okNow&&b.badT>20){b.lv--;b.badT=0;b.res=Math.min(b.res,LV[b.lv].cap)}
  /* Unzufriedene ziehen weg */
  if(b.hap<.25&&!G.hunger&&!fl){b.sadT=(b.sadT||0)+dt;if(b.sadT>15&&b.res>1){b.res--;b.sadT=0;if(!G._sadSaid){G._sadSaid=1;say('😞 Unzufriedene Ubier ziehen weg. Wasser, Sicherheit und Geselligkeit fehlen.')}}}else b.sadT=0;
  if(b.res<=0&&b.badT>30){delB(b);continue}
  const k=n.food+2*n.health+4*n.safety+8*n.pottery+16*n.joy+32*bl+64*n.wine+128*n.oil+256*n.glass+512*sk;
  if(old[0]!==b.lv||old[1]!==b.res||b.ok!==k){b.ok=k;G.bch.add(b.id)}
 }
 seuche(dt,cov); /* sim/wasser.js: schlechtes Wasser macht krank (ab CCAA) */
 G.val.food=cnt?fed/cnt:1;G.val.health=cnt?hl/cnt:0;G.val.safety=cnt?sf/cnt:0;G.val.joy=cnt?jy/cnt:0;G.val.happy=cnt?Math.round(hp/cnt*100)/100:1;
}
export function immigrate(){
 const P=pop(),food=foodSt(),unemp=G.force-G.jobs,E=eaters();
 const free=[];
 for(let c=0;c<W*H;c++)if(G.zn[c]&&!G.tb[c]&&buildable(G.tt[c])&&!G.fl[c]){
  const x=c%W,y=c/W|0;let road=false;
  for(let j=-2;j<=2&&!road;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j)<=2&&inb(x+i,y+j)&&[ROAD,BRIDGE,GATE].includes(G.tt[id(x+i,y+j)])){road=true;break}
  if(road)free.push(c);
 }
 /* Bedarf: Essen vorhanden und nicht zu viele Arbeitslose */
 const small=P<24,want=small||!G.hunger&&food>E*.15+4&&unemp<(G.fame>=70?18:10)+(G.era?P*.04:0)&&(P<40||G.val.happy>=.25||G.fame>=60);
 G.dem=want?(free.length?2:1):0; /* 2 = Zuzug läuft, 1 = Bedarf, aber keine freie Wohnzone am Weg, 0 = kein Bedarf */
 /* sehr zufriedene Stadt: es spricht sich herum, doppelter Zuzug */
 /* beliebte Stadt: es spricht sich herum – mehr und größere Familien ziehen her */
 for(let n=want&&free.length?(small?1:FAME.find(([f])=>G.fame>=f)[1]):0;n>0&&free.length;n--){const i=(Math.random()*free.length)|0,c=free.splice(i,1)[0];const h=addB('hut',c%W,c/W|0);h.res=G.fame>=70?4:2;if(small)G.st.fish+=4} /* kleine Siedlung: Neuankömmlinge bringen Vorräte mit */
}
export function eat(){
 const P=pop();let need=Math.ceil(eaters()/25);
 const take=k=>{const v=Math.min(G.st[k],need);G.st[k]-=v;need-=v};
 if(G.st.bread>=G.st.fish){take('bread');take('fish')}else{take('fish');take('bread')}
 G.st.wild??=0;take('wild'); /* Wild zuletzt: es hält sich nicht lange, kommt aber nur aus dem Wald */
 const was=G.hunger;G.hunger=need>0&&P>0?1:0;
 if(G.hunger&&!was)say('🍽️ Hunger! Die Vorräte an Fisch, Brot und Wild sind leer. Häuser verlieren Bewohner.');
 const lux=G.blds.reduce((n,b)=>n+(b.k==='hut'&&b.lv>=2?b.res:0),0);
 G.st.pottery=Math.max(0,G.st.pottery-Math.ceil(lux/30));
 /* Römer: Domus und Insula verbrauchen Wein und Öl, Insulae dazu Glas */
 const rom=G.blds.reduce((n,b)=>n+(b.k==='hut'&&b.lv>=3?b.res:0),0),ins=G.blds.reduce((n,b)=>n+(b.k==='hut'&&b.lv===4?b.res:0),0);
 const use=(g,v)=>{G.st[g]=Math.max(0,(G.st[g]||0)-v)};
 const lh=G.blds.reduce((n,b)=>n+(b.k==='hut'&&b.lv>=1?b.res:0),0);if(G.st.kleid)use('kleid',Math.ceil(lh/300)); /* Kleidung ab Langhaus */use('wine',Math.ceil(rom/400));use('oil',Math.ceil(rom/500));use('glass',Math.ceil(ins/800));
 const cov=G._cov||(G._cov=coverage(G.blds)),thirsty=G.blds.reduce((n,b)=>n+(b.k==='hut'&&cov.joy[id(b.x,b.y)]?b.res:0),0);
 G.st.beer=Math.max(0,G.st.beer-Math.ceil(thirsty/40));
}
