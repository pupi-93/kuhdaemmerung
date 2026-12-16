/* Ewig Kölle – Gemeinsamer Zustand G (ein Köln) und Grundhandgriffe: Gebäude setzen/entfernen, Meldungen, Zähler. */
import {BUILD,id} from './data.js';
import {newPriest} from './priest.js';

/* Ein Isolate kann mehrere Räume bedienen: jeder Einstiegspunkt setzt G synchron neu. */
export let G,IDX;
export const setG=s=>{G=s},setIDX=m=>{IDX=m};
export const rnd=(a,b)=>a+Math.random()*(b-a);
export const E=i=>IDX.get(i);
export function say(s,to=-1,h){G.ev.push(h?[to,s,h]:[to,s])}
export function setT(c,t){if(G.tt[c]!==t){G.tt[c]=t;G.tch.push(c);G.mapV++}}
export function use(s){G=s;if(!G.qs){G.qs={};G.rep={};G.qst={};G.km=50}if(G.fame==null)G.fame=30;G.km??=50;if(!G.pr)G.pr=newPriest();IDX=new Map();for(const b of G.blds)IDX.set(b.id,b);for(const r of G.regs)IDX.set(r.id,r)}
export const pay=(c)=>{for(const k in c)G.st[k]-=c[k]};
export const pop=()=>G.blds.reduce((n,b)=>n+(b.k==='hut'?b.res:0),0);
export function addB(k,x,y){
 const d=BUILD[k],b={id:G.nid++,k,x,y,s:d.s,hp:d.hp,max:d.hp,wk:0,prog:0,inp:{},fetch:0,st:0,lv:0,res:0,ok:0,okT:0,badT:0};
 G.blds.push(b);IDX.set(b.id,b);
 for(let j=0;j<d.s;j++)for(let i=0;i<d.s;i++){const c=id(x+i,y+j);G.tb[c]=b.id;G.tch.push(c)}
 G.bch.add(b.id);G.mapV++;G._cov=null;return b;
}
export function delB(b){
 G.blds.splice(G.blds.indexOf(b),1);IDX.delete(b.id);
 for(let j=0;j<b.s;j++)for(let i=0;i<b.s;i++){const c=id(b.x+i,b.y+j);if(G.tb[c]===b.id){G.tb[c]=0;G.tch.push(c)}}
 G.bdel.push(b.id);G.mapV++;G._cov=null;
}
export function qadd(k,v=1){G.qst[k]=(G.qst[k]||0)+v}
export const qv=k=>G.qst[k]||0;
