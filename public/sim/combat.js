/* Ewig Kölle – Regimenter und Kampf (Formation, Moral, Flanken). */
import {AGGRO,STANCE,BUILD,FORMS,TURM,GATE,GOODS,H,LVA,RAIDK,REITER,ROAD,W,WALL,anMauer,id} from './data.js';
import {G,IDX,delB,pop,qadd,rnd,say,setT} from './state.js';
import {FORDS,riverX} from './map.js';
import {astar,nearestOf} from './path.js';

/* ---------- Regimenter (Total War): Formation, Blickrichtung, Moral, Flanken ---------- */
/* Reiterei: ein besetzter Stall mit genug Pferden macht das nächste Regiment (Wachposten-Aufstellung) zu Reitern */
export const horsesOf=()=>G.blds.reduce((n,b)=>n+(b.k==='pferdestall'&&b.wk?b.ho|0:0),0);
function takeHorses(n){for(const b of G.blds)if(b.k==='pferdestall'&&b.wk&&(b.ho|0)>0){const v=Math.min(n,b.ho);b.ho-=v;n-=v;G.bch.add(b.id);if(n<=0)break}}
/* Stall: je Intervall 3 Getreide aus dem Speicher → 1 Pferd */
export function stallStep(dt){
 for(const b of G.blds){if(b.k!=='pferdestall')continue;
  if(!b.wk||(b.ho|0)>=REITER.cap){b.ht=0;continue}
  b.ht=(b.ht||0)+dt*b.wk/2;
  if(b.ht>=REITER.t&&G.st.grain>=REITER.grain){b.ht=0;G.st.grain-=REITER.grain;b.ho=(b.ho|0)+1;G.bch.add(b.id);if(b.ho===REITER.horses)say(`🐎 Der Stall hat ${b.ho} Pferde: Das nächste Regiment am Wachposten wird ein Reiter-Regiment.`)}}
}
export function addReg(side,owner,x,y,men,fx,fy,reit){
 if(side===0&&reit==null&&horsesOf()>=REITER.horses){takeHorses(REITER.horses);reit=1;men=REITER.men;say(`🐎 Reiter-Regiment aufgestellt (${men} Reiter): schnell, stark gegen Fußvolk, schwach gegen Linie und Mauer.`,owner)}
 const r={id:G.nid++,side,owner,x,y,men,max:men,fx,fy,tx:x,ty:y,form:'line',morale:100,rout:0,eng:0,charge:0,loss:0,path:null,pt:0,pcV:0,hit:0,age:0};
 if(reit)r.reit=1;
 G.regs.push(r);IDX.set(r.id,r);return r;
}
/* Bataveraufstand und Frankeneinfall (Epoche 2): gemischte Heere mit Reiterei, siehe events.js epoche2() */
function startRaid2(k){
 const P=pop(),fy=FORDS[Math.random()<.5?0:1],K=RAIDK[k];let n,riders,men;
 if(k==='batav'){n=Math.min(8,4+Math.floor(P/2500));riders=Math.ceil(n/2);men=14}
 else{G.frank=(G.frank|0)+1;n=Math.min(8,2+Math.floor(G.frank*.8)+Math.floor(P/4000));riders=G.frank>=3?Math.floor(n/3):0;men=Math.min(22,10+Math.floor(G.frank*1.5))}
 for(let i=0;i<n;i++){const rd=i<riders;addReg(1,-1,Math.min(W-1.5,riverX(fy)+28),fy+rnd(-3,3),rd?REITER.men:men,-1,0,rd)}
 G.evs.raid=G.time+(k==='batav'?200:170);G.evs.raidAt=0;
 say(`${K.i} ${K.n}: ${n} Haufen${riders?`, davon ${riders} Reiter,`:''} kommen über die ${fy===FORDS[0]?'nördliche':'südliche'} Furt!`,-1,k);
}
/* Stärke des nächsten Überfalls der Sugambrer (auch für die Späher): n Haufen zu je men Kriegern */
export const raidStaerke=(welle=G.wave+1)=>({n:Math.min(6,1+Math.floor(pop()/150)+Math.floor(welle/2)),men:Math.min(16,8+welle)});
export function startRaid(){
 if(G.evs.kind&&G.evs.kind!=='sug')return startRaid2(G.evs.kind);
 G.wave++;let {n,men}=raidStaerke(G.wave),fy=FORDS[Math.random()<.5?0:1];
 /* von einem Lager der Weltkarte (lager.js): dessen Furt, geschwächte Lager schicken weniger Haufen */
 if(G.evs.zieht){if(G.evs.furt)fy=FORDS[G.evs.furt-1];if(G.evs.rs)n=Math.max(1,Math.round(n*G.evs.rs));delete G.evs.zieht;delete G.evs.furt;delete G.evs.rs}
 for(let i=0;i<n;i++)addReg(1,-1,Math.min(W-1.5,riverX(fy)+28),fy+rnd(-3,3),men,-1,0);
 G.evs.raid=G.time+160;G.evs.raidAt=0;
 say(`⚔️ ${n} Kriegerhaufen der Sugambrer kommen über die ${fy===FORDS[0]?'nördliche':'südliche'} Furt!`,-1,'raid');
}
export function regTarget(r){
 if(r.side===0){const f=r.at&&IDX.get(r.at);return f&&f.men>0?[f.x,f.y]:[r.tx,r.ty]}
 /* Aggro: ein eigenes Regiment in der Nähe zieht die Feinde auf sich */
 if(!r.rout&&G.evs.raid>=G.time){let o=null,od=AGGRO.pull;for(const q of G.regs)if(q.side===0&&q.men>0&&!q.rout){const d=Math.hypot(q.x-r.x,q.y-r.y);if(d<od){od=d;o=q}}if(o)return[o.x,o.y]}
 /* Germanen: über die Furt, dann zum nächsten Gebäude */
 const fy=FORDS.reduce((a,f)=>Math.abs(f-r.y)<Math.abs(a-r.y)?f:a,FORDS[0]);
 if(r.rout||G.evs.raid<G.time)return[Math.min(W-1,riverX(r.y)+30),r.y];
 if(r.x>riverX(r.y)+5)return[riverX(fy)-6,fy+.5];
 const b=nearestOf(r,G.blds);return b?[b.x+b.s/2,b.y+b.s/2]:[r.x,r.y];
}
export function moveReg(r,dt){
 const [tx,ty]=regTarget(r);
 const d=Math.hypot(tx-r.x,ty-r.y);
 if(d<.3){r.path=null;return}
 const sp=(r.side?1.3:1.6)*FORMS[r.form].spd*(r.rout?1.4:1)*(r.reit?REITER.spd:1);
 if(!r.path||(r.pt-=dt)<0||r.pcV!==G.mapV){
  r.pt=2;r.pcV=G.mapV;const tc=id(Math.max(0,Math.min(W-1,tx|0)),Math.max(0,Math.min(H-1,ty|0)));
  const p=astar(id(r.x|0,r.y|0),[tc],r.side===1,10000);r.path=p?p.path.slice(1).map(c=>[c%W+.5,(c/W|0)+.5]):[[tx,ty]];
  if(r.path.length)r.path[r.path.length-1]=[tx,ty];
 }
 const nx=r.path[0];if(!nx)return;
 const nc=id(Math.max(0,Math.min(W-1,nx[0]|0)),Math.max(0,Math.min(H-1,nx[1]|0)));
 /* Germanen brechen durch Wall und Tor */
 if(r.side===1&&(G.tt[nc]===WALL||G.tt[nc]===GATE)&&Math.hypot(nx[0]-r.x,nx[1]-r.y)<1.2){
  G.ta[nc]-=r.men*.35*dt*(r.reit?REITER.wall:1);if(G.ta[nc]<=0){setT(nc,G.tt[nc]===GATE?ROAD:G.bt[nc]);say(`🪵 Die ${RAIDK[G.evs.kind||'sug'].n} haben den Wall durchbrochen!`)}return}
 const dx=nx[0]-r.x,dy=nx[1]-r.y,dd=Math.hypot(dx,dy),m=sp*dt;
 if(dd>.01&&!r.eng){const tf=Math.atan2(dy,dx);turn(r,tf,dt*3)}
 if(dd<=m){r.x=nx[0];r.y=nx[1];r.path.shift()}else{r.x+=dx/dd*m;r.y+=dy/dd*m}
}
export function turn(r,ang,max){
 const cur=Math.atan2(r.fy,r.fx);let d=ang-cur;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
 const a=cur+Math.max(-max,Math.min(max,d));r.fx=Math.cos(a);r.fy=Math.sin(a);
}
/* Flanke: von hinten ×2, von der Seite ×1,5 */
export function flank(att,def){const dx=att.x-def.x,dy=att.y-def.y,d=Math.hypot(dx,dy)||1,dot=(dx*def.fx+dy*def.fy)/d;return dot<-.3?2:dot<.4?1.5:1}
export function combat(dt){
 const own=G.regs.filter(r=>r.side===0&&r.men>0),foe=G.regs.filter(r=>r.side===1&&r.men>0);
 let fighting=0;
 stallStep(dt);aggro(foe);
 for(const r of G.regs){r.eng=0;r.age+=dt}
 for(const a of [...own,...foe]){
  if(a.rout)continue;
  const others=a.side?own:foe;let t=null,bd=1.6;
  for(const o of others){const d=Math.hypot(o.x-a.x,o.y-a.y);if(d<bd){bd=d;t=o}}
  if(!t){
   if(a.charge>0)a.charge-=dt;
   /* Germanen ohne Gegner greifen Gebäude an */
   if(a.side===1){const b=G.blds.find(b=>Math.hypot(b.x+b.s/2-a.x,b.y+b.s/2-a.y)<b.s/2+1.2);
    if(b){b.hp-=a.men*.15*dt;G.bch.add(b.id);a.hit=1;
     if(b.k==='lager')for(const g of GOODS)G.st[g]=Math.max(0,G.st[g]-G.st[g]*.02*dt);
     if(b.hp<=0){say(`🔥 Die Germanen haben ${b.k==='hut'?LVA[b.lv]:BUILD[b.k].n} zerstört!`);delB(b)}}}
   /* eigene Regimenter stürmen auf nahe Feinde zu */
   continue;
  }
  fighting=1;a.eng=t.id;turn(a,Math.atan2(t.y-a.y,t.x-a.x),dt*.7);
  const fl=flank(a,t),chg=a.charge>0?(a.form==='wedge'?1.8:1.25):1;
  const rf=a.reit&&!t.reit?REITER.vsFoot*(t.form==='line'?REITER.vsLine:1):1;
  if(a.reit&&!t.reit&&a.charge>0)t.morale-=dt*4;
  const dmg=a.men*.08*FORMS[a.form].atk*chg*fl*rf*(a.morale<50?.8:1)/FORMS[t.form].def*(t.rout?1.5:1)*dt;
  t.loss+=dmg;
  while(t.loss>=1&&t.men>0){t.loss-=1;t.men--;t.morale-=100/t.max*1.4*(fl>1?1.6:1)}
  if(fl>1)t.morale-=dt*3;
  a.charge=Math.max(0,a.charge-dt);
 }
 for(const r of G.regs){
  if(!r.eng&&!r.rout)r.morale=Math.min(100,r.morale+dt*2);
  if(r.morale<20&&!r.rout){r.rout=1;say(r.side?'🏃 Ein Kriegerhaufen der Germanen flieht!':'😱 Ein Regiment flieht!')}
  if(r.rout&&r.side===0){r.morale+=dt*3;const l=nearestOf(r,G.blds.filter(b=>b.k==='watch'||b.k==='lager'));if(l){r.tx=l.x+.5;r.ty=l.y+l.s+.5}if(r.morale>=50){r.rout=0;say('🚩 Das Regiment sammelt sich wieder.')}}
 }
 towers(dt,foe);
 /* Regimenter derselben Seite schieben sich auseinander */
 for(let i=0;i<G.regs.length;i++)for(let j=i+1;j<G.regs.length;j++){const a=G.regs[i],b=G.regs[j];if(a.side!==b.side)continue;
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>1.1)continue;if(d<.01){dx=.1;dy=.05;d=.11}const k=(1.1-d)*.15/d;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}
 G.regs=G.regs.filter(r=>{
  if(r.men<=0||r.side===1&&(r.rout||G.evs.raid<G.time)&&r.x>Math.min(W-3,riverX(r.y)+27)){IDX.delete(r.id);if(r.men>0&&!r.rout)G.evs.plunder=1;if(r.men<=0){say(r.side?'⚔️ Ein Kriegerhaufen der Germanen ist geschlagen.':'💀 Ein Regiment ist gefallen.');if(r.side)qadd('kill')}return false}return true});
 if(G.evs.raid&&!G.regs.some(r=>r.side===1)){G.evs.raid=0;const nm=RAIDK[G.evs.kind||'sug'].n;say(G.evs.plunder?`💰 Die ${nm} ziehen mit ihrer Beute zurück über den Rhein.`:`🏆 Der Überfall der ${nm} ist abgewehrt!${G.evs.kind==='batav'?' Der Bataveraufstand scheitert an der Colonia.':''}`);G.evs.plunder=0;G.evs.kind=0}
 /* Zeitlupe während der Schlacht */
 G.sp+=((fighting?.5:1)-G.sp)*Math.min(1,dt*2);
}

/* Posten halten (Age-of-Empires-Art): Der Zielpunkt des Regiments ist sein Posten. Ein Feind nahe am Posten wird automatisch angegriffen,
   das Regiment folgt ihm höchstens AGGRO.leash vom Posten weg und kehrt danach selbst zurück. Befehl des Spielers (neuer Zielpunkt) gilt sofort. */
export function aggro(foe){
 for(const r of G.regs){
  if(r.side!==0||r.men<=0)continue;
  if(r.rout){r.at=0;continue}
  const cur=r.at&&IDX.get(r.at);
  const S=STANCE[r.st]||STANCE.def;
  if(cur&&(cur.men<=0||cur.rout||!S.r||Math.hypot(cur.x-r.tx,cur.y-r.ty)>S.leash)){r.at=0;r.path=null}
  if(r.at||!S.r)continue;
  let t=null,bd=S.r;
  for(const f of foe){if(f.rout||f.men<=0)continue;const d=Math.hypot(f.x-r.tx,f.y-r.ty);if(d<bd){bd=d;t=f}}
  if(t){r.at=t.id;r.path=null;r.charge=r.form==='wedge'?3:1.5}
 }
}
/* Türme: besetzter Wachposten, Römerturm, Nordtor schießen Pfeile auf Feinde in Reichweite (G._ar wird mit dem Schnappschuss versendet) */
export function towers(dt,foe){
 if(!foe.length)return;
 for(const b of G.blds){
  const T=TURM[b.k];if(!T||(T.staff&&!b.wk)||(T.wall&&!anMauer(G.tt,b)))continue;
  if((b.ca=(b.ca||0)-dt)>0)continue;
  const cx=b.x+b.s/2,cy=b.y+b.s/2;let t=null,bd=T.r;
  for(const f of foe){const d=Math.hypot(f.x-cx,f.y-cy);if(d<bd){bd=d;t=f}}
  if(!t){b.ca=0;continue}
  b.ca=T.cd;(G._ar??=[]).push([+cx.toFixed(2),+cy.toFixed(2),+t.x.toFixed(2),+t.y.toFixed(2)]);
  t.loss+=T.dmg*(T.staff?b.wk/3:1);t.hit=1;
  while(t.loss>=1&&t.men>0){t.loss-=1;t.men--;t.morale-=100/t.max}
 }
}
