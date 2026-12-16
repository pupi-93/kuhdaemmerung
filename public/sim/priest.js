/* Ewig Kölle – Priester-Figur: läuft, segnet, heilt. */
import {BRIDGE,GATE,ROAD,id} from './data.js';
import {E,G,qadd,say} from './state.js';

/* ---------- Priester: läuft über die Wege und in die Häuser, segnet und heilt ---------- */
export const PRSP=2.2;
export function newPriest(){const l=G&&G.blds&&G.blds.find(b=>b.k==='lager');return{x:l?l.x+1.5:48,y:l?l.y+2.5:44,path:[],go:0,cd:0,fx:1}}
export function priestStep(dt){
 const pr=G.pr;pr.cd=Math.max(0,pr.cd-dt);
 if(pr.path.length){
  const [tx,ty]=pr.path[0],dx=tx-pr.x,dy=ty-pr.y,d=Math.hypot(dx,dy),road=[ROAD,BRIDGE,GATE].includes(G.tt[id(pr.x|0,pr.y|0)]),m=PRSP*(road?1.4:1)*dt;
  if(Math.abs(dx)>.01)pr.fx=dx>0?1:-1;
  if(d<=m){pr.x=tx;pr.y=ty;pr.path.shift();if(!pr.path.length)arrive()}else{pr.x+=dx/d*m;pr.y+=dy/d*m}
 }
 /* Soldaten in der Nähe werden geheilt */
 if((pr.ht=(pr.ht||0)+dt)>=2.5){pr.ht=0;
  for(const r of G.regs)if(r.side===0&&!r.rout&&Math.hypot(r.x-pr.x,r.y-pr.y)<2.5){if(r.men<r.max){r.men++;qadd('heal')}r.morale=Math.min(100,r.morale+8)}}
}
export function blessHut(b){if(b.k!=='hut'||b.bl>G.time+60)return 0;b.bl=G.time+150;G.bch.add(b.id);qadd('bless');return 1}
export function arrive(){
 const b=E(G.tb[id(G.pr.x|0,G.pr.y|0)]);
 if(b&&b.k==='hut'){if(blessHut(b))say('🔥 Hausbesuch: Der Priester segnet die Familie. 150 s lang zufriedener.',G.pr.by??-1)}
}
