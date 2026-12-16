/* Hilfen für die Tests: fester Zufall, Spielstand laden, Spiel ablaufen lassen, Fingerabdruck. */
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as SIM from '../public/sim.js';

/* fester Zufall: gleiche Eingabe → gleiches Spiel */
export function seed(s=12345){
 let a=s>>>0;
 Math.random=()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
}
export const loadSave=(f='saves/CCAA-2026-12-16.json')=>{const G=SIM.unpack(JSON.parse(readFileSync(new URL('../'+f,import.meta.url))).G);G.paused=0;return G};
export const hash=o=>createHash('sha1').update(typeof o==='string'?o:JSON.stringify(o)).digest('hex').slice(0,16);
export const popOf=G=>G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0);

/* läuft wie der Server: Tick, alle 2 Ticks Schnappschuss; cmds = {tick:[spieler,befehl]} */
export function play(G,ticks,cmds={}){
 const h=createHash('sha1');let full=SIM.snapshot(G,true);h.update(JSON.stringify(full));
 for(let n=1;n<=ticks;n++){
  for(const [p,m] of cmds[n]||[])SIM.command(G,p,m,[true,true]);
  SIM.tick(G);
  if(n%2===0){h.update(JSON.stringify(SIM.snapshot(G,false)));SIM.flush(G)}
 }
 return{snaps:h.digest('hex').slice(0,16),state:hash(SIM.pack(G)),pop:popOf(G)};
}
/* Befehle, die möglichst viele Teile der Simulation berühren */
export function scriptFor(G){
 const lager=G.blds.find(b=>b.k==='lager'),tv=G.blds.find(b=>b.k==='tavern'),watch=G.blds.find(b=>b.k==='watch');
 const x=lager.x,y=lager.y,c=[];
 const at=(t,p,m)=>(c[t]||(c[t]=[])).push([p,m]);
 at(1,0,{c:'role',r:'bau'});at(1,1,{c:'role',r:'koebes'});
 at(5,0,{c:'paint',k:'road',cells:[...Array(8)].map((_,i)=>(y+6)*SIM.W+x-4+i)});
 at(6,0,{c:'paint',k:'zone',cells:[...Array(8)].map((_,i)=>(y+7)*SIM.W+x-4+i)});
 at(8,0,{c:'build',k:'well',x:x-6,y:y+8});
 if(tv){at(40,1,{c:'zapf',b:tv.id,q:.9});at(60,1,{c:'verz',b:tv.id});at(80,1,{c:'serve',b:tv.id,d:'beer'})}
 at(100,1,{c:'runde'});
 at(120,0,{c:'role',r:'feld'});if(watch)at(121,0,{c:'recruit',b:watch.id});
 at(200,0,{c:'role',r:'priester'});at(201,0,{c:'segen'});at(202,0,{c:'pgo',x:x+2,y:y+5});
 return c;
}
